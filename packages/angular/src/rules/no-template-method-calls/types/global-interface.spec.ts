import { typedSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "../testing/fixture-dir";
import { globalInterface } from "./global-interface";

const { checker } = typedSource(
	"declare global { interface Settings { theme: string } }\nexport {};",
	`${fixtureDir}/global-interface.ts`
);

describe(globalInterface, () => {
	it.each([
		["a global interface of the source", "Settings"],
		["a global interface of the default libraries", "HTMLElementTagNameMap"]
	])("types %s", (_name, name) => {
		expect.assertions(1);

		const type = globalInterface(checker, name);

		expect(type && checker.typeToString(type)).toBe(name);
	});

	it("gives null for a name the program does not declare", () => {
		expect.assertions(1);

		expect(globalInterface(checker, "Missing")).toBeNull();
	});
});
