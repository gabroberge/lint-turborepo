/** Where an import leads: a file of the project, an external library, or nowhere TypeScript can find. */
export type ImportResolution = { kind: "external" } | { kind: "project"; path: string } | { kind: "unresolvable" };
