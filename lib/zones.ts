import type { Tone } from "./systems";

/** Colour of a part of the system; the live diagrams and the cards use the same one. */
export const ZONES = {
  network: "#00d9ff",
  software: "#4a86ff",
  hardware: "#ffb454",
  ai: "#8f74ff",
} as const;
export type Zone = keyof typeof ZONES;

/** Linear light for the shaders; values above 1 glow. */
export type Light = [r: number, g: number, b: number];

const STRENGTH = 1.7;
/** An answer needs a colour that differs from the request, a failure is always red. */
const REPLY: Record<Zone, Zone> = { network: "ai", software: "network", hardware: "network", ai: "network" };
const FAIL: Light = [1.9, 0.16, 0.08];

const light = (hex: string) =>
  [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2 * STRENGTH) as Light;
const LIGHTS = Object.fromEntries(Object.entries(ZONES).map(([zone, hex]) => [zone, light(hex)])) as Record<Zone, Light>;

export function toneLight(tone: Tone, zone: Zone): Light {
  return tone === "fail" ? FAIL : LIGHTS[tone === "reply" ? REPLY[zone] : zone];
}

export const mixLight = (a: Light, b: Light, share: number) =>
  a.map((it, i) => it + (b[i] - it) * share) as Light;
