import { PropertyRead, TmplAstLetDeclaration } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { letType } from "./let-type";

/** The type of the `@let` that the callee of the call at `index` in `template` reads. */
function readType(template: string, index: number): string | null {
	const { callee, scope } = hostCall(template, index);
	const read = instanceOf(callee, PropertyRead);
	const declaration = instanceOf(scope.bound.getExpressionTarget(read), TmplAstLetDeclaration);

	return typeText(letType(declaration, read, scope));
}

describe(letType, () => {
	it("types a read after the declaration as the value", () => {
		expect.assertions(1);

		expect(readType("@let run = make(); {{ run() }}", 1)).toBe("Store");
	});

	it.each([
		["a read before the declaration", "{{ later() }} @let later = make();", 0],
		["a declaration that reads itself", "@let self = self(); {{ self }}", 0]
	])("gives null for %s", (_name, template, index) => {
		expect.assertions(1);

		expect(readType(template, index)).toBeNull();
	});
});
