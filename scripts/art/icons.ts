/**
 * 32×32 pixel tech-logo icons: simplified, recognisable marks drawn in each
 * brand's own colours (the only third-party marks on the site, per the brief).
 * Each icon gets a 1px dark outline so it reads on all three themes.
 */
import { Img, ascii, mix } from "./lib/img";
import { text, textWidth } from "./lib/font";

const OUT = "#14111F";
type Draw = (g: Img) => void;

function badge(bg: string, label: string, fg: string, opts: { corner?: boolean; scale?: number } = {}): Draw {
  return (g) => {
    g.rect(3, 3, 26, 26, bg);
    g.rect(3, 3, 26, 1, mix(bg, "#ffffff", 0.25));
    const s = opts.scale ?? 2;
    const w = textWidth(label, s);
    const x = opts.corner ? 28 - w - 2 : Math.round(16 - w / 2);
    const y = opts.corner ? 28 - 5 * s - 2 : Math.round(16 - (5 * s) / 2);
    text(g, label, x, y, fg, s);
  };
}

function hexagon(g: Img, cx: number, cy: number, r: number, c: string) {
  const pts: [number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 3) * k + Math.PI / 6;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  g.poly(pts, c);
}

function shield(g: Img, c: string, cHi: string) {
  g.poly(
    [
      [4, 3],
      [28, 3],
      [26, 25],
      [16, 29],
      [6, 25],
    ],
    c,
  );
  g.poly(
    [
      [16, 5],
      [26, 5],
      [24.5, 24],
      [16, 27],
    ],
    cHi,
  );
}

export const ICONS: Record<string, Draw> = {
  java: (g) => {
    // cup + saucer (blue) with two steam wisps (orange)
    const blue = "#5382A1";
    const orange = "#E76F00";
    g.rect(8, 17, 14, 8, blue);
    g.rect(9, 25, 12, 2, blue);
    g.rect(22, 18, 4, 2, blue);
    g.rect(25, 19, 2, 4, blue);
    g.rect(22, 22, 4, 2, blue);
    g.rect(5, 28, 22, 2, blue);
    g.rect(10, 18, 2, 6, mix(blue, "#fff", 0.35));
    for (const [x0, ph] of [
      [12, 0],
      [17, 1],
    ])
      for (let y = 3; y < 15; y++) {
        const x = x0 + Math.round(Math.sin((y + ph * 3) * 0.6) * 1.5);
        g.rect(x, y, 2, 1, orange);
      }
  },
  python: (g) => {
    const b = "#3776AB";
    const y = "#FFD43B";
    g.rect(9, 3, 12, 6, b);
    g.rect(4, 9, 17, 8, b);
    g.rect(4, 17, 6, 6, b);
    g.rect(10, 15, 7, 2, b);
    g.set(12, 5, "#fff");
    g.set(13, 5, "#fff");
    g.rect(11, 23, 12, 6, y);
    g.rect(11, 15, 17, 8, y);
    g.rect(22, 9, 6, 6, y);
    g.rect(15, 15, 7, 2, y);
    g.set(18, 26, "#fff");
    g.set(19, 26, "#fff");
  },
  sql: (g) => {
    const c = "#4479A1";
    const hi = "#7FA7CB";
    for (const y of [6, 14, 22]) {
      g.ellipse(16, y + 4, 11, 4, c);
      g.rect(5, y, 22, 4, c);
      g.ellipse(16, y, 11, 4, hi);
    }
    g.ellipse(16, 6, 11, 4, "#A9C8E3");
  },
  javascript: badge("#F7DF1E", "JS", "#1E1E1E", { corner: true, scale: 2 }),
  typescript: badge("#3178C6", "TS", "#FFFFFF", { corner: true, scale: 2 }),
  c: (g) => {
    hexagon(g, 16, 16, 14, "#283593");
    g.poly(
      [
        [16, 2],
        [28.1, 9],
        [28.1, 23],
        [16, 16],
      ],
      "#3949AB",
    );
    text(g, "C", 12, 11, "#FFFFFF", 2);
  },
  springboot: (g) => {
    hexagon(g, 16, 16, 14, "#6DB33F");
    g.poly(
      [
        [16, 2],
        [28.1, 9],
        [16, 16],
      ],
      mix("#6DB33F", "#fff", 0.2),
    );
    // power symbol
    g.ellipseOutline(16, 17, 7, 7, "#FFFFFF");
    g.ellipseOutline(16, 17, 6, 6, "#FFFFFF");
    g.rect(14, 8, 4, 4, "#6DB33F");
    g.rect(15, 7, 2, 10, "#FFFFFF");
  },
  springsecurity: (g) => {
    shield(g, "#5B9A2F", "#6DB33F");
    // leaf
    g.ellipse(16, 15, 6, 8, "#FFFFFF");
    g.ellipse(18, 13, 4, 6, "#6DB33F");
    g.line(12, 22, 19, 9, "#FFFFFF");
  },
  hibernate: (g) => {
    g.poly(
      [
        [16, 2],
        [29, 9],
        [29, 23],
        [16, 30],
        [3, 23],
        [3, 9],
      ],
      "#59666C",
    );
    g.poly(
      [
        [16, 2],
        [29, 9],
        [16, 16],
        [3, 9],
      ],
      "#BCAE79",
    );
    g.rect(10, 13, 3, 11, "#FFFFFF");
    g.rect(19, 13, 3, 11, "#FFFFFF");
    g.rect(13, 17, 6, 3, "#FFFFFF");
  },
  nodejs: (g) => {
    hexagon(g, 16, 16, 14, "#5FA04E");
    hexagon(g, 16, 16, 10, "#3E7A33");
    text(g, "N", 13, 11, "#FFFFFF", 2);
  },
  express: (g) => {
    g.rect(3, 6, 26, 20, "#F2F2F2");
    text(g, "EX", 7, 11, "#222222", 2);
    g.hline(5, 26, 23, "#222222");
  },
  fastapi: (g) => {
    g.circle(16, 16, 14, "#009688");
    g.poly(
      [
        [18, 5],
        [9, 18],
        [15, 18],
        [13, 27],
        [23, 13],
        [17, 13],
      ],
      "#FFFFFF",
    );
  },
  flask: (g) => {
    const c = "#2B2B2B";
    g.rect(13, 4, 6, 2, c);
    g.rect(14, 6, 4, 8, "#DADADA");
    g.poly(
      [
        [13, 14],
        [19, 14],
        [27, 27],
        [5, 27],
      ],
      "#DADADA",
    );
    g.poly(
      [
        [10, 20],
        [22, 20],
        [26, 26],
        [6, 26],
      ],
      "#3AA0C8",
    );
    g.set(13, 23, "#FFFFFF");
    g.set(17, 22, "#FFFFFF");
  },
  rest: (g) => {
    g.rect(3, 5, 26, 22, "#2E3A59");
    g.rect(7, 11, 16, 2, "#FFB648");
    g.poly(
      [
        [22, 8],
        [27, 12],
        [22, 16],
      ],
      "#FFB648",
    );
    g.rect(9, 19, 16, 2, "#35E3F2");
    g.poly(
      [
        [10, 16],
        [5, 20],
        [10, 24],
      ],
      "#35E3F2",
    );
  },
  jwt: (g) => {
    const cols = ["#FB015B", "#D63AFF", "#00B9F1", "#00F2E6", "#FB015B", "#D63AFF", "#00B9F1", "#00F2E6"];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      g.line(16 + Math.cos(a) * 4, 16 + Math.sin(a) * 4, 16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13, cols[k]);
      g.line(17 + Math.cos(a) * 4, 16 + Math.sin(a) * 4, 17 + Math.cos(a) * 13, 16 + Math.sin(a) * 13, cols[k]);
    }
    g.circle(16, 16, 3, "#FFFFFF");
  },
  react: (g) => {
    const c = "#61DAFB";
    g.circle(16, 16, 15, "#20232A");
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      for (let t = 0; t < Math.PI * 2; t += 0.04) {
        const x = Math.cos(t) * 13;
        const y = Math.sin(t) * 5;
        g.set(
          Math.round(16 + x * Math.cos(a) - y * Math.sin(a)),
          Math.round(16 + x * Math.sin(a) + y * Math.cos(a)),
          c,
        );
      }
    }
    g.circle(16, 16, 2.6, c);
  },
  html5: (g) => {
    shield(g, "#E34F26", "#EF652A");
    text(g, "5", 12, 10, "#FFFFFF", 2);
  },
  css3: (g) => {
    shield(g, "#1572B6", "#33A9DC");
    text(g, "3", 12, 10, "#FFFFFF", 2);
  },
  postgresql: (g) =>
    g.blit(
      ascii(
        [
          "................................",
          "................................",
          "........bbbbbbbbbbbbbbb.........",
          "......bbBBBBBBBBBBBBBBBbb.......",
          ".....bBBBBBBBBBBBBBBBBBBBb......",
          "....bBBBBBBBBBBBBBBBBBBBBBb.....",
          "....bBBBBwwBBBBBBBBBBBBBBBb.....",
          "...bBBBBwkkwBBBBBBBBBBBBBBBb....",
          "...bBBBBwkkwBBBBBBBBBBBBBBBb....",
          "...bBBBBBwwBBBBBBBBBBBBBBBBb....",
          "...bBBBBBBBBBBBBBBBBBBBBBBBb....",
          "...bBBBBBBBBBBBBBBBBBBBBBBBb....",
          "....bBBBBBBBBBBBBBBBBBBBBBBb....",
          "....bBBBbBBBBBBBBBBBBBBBBBb.....",
          "....bBBBbbBBBBBBBBBBBBBBBb......",
          "....bBBBb.bBBBBBBBBBBBBBb.......",
          "....bBBBb..bbBBBBBBBBBbb........",
          "....bBBBb....bbbbbbbbb..........",
          "....bBBBb...........bBb.........",
          "....bBBBb..........bBBb.........",
          "....bBBBb.........bBBb..........",
          "....bBBBb.........bBBb..........",
          "....bBBBBb........bBBb..........",
          ".....bBBBBb.......bBBBb.........",
          "......bbbb.........bbb..........",
          "................................",
          "................................",
          "................................",
          "................................",
          "................................",
          "................................",
          "................................",
        ],
        { b: "#1F3F66", B: "#336791", w: "#FFFFFF", k: "#1F3F66" },
      ),
      0,
      3,
    ),
  mysql: (g) => {
    // dolphin arc (blue) + orange accent
    const b = "#00758F";
    for (let t = 0; t <= 1; t += 0.01) {
      const x = 5 + t * 22;
      const y = 22 - Math.sin(t * Math.PI) * 14;
      g.rect(Math.round(x), Math.round(y), 2, 5 - Math.round(Math.abs(t - 0.45) * 4), b);
    }
    g.poly(
      [
        [24, 14],
        [29, 10],
        [27, 17],
      ],
      b,
    );
    g.poly(
      [
        [12, 12],
        [16, 6],
        [17, 12],
      ],
      b,
    );
    g.set(9, 15, "#FFFFFF");
    g.rect(5, 26, 22, 2, "#F29111");
  },
  mongodb: (g) => {
    g.poly(
      [
        [16, 2],
        [24, 14],
        [16, 27],
        [8, 14],
      ],
      "#47A248",
    );
    g.poly(
      [
        [16, 2],
        [24, 14],
        [16, 27],
      ],
      "#3F9142",
    );
    g.vline(16, 6, 30, "#B8C4C2");
    g.vline(15, 26, 30, "#B8C4C2");
  },
  redis: (g) => {
    const r = "#DC382D";
    const d = "#A41E11";
    for (const y of [18, 12, 6]) {
      g.poly(
        [
          [16, y],
          [28, y + 4],
          [16, y + 8],
          [4, y + 4],
        ],
        r,
      );
      g.rect(4, y + 4, 24, 2, d);
      g.poly(
        [
          [4, y + 6],
          [16, y + 10],
          [28, y + 6],
          [28, y + 4],
          [16, y + 8],
          [4, y + 4],
        ],
        d,
      );
    }
    g.set(16, 9, "#FFFFFF");
    g.set(15, 10, "#FFFFFF");
    g.set(17, 10, "#FFFFFF");
    g.set(16, 11, "#FFFFFF");
  },
  aws: (g) => {
    g.rect(2, 6, 28, 20, "#232F3E");
    text(g, "AWS", 5, 8, "#FFFFFF", 2);
    // smile arrow
    for (let x = 6; x <= 24; x++) g.set(x, 20 + Math.round(Math.sin(((x - 6) / 18) * Math.PI) * 2), "#FF9900");
    for (let x = 6; x <= 24; x++) g.set(x, 21 + Math.round(Math.sin(((x - 6) / 18) * Math.PI) * 2), "#FF9900");
    g.poly(
      [
        [22, 19],
        [27, 19],
        [26, 23],
      ],
      "#FF9900",
    );
  },
  docker: (g) => {
    const b = "#2496ED";
    // whale body
    g.poly(
      [
        [3, 16],
        [28, 16],
        [27, 19],
        [22, 25],
        [12, 27],
        [5, 23],
      ],
      b,
    );
    g.set(9, 20, "#FFFFFF");
    g.poly(
      [
        [26, 16],
        [30, 12],
        [29, 16],
      ],
      b,
    );
    // containers
    for (const [x, y] of [
      [6, 12],
      [10, 12],
      [14, 12],
      [18, 12],
      [10, 8],
      [14, 8],
      [14, 4],
    ]) {
      g.rect(x, y, 3, 3, b);
      g.set(x, y, mix(b, "#fff", 0.4));
    }
  },
  git: (g) => {
    g.poly(
      [
        [16, 2],
        [30, 16],
        [16, 30],
        [2, 16],
      ],
      "#F05032",
    );
    g.line(12, 9, 12, 22, "#FFFFFF");
    g.line(13, 9, 13, 22, "#FFFFFF");
    g.line(12, 12, 20, 18, "#FFFFFF");
    g.line(13, 12, 21, 18, "#FFFFFF");
    g.circle(12.5, 22, 2.5, "#FFFFFF");
    g.circle(20.5, 18, 2.5, "#FFFFFF");
    g.circle(12.5, 9, 2.5, "#FFFFFF");
  },
  github: (g) => {
    g.circle(16, 16, 14, "#181717");
    // simplified cat-head silhouette
    g.ellipse(16, 15, 7, 6, "#FFFFFF");
    g.poly(
      [
        [9, 13],
        [10, 6],
        [13, 10],
      ],
      "#FFFFFF",
    );
    g.poly(
      [
        [23, 13],
        [22, 6],
        [19, 10],
      ],
      "#FFFFFF",
    );
    g.rect(13, 20, 6, 7, "#FFFFFF");
    g.rect(9, 22, 3, 1, "#FFFFFF");
  },
  postman: (g) => {
    g.circle(16, 16, 14, "#FF6C37");
    g.ellipseOutline(16, 16, 9, 9, "#FFFFFF");
    g.circle(21, 11, 3.2, "#FFFFFF");
    g.line(10, 22, 19, 13, "#FFFFFF");
  },
  cicd: (g) => {
    // infinity loop: build (cyan) → deploy (magenta)
    for (let t = 0; t < Math.PI * 2; t += 0.02) {
      const s = Math.sin(t);
      const x = 16 + (12 * Math.cos(t)) / (1 + s * s);
      const y = 16 + (12 * Math.sin(t) * Math.cos(t)) / (1 + s * s);
      const c = Math.cos(t) > 0 ? "#FF3EA5" : "#35A0D0";
      g.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, c);
    }
    g.poly(
      [
        [26, 10],
        [30, 13],
        [25, 14],
      ],
      "#FF3EA5",
    );
  },
  pandas: (g) => {
    const ink = "#150458";
    g.rect(8, 3, 4, 26, ink);
    g.rect(20, 3, 4, 26, ink);
    g.rect(14, 8, 4, 5, "#FFCA00");
    g.rect(14, 15, 4, 4, ink);
    g.rect(14, 21, 4, 5, "#E70488");
  },
  numpy: (g) => {
    // isometric cube faces
    g.poly(
      [
        [16, 3],
        [28, 9],
        [16, 15],
        [4, 9],
      ],
      "#4DABCF",
    );
    g.poly(
      [
        [4, 9],
        [16, 15],
        [16, 29],
        [4, 23],
      ],
      "#4D77CF",
    );
    g.poly(
      [
        [16, 15],
        [28, 9],
        [28, 23],
        [16, 29],
      ],
      "#4DABCF",
    );
    g.line(16, 15, 16, 29, "#FFFFFF");
  },
  sklearn: (g) => {
    g.circle(12, 18, 9, "#F7931E");
    g.circle(21, 13, 8, "#3499CD");
    g.circle(17, 16, 3, mix("#F7931E", "#3499CD", 0.5));
    text(g, "SK", 9, 23, "#FFFFFF", 1);
  },
  tensorflow: (g) => {
    const o = "#FF6F00";
    const l = "#FFA800";
    g.poly(
      [
        [15, 2],
        [15, 30],
        [11, 28],
        [11, 13],
        [4, 17],
        [4, 12],
      ],
      o,
    );
    g.poly(
      [
        [17, 2],
        [28, 8],
        [28, 13],
        [21, 9],
        [21, 13],
        [26, 16],
        [26, 20],
        [21, 17],
        [21, 28],
        [17, 30],
      ],
      l,
    );
  },
  pytorch: (g) => {
    const c = "#EE4C2C";
    for (let t = 0.75; t < 2 * Math.PI + 0.4; t += 0.02) {
      const x = 16 + Math.cos(t) * 10;
      const y = 18 + Math.sin(t) * 10;
      g.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, c);
    }
    g.poly(
      [
        [16, 2],
        [21, 8],
        [16, 13],
      ],
      c,
    );
    g.circle(22, 11, 1.6, c);
  },
  rag: (g) => {
    // document + magnifier
    g.rect(4, 3, 16, 22, "#F4F0E8");
    g.poly(
      [
        [16, 3],
        [20, 7],
        [16, 7],
      ],
      "#C9C3B6",
    );
    for (const y of [9, 12, 15, 18]) g.hline(7, 16, y, "#6E6A80");
    g.ellipseOutline(21, 20, 6, 6, "#35A0D0");
    g.ellipseOutline(21, 20, 5, 5, "#35A0D0");
    g.circle(21, 20, 4, "#BEE6F5A0");
    g.line(25, 24, 29, 28, "#35A0D0");
    g.line(26, 24, 30, 28, "#35A0D0");
  },
};

export function renderIcon(key: string): Img {
  const g = new Img(32, 32);
  ICONS[key](g);
  return g.outline(OUT);
}
