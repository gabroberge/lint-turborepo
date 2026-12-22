/**
 * What an injection token is, as far as its source tells for certain:
 *
 * - `declaration`: a class, or a `const` holding a `Symbol(…)`, identified by
 *   the position of its name in the file that declares it;
 * - `import`: a value import, identified by its module specifier as written
 *   and the name the module exports it under, whatever the local alias;
 * - `string`: a string, written as a literal or through constants;
 * - `unknown`: anything whose identity is not certain.
 */
export type TokenIdentity =
	| { kind: "declaration"; name: string; start: number }
	| { kind: "import"; name: string; source: string }
	| { kind: "string"; value: string }
	| { kind: "unknown" };
