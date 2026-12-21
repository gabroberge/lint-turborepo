import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateOwners } from "./template-owners";
import { typescriptParser } from "./typescript-parser";

/** The names of the classes of `code`, read from `/app/card.ts`, whose template is `/app/card.html`. */
function ownerNames(code: string): (string | undefined)[] {
	const { ast } = typescriptParser().parseForESLint(code, {});

	return templateOwners(ast, "/app/card.ts", "/app/card.html").map((owner) => owner.id?.name);
}

describe(templateOwners, () => {
	it("finds the components whose templateUrl names the template file", () => {
		expect.assertions(1);

		const code = lines(
			'@Component({ templateUrl: "./card.html" }) export class Card {}',
			'@Component({ templateUrl: "./other.html" }) export class Other {}',
			'@Component({ template: "<p></p>" }) export class Inline {}',
			"@Injectable() export class Service {}",
			'export const Late = Component({ templateUrl: "./card.html" })(class Late {});',
			'const Anonymous = @Component({ templateUrl: "./card.html" }) class Expressed {};'
		);

		expect(ownerNames(code)).toStrictEqual(["Card", "Expressed"]);
	});

	it("finds every component sharing the template", () => {
		expect.assertions(1);

		const code = lines(
			'@Component({ templateUrl: "./card.html" }) export class First {}',
			'@Component({ templateUrl: "../app/card.html" }) export class Second {}'
		);

		expect(ownerNames(code)).toStrictEqual(["First", "Second"]);
	});
});
