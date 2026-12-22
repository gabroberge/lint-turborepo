/**
 * What the file shows about one protection of an uploaded file:
 * - `declared`: it is written where the rule reads it;
 * - `configured`: a name listed in the options stands for it;
 * - `unknown`: it may be there, through something the file does not show;
 * - `absent`: everything that could declare it was read, and nothing does.
 */
export type Evidence = "absent" | "configured" | "declared" | "unknown";
