/** Skips every second frame of a 120 Hz screen; 60 and 90 Hz screens draw them all. */
const SHORTEST = 10;
/** A little less than two frames of a 60 Hz screen. */
const RELAXED = 30;
const SLOW_FRAME = 1000 / 45;
/** Longer gaps come from a busy or hidden tab, not from the scene. */
const PAUSE = 250;
const PATIENCE = 15;

/**
 * Frame budget of a scene. When frames keep coming late, `lighten` lowers the quality by one step
 * and says whether there was anything to lower. After the last step the scene runs at 30 frames.
 */
export function createPace(lighten: () => boolean) {
  let last = 0;
  let late = 0;
  let shortest = SHORTEST;
  return {
    start(now: number) {
      last = now;
    },
    /** Milliseconds since the last drawn frame, or 0 when this frame must be skipped. */
    step(now: number) {
      const elapsed = now - last;
      if (elapsed < shortest) return 0;
      last = now;
      if (shortest === RELAXED) return elapsed;
      late = elapsed > SLOW_FRAME && elapsed < PAUSE ? late + 1 : Math.max(0, late - 1);
      if (late > PATIENCE) {
        late = 0;
        if (!lighten()) shortest = RELAXED;
      }
      return elapsed;
    },
  };
}
