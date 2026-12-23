import { describe, expect, it } from "vitest";

import { listingFirst } from "./listing-first";
import type { TsconfigProject } from "./tsconfig-project";

interface NamedProject extends TsconfigProject<string> {
	/** How many times the project was asked whether it lists a file. */
	asked: () => number;
}

/** The names of the projects, in order. */
function names(projects: readonly TsconfigProject<string>[]): (string | null)[] {
	return projects.map((project) => project.program());
}

/** A project whose program is its `name`, and whose tsconfig file lists `files`. */
function projectOf(name: string, files: readonly string[]): NamedProject {
	let asked = 0;

	return {
		asked: () => asked,
		lists: (file) => {
			asked += 1;

			return files.includes(file);
		},
		program: () => name,
		release: () => undefined,
		reloadRoots: () => false
	};
}

/** A project whose tsconfig file cannot be read. */
function unreadableProject(name: string): NamedProject {
	let asked = 0;

	return {
		asked: () => asked,
		lists: () => {
			asked += 1;

			throw new Error(`${name} cannot be read`);
		},
		program: () => name,
		release: () => undefined,
		reloadRoots: () => false
	};
}

describe(listingFirst, () => {
	describe("with a candidate that cannot be read", () => {
		it("keeps the order of the candidates when it comes before the one that lists the file", () => {
			expect.assertions(1);

			const candidates = [
				projectOf("app", []),
				unreadableProject("tool"),
				projectOf("spec", ["spec/harness.ts"])
			];

			expect(names(listingFirst(candidates, "spec/harness.ts"))).toStrictEqual(["app", "tool", "spec"]);
		});

		it("does not ask the candidates after it", () => {
			expect.assertions(1);

			const candidates = [
				projectOf("app", []),
				unreadableProject("tool"),
				projectOf("spec", ["spec/harness.ts"])
			];

			listingFirst(candidates, "spec/harness.ts");

			expect(candidates.map((project) => project.asked())).toStrictEqual([1, 1, 0]);
		});

		it("puts the candidate that lists the file first when it comes after that one", () => {
			expect.assertions(2);

			const candidates = [
				projectOf("app", []),
				projectOf("spec", ["spec/harness.ts"]),
				unreadableProject("tool")
			];

			expect(names(listingFirst(candidates, "spec/harness.ts"))).toStrictEqual(["spec", "app", "tool"]);
			expect(candidates.map((project) => project.asked())).toStrictEqual([1, 1, 0]);
		});
	});

	it("puts the candidate that lists the file before the others, which keep their order", () => {
		expect.assertions(1);

		const candidates = [
			projectOf("root", []),
			projectOf("app", ["app/card.ts"]),
			projectOf("spec", ["spec/harness.ts"]),
			projectOf("tool", [])
		];

		expect(names(listingFirst(candidates, "spec/harness.ts"))).toStrictEqual(["spec", "root", "app", "tool"]);
	});

	it("puts the first of two candidates that list the file before the others", () => {
		expect.assertions(1);

		const candidates = [
			projectOf("root", []),
			projectOf("app", ["shared/model.ts"]),
			projectOf("spec", ["shared/model.ts"])
		];

		expect(names(listingFirst(candidates, "shared/model.ts"))).toStrictEqual(["app", "root", "spec"]);
	});

	it("keeps the order of the candidates when none lists the file", () => {
		expect.assertions(1);

		const candidates = [projectOf("root", []), projectOf("app", ["app/card.ts"])];

		expect(names(listingFirst(candidates, "app/card.html"))).toStrictEqual(["root", "app"]);
	});

	it("does not ask the candidates after the one that lists the file", () => {
		expect.assertions(1);

		const candidates = [projectOf("app", ["app/card.ts"]), projectOf("spec", ["spec/harness.ts"])];

		listingFirst(candidates, "app/card.ts");

		expect(candidates.map((project) => project.asked())).toStrictEqual([1, 0]);
	});

	it("gives nothing without a candidate", () => {
		expect.assertions(1);

		expect(listingFirst([], "app/card.ts")).toStrictEqual([]);
	});
});
