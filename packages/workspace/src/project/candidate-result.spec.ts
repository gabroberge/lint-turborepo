import { describe, expect, it } from "vitest";

import { candidateResult } from "./candidate-result";
import type { TsconfigProject } from "./tsconfig-project";

/** The file itself, in a program that holds it. */
function cardIn(program: readonly string[]): string | null {
	return program.find((file) => file.endsWith("card.ts")) ?? null;
}

/** A project whose program is the list of the files it holds, and whose list of files changed on disk or not. */
function projectOf(files: readonly string[] | null, gainedFiles = false): TsconfigProject<readonly string[]> {
	return { lists: () => false, program: () => files, release: () => undefined, reloadRoots: () => gainedFiles };
}

describe(candidateResult, () => {
	describe("with every candidate", () => {
		it("gives what the program of the first candidate gives", () => {
			expect.assertions(1);

			const candidates = [projectOf(["app/card.ts"]), projectOf(["spec/card.ts"])];

			expect(candidateResult(candidates, false, cardIn)).toBe("app/card.ts");
		});

		it("goes on to the next candidate when a program gives nothing", () => {
			expect.assertions(1);

			const candidates = [projectOf(["app/model.ts"]), projectOf(["spec/card.ts"])];

			expect(candidateResult(candidates, false, cardIn)).toBe("spec/card.ts");
		});

		it("goes on to the next candidate when a project has no program", () => {
			expect.assertions(1);

			const candidates = [projectOf(null), projectOf(["spec/card.ts"])];

			expect(candidateResult(candidates, false, cardIn)).toBe("spec/card.ts");
		});

		it("gives nothing when no program gives a result", () => {
			expect.assertions(1);

			expect(candidateResult([projectOf(["app/model.ts"])], false, cardIn)).toBeNull();
		});

		it("gives nothing without a candidate", () => {
			expect.assertions(1);

			expect(candidateResult([], false, cardIn)).toBeNull();
		});
	});

	describe("with only the projects that gained files", () => {
		it("leaves a project whose list of files did not change", () => {
			expect.assertions(1);

			expect(candidateResult([projectOf(["app/card.ts"])], true, cardIn)).toBeNull();
		});

		it("gives what the program of a project that gained files gives", () => {
			expect.assertions(1);

			const candidates = [projectOf(["app/card.ts"]), projectOf(["spec/card.ts"], true)];

			expect(candidateResult(candidates, true, cardIn)).toBe("spec/card.ts");
		});
	});
});
