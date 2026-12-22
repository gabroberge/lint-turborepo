import type ts from "typescript";

/**
 * The TypeScript module of the caller. A helper that needs TypeScript at
 * run time takes it as its first argument instead of importing its own:
 * nodes, types and symbols are only meaningful to the instance that made
 * them, and the caller decides when that instance loads.
 */
export type TypeScript = typeof ts;
