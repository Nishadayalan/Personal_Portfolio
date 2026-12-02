/**
 * Generates all placeholder pixel art into public/assets (and the favicon/OG
 * files into src/app). Deterministic: same input → same PNGs.
 * Usage: npm run art            (add --preview to also write a contact sheet)
 *
 * Final art can replace any PNG at the same path/size without code changes;
 * see docs/ART_SPEC.md for every asset's size, frames and palette.
 */
import { writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Img, strip } from "./lib/img";
import { PAL, THEMES } from "./palettes";
import * as BG from "./backgrounds";
import * as PR from "./props";
import * as SH from "./shrine";
import { idleFrames, waveFrames, portrait } from "./avatar";
import { petIdle } from "./pet";
import { ICONS, renderIcon } from "./icons";
import { icon32, appleIcon, ico, ogCard, cursors } from "./meta";

const ROOT = process.cwd();
const PUB = join(ROOT, "public", "assets");
const APP = join(ROOT, "src", "app");
const written: { path: string; img: Img }[] = [];
const save = (rel: string, img: Img) => {
  const path = join(PUB, rel);
  img.save(path);
  written.push({ path: rel, img });
};

for (const theme of THEMES) {
  const p = PAL[theme];
  const d = `read/${theme}`;
  save(`${d}/sky.png`, BG.sky(p, theme));
  save(`${d}/celestial.png`, BG.celestial(p, theme));
  save(`${d}/far.png`, BG.far(p, theme));
  save(`${d}/mid.png`, BG.mid(p, theme));
  save(`${d}/ground.png`, BG.ground(p, theme));
  save(`${d}/platform.png`, BG.platform(p));
  save(`${d}/noren.png`, BG.noren(p, theme));
  save(`${d}/station.png`, PR.station(p, theme));
  save(`${d}/train.png`, PR.train(p, theme));
  save(`${d}/ramenya.png`, PR.ramenya(p, theme));
  save(`${d}/arcade.png`, PR.arcade(p, theme));
  save(`${d}/techshop.png`, PR.techshop(p, theme));
  save(`${d}/torii.png`, PR.torii(p, theme));
  save(`${d}/ema.png`, PR.emaBoard(p));
  save(`${d}/postbox.png`, PR.postbox(p));
  save(`${d}/shrine-far.png`, SH.shrineFar(p, theme));
  save(`${d}/shrine-mid.png`, SH.shrineMid(p, theme));
  save(`${d}/shrine-ground.png`, SH.shrineGround(p, theme));
  save(`${d}/torii-gate.png`, SH.toriiGate(p, theme));
}

save("sprites/avatar-idle.png", strip(idleFrames()));
save("sprites/avatar-wave.png", strip(waveFrames()));
save("sprites/pet-idle.png", petIdle());
save("sprites/portrait.png", portrait());

for (const key of Object.keys(ICONS)) save(`icons/${key}.png`, renderIcon(key));

const cur = cursors();
save("ui/cursor.png", cur.arrow);
save("ui/cursor-hand.png", cur.hand);

// favicon set + OG card (Next.js file conventions in src/app)
mkdirSync(APP, { recursive: true });
const i32 = icon32();
icon32().save(join(APP, "icon.png"));
appleIcon().save(join(APP, "apple-icon.png"));
if (existsSync(join(APP, "favicon.ico"))) rmSync(join(APP, "favicon.ico"));
writeFileSync(join(APP, "favicon.ico"), ico([i32]));
const og = ogCard();
og.save(join(APP, "opengraph-image.png"));
og.save(join(APP, "twitter-image.png"));

console.log(`wrote ${written.length} assets to public/assets + favicon/OG to src/app`);

// Optional contact sheet for reviewing the art (not shipped)
if (process.argv.includes("--preview")) {
  const out = process.argv[process.argv.indexOf("--preview") + 1] ?? join(ROOT, ".art-preview");
  mkdirSync(out, { recursive: true });
  for (const { path, img } of written) {
    const s = img.w <= 64 ? 4 : img.w <= 200 ? 3 : 2;
    img.scaled(s).save(join(out, path.replace(/\//g, "__")));
  }
  console.log(`preview → ${out}`);
}
