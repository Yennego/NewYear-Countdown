import type { WatchnightTheme } from "./types";

/** Watchnight 2025 (crossing into 2026) — archived as it was used on the night. */
export const theme2026: WatchnightTheme = {
  year: 2026,
  name: "CROSSING OVER",
  logo: "/lcc-logo.jpg", // Lakpazee Community Church
  logoPlate: true,
  colors: {
    primary: "#D4AF37",
    fireworks: ["#D4AF37", "#FFFFFF", "#F5F5DC"],
  },
  waiting: {
    segments: [
      {
        id: "crossing-over",
        title: "Crossing Over",
        subtitle: "From one year into another by the grace of God",
        slides: [
          { kind: "scripture", text: "Ebenezer — Thus far the Lord has helped us.", reference: "1 Samuel 7:12" },
          { kind: "declaration", text: "The same God who brought you through this year will carry you into the next." },
          { kind: "scripture", text: "Behold, I will do a new thing; now it shall spring forth.", reference: "Isaiah 43:19" },
          { kind: "declaration", text: "We are standing on the threshold of a new season." },
        ],
      },
    ],
  },
  awakening: {
    label: "Counting Down to a New Beginning",
  },
  sacred: {
    caption: "Seconds to Destiny",
    words: {
      10: "FAITH",
      9: "HOPE",
      8: "GRACE",
      7: "MERCY",
      6: "FAVOR",
      5: "POWER",
      4: "JOY",
      3: "PEACE",
      2: "THANKSGIVING",
      1: "PRAISE",
    },
  },
  midnight: {
    declaration: "WELCOME TO 2026",
    subtext: "Our Year of SUPERNATURAL RECOVERY",
    quote: "What took years will happen in moments.",
  },
  prayer: {
    declarations: [
      { text: "This year, we advance." },
      { text: "We build with wisdom." },
      { text: "We walk in favor." },
      { text: "We will testify — to the glory of God." },
    ],
    footer: "2026 — Our Year of Supernatural Recovery",
  },
};
