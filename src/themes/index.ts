import { theme2027 } from "./2027";

/** The theme used on the night. Switch this import each year. */
export const THEME = theme2027;

/** The service itself happens on Dec 31 of the previous year. */
export const SERVICE_YEAR = THEME.year - 1;

export type { WatchnightTheme, Scripture } from "./types";
