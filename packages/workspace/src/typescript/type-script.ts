import type ts from "typescript";

/** A TypeScript instance: the package loads none, and reads every file with the one its caller gives. */
export type TypeScript = typeof ts;
