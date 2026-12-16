import { extent } from "./course.js";
export const titles = [
  "Galleon crossing",
  "Ice collapse",
  "Supercell",
  "Kraken surge",
  "Shark attack",
  "Whale breach",
  "Wave tunnel",
  "Cargo spill",
  "Turtle bounce",
  "Lava rain",
  "Lightning",
  "Maelstrom",
  "Tentacle rush",
  "Dolphin pod",
];
// The marker is the exit, not the first collision. The schedule is the same on every retry.
const chart = [
  [210, 4],
  [265, 5],
  [600, 7],
  [900, 0],
  [1125, 6],
  [1350, 7],
  [1575, 8],
  [1800, 1],
  [1980, 5],
  [2160, 4],
  [2340, 9],
  [2520, 10],
  [2700, 2],
  [2850, 11],
  [3000, 12],
  [3150, 8],
  [3300, 13],
  [3450, 6],
  [3600, 3],
];
const extra = [
  [4, 5, 8],
  [7, 4, 13],
  [11, 12, 0],
  [6, 11],
  [7, 10, 8],
  [1, 8, 1],
  [5, 13, 4],
  [9, 10],
  [10, 2, 2],
  [11, 12],
  [8, 13, 11],
  [6, 8, 3],
];
const events = new Map();
function make(end, id, order) {
  const n = extent(end - 1),
    side = [1, -1, 1, -1, 1, -1, 1, -1, 1, 1, -1, 1, -1, 1][id];
  const major = id < 4 && end % 900 === 0;
  const easy = end < 300,
    bonus = id === 8 || id === 13;
  const count =
    easy || id === 13 ? 1 : major && id === 3 && end <= 3600 ? 3 : 2;
  const gap = end > 3600 ? 21 : end < 1800 ? 20 : 22;
  const last = end - (easy ? (id === 4 ? 10 : 15) : 9),
    first = last - (count - 1) * gap;
  const open =
    id === 1
      ? 0
      : major || id === 0 || id === 2 || id === 3 || id === 11
        ? side * n
        : id === 1 || id === 6
          ? 0
          : id === 5
            ? side
            : side * Math.min(n, order % 2 ? 2 : 1);
  const warn =
    first -
    (easy
      ? 25
      : Math.min(
          58,
          11.6 *
            (1 +
              Math.min(0.6, end / 6000) +
              Math.min(0.22, Math.max(0, end - 3600) / 24000)) *
            2.75,
        ));
  return {
    end,
    id,
    n,
    open,
    first,
    last,
    warn,
    major,
    bonus,
    side,
    rows: Array.from({ length: count }, (_, j) => ({
      s: first + gap * j,
      col: j === 1 && [4, 7, 9, 10, 12].includes(id) ? open - side : open,
    })),
  };
}
function chartFor(lap) {
  if (events.has(lap)) return events.get(lap);
  const list =
    lap === 0
      ? chart.map(([s, id], i) => make(s, id, i))
      : Array.from({ length: 30 }, (_, i) => {
          const local =
            [
              120, 240, 360, 480, 600, 750, 900, 1015, 1130, 1255, 1365, 1470,
              1580, 1690, 1800,
            ][i % 15] +
            Math.floor(i / 15) * 1800;
          const s = lap * 3600 + local,
            z = Math.floor((local - 1) / 300),
            options = extra[z];
          return make(
            s,
            s % 900 === 0
              ? (s / 900 - 1) % 4
              : options[
                  (i - [0, 2, 5, 7, 9, 12, 15, 17, 20, 22, 24, 27][z]) %
                    options.length
                ],
            i,
          );
        });
  if (events.size > 3) events.clear();
  events.set(lap, list);
  return list;
}
export function near(s) {
  const l = Math.floor(Math.max(0, s) / 3600);
  return chartFor(l).find((e) => e.end > s) || chartFor(l + 1)[0];
}
export function planned(a, b) {
  let e = near(Math.max(0, a - 30)),
    list = [];
  while (e.warn < b) {
    list.push(e);
    e = near(e.end);
  }
  return list;
}
export function target(e, s) {
  return (e.rows.find((r) => r.s >= s - 0.8) || e.rows.at(-1)).col;
}
export function addSet(e, emit) {
  const { n, id, open, side, rows } = e;
  for (let j = 0; j < rows.length; j++) {
    const { s, col } = rows[j],
      boss = { hazard: true, boss: true, side, seq: j, open: col };
    if ([0, 2, 3].includes(id)) {
      const type =
        id === 0
          ? j
            ? "cargo"
            : "ship"
          : id === 2
            ? "cyclone"
            : j === rows.length - 1
              ? "beast"
              : "sweep";
      if (type !== "cargo")
        emit(type, -side * 0.5, s, {
          ...boss,
          size: 2.85 * n - 0.12,
          wall: true,
        });
      else for (let k = -n; k <= n; k++) if (k !== col) emit(type, k, s, boss);
    } else if (id === 5) {
      emit("whale", -side * 0.5, s, { ...boss, wide: true, size: 2.64 });
    } else if (id === 11) {
      emit("whirl", 0, s, { ...boss, size: 2.85 * n - 1.3, maelstrom: true });
    } else if (!e.bonus) {
      for (let k = -n; k <= n; k++) {
        if (k === col) continue;
        const type = {
          1: "ice",
          4: "shark",
          6: "breaker",
          7: "cargo",
          9: "fire",
          10: "spark",
          12: "arm",
        }[id];
        emit(type, k, s, {
          ...boss,
          attack: id,
          seq: j,
          side: Math.sign(k - col),
          size: id === 6 ? 1.31 : 1.1,
        });
      }
    }
    emit(
      id === 5
        ? "whaleride"
        : id === 8
          ? "spring"
          : id === 13
            ? "pod"
            : "shell",
      col,
      s,
      { route: true },
    );
    if (j === 0)
      for (let k = 1; k <= 2; k++)
        emit("shell", col, s - 6 * k, { route: true });
  }
}
