/** Why the metadata emitted for an injection site is not a class. Names and types are source text. */
export type Cause =
	| { aliased: string | null; kind: "alias"; name: string }
	| { kind: "interface"; name: string }
	| { kind: "missing" }
	| { kind: "not-class"; type: string };
