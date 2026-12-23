import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../../../module-metadata";
import { applicationsOf } from "../testing/applications-of";
import type { Membership } from "./controller-membership";
import { controllerMembership } from "./controller-membership";

const CONTROLLERS = [
	"@Controller()",
	"class UsersController {}",
	"@Controller()",
	"class OrdersController {}",
	"@Module({ controllers: [UsersController] })",
	"class UsersModule {",
	"	static forRoot(): unknown {",
	"		return { module: UsersModule, controllers: [OrdersController] };",
	"	}",
	"}"
];

/** Whether the application created from a module under `decorator` serves the controller `name`. */
function membership(decorator: string, name = "UsersController"): Membership {
	const [application] = applicationsOf(
		...CONTROLLERS,
		decorator,
		"class AppModule {}",
		"export const application = NestFactory.create(AppModule);"
	);
	if (application === undefined) {
		throw new Error("membership: the code creates no application");
	}

	const listed = application.modules.modules
		.flatMap((reached) => [reached.module.definition.decorator, ...reached.module.definition.dynamic])
		.flatMap((metadata) => metadata.controllers.entries)
		.flatMap((entry): TokenIdentity[] => {
			if (entry.kind !== "reference" || entry.token.kind !== "declaration" || entry.token.name !== name) {
				return [];
			}

			return [entry.token];
		});
	const [token] = listed;
	if (token === undefined) {
		throw new Error(`membership: no module that was read lists ${name}`);
	}

	return controllerMembership(application.modules, token);
}

describe(controllerMembership, { timeout: 60_000 }, () => {
	describe("a controller a module of the application lists", () => {
		it.each([
			["the root module", "@Module({ controllers: [UsersController], imports: [UsersModule] })"],
			["an imported module", "@Module({ imports: [UsersModule] })"],
			["a module beside an import that cannot be read", "@Module({ imports: [UsersModule, build()] })"]
		])("is a member through %s", (_, decorator) => {
			expect.assertions(1);

			expect(membership(decorator)).toBe("member");
		});

		it("is a member through the object a static method returns, when the method is called", () => {
			expect.assertions(1);

			expect(membership("@Module({ imports: [UsersModule.forRoot()] })", "OrdersController")).toBe("member");
		});
	});

	describe("a controller no module of an application read in full lists", () => {
		it("is absent when only a static method that is not called lists it", () => {
			expect.assertions(1);

			expect(membership("@Module({ imports: [UsersModule] })", "OrdersController")).toBe("absent");
		});
	});

	describe("a controller that a part that cannot be read may list", () => {
		it.each([
			["an import that cannot be read", "@Module({ imports: [UsersModule, build()] })"],
			["controllers a call builds", "@Module({ controllers: build(), imports: [UsersModule] })"]
		])("is unknown with %s", (_, decorator) => {
			expect.assertions(1);

			expect(membership(decorator, "OrdersController")).toBe("unknown");
		});
	});
});
