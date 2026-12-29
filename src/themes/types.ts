export interface Scripture {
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
  /** Theme name shown in the watermark, e.g. "CROSSING OVER". */
  name: string;
  /** Set to true while the text is still placeholder; the control console shows a warning. */
  draft?: boolean;
  /** Path to a logo inside /public (e.g. "/logo.png"). Falls back to the theme name if missing. */
  logo?: string;
  colors: {
    /** Main accent (gold). Used for text accents, rings and fireworks. */
    primary: string;
    /** Secondary firework / highlight colours. */
    fireworks: string[];
  };
  waiting: {
    scriptures: Scripture[];
    /** Seconds each scripture stays on screen. */
    intervalSeconds: number;
  };
  awakening: {
    label: string;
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
    /** Text the midnight fireworks gather into before the declaration. Defaults to the year; false to skip. */
    formationText?: string | false;
  };
  prayer: {
    declarations: string[];
    footer: string;
  };
  /** One-click presets in the control console's message panel. */
  messagePresets?: { title: string; subtitle?: string }[];
}
