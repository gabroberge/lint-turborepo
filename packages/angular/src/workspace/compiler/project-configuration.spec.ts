import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { workspaceFixture } from "../testing/workspace-fixture";
import { projectConfiguration } from "./project-configuration";

describe(projectConfiguration, () => {
	it("lists the files the tsconfig file includes", () => {
		expect.assertions(1);

		expect(projectConfiguration(`${workspaceFixture}/tsconfig.spec.json`).rootNames).toStrictEqual([
			`${workspaceFixture}/spec/harness.ts`
		]);
	});

	it("lists no file for a tsconfig file that only references projects", () => {
		expect.assertions(1);

		expect(projectConfiguration(`${workspaceFixture}/tsconfig.json`).rootNames).toStrictEqual([]);
	});

	it("reads the compiler options the tsconfig file extends", () => {
		expect.assertions(1);

		expect(projectConfiguration(`${workspaceFixture}/tsconfig.app.json`).options.strict).toBe(true);
	});

	it("throws for a tsconfig file that does not parse, naming it and the error", () => {
		expect.assertions(1);

		const read = (): unknown =>
			withTemporaryDirectory(tmpdir(), { "tsconfig.json": '{ "compilerOptions": { ' }, (directory) =>
				projectConfiguration(`${directory}/tsconfig.json`)
			);

		expect(read).toThrow(/^The Angular project of .*\/tsconfig\.json cannot be read: '\}' expected\.$/u);
	});

	it("throws for a tsconfig file that does not exist", () => {
		expect.assertions(1);

		expect(() => projectConfiguration("/missing/tsconfig.json")).toThrow(
			/^The Angular project of \/missing\/tsconfig\.json cannot be read: /u
		);
	});

	it("reads the Angular compiler options", () => {
		expect.assertions(1);

		expect(projectConfiguration(`${workspaceFixture}/tsconfig.app.json`).options.strictInjectionParameters).toBe(
			true
		);
	});
});
