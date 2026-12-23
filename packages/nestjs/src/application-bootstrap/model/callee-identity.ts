/**
 * What a call calls, as far as names tell: a global or a value import, and
 * the members read on it. `process.on` is the global `process` with the
 * member `on`; `SwaggerModule.setup` is the import `SwaggerModule` of
 * `@nestjs/swagger` with the member `setup`.
 *
 * For an import, `name` is the exported name, whatever its local alias, and
 * `default` for a default import. The first member read on a namespace
 * import is the name, so `ns.NestFactory.create` and `NestFactory.create`
 * are the same identity.
 *
 * `unknown`: a local declaration, a computed member, the result of a call.
 */
export type CalleeIdentity =
	| { kind: "global"; members: string[]; name: string }
	| { kind: "import"; members: string[]; name: string; source: string }
	| { kind: "unknown" };
