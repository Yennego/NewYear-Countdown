/** Programme timing and clock settings (independent of the yearly theme). */
export const SETTINGS = {
  timing: {
    /** Countdown (Awakening) starts this many minutes before midnight. */
    awakeningMinutes: 10,
    /** The Sacred Moment covers the final N seconds. */
    sacredSeconds: 60,
    /** Midnight celebration lasts this long before moving to the Prayer screen. */
    midnightMinutes: 5,
  },
  /** Default clock correction in seconds (can be adjusted live from the console). */
  clockOffsetSeconds: 0,
  /** Waiting Room slide timing (seconds). Long text gets extra time to be read. */
  slides: {
    titleCard: 8,
    base: { scripture: 12, declaration: 10, question: 18, fact: 14 },
    /** One extra second per this many characters beyond 80… */
    charsPerExtraSecond: 15,
    /** …up to this many extra seconds. */
    maxExtra: 10,
  },
  /** A rehearsal clock switches itself off after this many real minutes. */
  rehearsalExpiryMinutes: 120,
} as const;
