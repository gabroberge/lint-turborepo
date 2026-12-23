import { classFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/module-index-fixture/fixture-class";
import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { fixtureReader } from "../testing/module-index-fixture/fixture-reader";
import { classRecord } from "./class-record";

const reader = fixtureReader();

describe(classRecord, () => {
	describe("when the class is an injectable with a constructor", () => {
		const record = classRecord(reader, fixtureClass(reader, "apps/api/src/users/users.service.ts", "UsersService"));

		it("identifies the class by its declaration", () => {
			expect.assertions(1);

			expect(record?.token).toMatchObject({
				file: fixtureFile("apps/api/src/users/users.service.ts"),
				kind: "declaration",
				name: "UsersService"
			});
		});

		it("gives its NestJS decorators and the scope they declare", () => {
			expect.assertions(1);

			expect([record?.decorators, record?.scope]).toStrictEqual([
				[{ name: "Injectable", package: "@nestjs/common" }],
				"default"
			]);
		});

		it("gives the token of each constructor parameter, a class behind a barrel file included", () => {
			expect.assertions(1);

			expect(record?.parameters).toMatchObject([
				{ token: { file: fixtureFile("libs/shared/src/cache.service.ts"), name: "CacheService" } },
				{ token: { kind: "string", value: "cache options" } },
				{ token: { kind: "unknown" } }
			]);
		});

		it("starts without listings", () => {
			expect.assertions(1);

			expect(record?.listings).toStrictEqual([]);
		});

		it("starts without instantiations", () => {
			expect.assertions(1);

			expect(record?.instantiations).toStrictEqual([]);
		});

		it("gives no enhancer for a class that applies none", () => {
			expect.assertions(1);

			expect(record?.enhancers).toStrictEqual([]);
		});
	});

	describe("when the class declares a scope", () => {
		it("reads the scope of a controller", () => {
			expect.assertions(1);

			const controller = fixtureClass(reader, "apps/api/src/users/users.controller.ts", "UsersController");

			expect(classRecord(reader, controller)?.scope).toBe("request");
		});
	});

	describe("when the class is neither an injectable nor a controller, and has no constructor", () => {
		it("gives its decorators, no scope and no parameter", () => {
			expect.assertions(1);

			const module = fixtureClass(reader, "apps/api/src/standalone/standalone.module.ts", "LaterModule");

			expect(classRecord(reader, module)).toMatchObject({
				decorators: [{ name: "Module", package: "@nestjs/common" }],
				parameters: [],
				scope: null
			});
		});
	});

	describe("when the class has no name", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(classRecord(reader, classFrom(ts, "export default class {}"))).toBeNull();
		});
	});
});
