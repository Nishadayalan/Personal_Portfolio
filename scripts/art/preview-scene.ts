/** Dev-only: compose each theme's layers into one 480×270 scene + an icon/avatar sheet for review. */
import { join } from "node:path";
import { Img, strip } from "./lib/img";
import { PAL, THEMES } from "./palettes";
import * as BG from "./backgrounds";
import * as PR from "./props";
import * as SH from "./shrine";
import { idleFrames, waveFrames, portrait } from "./avatar";
import { ICONS, renderIcon } from "./icons";

const out = process.argv[2] ?? join(process.cwd(), ".art-preview");
for (const t of THEMES) {
  const p = PAL[t];
  const W = 480;
  const H = 270;
  const s = new Img(W, H);
  s.blit(BG.sky(p, t), 0, 0);
  s.blit(BG.celestial(p, t), 380, 30);
  s.blit(BG.far(p, t), 0, H - 28 - 150 - 12);
  s.blit(BG.mid(p, t), 0, H - 28 - 150);
  s.blit(BG.ground(p, t), 0, H - 28);
  s.blit(PR.ramenya(p, t), 4, H - 28 - 120 + 6);
  s.blit(PR.arcade(p, t), 160, H - 28 - 136 + 6);
  s.blit(PR.techshop(p, t), 332, H - 28 - 140 + 6);
  s.blit(idleFrames()[0], 136, H - 28 - 46);
  s.blit(PR.postbox(p), 446, H - 28 - 48);
  s.scaled(2).save(join(out, `scene-${t}.png`));

  const s2 = new Img(W, H);
  s2.blit(BG.sky(p, t), 0, 0);
  s2.blit(BG.far(p, t), 0, H - 40 - 150 - 12);
  s2.blit(BG.mid(p, t), 0, H - 40 - 150);
  s2.blit(BG.platform(p), 0, H - 40);
  s2.blit(PR.station(p, t), 80, H - 40 - 118);
  s2.blit(PR.train(p, t), 0, H - 40 - 30);
  s2.blit(PR.torii(p, t), 300, 10);
  s2.blit(PR.emaBoard(p), 10, 10);
  s2.blit(BG.noren(p, t), 180, 0);
  s2.scaled(2).save(join(out, `scene2-${t}.png`));

  const s3 = new Img(W, 170);
  s3.blit(BG.sky(p, t), 0, 0);
  s3.blit(SH.shrineFar(p, t).crop(200, 0, 480, 160), 0, 170 - 28 - 150 - 10);
  s3.blit(SH.shrineMid(p, t), 0, 170 - 28 - 150 + 2);
  s3.blit(SH.shrineGround(p, t), 0, 170 - 28);
  s3.blit(SH.toriiGate(p, t), 90, 170 - 28 - 128 + 6);
  s3.blit(idleFrames()[0], 250, 170 - 28 - 44);
  s3.scaled(2).save(join(out, `shrine-${t}.png`));
}
const keys = Object.keys(ICONS);
const sheet = new Img(8 * 36, Math.ceil(keys.length / 8) * 36 + 60);
sheet.rect(0, 0, sheet.w, sheet.h, "#C9C3E6");
keys.forEach((k, i) => sheet.blit(renderIcon(k), (i % 8) * 36 + 2, Math.floor(i / 8) * 36 + 2));
const y0 = Math.ceil(keys.length / 8) * 36;
sheet.blit(strip(idleFrames()), 0, y0 + 4);
sheet.blit(strip(waveFrames()).crop(0, 0, 128, 48), 130, y0 + 4);
sheet.blit(portrait().crop(0, 0, 64, 56), 262, y0 + 2);
sheet.scaled(3).save(join(out, `sheet.png`));
console.log("ok");
