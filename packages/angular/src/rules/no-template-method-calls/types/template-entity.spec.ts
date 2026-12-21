import { PropertyRead, TmplAstLetDeclaration, TmplAstReference, TmplAstVariable } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { templateEntity } from "./template-entity";

/** What the callee of the last call of `template` resolves to. */
function entityOf(template: string): ReturnType<typeof templateEntity> {
	const { callee, scope } = hostCall(template, -1);

	return templateEntity(instanceOf(callee, PropertyRead), scope);
}

describe(templateEntity, () => {
	it.each([
		["a @let", "@let run = format; {{ run() }}", TmplAstLetDeclaration],
		["an @for item", "@for (item of items; track $index) { {{ item() }} }", TmplAstVariable],
		["a #ref", "<input #box> {{ box() }}", TmplAstReference]
	])("resolves %s", (_name, template, entity) => {
		expect.assertions(1);

		expect(entityOf(template)).toBeInstanceOf(entity);
	});

	it.each([
		["a component member", "{{ format() }}"],
		["a name read through this", "@let format = store; {{ this.format() }}"],
		["a member of a template name", "@let current = store; {{ current.count() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(entityOf(template)).toBeNull();
	});
});
