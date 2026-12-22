import { identifier, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { resolvedPath } from "../../../controller-routes";
import { fakeDecorator } from "../testing/fake-decorator";
import { movableHttpRoute } from "./movable-http-route";

describe(movableHttpRoute, () => {
	it("keeps a single static HTTP route", () => {
		expect.assertions(1);

		const decorator = fakeDecorator();
		const paths = [resolvedPath(stringLiteral("active"), "active"), resolvedPath(stringLiteral(":id"), ":id")];

		expect(movableHttpRoute([{ decorator, method: "GET", paths }])).toStrictEqual({
			decorator,
			method: "GET",
			paths: ["active", ":id"]
		});
	});

	it("rejects multiple HTTP decorators", () => {
		expect.assertions(1);

		expect(
			movableHttpRoute([
				{ decorator: fakeDecorator(), method: "GET", paths: [resolvedPath(stringLiteral("active"), "active")] },
				{ decorator: fakeDecorator(), method: "POST", paths: [resolvedPath(null, "")] }
			])
		).toBeNull();
	});

	it("rejects a dynamic path", () => {
		expect.assertions(1);

		const paths = [{ kind: "unresolved", node: identifier("dynamicPath") } as const];

		expect(movableHttpRoute([{ decorator: fakeDecorator(), method: "GET", paths }])).toBeNull();
	});

	it("rejects an empty list", () => {
		expect.assertions(1);

		expect(movableHttpRoute([])).toBeNull();
	});
});
