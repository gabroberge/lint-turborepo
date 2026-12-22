import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { decoratedTargets } from "./decorated-targets";

interface TargetSummary {
	decorators: string[];
	label: string;
}

/** The decorated targets of a class whose body is `members`. */
function memberTargets(...members: string[]): TargetSummary[] {
	return targets("class UsersController {", ...members, "}");
}

/** The decorated targets of the classes of `code`, with the source text of their decorators. */
function targets(...code: string[]): TargetSummary[] {
	return visitCode<TargetSummary>(lines(...code), "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const target of decoratedTargets(node)) {
				collect({
					decorators: target.decorators.map((decorator) => context.sourceCode.getText(decorator)),
					label: target.label
				});
			}
		}
	}));
}

describe(decoratedTargets, () => {
	describe("when the class is decorated", () => {
		it("returns the class under its name, with its decorators", () => {
			expect.assertions(1);

			expect(targets("@Injectable()", '@Controller("users")', "class UsersController {}")).toStrictEqual([
				{ decorators: ["@Injectable()", '@Controller("users")'], label: "`UsersController`" }
			]);
		});

		it("returns a class without a name as this class", () => {
			expect.assertions(1);

			expect(targets("@Injectable()", "export default class {}")).toStrictEqual([
				{ decorators: ["@Injectable()"], label: "this class" }
			]);
		});
	});

	describe("when members are decorated", () => {
		it.each([
			["a method", ["@Get()", "find() {}"], "@Get()", "`find`"],
			["a static method", ["@Get()", "static find() {}"], "@Get()", "`find`"],
			["a property", ["@Inject(USERS)", "users: Users;"], "@Inject(USERS)", "`users`"],
			["a computed member", ["@Get()", "[name]() {}"], "@Get()", "this member"]
		])("returns %s", (_, members, decorator, label) => {
			expect.assertions(1);

			expect(memberTargets(...members)).toStrictEqual([{ decorators: [decorator], label }]);
		});

		it("returns the class, then the members, in source order", () => {
			expect.assertions(1);

			const found = targets(
				"@Controller()",
				"class UsersController {",
				"@Get()",
				"find() {}",
				"@Post()",
				"create() {}",
				"}"
			);

			expect(found.map((target) => target.label)).toStrictEqual(["`UsersController`", "`find`", "`create`"]);
		});
	});

	describe("when parameters are decorated", () => {
		it.each([
			["a method parameter", 'find(@Param("id") id: string) {}', '@Param("id")', "the parameter `id`"],
			[
				"a constructor parameter property",
				"constructor(@Inject(USERS) private readonly users: Users) {}",
				"@Inject(USERS)",
				"the parameter `users`"
			],
			["a destructured parameter", "create(@Body() { name }: CreateUser) {}", "@Body()", "this parameter"]
		])("returns %s", (_, member, decorator, label) => {
			expect.assertions(1);

			expect(memberTargets(member)).toStrictEqual([{ decorators: [decorator], label }]);
		});

		it("returns a method before its parameters, each parameter apart", () => {
			expect.assertions(1);

			const found = memberTargets(
				"@Get()",
				'find(@Param("id") id: string, @Query() @Optional() query: object) {}'
			);

			expect(found).toStrictEqual([
				{ decorators: ["@Get()"], label: "`find`" },
				{ decorators: ['@Param("id")'], label: "the parameter `id`" },
				{ decorators: ["@Query()", "@Optional()"], label: "the parameter `query`" }
			]);
		});
	});

	describe("when nothing is decorated", () => {
		it("returns nothing", () => {
			expect.assertions(1);

			expect(memberTargets("users: Users;", "find(id: string) {}", "static {}")).toStrictEqual([]);
		});
	});

	describe("when a class is nested in a method", () => {
		it("leaves the members of the nested class to its own call", () => {
			expect.assertions(1);

			const found = targets(
				"class UsersController {",
				"@Get()",
				"find() {",
				"class Local {",
				"@Post()",
				"create() {}",
				"}",
				"}",
				"}"
			);

			expect(found).toStrictEqual([
				{ decorators: ["@Get()"], label: "`find`" },
				{ decorators: ["@Post()"], label: "`create`" }
			]);
		});
	});
});
