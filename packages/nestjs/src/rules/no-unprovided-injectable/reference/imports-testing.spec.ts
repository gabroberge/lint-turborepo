import { sourceFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { importsTesting } from "./imports-testing";

describe(importsTesting, () => {
	describe("a file that imports @nestjs/testing", () => {
		it.each([
			'import { Test } from "@nestjs/testing";',
			'import type { TestingModule } from "@nestjs/testing";',
			'import * as testing from "@nestjs/testing";'
		])("is test code with: %s", (code) => {
			expect.assertions(1);

			expect(importsTesting(ts, sourceFrom(ts, code))).toBe(true);
		});
	});

	describe("a file that does not", () => {
		it.each([
			'import { Injectable } from "@nestjs/common";',
			'export const source = "@nestjs/testing";',
			'export const loaded = import("@nestjs/testing");'
		])("is not test code with: %s", (code) => {
			expect.assertions(1);

			expect(importsTesting(ts, sourceFrom(ts, code))).toBe(false);
		});
	});
});
