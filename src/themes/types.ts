export interface Scripture {
  text: string;
  reference?: string;
}

/** One screen of the Waiting Room programme. */
export type Slide =
  | { kind: "scripture"; text: string; reference?: string }
  | { kind: "declaration"; text: string; reference?: string }
  | { kind: "question"; text: string }
  | { kind: "fact"; text: string; reference?: string };

/** A section of the programme (e.g. Thanksgiving), opened by a title card. */
export interface Segment {
  id: string;
  title: string;
  subtitle?: string;
  slides: Slide[];
}

export interface Declaration {
  text: string;
  reference?: string;
}

/**
 * Everything that changes from one Watchnight to the next.
 * Add a new file per year (e.g. 2028.ts) and point themes/index.ts at it.
 */
export interface WatchnightTheme {
  /** The year being entered at midnight, e.g. 2027. The countdown targets Jan 1 of this year. */
  year: number;
  /** Theme name shown in the watermark, e.g. "CROSSING OVER". Leave empty to show only the logo and year. */
  name: string;
  /** Set to true while the text is still placeholder; the control console shows a warning. */
  draft?: boolean;
  /** Path to a logo inside /public (e.g. "/logo.png"). Falls back to the theme name if missing. */
  logo?: string;
  /** Show the logo on a small white rounded plate (for logos designed on a white background). */
  logoPlate?: boolean;
  colors: {
    /** Main accent (gold). Used for text accents, rings and fireworks. */
    primary: string;
    /** Secondary firework / highlight colours. */
    fireworks: string[];
  };
  waiting: {
    /** Played in order (each opened by a title card), then repeated. */
    segments: Segment[];
  };
  awakening: {
    label: string;
    /** Scripture shown under the countdown during each of the final minutes (10 … 1). */
    finalMinutes?: Record<number, Scripture>;
  };
  sacred: {
    caption: string;
    /** Word revealed on each of the final seconds. */
    words: Record<number, string>;
  };
  midnight: {
    declaration: string;
    subtext?: string;
    quote?: string;
    quoteReference?: string;
    /** Text the midnight fireworks gather into before the declaration. Defaults to the year; false to skip. */
    formationText?: string | false;
  };
  prayer: {
    declarations: Declaration[];
    footer: string;
  };
  /** One-click presets in the control console's message panel. */
  messagePresets?: { title: string; subtitle?: string }[];
}
