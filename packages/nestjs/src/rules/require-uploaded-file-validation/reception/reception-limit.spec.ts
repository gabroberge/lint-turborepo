import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { Evidence } from "../evidence/evidence";
import { receptionLimit } from "./reception-limit";

interface Decorators {
	controller?: string[];
	handler?: string[];
	heritage?: string;
}

const IMPORTS = [
	'import { Controller, Post, UseGuards, UseInterceptors } from "@nestjs/common";',
	'import { FileInterceptor } from "@nestjs/platform-express";',
	'import { AvatarUpload } from "./avatar-upload";'
];

const LIMITED = 'FileInterceptor("file", { limits: { fileSize: 1_000_000 } })';
const UNLIMITED = 'FileInterceptor("file")';

/** The reception limit of the handler of a controller, each with the decorators given. */
function limit({ controller = [], handler = [], heritage = "" }: Decorators): Evidence[] {
	const code = lines(
		...IMPORTS,
		"@Controller()",
		...controller,
		`class FilesController ${heritage}{`,
		"\t@Post()",
		...handler,
		"\tupload() {}",
		"}"
	);

	return visitCode<Evidence>(code, "files.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const member of node.body.body) {
				if (member.type === "MethodDefinition") {
					collect(receptionLimit(context.sourceCode, node, member));
				}
			}
		}
	}));
}

describe(receptionLimit, () => {
	describe("when a Multer interceptor sets limits.fileSize", () => {
		it.each<[string, Decorators]>([
			["on the handler", { handler: [`@UseInterceptors(${LIMITED})`] }],
			["on the class", { controller: [`@UseInterceptors(${LIMITED})`] }],
			["beside another interceptor", { handler: [`@UseInterceptors(LoggingInterceptor, ${LIMITED})`] }],
			[
				"on the class, under one without a limit on the handler",
				{ controller: [`@UseInterceptors(${LIMITED})`], handler: [`@UseInterceptors(${UNLIMITED})`] }
			]
		])("returns declared for one %s", (_, decorators) => {
			expect.assertions(1);

			expect(limit(decorators)).toStrictEqual(["declared"]);
		});
	});

	describe("when the Multer interceptor found sets no limits.fileSize", () => {
		it.each<[string, Decorators]>([
			["alone", { handler: [`@UseInterceptors(${UNLIMITED})`] }],
			[
				"beside a decorator the file does not explain",
				{ handler: ["@Audited()", `@UseInterceptors(${UNLIMITED})`] }
			],
			["beside an imported interceptor", { handler: [`@UseInterceptors(AvatarUpload, ${UNLIMITED})`] }],
			["in a class with a base class", { handler: [`@UseInterceptors(${UNLIMITED})`], heritage: "extends Base " }]
		])("returns absent for one %s", (_, decorators) => {
			expect.assertions(1);

			expect(limit(decorators)).toStrictEqual(["absent"]);
		});

		it("returns unknown for options that cannot be read", () => {
			expect.assertions(1);

			expect(limit({ handler: ['@UseInterceptors(FileInterceptor("file", options))'] })).toStrictEqual([
				"unknown"
			]);
		});
	});

	describe("when no Multer interceptor is found", () => {
		it.each<[string, Decorators]>([
			["no other decorator", {}],
			["other NestJS decorators", { controller: ["@UseGuards(AuthGuard)"], handler: ["@UseGuards(AuthGuard)"] }],
			["an interceptor instance", { handler: ["@UseInterceptors(new LoggingInterceptor())"] }],
			["no interceptor in the list", { handler: ["@UseInterceptors()"] }]
		])("returns absent with %s", (_, decorators) => {
			expect.assertions(1);

			expect(limit(decorators)).toStrictEqual(["absent"]);
		});

		it.each<[string, Decorators]>([
			["an imported interceptor", { handler: ["@UseInterceptors(AvatarUpload)"] }],
			["an interceptor a call returns", { handler: ["@UseInterceptors(avatarUpload())"] }],
			["a spread of interceptors", { handler: ["@UseInterceptors(...interceptors)"] }],
			["a handler decorator the file does not explain", { handler: ["@AvatarUpload()"] }],
			["a class decorator the file does not explain", { controller: ["@AvatarUpload()"] }],
			["a base class", { heritage: "extends Base " }]
		])("returns unknown with %s", (_, decorators) => {
			expect.assertions(1);

			expect(limit(decorators)).toStrictEqual(["unknown"]);
		});
	});
});
