/** Church identity and Sunday service settings (used by the Sunday show). */
export const CHURCH = {
  name: "Lakpazee Community Church",
  tagline: "The Sanctuary of Divine Attraction",
  logo: "/lcc-logo.jpg",
  /** The logo is designed on white: show it on a white plate. */
  logoPlate: true,
  /** The 2027 year theme, shown under the church name. TODO: fill in when announced. */
  yearTheme: "2027 — My Year of Soaring to Greater Heights",
  colors: {
    primary: "#D4AF37",
  },
  sunday: {
    /** Default service start (24h, local time); can be changed in the console. */
    serviceStart: "10:00",
    /** Shown when the pre-service countdown reaches zero. */
    welcome: "Welcome to Worship",
    /** Seconds each announcement stays up during the pre-service countdown. */
    announcementSeconds: 8,
  },
} as const;
