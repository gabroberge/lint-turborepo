import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { inMemoryHost } from "./in-memory-host";

const directory = fileURLToPath(new URL("../fixtures/typed-source", import.meta.url));
const fileName = `${directory}/typed.ts`;
const diskFile = `${directory}/shape.ts`;

describe(inMemoryHost, () => {
	const host = inMemoryHost("export const a = 1;", fileName, {});

	describe("the file in memory", () => {
		it("exists", () => {
			expect.assertions(1);

			expect(host.fileExists(fileName)).toBe(true);
		});

		it("reads as the code", () => {
			expect.assertions(1);

			expect(host.readFile(fileName)).toBe("export const a = 1;");
		});

		it("parses the code", () => {
			expect.assertions(1);

			expect(host.getSourceFile(fileName, ts.ScriptTarget.ES2023)?.text).toBe("export const a = 1;");
		});
	});

	describe("a file on disk", () => {
		it("reads from disk", () => {
			expect.assertions(1);

			expect(host.readFile(diskFile)).toBe(readFileSync(diskFile, "utf8"));
		});

		it("does not exist when it is missing", () => {
			expect.assertions(1);

			expect(host.fileExists(`${directory}/missing.ts`)).toBe(false);
		});
	});
});
