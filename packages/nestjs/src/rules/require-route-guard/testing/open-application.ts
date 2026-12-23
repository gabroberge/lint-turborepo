import { lines } from "@gabroberge/oxlint-testing";

interface OpenApplication {
	/** Lines after the bootstrap function, such as another application. */
	after?: string[];
	/** The `extends` clause of the controller, with a trailing space. */
	heritage?: string;
	/** The properties of the metadata of `OpenModule`. */
	metadata?: string;
	/** The whole code that creates the application, in place of the bootstrap function. */
	start?: string[];
	/** The statements of the bootstrap function between the creation of `app` and `listen()`. */
	statements?: string[];
}

const PREAMBLE = [
	'import { Controller, Get, Module, UseGuards } from "@nestjs/common";',
	'import type { INestApplication } from "@nestjs/common";',
	'import { APP_GUARD, APP_GUARD as GUARD_TOKEN, NestFactory } from "@nestjs/core";',
	'import { AuthGuard } from "./auth.guard";',
	'import { APP_GUARD as BARREL_GUARD, Secured } from "./barrel";',
	'import { AuditedController, DeepController, PlainController, SecuredController } from "./base.controller";',
	'import { AuthModule, OptionalSecurityModule, SecurityModule } from "./security.module";',
	'import { setupGuards, setupOptionalGuards, setupWithoutGuards } from "./setup";',
	"declare const enabled: boolean;",
	"declare function build(): never[];",
	"declare function register(app: INestApplication): void;",
	"declare function pick(): typeof OpenModule;",
	"declare function Mixin(): new () => object;",
	'const LOCAL_GUARD = Symbol("APP_GUARD");'
];

/**
 * The text of a file of the fixture `project`, in the place of
 * `src/open.app.ts`: the controller `OpenController` with the handler `find`
 * and no guard, the module `OpenModule`, which lists it unless `metadata`
 * says otherwise, and a function that creates an application from that
 * module as `app`. Every name the other files of the project export is
 * imported, with `APP_GUARD` under the alias `GUARD_TOKEN` and through the
 * barrel as `BARREL_GUARD`.
 */
export function openApplication(application: OpenApplication = {}): string {
	const { after = [], heritage = "", metadata = "controllers: [OpenController]", statements = [] } = application;
	const start = application.start ?? [
		"export async function startOpen() {",
		"	const app = await NestFactory.create(OpenModule);",
		...statements,
		"	await app.listen(3002);",
		"}"
	];

	return lines(
		...PREAMBLE,
		'@Controller("open")',
		`export class OpenController ${heritage}{`,
		"	@Get()",
		"	find() {}",
		"}",
		`@Module({ ${metadata} })`,
		"export class OpenModule {}",
		...start,
		...after
	);
}
