/**
 * Whether something that guards routes is there: `present` and `absent` are
 * established, `unknown` means that what could hold it cannot be read.
 */
export type Presence = "absent" | "present" | "unknown";
