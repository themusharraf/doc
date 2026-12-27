export const TABLES = [1, 2, 3, 4, 5, 6];

/** What the club looked like before the fix: five lamps stuck on, the sixth dark. */
export const STUCK = [1, 2, 3, 4, 5];

export type Relay = {
  /** Whether the port was opened with DTR and RTS up. */
  heard: boolean;
  /** Tables whose lamp is on. */
  lit: number[];
  /** The last command and whether the lamp obeyed. */
  last?: { bytes: number[]; table: number; on: boolean; obeyed: boolean };
};

/** The four bytes the Arduino understands. */
export const frame = (table: number, on: boolean) => [0xaa, on ? 0x01 : 0x02, table, 0x55];

/** Asks for the opposite of what the lamp does now. The write itself always succeeds. */
export function press(relay: Relay, table: number): Relay {
  const on = !relay.lit.includes(table);
  const last = { bytes: frame(table, on), table, on, obeyed: relay.heard };
  if (!relay.heard) return { ...relay, last };
  const others = relay.lit.filter((it) => it !== table);
  return { ...relay, lit: on ? [...others, table].sort() : others, last };
}

export const hex = (value: number, digits = 2) => value.toString(16).toUpperCase().padStart(digits, "0");

/** Flags of the Windows DCB structure that matter here. */
export const FLAGS = { binary: 0x0001, dtr: 0x0010, rts: 0x1000 };
export const BEFORE = FLAGS.binary;
export const AFTER = FLAGS.binary | FLAGS.dtr | FLAGS.rts;

/** Sixteen bits, the highest first. */
export const bits = (value: number) => Array.from({ length: 16 }, (_, i) => (value >> (15 - i)) & 1);
