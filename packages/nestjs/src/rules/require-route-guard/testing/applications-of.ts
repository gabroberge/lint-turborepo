import type { ProjectApplication } from "../../../application-index";
import { programApplications } from "../../../application-index";
import { readerOf } from "../../../testing/reader-of";
import { typedCode } from "../../../testing/typed-code";

const PREAMBLE = [
	'import { Controller, Module } from "@nestjs/common";',
	'import type { INestApplication } from "@nestjs/common";',
	'import { APP_GUARD, APP_PIPE, NestFactory } from "@nestjs/core";',
	"class AuthGuard {}",
	"declare const enabled: boolean;",
	"declare function build(): never[];",
	"declare function register(app: INestApplication): void;"
];

/**
 * The applications a project of one file creates: `code` after imports of
 * `Controller`, `Module`, `INestApplication`, `APP_GUARD`, `APP_PIPE` and
 * `NestFactory`, a class `AuthGuard`, a boolean `enabled`, and two functions
 * without a body, `build()` and `register(app)`.
 */
export function applicationsOf(...code: string[]): ProjectApplication[] {
	return programApplications(readerOf(typedCode(...PREAMBLE, ...code)));
}
