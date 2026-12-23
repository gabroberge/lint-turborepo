import { describe, expect, it } from "vitest";

import type { Membership } from "../application/controller-membership";
import type { GuardCoverage } from "../guard/application-guard";
import type { ApplicationVerdict } from "./route-verdict";
import { routeVerdict } from "./route-verdict";

function application(name: string, membership: Membership, guard: GuardCoverage): ApplicationVerdict {
	return { guard, membership, name };
}

describe(routeVerdict, () => {
	describe("when no application may serve the controller", () => {
		it.each([
			["no application", []],
			["applications that do not list it", [application("Api", "absent", "uncovered")]]
		])("is unserved with %s", (_, verdicts) => {
			expect.assertions(1);

			expect(routeVerdict(verdicts)).toStrictEqual({ kind: "unserved" });
		});
	});

	describe("when every application that may serve the controller has a global guard", () => {
		it.each([
			["one application", [application("Api", "member", "covered")]],
			[
				"an application that may list it, beside one that does not",
				[application("Api", "unknown", "covered"), application("Admin", "absent", "uncovered")]
			]
		])("is covered with %s", (_, verdicts) => {
			expect.assertions(1);

			expect(routeVerdict(verdicts)).toStrictEqual({ kind: "covered" });
		});
	});

	describe("when applications serve the controller without a global guard", () => {
		it("names the uncovered ones, sorted, each once", () => {
			expect.assertions(1);

			const verdict = routeVerdict([
				application("Worker", "member", "uncovered"),
				application("Api", "member", "covered"),
				application("Admin", "member", "uncovered"),
				application("Admin", "member", "uncovered"),
				application("Docs", "absent", "uncovered")
			]);

			expect(verdict).toStrictEqual({ applications: ["Admin", "Worker"], kind: "uncovered" });
		});
	});

	describe("when something is not established in an application that is not covered", () => {
		it.each([
			["a guard that may be registered", [application("Api", "member", "unknown")]],
			["a controller that may be listed", [application("Api", "unknown", "uncovered")]],
			[
				"an uncertain application beside an uncovered one",
				[application("Api", "member", "uncovered"), application("Admin", "member", "unknown")]
			]
		])("is unknown with %s", (_, verdicts) => {
			expect.assertions(1);

			expect(routeVerdict(verdicts)).toStrictEqual({ kind: "unknown" });
		});
	});
});
