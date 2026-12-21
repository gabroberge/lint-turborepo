import { classSource, lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedInjectionsRule } from "./ordered-injections";
import { lint, lintWithFunctionNames } from "./testing/lint";

const unsorted = {
	message: "Sort these injected properties alphabetically.",
	ruleId: "angular/ordered-injections"
};

describe("ordered-injections meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedInjectionsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedInjectionsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedInjectionsRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-injections", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"private readonly api = inject(ApiService);",
			"private readonly dialog = inject(MatDialog);",
			"private readonly router = inject(Router);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts an unsorted group with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"private readonly router = inject(Router);",
				"private readonly api = inject(ApiService);",
				"private readonly dialog = inject(MatDialog);"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 19, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"private readonly api = inject(ApiService);",
				"private readonly dialog = inject(MatDialog);",
				"private readonly router = inject(Router);"
			)
		);
	});

	it("sorts groups separated by blank lines and modifiers on their own, with one report each", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"private readonly router = inject(Router);",
				"private readonly api = inject(ApiService);",
				"private readonly dialog = inject(MatDialog);",
				"",
				"private readonly session = inject(SessionService);",
				"private readonly config = inject(ConfigService);",
				"",
				"protected readonly translate = inject(TranslateService);",
				"protected readonly logger = inject(Logger);"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"private readonly api = inject(ApiService);",
				"private readonly dialog = inject(MatDialog);",
				"private readonly router = inject(Router);",
				"",
				"private readonly config = inject(ConfigService);",
				"private readonly session = inject(SessionService);",
				"",
				"protected readonly logger = inject(Logger);",
				"protected readonly translate = inject(TranslateService);"
			)
		);
	});

	it("never sorts across a blank line", () => {
		expect.assertions(1);

		const code = classSource(
			"private readonly router = inject(Router);",
			"",
			"private readonly api = inject(ApiService);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it.each([
		["accessibility", "private readonly router = inject(Router);", "protected readonly api = inject(ApiService);"],
		[
			"an implicit accessibility",
			"private readonly router = inject(Router);",
			"readonly api = inject(ApiService);"
		],
		["readonly", "private readonly router = inject(Router);", "private api = inject(ApiService);"],
		["static", "private static readonly router = inject(Router);", "private readonly api = inject(ApiService);"]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it("sorts generic and multiline calls", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"private readonly store = inject<Store<AppState>>(",
				"\tSTORE_TOKEN,",
				");",
				"private readonly config = inject<AppConfig>(APP_CONFIG);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"private readonly config = inject<AppConfig>(APP_CONFIG);",
				"private readonly store = inject<Store<AppState>>(",
				"\tSTORE_TOKEN,",
				");"
			)
		);
	});

	it("sorts calls with injection options", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"private readonly optional = inject(MyService, { optional: true });",
				"private readonly host = inject(ElementRef, { host: true, self: true });"
			)
		);

		expect(result.output).toBe(
			classSource(
				"private readonly host = inject(ElementRef, { host: true, self: true });",
				"private readonly optional = inject(MyService, { optional: true });"
			)
		);
	});

	it("moves the comments above a property and at the end of its line with it", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"// Navigation",
				"private readonly router = inject(Router); // app router",
				"/**",
				" * Backend",
				" */",
				"private readonly api = inject(ApiService);",
				"private readonly dialog = inject(MatDialog); /* modals */"
			)
		);

		expect(result.output).toBe(
			classSource(
				"/**",
				" * Backend",
				" */",
				"private readonly api = inject(ApiService);",
				"private readonly dialog = inject(MatDialog); /* modals */",
				"// Navigation",
				"private readonly router = inject(Router); // app router"
			)
		);
	});

	it("keeps the indentation of each line", () => {
		expect.assertions(1);

		const code = lines(
			"class Example {",
			"    private readonly router = inject(Router);",
			"    private readonly api = inject(ApiService);",
			"}"
		);

		expect(lint(code).output).toBe(
			lines(
				"class Example {",
				"    private readonly api = inject(ApiService);",
				"    private readonly router = inject(Router);",
				"}"
			)
		);
	});

	it("sorts private names", () => {
		expect.assertions(1);

		expect(lint(classSource("#router = inject(Router);", "#api = inject(ApiService);")).output).toBe(
			classSource("#api = inject(ApiService);", "#router = inject(Router);")
		);
	});

	it.each([
		["an input()", "readonly value = input<string>();"],
		["an ordinary field", "private readonly count = 0;"],
		["a method", "protected save(): void {}"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"private readonly router = inject(Router);",
				"private readonly dialog = inject(MatDialog);",
				member,
				"private readonly session = inject(SessionService);",
				"private readonly api = inject(ApiService);"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"private readonly dialog = inject(MatDialog);",
				"private readonly router = inject(Router);",
				member,
				"private readonly api = inject(ApiService);",
				"private readonly session = inject(SessionService);"
			)
		);
	});

	it.each([
		["an access on the result", "private readonly state = inject(Store).state;"],
		["a member call", "private readonly api = di.inject(ApiService);"],
		["a type assertion", "private readonly api = inject(ApiService) as Api;"],
		["a literal key", 'private readonly "api" = inject(ApiService);'],
		["another function", "private readonly api = provide(ApiService);"],
		["a computed key", "private readonly [key] = inject(ApiService);"]
	])("does not treat %s as an injection", (_case, member) => {
		expect.assertions(1);

		const code = classSource(
			"private readonly router = inject(Router);",
			member,
			"private readonly a = inject(A);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("ignores assignments in the constructor", () => {
		expect.assertions(1);

		const code = classSource(
			"private readonly router: Router;",
			"private readonly api: ApiService;",
			"constructor() {",
			"\tthis.router = inject(Router);",
			"\tthis.api = inject(ApiService);",
			"}"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("reports without a fix when sorting would initialize a property before one it reads", () => {
		expect.assertions(2);

		const code = classSource(
			"private readonly store = inject(Store);",
			"private readonly feature = inject(FEATURE, { optional: this.store.optional });"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("fixes a group whose reads keep their order once sorted", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"private readonly config = inject(Config);",
				"private readonly http = inject(HttpClient, { optional: this.config.optional });",
				"private readonly api = inject(ApiService);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"private readonly api = inject(ApiService);",
				"private readonly config = inject(Config);",
				"private readonly http = inject(HttpClient, { optional: this.config.optional });"
			)
		);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"// Navigation",
				"private readonly router = inject(Router); // app router",
				"private readonly api = inject(ApiService);",
				"",
				"protected readonly translate = inject(TranslateService);",
				"protected readonly logger = inject(Logger);"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});

describe("ordered-injections with functionNames", () => {
	const code = classSource(
		"private readonly users = injectQuery(() => usersQuery);",
		"private readonly router = inject(Router);",
		"private readonly api = inject(ApiService);"
	);

	it("sorts the calls of every configured function together", () => {
		expect.assertions(2);

		const result = lintWithFunctionNames(code, ["inject", "injectQuery"]);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(
			classSource(
				"private readonly api = inject(ApiService);",
				"private readonly router = inject(Router);",
				"private readonly users = injectQuery(() => usersQuery);"
			)
		);
	});

	it("treats an unlisted function as a member that ends the group", () => {
		expect.assertions(1);

		expect(lint(code).output).toBe(
			classSource(
				"private readonly users = injectQuery(() => usersQuery);",
				"private readonly api = inject(ApiService);",
				"private readonly router = inject(Router);"
			)
		);
	});

	it("replaces the default list", () => {
		expect.assertions(1);

		expect(lintWithFunctionNames(code, ["injectQuery"]).messages).toStrictEqual([]);
	});
});
