import type { WatchnightTheme } from "./types";

/**
 * Watchnight 2026 (crossing into 2027).
 *
 * Content follows the plan in cross-over_26.md. Scripture text is King James Version
 * (references only in the plan were filled in from the KJV) — please proofread before the service.
 *
 * Year theme: "2027 is my year of SOARING TO GREATER HEIGHTS, in Jesus' name."
 * It is unveiled at midnight (the pastor brings down the banner), so it must not appear before then:
 * it shows only in midnight.subtext (after the "2027" formation), the prayer footer, and the
 * watermark from the Prayer screen on. Do not add it to Waiting Room slides.
 *
 * Still open: Repentance & Rededication uses suggested verses; replace them with the pastor's, if provided.
 */
export const theme2027: WatchnightTheme = {
  year: 2027,
  name: "Soaring to Greater Heights",
  logo: "/lcc-logo.jpg", // Lakpazee Community Church
  logoPlate: true,
  colors: {
    primary: "#D4AF37",
    fireworks: ["#D4AF37", "#FFFFFF", "#F5F5DC"],
  },

  waiting: {
    segments: [
      {
        id: "thanksgiving",
        title: "Thanksgiving",
        subtitle: "Reflecting on what God has done",
        slides: [
          { kind: "scripture", text: "Ebenezer — Thus far the Lord has helped us.", reference: "1 Samuel 7:12" },
          { kind: "scripture", text: "Bless the LORD, O my soul, and forget not all his benefits.", reference: "Psalm 103:2" },
          {
            kind: "scripture",
            text: "In every thing give thanks: for this is the will of God in Christ Jesus concerning you.",
            reference: "1 Thessalonians 5:18",
          },
          {
            kind: "scripture",
            text: "O give thanks unto the LORD, for he is good: for his mercy endureth for ever.",
            reference: "Psalm 107:1",
          },
          {
            kind: "scripture",
            text: "Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.",
            reference: "Psalm 100:4",
          },
          {
            kind: "scripture",
            text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
            reference: "Lamentations 3:22–23",
          },
        ],
      },
      {
        id: "reflection",
        title: "Reflection",
        subtitle: "Remembering the lessons and experiences of the year",
        slides: [
          { kind: "question", text: "What are you grateful to God for this year?" },
          {
            kind: "scripture",
            text: "To every thing there is a season, and a time to every purpose under the heaven.",
            reference: "Ecclesiastes 3:1",
          },
          { kind: "question", text: "What lessons has this year taught you?" },
          {
            kind: "scripture",
            text: "So teach us to number our days, that we may apply our hearts unto wisdom.",
            reference: "Psalm 90:12",
          },
          { kind: "question", text: "Have you grown spiritually this year?" },
          {
            kind: "scripture",
            text: "And he changeth the times and the seasons: he removeth kings, and setteth up kings: he giveth wisdom unto the wise, and knowledge to them that know understanding.",
            reference: "Daniel 2:21",
          },
          { kind: "question", text: "What will you do differently in your walk with God?" },
          {
            kind: "scripture",
            text: "It is not for you to know the times or the seasons, which the Father hath put in his own power.",
            reference: "Acts 1:7",
          },
        ],
      },
      {
        id: "rededication",
        title: "Repentance & Rededication",
        subtitle: "Preparing our hearts and renewing our commitment to God",
        // Suggested verses — replace with the pastor's selection when available.
        slides: [
          { kind: "question", text: "What do you need to surrender to God before entering the New Year?" },
          {
            kind: "scripture",
            text: "Create in me a clean heart, O God; and renew a right spirit within me.",
            reference: "Psalm 51:10",
          },
          {
            kind: "scripture",
            text: "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.",
            reference: "1 John 1:9",
          },
          {
            kind: "scripture",
            text: "If my people, which are called by my name, shall humble themselves, and pray, and seek my face, and turn from their wicked ways; then will I hear from heaven, and will forgive their sin, and will heal their land.",
            reference: "2 Chronicles 7:14",
          },
          {
            kind: "scripture",
            text: "I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice, holy, acceptable unto God, which is your reasonable service.",
            reference: "Romans 12:1",
          },
          {
            kind: "scripture",
            text: "And rend your heart, and not your garments, and turn unto the LORD your God: for he is gracious and merciful.",
            reference: "Joel 2:13",
          },
        ],
      },
      {
        id: "expectation",
        title: "Expectation",
        subtitle: "Building faith through God's promises for the New Year",
        slides: [
          {
            kind: "scripture",
            text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
            reference: "Isaiah 40:31",
          },
          { kind: "question", text: "What are you trusting God to do in the coming year?" },
          {
            kind: "scripture",
            text: "Behold, I will do a new thing; now it shall spring forth; shall ye not know it? I will even make a way in the wilderness, and rivers in the desert.",
            reference: "Isaiah 43:19",
          },
          { kind: "declaration", text: "I will walk by faith and not by sight.", reference: "2 Corinthians 5:7" },
          {
            kind: "scripture",
            text: "Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.",
            reference: "2 Corinthians 5:17",
          },
          { kind: "declaration", text: "The Lord will order my steps.", reference: "Psalm 37:23" },
          {
            kind: "scripture",
            text: "Forgetting those things which are behind, and reaching forth unto those things which are before, I press toward the mark for the prize of the high calling of God in Christ Jesus.",
            reference: "Philippians 3:13–14",
          },
          { kind: "declaration", text: "I am more than a conqueror through Christ.", reference: "Romans 8:37" },
          {
            kind: "scripture",
            text: "For the vision is yet for an appointed time, but at the end it shall speak, and not lie: though it tarry, wait for it; because it will surely come.",
            reference: "Habakkuk 2:3",
          },
          { kind: "declaration", text: "No weapon formed against me shall prosper.", reference: "Isaiah 54:17" },
          { kind: "scripture", text: "And he that sat upon the throne said, Behold, I make all things new.", reference: "Revelation 21:5" },
          { kind: "declaration", text: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" },
          { kind: "declaration", text: "God's plans for me are plans of peace and hope.", reference: "Jeremiah 29:11" },
        ],
      },
      {
        id: "did-you-know",
        title: "Did You Know?",
        subtitle: "Treasures from the Word",
        slides: [
          {
            kind: "fact",
            text: "Methuselah lived for 969 years, making him the oldest person recorded in the Bible.",
            reference: "Genesis 5:27",
          },
          { kind: "fact", text: "Enoch walked with God and was taken by God.", reference: "Genesis 5:24" },
          { kind: "fact", text: "Noah was instructed to build an ark before the flood.", reference: "Genesis 6:13–22" },
          {
            kind: "fact",
            text: "Moses spent 40 days and 40 nights with God on Mount Sinai.",
            reference: "Exodus 34:28",
          },
          { kind: "fact", text: "Jesus Christ is the same yesterday, today, and forever.", reference: "Hebrews 13:8" },
        ],
      },
    ],
  },

  awakening: {
    label: "Counting Down to a New Beginning",
    // The final 10-minute countdown: a different scripture every minute.
    finalMinutes: {
      10: { text: "Remember His goodness.", reference: "Psalm 103:2" },
      9: { text: "Give thanks unto the Lord, for He is good.", reference: "Psalm 107:1" },
      8: { text: "Commit thy way unto the Lord.", reference: "Psalm 37:5" },
      7: { text: "Trust in the Lord with all thine heart.", reference: "Proverbs 3:5" },
      6: { text: "Be strong and of a good courage.", reference: "Joshua 1:9" },
      5: { text: "Forgetting those things which are behind.", reference: "Philippians 3:13" },
      4: { text: "Pray without ceasing.", reference: "1 Thessalonians 5:17" },
      3: { text: "Rejoice in the Lord always.", reference: "Philippians 4:4" },
      2: { text: "Behold, I will do a new thing.", reference: "Isaiah 43:19" },
      1: { text: "Great is thy faithfulness.", reference: "Lamentations 3:23" },
    },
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
    subtext: "My Year of Soaring to Greater Heights",
    quote: "This is the day which the LORD hath made; we will rejoice and be glad in it.",
    quoteReference: "Psalm 118:24",
  },
  prayer: {
    // Biblical declarations for the New Year
    declarations: [
      { text: "I will walk by faith and not by sight.", reference: "2 Corinthians 5:7" },
      { text: "The Lord will order my steps.", reference: "Psalm 37:23" },
      { text: "I am more than a conqueror through Christ.", reference: "Romans 8:37" },
      { text: "No weapon formed against me shall prosper.", reference: "Isaiah 54:17" },
      { text: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" },
      { text: "God's plans for me are plans of peace and hope.", reference: "Jeremiah 29:11" },
    ],
    footer: "2027 — My Year of Soaring to Greater Heights, in Jesus' name",
  },
  messagePresets: [
    { title: "Happy New Year!", subtitle: "Welcome to 2027" },
    { title: "Soaring to Greater Heights", subtitle: "2027 — My Year of Soaring to Greater Heights, in Jesus' name" },
    { title: "Let us pray" },
    { title: "Thanksgiving Offering" },
    { title: "Testimony Time" },
    { title: "Ebenezer", subtitle: "Thus far the Lord has helped us — 1 Samuel 7:12" },
  ],
};
