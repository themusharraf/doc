// Small queueing model behind the home page demo: one load balancer in front of
// a few single-worker servers. Time is slowed down TIME_SCALE times, so one
// simulated second on screen stands for 100 ms of real work.

export const TIME_SCALE = 10;
export const SERVER_COUNT = 3;
export const MAX_QUEUE = 10;
export const SERVICE_TIME = 0.3;
export const TRAVEL = { in: 0.7, route: 0.8, out: 0.6, lost: 0.7 } as const;

const STATS_WINDOW = 5;

type Phase = "in" | "route" | "queue" | "work" | "out" | "lost";

export type Req = {
  id: number;
  phase: Phase;
  /** Seconds spent in the current phase. */
  t: number;
  /** Seconds spent waiting for or being served by a server. */
  spent: number;
  server: number;
};

export type Server = { up: boolean; queue: Req[]; working: Req | null };

export type Stats = {
  /** Answered requests per real second. */
  throughput: number;
  /** 95th percentile latency in real milliseconds, null when nothing was answered. */
  p95: number | null;
  /** Share of finished requests that were rejected, 0..1. */
  errorRate: number;
  queued: number;
  up: number;
};

export class TrafficSim {
  servers: Server[] = Array.from({ length: SERVER_COUNT }, () => ({
    up: true,
    queue: [],
    working: null,
  }));
  /** Requests that are travelling (not held by a server). */
  moving: Req[] = [];
  time = 0;

  private rate: number;
  private random: () => number;
  private nextArrival = 0;
  private nextId = 0;
  private finished: { at: number; spent: number; ok: boolean }[] = [];

  /** @param rate requests per real second */
  constructor(rate: number, random: () => number = Math.random) {
    this.rate = rate;
    this.random = random;
  }

  setRate(rate: number) {
    this.rate = rate;
  }

  toggle(index: number) {
    const server = this.servers[index];
    server.up = !server.up;
    if (server.up) return;
    // The balancer retries everything the dead server was holding.
    const orphans = server.working
      ? [server.working, ...server.queue]
      : server.queue;
    server.queue = [];
    server.working = null;
    for (const req of orphans) this.route(req);
  }

  step(dt: number) {
    this.time += dt;

    this.nextArrival -= dt;
    while (this.nextArrival <= 0) {
      this.moving.push({
        id: this.nextId++,
        phase: "in",
        t: 0,
        spent: 0,
        server: -1,
      });
      const perSecond = this.rate / TIME_SCALE;
      this.nextArrival += -Math.log(1 - this.random()) / perSecond;
    }

    const travelling = this.moving;
    this.moving = [];
    for (const req of travelling) {
      req.t += dt;
      if (req.t < TRAVEL[req.phase as keyof typeof TRAVEL]) {
        this.moving.push(req);
      } else if (req.phase === "in") {
        this.route(req);
      } else if (req.phase === "route") {
        if (this.servers[req.server].up) this.enqueue(req);
        else this.route(req);
      }
      // "out" and "lost" requests simply leave the picture.
    }

    for (const server of this.servers) {
      for (const req of server.queue) req.spent += dt;
      const { working } = server;
      if (working) {
        working.t += dt;
        working.spent += dt;
        if (working.t >= SERVICE_TIME) {
          server.working = null;
          this.finish(working, true);
        }
      }
      if (!server.working && server.queue.length > 0) {
        const next = server.queue.shift()!;
        next.phase = "work";
        next.t = 0;
        server.working = next;
      }
    }

    const oldest = this.time - STATS_WINDOW;
    this.finished = this.finished.filter((it) => it.at >= oldest);
  }

  stats(): Stats {
    const ok = this.finished.filter((it) => it.ok);
    const sorted = ok.map((it) => it.spent).sort((a, b) => a - b);
    const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1];
    const seconds = Math.min(this.time, STATS_WINDOW) || 1;
    return {
      throughput: (ok.length / seconds) * TIME_SCALE,
      p95: p95 === undefined ? null : (p95 / TIME_SCALE) * 1000,
      errorRate: this.finished.length
        ? 1 - ok.length / this.finished.length
        : 0,
      queued: this.servers.reduce((sum, it) => sum + it.queue.length, 0),
      up: this.servers.filter((it) => it.up).length,
    };
  }

  /** Least-loaded balancing, counting requests already on their way. */
  private route(req: Req) {
    let best = -1;
    let bestLoad = Infinity;
    this.servers.forEach((server, offset) => {
      const index = (offset + req.id) % this.servers.length;
      const candidate = this.servers[index];
      if (!candidate.up) return;
      const load = this.load(index);
      if (load < bestLoad) {
        best = index;
        bestLoad = load;
      }
    });
    if (best === -1 || bestLoad > MAX_QUEUE) {
      this.finish(req, false);
      return;
    }
    req.phase = "route";
    req.t = 0;
    req.server = best;
    this.moving.push(req);
  }

  private load(index: number) {
    const { queue, working } = this.servers[index];
    const onTheWay = this.moving.filter(
      (it) => it.phase === "route" && it.server === index,
    ).length;
    return queue.length + (working ? 1 : 0) + onTheWay;
  }

  private enqueue(req: Req) {
    req.phase = "queue";
    req.t = 0;
    this.servers[req.server].queue.push(req);
  }

  private finish(req: Req, ok: boolean) {
    this.finished.push({ at: this.time, spent: req.spent, ok });
    req.phase = ok ? "out" : "lost";
    req.t = 0;
    this.moving.push(req);
  }
}
