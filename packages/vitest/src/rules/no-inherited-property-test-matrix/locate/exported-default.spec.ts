import path from "node:path";
import { createSourceFile, ScriptKind, ScriptTarget } from "typescript";
import { describe, expect, it } from "vitest";

import { exportedDefault } from "./exported-default";

const fixtureDir = path.join(import.meta.dirname, "../fixtures");

/** The default export of a module placed beside the fixtures, so that its relative imports resolve to them. */
function defaultClassName(code: string): string | null {
	const source = createSourceFile(path.join(fixtureDir, "module.ts"), code, ScriptTarget.Latest, true, ScriptKind.TS);

	return exportedDefault(source, new Set())?.displayName ?? null;
}

describe(exportedDefault, () => {
	it.each([
		["a default class declaration", "export default class BaseDto {}", "BaseDto"],
		["an anonymous default class declaration", "export default class {}", "default"],
		["a default class expression", "export default (class BaseDto {});", "BaseDto"],
		["an anonymous default class expression", "export default (class {});", "default"],
		["a local class exported by name", "class BaseDto {}\nexport default BaseDto;", "BaseDto"],
		[
			"an imported class exported by name",
			'import { RootDto } from "./root.dto";\nexport default RootDto;',
			"RootDto"
		]
	])("should resolve %s", (_kind, code, expected) => {
		expect.assertions(1);

		expect(defaultClassName(code)).toBe(expected);
	});

	it.each([
		["a module without a default export", "export class BaseDto {}"],
		["a default export that is not a class", "export default 1;"],
		["an export assignment", "class BaseDto {}\nexport = BaseDto;"],
		["a default export of an unknown name", "export default MissingDto;"]
	])("should return null for %s", (_kind, code) => {
		expect.assertions(1);

		expect(defaultClassName(code)).toBeNull();
	});
});
