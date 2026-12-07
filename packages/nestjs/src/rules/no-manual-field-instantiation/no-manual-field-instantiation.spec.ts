import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { noManualFieldInstantiationRule } from "./no-manual-field-instantiation";
import { lint } from "./testing/lint";

const manualInstantiation = {
	messageId: "manualInstantiation",
	ruleId: "nestjs/no-manual-field-instantiation"
};

const INJECTABLE_IMPORT = 'import { Injectable } from "@nestjs/common";';

function injectable(...body: string[]): string {
	return lines(INJECTABLE_IMPORT, "", "@Injectable()", "export class CustomerService {", ...body, "}");
}

describe("no-manual-field-instantiation meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noManualFieldInstantiationRule.defaultSeverity).toBe("error");
	});

	it("is not recommended", () => {
		expect.assertions(1);

		expect(noManualFieldInstantiationRule.meta?.docs?.recommended).toBe(false);
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noManualFieldInstantiationRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-manual-field-instantiation", () => {
	describe("when a NestJS-managed class instantiates a field", () => {
		it.each([
			["Controller", "@nestjs/common", '@Controller("customers")'],
			["Injectable", "@nestjs/common", "@Injectable()"],
			["Catch", "@nestjs/common", "@Catch()"],
			["WebSocketGateway", "@nestjs/websockets", "@WebSocketGateway()"],
			["Resolver", "@nestjs/graphql", "@Resolver()"],
			["CommandHandler", "@nestjs/cqrs", "@CommandHandler(CreateCustomer)"],
			["QueryHandler", "@nestjs/cqrs", "@QueryHandler(GetCustomer)"],
			["EventsHandler", "@nestjs/cqrs", "@EventsHandler(CustomerCreated)"],
			["Processor", "@nestjs/bullmq", '@Processor("customers")'],
			["Processor", "@nestjs/bull", '@Processor("customers")']
		])("reports it under %s from %s", (name, source, decorator) => {
			expect.assertions(2);

			const code = lines(
				`import { ${name} } from "${source}";`,
				"",
				decorator,
				"export class CustomerHandler {",
				"\tprivate readonly repository = new CustomerRepository();",
				"}"
			);

			const result = lint(code);

			expect(result.messages).toMatchObject([manualInstantiation]);
			expect(result.output).toBe(code);
		});

		it("reports the new expression", () => {
			expect.assertions(1);

			const result = lint(injectable("\tprivate readonly repository = new CustomerRepository();"));

			expect(result.messages).toMatchObject([{ ...manualInstantiation, column: 32, endColumn: 56, line: 5 }]);
		});

		it("reports each instantiated field", () => {
			expect.assertions(1);

			const result = lint(
				injectable(
					"\tprivate readonly repository = new CustomerRepository();",
					"\tprivate readonly calculator = new FeeCalculator(0.2);"
				)
			);

			expect(result.messages).toMatchObject([manualInstantiation, manualInstantiation]);
		});

		it.each([
			["a private name", "\t#repository = new CustomerRepository();"],
			["an accessor", "\taccessor repository = new CustomerRepository();"],
			["a computed key", '\t["repository"] = new CustomerRepository();'],
			["a type argument", "\tprivate readonly customers = new Map<string, Customer>();"]
		])("reports it on %s", (_, field) => {
			expect.assertions(1);

			expect(lint(injectable(field)).messages).toMatchObject([manualInstantiation]);
		});

		it.each([
			["as", "\tprivate readonly repository = new CustomerRepository() as Repository;"],
			["a non-null assertion", "\tprivate readonly repository = new CustomerRepository()!;"],
			["satisfies", "\tprivate readonly repository = new CustomerRepository() satisfies Repository;"],
			["parentheses", "\tprivate readonly repository = (new CustomerRepository());"]
		])("reports it wrapped in %s", (_, field) => {
			expect.assertions(1);

			expect(lint(injectable(field)).messages).toMatchObject([manualInstantiation]);
		});
	});

	describe("when the decorator is imported under another name", () => {
		it("reports an aliased import", () => {
			expect.assertions(1);

			const code = lines(
				'import { Injectable as Service } from "@nestjs/common";',
				"",
				"@Service()",
				"export class CustomerService {",
				"\tprivate readonly repository = new CustomerRepository();",
				"}"
			);

			expect(lint(code).messages).toMatchObject([manualInstantiation]);
		});

		it.each([
			["@nestjs/common", "@nest.Injectable()"],
			["@nestjs/cqrs", "@nest.CommandHandler(CreateCustomer)"],
			["@nestjs/bullmq", '@nest.Processor("customers")']
		])("reports a namespace import of %s", (source, decorator) => {
			expect.assertions(1);

			const code = lines(
				`import * as nest from "${source}";`,
				"",
				decorator,
				"export class CustomerService {",
				"\tprivate readonly repository = new CustomerRepository();",
				"}"
			);

			expect(lint(code).messages).toMatchObject([manualInstantiation]);
		});
	});

	describe("when the import is written after the class", () => {
		it.each([
			['import { Injectable } from "@nestjs/common";', "@Injectable()"],
			['import * as nest from "@nestjs/common";', "@nest.Injectable()"]
		])("reports `%s`", (declaration, decorator) => {
			expect.assertions(1);

			const code = lines(
				decorator,
				"export class CustomerService {",
				"\tprivate readonly repository = new CustomerRepository();",
				"}",
				"",
				declaration
			);

			expect(lint(code).messages).toMatchObject([manualInstantiation]);
		});
	});

	describe("when the class is nested in a function", () => {
		it.each([
			['import { Injectable } from "@nestjs/common";', "@Injectable()"],
			['import * as nest from "@nestjs/common";', "@nest.Injectable()"]
		])("reports it when nothing shadows `%s`", (declaration, decorator) => {
			expect.assertions(1);

			const code = lines(
				declaration,
				"",
				"export function build(): unknown {",
				`\t${decorator}`,
				"\tclass CustomerService {",
				"\t\tprivate readonly repository = new CustomerRepository();",
				"\t}",
				"",
				"\treturn CustomerService;",
				"}"
			);

			expect(lint(code).messages).toMatchObject([manualInstantiation]);
		});

		it.each([
			[
				"a constant shadowing a named import",
				'import { Injectable } from "@nestjs/common";',
				"(): unknown",
				"\tconst Injectable = (): ClassDecorator => () => undefined;",
				"@Injectable()"
			],
			[
				"a parameter shadowing a named import",
				'import { Injectable } from "@nestjs/common";',
				"(Injectable: () => ClassDecorator): unknown",
				"",
				"@Injectable()"
			],
			[
				"a constant shadowing a namespace import",
				'import * as nest from "@nestjs/common";',
				"(): unknown",
				"\tconst nest = { Injectable: (): ClassDecorator => () => undefined };",
				"@nest.Injectable()"
			],
			[
				"a parameter shadowing a namespace import",
				'import * as nest from "@nestjs/common";',
				"(nest: Decorators): unknown",
				"",
				"@nest.Injectable()"
			]
		])("does not report %s", (_, declaration, signature, shadow, decorator) => {
			expect.assertions(2);

			const code = lines(
				declaration,
				"",
				`export function build${signature} {`,
				shadow,
				`\t${decorator}`,
				"\tclass CustomerService {",
				"\t\tprivate readonly repository = new CustomerRepository();",
				"\t}",
				"",
				"\treturn CustomerService;",
				"}"
			);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});

	describe("when the decorator does not come from its NestJS module", () => {
		it.each([
			["another package", 'import { Injectable } from "@angular/core";', "@Injectable()"],
			["another NestJS module", 'import { Processor } from "@nestjs/common";', '@Processor("customers")'],
			["a type-only import", 'import type { Injectable } from "@nestjs/common";', "@Injectable()"],
			["a type-only specifier", 'import { type Injectable } from "@nestjs/common";', "@Injectable()"],
			["a local definition", "function Injectable(): ClassDecorator { return () => {}; }", "@Injectable()"],
			["a namespace without that export", 'import * as nest from "@nestjs/common";', "@nest.Module({})"],
			["a namespace of another package", 'import * as nest from "@angular/core";', "@nest.Injectable()"]
		])("does not report %s", (_, declaration, decorator) => {
			expect.assertions(2);

			const code = lines(
				declaration,
				"",
				decorator,
				"export class CustomerService {",
				"\tprivate readonly repository = new CustomerRepository();",
				"}"
			);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});

	describe("when allowedClasses is set", () => {
		const options = [{ allowedClasses: ["Logger"] }];

		it.each([
			["by name", "\tprivate readonly logger = new Logger(CustomerService.name);"],
			["through a namespace", "\tprivate readonly logger = new nest.Logger(CustomerService.name);"]
		])("does not report an allowed class %s", (_, field) => {
			expect.assertions(1);

			expect(lint(injectable(field), options).messages).toStrictEqual([]);
		});

		it("reports a class that is not allowed", () => {
			expect.assertions(1);

			const code = injectable(
				"\tprivate readonly logger = new Logger(CustomerService.name);",
				"\tprivate readonly repository = new CustomerRepository();"
			);

			expect(lint(code, options).messages).toMatchObject([manualInstantiation]);
		});

		it.each([
			["another namespace member", "\tprivate readonly other = new nest.Other();"],
			["a computed namespace member", '\tprivate readonly logger = new nest["Logger"](CustomerService.name);'],
			["a deeper member chain", "\tprivate readonly logger = new a.b.Logger(CustomerService.name);"]
		])("reports %s", (_, field) => {
			expect.assertions(1);

			expect(lint(injectable(field), options).messages).toMatchObject([manualInstantiation]);
		});
	});

	describe("when allowedClasses is not set", () => {
		it("reports a namespace member", () => {
			expect.assertions(1);

			const code = injectable("\tprivate readonly logger = new nest.Logger(CustomerService.name);");

			expect(lint(code).messages).toMatchObject([manualInstantiation]);
		});
	});

	describe("when the new expression is not an instance field initializer", () => {
		it.each([
			["a static field", "\tprivate static readonly cache = new Map();"],
			["a static accessor", "\tstatic accessor cache = new Map();"],
			["a static block", "\tstatic { new CustomerRepository(); }"],
			["a method body", "\tpublic create(): Customer { return new Customer(); }"],
			["a constructor body", "\tconstructor() { this.repository = new CustomerRepository(); }"],
			["a parameter default", "\tpublic create(customer = new Customer()): Customer { return customer; }"],
			[
				"a parameter property default",
				"\tconstructor(private readonly repository = new CustomerRepository()) {}"
			],
			["an arrow function field value", "\tprivate readonly create = () => new Customer();"],
			["a call argument", "\tprivate readonly repository = wrap(new CustomerRepository());"],
			["a conditional", "\tprivate readonly repository = ready ? new CustomerRepository() : null;"],
			["an array", "\tprivate readonly repositories = [new CustomerRepository()];"],
			["a nested class", "\tprivate readonly Nested = class { repository = new CustomerRepository(); };"],
			["an injected parameter", "\tconstructor(private readonly calculator: FeeCalculator) {}"],
			["a field without initializer", "\tprivate readonly repository!: CustomerRepository;"]
		])("does not report %s", (_, member) => {
			expect.assertions(2);

			const code = injectable(member);
			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});

	describe("when the class is not managed by NestJS", () => {
		it.each([
			[
				"an undecorated class",
				lines(
					"export class CustomerService {",
					"\tprivate readonly repository = new CustomerRepository();",
					"}"
				)
			],
			[
				"a class with another NestJS decorator",
				lines(
					'import { Module } from "@nestjs/common";',
					"",
					"@Module({})",
					"export class CustomerModule {",
					"\tprivate readonly repository = new CustomerRepository();",
					"}"
				)
			],
			[
				"an undecorated class next to a managed one",
				lines(
					INJECTABLE_IMPORT,
					"",
					"@Injectable()",
					"export class CustomerService {}",
					"",
					"export class CustomerFactory {",
					"\tprivate readonly repository = new CustomerRepository();",
					"}"
				)
			]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});
});
