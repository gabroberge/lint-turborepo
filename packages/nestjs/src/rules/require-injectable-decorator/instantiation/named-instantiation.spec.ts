import { describe, expect, it } from "vitest";

import type { ClassInstantiation } from "../../../module-index";
import type { TokenIdentity } from "../../../module-metadata";
import { namedInstantiation } from "./named-instantiation";

function byEnhancer(host: string, decorator: "UseGuards" | "UsePipes" = "UseGuards"): ClassInstantiation {
	return { decorator, host: declared(host), kind: "enhancer" };
}

function byModule(
	name: string,
	role: "controllers" | "providers" | "useClass" = "providers",
	file = "/app/mail.module.ts"
): ClassInstantiation {
	return { kind: "module", module: declared(name, file), role };
}

function declared(name: string, file = "/app/mail.module.ts"): TokenIdentity {
	return { file, kind: "declaration", name, start: 13 };
}

describe(namedInstantiation, () => {
	describe("when several places instantiate the class", () => {
		it("names a module before an enhancer decorator", () => {
			expect.assertions(1);

			const instantiations = [byEnhancer("AppController"), byModule("MailModule")];

			expect(namedInstantiation(instantiations)).toStrictEqual(byModule("MailModule"));
		});

		it("names the module whose name comes first, whatever their order", () => {
			expect.assertions(2);

			const first = byModule("AppModule");
			const second = byModule("MailModule");

			expect(namedInstantiation([first, second])).toStrictEqual(first);
			expect(namedInstantiation([second, first])).toStrictEqual(first);
		});

		it("names the module of the first file among modules of one name", () => {
			expect.assertions(1);

			const first = byModule("MailModule", "providers", "/app/a/mail.module.ts");
			const second = byModule("MailModule", "providers", "/app/b/mail.module.ts");

			expect(namedInstantiation([second, first])).toStrictEqual(first);
		});

		it("names the first array of one module", () => {
			expect.assertions(1);

			const instantiations = [byModule("MailModule", "useClass"), byModule("MailModule", "controllers")];

			expect(namedInstantiation(instantiations)).toStrictEqual(byModule("MailModule", "controllers"));
		});

		it("names the decorated class whose name comes first, then the first decorator", () => {
			expect.assertions(1);

			const instantiations = [
				byEnhancer("UsersController"),
				byEnhancer("MailController", "UsePipes"),
				byEnhancer("MailController")
			];

			expect(namedInstantiation(instantiations)).toStrictEqual(byEnhancer("MailController"));
		});
	});

	describe("when one place instantiates the class", () => {
		it("names it", () => {
			expect.assertions(1);

			expect(namedInstantiation([byEnhancer("MailController")])).toStrictEqual(byEnhancer("MailController"));
		});
	});

	describe("when nothing instantiates the class", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(namedInstantiation([])).toBeNull();
		});
	});
});
