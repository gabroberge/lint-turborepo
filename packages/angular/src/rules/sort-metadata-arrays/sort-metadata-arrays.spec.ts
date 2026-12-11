import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { sortMetadataArraysRule } from "./sort-metadata-arrays";
import { lint, lintOrderSensitive } from "./testing/lint";

function unsorted(key: string, decorator: string): object {
	return {
		message: `Sort the \`${key}\` array of \`@${decorator}\` alphabetically.`,
		ruleId: "angular/sort-metadata-arrays"
	};
}

describe("sort-metadata-arrays meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(sortMetadataArraysRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(sortMetadataArraysRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(sortMetadataArraysRule.meta?.fixable).toBe("code");
	});
});

describe("sort-metadata-arrays", () => {
	it("sorts the imports of a standalone component", () => {
		expect.assertions(2);

		const result = lint("@Component({ imports: [RouterLink, AsyncPipe, NgClass] })\nclass App {}");

		expect(result.messages).toMatchObject([unsorted("imports", "Component")]);
		expect(result.output).toBe("@Component({ imports: [AsyncPipe, NgClass, RouterLink] })\nclass App {}");
	});

	it.each(["bootstrap", "declarations", "entryComponents", "exports", "schemas"])(
		"sorts the %s of an NgModule",
		(key) => {
			expect.assertions(2);

			const result = lint(`@NgModule({ ${key}: [Second, First] })\nclass AppModule {}`);

			expect(result.messages).toMatchObject([unsorted(key, "NgModule")]);
			expect(result.output).toBe(`@NgModule({ ${key}: [First, Second] })\nclass AppModule {}`);
		}
	);

	it.each([
		["Component", "inputs"],
		["Component", "outputs"],
		["Directive", "inputs"],
		["Directive", "outputs"]
	])("sorts the names in the %s %s", (decorator, key) => {
		expect.assertions(2);

		const result = lint(`@${decorator}({ ${key}: ["value", 'label: ariaLabel', \`disabled\`] })\nclass Host {}`);

		expect(result.messages).toMatchObject([unsorted(key, decorator)]);
		expect(result.output).toBe(
			`@${decorator}({ ${key}: [\`disabled\`, 'label: ariaLabel', "value"] })\nclass Host {}`
		);
	});

	it("keeps line breaks, indentation and a trailing comma", () => {
		expect.assertions(1);

		const code = lines(
			"@Component({",
			"\timports: [",
			"\t\tRouterLink,",
			"\t\tAsyncPipe,",
			"\t],",
			"})",
			"class App {}"
		);

		expect(lint(code).output).toBe(
			lines("@Component({", "\timports: [", "\t\tAsyncPipe,", "\t\tRouterLink,", "\t],", "})", "class App {}")
		);
	});

	it("sorts by code units, so uppercase names come first", () => {
		expect.assertions(1);

		expect(lint("@NgModule({ declarations: [aPipe, BComponent] })\nclass AppModule {}").output).toBe(
			"@NgModule({ declarations: [BComponent, aPipe] })\nclass AppModule {}"
		);
	});

	it("sorts a member access by the identifier it starts from", () => {
		expect.assertions(1);

		expect(lint("@Component({ imports: [Material.Button, AsyncPipe] })\nclass App {}").output).toBe(
			"@Component({ imports: [AsyncPipe, Material.Button] })\nclass App {}"
		);
	});

	it("puts calls first, sorted by the identifier they start from", () => {
		expect.assertions(1);

		const code = lines(
			"@NgModule({",
			"\timports: [",
			"\t\tBrowserModule,",
			"\t\tStoreModule.forRoot(reducers),",
			"\t\tAuthModule,",
			"\t\tRouterModule.forRoot(routes),",
			"\t],",
			"})",
			"class AppModule {}"
		);

		expect(lintOrderSensitive(code).output).toBe(
			lines(
				"@NgModule({",
				"\timports: [",
				"\t\tRouterModule.forRoot(routes),",
				"\t\tStoreModule.forRoot(reducers),",
				"\t\tAuthModule,",
				"\t\tBrowserModule,",
				"\t],",
				"})",
				"class AppModule {}"
			)
		);
	});

	it("accepts calls already first", () => {
		expect.assertions(1);

		const code = "@Component({ imports: [TranslateModule.forChild(), AsyncPipe, Material.Button] })\nclass App {}";

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("keeps the order of elements with the same key", () => {
		expect.assertions(1);

		const code = "@Component({ imports: [Alpha, Zoo.forFeature(), Zoo.forRoot()] })\nclass App {}";

		expect(lint(code).output).toBe(
			"@Component({ imports: [Zoo.forFeature(), Zoo.forRoot(), Alpha] })\nclass App {}"
		);
	});

	it("sorts each side of a spread on its own", () => {
		expect.assertions(1);

		const code = "@Component({ imports: [Delta, Charlie, ...shared, Bravo, Alpha] })\nclass App {}";

		expect(lint(code).output).toBe(
			"@Component({ imports: [Charlie, Delta, ...shared, Alpha, Bravo] })\nclass App {}"
		);
	});

	it("keeps an element it cannot sort in place", () => {
		expect.assertions(1);

		const code = '@Component({ inputs: ["value", `${prefix}Label`, "label", "disabled"] })\nclass App {}';

		expect(lint(code).output).toBe(
			'@Component({ inputs: ["value", `${prefix}Label`, "disabled", "label"] })\nclass App {}'
		);
	});

	it("reports an array with a comment without fixing it", () => {
		expect.assertions(2);

		const code = "@Component({ imports: [RouterLink, /* pipes */ AsyncPipe] })\nclass App {}";
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted("imports", "Component")]);
		expect(result.output).toBe(code);
	});

	it("reads a namespaced decorator and a quoted key", () => {
		expect.assertions(1);

		expect(lint('@ng.Component({ "imports": [Second, First] })\nclass App {}').output).toBe(
			'@ng.Component({ "imports": [First, Second] })\nclass App {}'
		);
	});

	it.each([
		["sorted arrays", "@NgModule({ declarations: [First, Second], exports: [First] })\nclass AppModule {}"],
		[
			"component providers",
			"@Component({ providers: [Second, First], viewProviders: [Second, First] })\nclass App {}"
		],
		["directive providers", "@Directive({ providers: [Second, First] })\nclass Highlight {}"],
		[
			"NgModule imports and providers",
			"@NgModule({ imports: [Second, First], providers: [Second, First] })\nclass AppModule {}"
		],
		["host directives", "@Component({ hostDirectives: [Second, First] })\nclass App {}"],
		["styles", '@Component({ styleUrls: ["./b.css", "./a.css"], styles: ["b {}", "a {}"] })\nclass App {}'],
		["another decorator", "@Injectable({ imports: [Second, First] })\nclass Service {}"],
		["a metadata object that is not a literal", "@Component(metadata)\nclass App {}"],
		["a computed key", "@Component({ [key]: [Second, First] })\nclass App {}"],
		["a value that is not an array literal", "@Component({ imports: shared })\nclass App {}"]
	])("ignores %s", (_case, code) => {
		expect.assertions(1);

		expect(lint(code).messages).toStrictEqual([]);
	});
});

describe("sort-metadata-arrays with sortOrderSensitive", () => {
	it.each([
		["Component", "providers"],
		["Component", "viewProviders"],
		["Directive", "providers"],
		["NgModule", "imports"],
		["NgModule", "providers"]
	])("sorts the %s %s", (decorator, key) => {
		expect.assertions(2);

		const result = lintOrderSensitive(`@${decorator}({ ${key}: [Second, First] })\nclass Target {}`);

		expect(result.messages).toMatchObject([unsorted(key, decorator)]);
		expect(result.output).toBe(`@${decorator}({ ${key}: [First, Second] })\nclass Target {}`);
	});

	it("sorts a provider object by its provide token", () => {
		expect.assertions(1);

		const code = lines(
			"@Component({",
			"\tproviders: [",
			"\t\t{ provide: Logger, useClass: ConsoleLogger },",
			"\t\tprovideHttpClient(),",
			"\t\t{ provide: AUTH, useValue: auth },",
			"\t],",
			"})",
			"class App {}"
		);

		expect(lintOrderSensitive(code).output).toBe(
			lines(
				"@Component({",
				"\tproviders: [",
				"\t\tprovideHttpClient(),",
				"\t\t{ provide: AUTH, useValue: auth },",
				"\t\t{ provide: Logger, useClass: ConsoleLogger },",
				"\t],",
				"})",
				"class App {}"
			)
		);
	});

	it("keeps a provider object without a provide token in place", () => {
		expect.assertions(1);

		const code = "@Component({ providers: [Delta, { useValue: 1 }, Bravo, Alpha] })\nclass App {}";

		expect(lintOrderSensitive(code).output).toBe(
			"@Component({ providers: [Delta, { useValue: 1 }, Alpha, Bravo] })\nclass App {}"
		);
	});

	it("still ignores host directives", () => {
		expect.assertions(1);

		expect(
			lintOrderSensitive("@Component({ hostDirectives: [Second, First] })\nclass App {}").messages
		).toStrictEqual([]);
	});
});
