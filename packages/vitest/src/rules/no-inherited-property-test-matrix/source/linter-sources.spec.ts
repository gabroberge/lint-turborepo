import type { Context } from "@oxlint/plugins";
import type { Program, SourceFile } from "typescript";
import { describe, expect, it } from "vitest";

import { linterSource, withLinterSources } from "./linter-sources";

const HELD = { fileName: "/project/held.ts" } as SourceFile;

function contextOffering(sources: SourceFile[]): Context {
	const program = {
		getSourceFile: (filename: string) => sources.find((source) => source.fileName === filename)
	} as Program;

	return contextWith({ program });
}

function contextWith(parserServices: object | undefined): Context {
	return { sourceCode: { parserServices } } as Context;
}

describe(withLinterSources, () => {
	describe("when the linter built a program", () => {
		it("reads a file the program holds from it", () => {
			expect.assertions(1);

			const read = withLinterSources(contextOffering([HELD]), () => linterSource(HELD.fileName));

			expect(read).toBe(HELD);
		});

		it("gives undefined for a file the program lacks", () => {
			expect.assertions(1);

			const read = withLinterSources(contextOffering([HELD]), () => linterSource("/project/other.ts"));

			expect(read).toBeUndefined();
		});

		it("forgets the program once the reading is over", () => {
			expect.assertions(1);

			withLinterSources(contextOffering([HELD]), () => linterSource(HELD.fileName));

			expect(linterSource(HELD.fileName)).toBeUndefined();
		});

		it("forgets the program when the reading throws", () => {
			expect.assertions(2);

			const failing = (): never => {
				throw new Error("unreadable");
			};

			expect(() => withLinterSources(contextOffering([HELD]), failing)).toThrow("unreadable");
			expect(linterSource(HELD.fileName)).toBeUndefined();
		});
	});

	describe("when the linter built no program", () => {
		it.each([
			{ name: "no parser services", parserServices: undefined },
			{ name: "parser services without a program", parserServices: {} },
			{ name: "a null program", parserServices: { program: null } }
		])("gives undefined with $name", ({ parserServices }) => {
			expect.assertions(1);

			const read = withLinterSources(contextWith(parserServices), () => linterSource(HELD.fileName));

			expect(read).toBeUndefined();
		});
	});
});
