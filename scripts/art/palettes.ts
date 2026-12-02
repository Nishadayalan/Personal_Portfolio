/**
 * Art palettes per theme. Derived from the reference masters (docs/palettes.json):
 * day ← 01/02/03/04, evening ← 06/07/08, night ← 10/11/12.
 * Keep each theme ≤ ~40 colours so the art reads as one cohesive palette.
 */
export type Theme = "day" | "evening" | "night";
export const THEMES: Theme[] = ["day", "evening", "night"];

export interface Pal {
  sky: string[]; // top → horizon
  cloud: string;
  cloudShade: string;
  cloudDeep: string;
  star: string | null;
  far: string; // distant skyline
  farShade: string;
  farWin: string[]; // lit window colours on the far skyline
  mountain: string;
  mountainRim: string;
  snow: string;
  haze: string; // mixed into mid layer for depth
  wall: string;
  wallShade: string;
  plaster: string;
  wood: string;
  woodDark: string;
  woodHi: string;
  roof: string;
  roofHi: string;
  roofDark: string;
  win: string; // unlit / sky-reflecting window
  winLit: string;
  winLit2: string;
  lantern: string;
  lanternHi: string;
  lanternOn: boolean;
  neonA: string;
  neonB: string;
  neonOn: boolean;
  sakura: string;
  sakuraShade: string;
  sakuraHi: string;
  leaf: string;
  leafDark: string;
  leafHi: string;
  trunk: string;
  pave: string;
  paveShade: string;
  paveHi: string;
  curb: string;
  road: string;
  roadLine: string;
  wet: string | null; // reflection tint on the road (night)
  outline: string;
  vermilion: string;
  vermilionShade: string;
  vermilionHi: string;
  metal: string;
  metalShade: string;
  shadow: string; // translucent ground shadow
  light: string; // translucent light pool colour
  ink: string;
  paper: string;
}

export const PAL: Record<Theme, Pal> = {
  day: {
    sky: ["#5DB8E6", "#6CC4EC", "#8ED6F5", "#A6DDF2", "#B7E5F1", "#D0ECF2"],
    cloud: "#F8F7FC",
    cloudShade: "#D3E3F0",
    cloudDeep: "#A9C3DD",
    star: null,
    far: "#9CC3D8",
    farShade: "#80A9C2",
    farWin: ["#C4E1EE"],
    mountain: "#A6C6DA",
    mountainRim: "#C9DFEA",
    snow: "#F4F7FB",
    haze: "#B7E5F1",
    wall: "#EDE3D2",
    wallShade: "#CDBBA3",
    plaster: "#F8F2E6",
    wood: "#7A4530",
    woodDark: "#4A2619",
    woodHi: "#A0654A",
    roof: "#42536A",
    roofHi: "#61818F",
    roofDark: "#28344A",
    win: "#9ED3E8",
    winLit: "#C8EAF5",
    winLit2: "#FFFFFF",
    lantern: "#E2463A",
    lanternHi: "#F58A6E",
    lanternOn: false,
    neonA: "#E87AA0",
    neonB: "#5DB8E6",
    neonOn: false,
    sakura: "#F6A9C4",
    sakuraShade: "#DE86AC",
    sakuraHi: "#FFD6E5",
    leaf: "#4E8F4A",
    leafDark: "#2F6236",
    leafHi: "#86BE5E",
    trunk: "#4A3036",
    pave: "#DCCFBB",
    paveShade: "#BFAE95",
    paveHi: "#EEE4D3",
    curb: "#9C9390",
    road: "#62668A",
    roadLine: "#E9E6EE",
    wet: null,
    outline: "#1B2737",
    vermilion: "#E2463A",
    vermilionShade: "#A8302A",
    vermilionHi: "#F57A5E",
    metal: "#8E9AA8",
    metalShade: "#5D6878",
    shadow: "#1B273740",
    light: "#FFFFFF00",
    ink: "#1B2737",
    paper: "#FFF8EE",
  },
  evening: {
    sky: ["#2E2847", "#4A3460", "#7A4468", "#B5545E", "#E0795A", "#F6A467", "#FAD1A0"],
    cloud: "#F6A467",
    cloudShade: "#B9607A",
    cloudDeep: "#6E4A6E",
    star: null,
    far: "#4A3A5C",
    farShade: "#362B48",
    farWin: ["#FBAA62"],
    mountain: "#5E4A6E",
    mountainRim: "#E08A6A",
    snow: "#F6C9B0",
    haze: "#8D5A70",
    wall: "#5E4E62",
    wallShade: "#3E3348",
    plaster: "#7A6578",
    wood: "#5A2E24",
    woodDark: "#2E1A1C",
    woodHi: "#8A4A36",
    roof: "#2A2333",
    roofHi: "#7A5A72",
    roofDark: "#17131E",
    win: "#3E3348",
    winLit: "#FBAA62",
    winLit2: "#FADDB7",
    lantern: "#FF8A3D",
    lanternHi: "#FFD08A",
    lanternOn: true,
    neonA: "#FF7AB0",
    neonB: "#FFB648",
    neonOn: true,
    sakura: "#E895B2",
    sakuraShade: "#B8668E",
    sakuraHi: "#FFC6C6",
    leaf: "#4A5E48",
    leafDark: "#2E3A34",
    leafHi: "#7A7A50",
    trunk: "#2E1A22",
    pave: "#8D6A7B",
    paveShade: "#6E5068",
    paveHi: "#C08A7E",
    curb: "#4A3A50",
    road: "#3A3045",
    roadLine: "#C08A7E",
    wet: null,
    outline: "#0D0A12",
    vermilion: "#C24A3A",
    vermilionShade: "#7E2A26",
    vermilionHi: "#F07A5A",
    metal: "#6E6078",
    metalShade: "#463A52",
    shadow: "#0D0A1260",
    light: "#FFB64850",
    ink: "#27232E",
    paper: "#FADDB7",
  },
  night: {
    sky: ["#070417", "#0C0D24", "#141733", "#1B2242", "#2A2E5B", "#3A3F74"],
    cloud: "#494D81",
    cloudShade: "#2E325F",
    cloudDeep: "#202647",
    star: "#FFF1C9",
    far: "#161A3A",
    farShade: "#0F1230",
    farWin: ["#FFB648", "#35E3F2", "#FF3EA5", "#FFF1C9"],
    mountain: "#232A52",
    mountainRim: "#494D81",
    snow: "#8A8FC0",
    haze: "#1B2242",
    wall: "#232650",
    wallShade: "#161838",
    plaster: "#2E325F",
    wood: "#3A1E24",
    woodDark: "#1C0E14",
    woodHi: "#5A3036",
    roof: "#0E0F28",
    roofHi: "#3A3F74",
    roofDark: "#07081A",
    win: "#1B1E40",
    winLit: "#FFB648",
    winLit2: "#FFE3A8",
    lantern: "#FF5A3D",
    lanternHi: "#FFC08A",
    lanternOn: true,
    neonA: "#FF3EA5",
    neonB: "#35E3F2",
    neonOn: true,
    sakura: "#A0628E",
    sakuraShade: "#6E3E6A",
    sakuraHi: "#D08AB0",
    leaf: "#1E3A3A",
    leafDark: "#122428",
    leafHi: "#2E5450",
    trunk: "#140C18",
    pave: "#2B2741",
    paveShade: "#1E1B30",
    paveHi: "#3E3A5C",
    curb: "#16142A",
    road: "#181830",
    roadLine: "#494D81",
    wet: "#35E3F2",
    outline: "#05030F",
    vermilion: "#B23A30",
    vermilionShade: "#6E1E1E",
    vermilionHi: "#E0604A",
    metal: "#3A3F74",
    metalShade: "#232650",
    shadow: "#00000070",
    light: "#FFB64840",
    ink: "#0D0A1F",
    paper: "#FFF1C9",
  },
};
