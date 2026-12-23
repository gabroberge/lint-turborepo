/**
 * What an injection token is, as far as its source tells for certain:
 *
 * - `declaration`: a class, or a `const` holding a `Symbol(…)`, identified by
 *   the position of its name in the file that declares it. A reader of one
 *   file leaves `file` out; a reader of a whole program sets it on every
 *   declaration, so that its tokens compare across files;
 * - `import`: a value import, identified by its module specifier as written
 *   and the name the module exports it under, whatever the local alias;
 * - `string`: a string, written as a literal or through constants;
 * - `unknown`: anything whose identity is not certain.
 */
export type TokenIdentity =
	| { file?: string; kind: "declaration"; name: string; start: number }
	| { kind: "import"; name: string; source: string }
	| { kind: "string"; value: string }
	| { kind: "unknown" };
