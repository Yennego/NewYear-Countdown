import type { WatchnightTheme } from "./types";

/**
 * Watchnight 2026 (crossing into 2027).
 *
 * TODO: replace the placeholder text below once the 2027 theme is announced,
 * then remove `draft: true`. Everything here is safe to show if it is not updated.
 */
export const theme2027: WatchnightTheme = {
  year: 2027,
  draft: true,
  name: "WATCHNIGHT", // TODO: 2027 theme name
  logo: "/logo.png", // drop the church logo at public/logo.png
  colors: {
    primary: "#D4AF37",
    fireworks: ["#D4AF37", "#FFFFFF", "#F5F5DC"],
  },
  waiting: {
    intervalSeconds: 12,
    scriptures: [
      { text: "Ebenezer — Thus far the Lord has helped us.", reference: "1 Samuel 7:12" },
      { text: "The same God who brought you through this year will carry you into the next." },
      { text: "Behold, I will do a new thing; now it shall spring forth.", reference: "Isaiah 43:19" },
      { text: "Great is Thy faithfulness; His mercies are new every morning.", reference: "Lamentations 3:22-23" },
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
    declaration: "WELCOME TO 2027",
    subtext: "", // TODO: e.g. "Our Year of ..."
    quote: "", // TODO: optional supporting line
  },
  prayer: {
    declarations: [
      "This year, we advance.",
      "We build with wisdom.",
      "We walk in favor.",
      "We will testify — to the glory of God.",
    ],
    footer: "Happy New Year — 2027", // TODO: e.g. "2027 — Our Year of ..."
  },
  messagePresets: [
    { title: "Happy New Year!", subtitle: "Welcome to 2027" },
    { title: "Let us pray" },
    { title: "Thanksgiving Offering" },
    { title: "Testimony Time" },
  ],
};
