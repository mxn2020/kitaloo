/** One value for both modes, or one for each. From a single colour the other mode is worked out. */
export type Pair = string | { light: string; dark: string };

/** Which drawing a part uses when its own `look` is not given. */
export interface PartLooks {
  /** solid: filled · plate: thick like a key, goes down when pressed · line: an outline · text: only an underline */
  button?: "solid" | "plate" | "line" | "text";
  /** box: a frame · fill: a quiet area · line: only a line to write on */
  field?: "box" | "fill" | "line";
  /** line: underlined · box: a tray · folder: real tabs on the sheet below */
  tabs?: "line" | "box" | "folder";
  /** box: framed paper · fill: a quiet area · bare: no box, a rule above */
  card?: "box" | "fill" | "bare";
  /** lines: rules between rows · grid: every cell · zebra: every second row · cards: each row its own sheet */
  table?: "lines" | "grid" | "zebra" | "cards";
  /** lines: rules between things · cards: each its own sheet · plain: only room between them */
  list?: "lines" | "cards" | "plain";
  badge?: "tint" | "line" | "solid";
  /** side: wide side bar · rail: narrow icons · top: one bar above · page: a centred column, the places under the title */
  frame?: "side" | "rail" | "top" | "page";
  /** plain: on the ground · band: a block of colour · centre: in the middle with much air */
  head?: "plain" | "band" | "centre";
}

/** Everything a look is made of. Only `name`, `colour.accent` and `colour.ground` are needed. */
export interface Theme {
  name: string;
  colour: {
    /** The colour of the main action. Any colour is allowed: the engine keeps it readable. */
    accent: Pair;
    /** What the page lies on. */
    ground: Pair;
    /** Cards, fields and windows. Default: a step lighter than the ground. */
    paper?: Pair;
    /** Writing. Default: nearly black or white with a breath of the ground's hue. */
    ink?: Pair;
    good?: Pair;
    warn?: Pair;
    bad?: Pair;
  };
  type?: {
    /** A font stack. Kitaloo brings no font files; the app loads its own. */
    body?: string;
    head?: string;
    mono?: string;
    /** Pixels of normal text. Default 16. */
    size?: number;
    /** How much each heading grows over the one below. Default 1.2. */
    scale?: number;
    weight?: number;
    strong?: number;
    headWeight?: number;
    /** Letter spacing of headings in em. */
    headTrack?: number;
    /** Width of the heading letters in percent, for variable fonts with a width. */
    headWidth?: number;
    /** Line height of normal text. Default 1.5. */
    line?: number;
    /** Small words above and beside things: field names, heads of tables, marks. Default plain. */
    labels?: "plain" | "caps" | "italic";
  };
  shape?: {
    /** Corner of buttons and fields in pixels; 999 makes pills. */
    corner?: number;
    /** Corner of cards and windows. Default: from `corner`. */
    cornerBox?: number;
    /** Width of borders in pixels. */
    border?: number;
    borderStyle?: "solid" | "dashed" | "dotted" | "double";
    /** quiet: barely there · clear: plainly seen · ink: in the colour of the writing */
    lines?: "quiet" | "clear" | "ink";
    /** Width of icon strokes, 1 to 3. */
    icon?: number;
    iconEnds?: "round" | "square";
  };
  space?: {
    /** Pixels of one step; all gaps are multiples. 3 is tight, 4 normal, 5 airy. */
    unit?: number;
    /** Height of buttons and fields in pixels. Fingers always get 44. */
    control?: number;
  };
  /** What is printed on the ground of the page, in a colour that never disturbs reading. Default none. */
  texture?: "none" | "grid" | "dots" | "lines";
  /** flat: nothing floats · soft: blurred shadows · hard: an offset block · plate: a thick lower edge */
  depth?: "flat" | "soft" | "hard" | "plate";
  motion?: {
    /** 1 is normal, 2 twice as fast, 0 turns movement off. */
    speed?: number;
    curve?: "calm" | "spring" | "straight";
  };
  /** The drawing each part uses by default. */
  looks?: PartLooks;
  /** Values of single parts, for instance `{"--k-button-corner": "999px"}`. They win over everything above. */
  vars?: Readonly<Record<`--k-${string}`, string>>;
}

export type Mode = "light" | "dark" | "system";
/** Names and values of CSS variables. */
export type Vars = Record<`--k-${string}`, string>;
