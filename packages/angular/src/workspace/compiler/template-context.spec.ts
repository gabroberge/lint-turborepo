import type { BindingPipe, Call, SafeCall, TmplAstBoundAttribute, TmplAstNode } from "@angular/compiler";
import { CombinedRecursiveAstVisitor, parseTemplate, TmplAstElement } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { propertyReads } from "../testing/property-reads";
import { typeOfName } from "../testing/type-of-name";
import { withTemplateContext } from "../testing/with-template-context";
import { workspaceFixture } from "../testing/workspace-fixture";
import { visitTemplate } from "../visit-template";
import { angularCompiler } from "./angular-compiler";
import type { TemplateContext } from "./template-context";
import { templateContext } from "./template-context";

class BoundAttributes extends CombinedRecursiveAstVisitor {
	public readonly attributes: TmplAstBoundAttribute[] = [];

	public override visitBoundAttribute(attribute: TmplAstBoundAttribute): void {
		this.attributes.push(attribute);
		super.visitBoundAttribute(attribute);
	}
}

/** The template Angular compiled for a component of the fixture. */
function compiledTemplate(file: string, component: string): TmplAstNode[] {
	const typeChecker = fixtureProgram().compiler.getTemplateTypeChecker();

	return typeChecker.getTemplate(fixtureClass(file, component)) ?? [];
}

/** The context of a component of the fixture over its compiled template. */
function contextOf(file: string, component: string): TemplateContext {
	return templateContext(fixtureProgram(), fixtureClass(file, component), compiledTemplate(file, component));
}

/** The file that declares what the context resolves its first read of the property `name` to. */
function declaringFile(context: TemplateContext, name: string): string | undefined {
	const symbol = resolved(context, name);
	if (symbol === null) {
		return undefined;
	}

	return context.tsSymbolOf(symbol)?.valueDeclaration?.getSourceFile().fileName;
}

/** What the context resolves its first read of the property `name` to. Throws when its nodes do not read `name`. */
function resolved(context: TemplateContext, name: string): ReturnType<TemplateContext["symbolOf"]> {
	const read = propertyReads(context.nodes).find((candidate) => candidate.name === name);
	if (read === undefined) {
		throw new Error(`${name} is not read in the template of ${context.component}`);
	}

	return context.symbolOf(read);
}

const PANEL = [
	'import { booleanAttribute, Component, Directive, input, Input, model } from "@angular/core";',
	'@Component({ selector: "app-card", template: "" })',
	"export class Card {",
	'	@Input() oldTitle = "";',
	"	@Input() set setter(value: number) {}",
	"	title = input<string>();",
	"	count = input(0, { transform: (value: string | number) => Number(value) });",
	"	anything = input<unknown>();",
	"	list = input<string[]>([]);",
	"	open = model(false);",
	"}",
	'@Directive({ selector: "[appFirst]" })',
	'export class First { shared = input<string>(""); }',
	'@Directive({ selector: "[appSecond]" })',
	'export class Second { shared = input<string>(""); }',
	"@Component({",
	'	selector: "app-panel",',
	"	imports: [Card, First, Second],",
	"	template: `",
	'		<app-card [oldTitle]="a" [setter]="a" [title]="a" [count]="a" [anything]="a" [list]="a" [(open)]="a" />',
	'		<app-card [unknown]="a" [attr.foo]="a" [class.bar]="a" [style.width]="a" />',
	'		<input [value]="a" />',
	'		<p appFirst appSecond [shared]="a"></p>`',
	"})",
	"export class Panel { a: any; }"
].join("\n");

class CallLikes extends CombinedRecursiveAstVisitor {
	public readonly nodes: (BindingPipe | Call | SafeCall)[] = [];

	public override visitCall(ast: Call, context: unknown): void {
		this.nodes.push(ast);
		super.visitCall(ast, context);
	}

	public override visitPipe(ast: BindingPipe, context: unknown): void {
		this.nodes.push(ast);
		super.visitPipe(ast, context);
	}

	public override visitSafeCall(ast: SafeCall, context: unknown): void {
		this.nodes.push(ast);
		super.visitSafeCall(ast, context);
	}
}

/** What each bound attribute of the panel template accepts, by the order the template writes them, as TypeScript prints it. */
function acceptedTypes(): (string | null)[] {
	return withTemplateContext({ "panel.ts": PANEL }, "Panel", (context) => {
		const visitor = new BoundAttributes();

		visitTemplate(visitor, context.nodes);

		return visitor.attributes.map((attribute) => {
			const type = context.acceptedTypeOf(attribute);
			if (type === null) {
				return null;
			}

			return context.checker.typeToString(type);
		});
	});
}

const CALLS = [
	'import { Component, Pipe } from "@angular/core";',
	'@Pipe({ name: "money" })',
	"export class Money {",
	"	transform(value: number, code: string): string {",
	"		return code + value;",
	"	}",
	"}",
	"@Component({",
	'	selector: "app-panel",',
	"	imports: [Money],",
	"	template: `",
	"		{{ take(a) }} {{ over(a) }} {{ maybe?.(a) }} {{ a | money: a }} {{ legacy(a) }}`",
	"})",
	"export class Panel {",
	"	a: any;",
	"	legacy: any;",
	"	maybe?: (n: number) => void;",
	"	take(n: number): void {}",
	"	over(n: number): void;",
	"	over(n: string): void;",
	"	over(n: any): void {}",
	"}"
].join("\n");

/** The signature each call and pipe of the calls template resolves to, with the number of signatures the callee declares. */
function signaturesOfCalls(): (string | null)[] {
	return withTemplateContext({ "panel.ts": CALLS }, "Panel", (context) => {
		const visitor = new CallLikes();

		visitTemplate(visitor, context.nodes);

		return visitor.nodes.map((node) => {
			const signatures = context.callSignaturesOf(node);
			if (signatures === null) {
				return null;
			}

			return `${context.checker.signatureToString(signatures.resolved)} of ${String(signatures.declared.length)}`;
		});
	});
}

describe(templateContext, { timeout: 60_000 }, () => {
	it("names the component", () => {
		expect.assertions(1);

		expect(contextOf("card.ts", "Card").component).toBe("Card");
	});

	it("gives the nodes it was given", () => {
		expect.assertions(1);

		const nodes = compiledTemplate("card.ts", "Card");

		expect(templateContext(fixtureProgram(), fixtureClass("card.ts", "Card"), nodes).nodes).toBe(nodes);
	});

	it("gives the type checker of the program that holds the type-checked templates", () => {
		expect.assertions(1);

		const current = fixtureProgram().compiler.getCurrentProgram();

		expect(contextOf("card.ts", "Card").checker).toBe(current.getTypeChecker());
	});

	describe("appliedDirectives", () => {
		it("gives the directives the component applies to an element", () => {
			expect.assertions(1);

			const context = contextOf("directives.ts", "Tips");
			const [element] = context.nodes;
			const names =
				element instanceof TmplAstElement &&
				context.appliedDirectives(element).map((directive) => directive.declaration.name?.text);

			expect(names).toContain("Host");
		});
	});

	describe("importableDirectives", () => {
		it("gives the directives of the program a component can import", () => {
			expect.assertions(1);

			const names = contextOf("card.ts", "Card")
				.importableDirectives()
				.map((directive) => directive.name);

			expect(names).toContain("Tip");
		});
	});

	describe("scope", () => {
		it("gives the compilation scope of the component", () => {
			expect.assertions(1);

			expect(contextOf("directives.ts", "Custom").scope()).toStrictEqual({ schemas: ["custom-elements"] });
		});
	});

	describe("isInput", () => {
		it("tells a member that Angular sets as an input of the component", () => {
			expect.assertions(1);

			expect(contextOf("card.ts", "Card").isInput("label")).toBe(true);
		});

		it.each([
			["a member that is no input", "model"],
			["a name the component does not declare", "missing"]
		])("does not tell %s", (_name, member) => {
			expect.assertions(1);

			expect(contextOf("card.ts", "Card").isInput(member)).toBe(false);
		});
	});

	describe("declaration", () => {
		it("gives the declaration of the component class", () => {
			expect.assertions(1);

			expect(contextOf("card.ts", "Card").declaration).toBe(fixtureClass("card.ts", "Card"));
		});
	});

	describe("hasWholeTemplate", () => {
		it("tells a component whose template Angular parsed in full", () => {
			expect.assertions(1);

			expect(contextOf("card.ts", "Card").hasWholeTemplate()).toBe(true);
		});
	});

	describe("isInputOutputOrQuery", () => {
		it.each([
			["an input", "name"],
			["an output", "saved"],
			["a query", "field"]
		])("tells %s of the component", (_name, member) => {
			expect.assertions(1);

			expect(contextOf("uses.ts", "Uses").isInputOutputOrQuery(member)).toBe(true);
		});

		it("does not tell a plain field", () => {
			expect.assertions(1);

			expect(contextOf("uses.ts", "Uses").isInputOutputOrQuery("label")).toBe(false);
		});
	});

	describe("queriedReference", () => {
		it("gives the reference that a view query of the component is named", () => {
			expect.assertions(1);

			expect(contextOf("uses.ts", "Uses").queriedReference("required")).toBe("field");
		});

		it("gives nothing for a plural query", () => {
			expect.assertions(1);

			expect(contextOf("uses.ts", "Uses").queriedReference("fields")).toBeNull();
		});
	});

	describe("sourceFiles", () => {
		it("gives the files the project writes", () => {
			expect.assertions(1);

			const names = contextOf("card.ts", "Card")
				.sourceFiles()
				.map((sourceFile) => sourceFile.fileName);

			expect(names).toContain(`${workspaceFixture}/app/model.ts`);
		});
	});

	describe("templateMembers", () => {
		it("gives the members its whole template and its host reference, whatever nodes it was given", () => {
			expect.assertions(1);

			const context = templateContext(fixtureProgram(), fixtureClass("uses.ts", "Uses"), []);
			const names = [...context.templateMembers()].map((member) =>
				angularCompiler().ts.getNameOfDeclaration(member)?.getText()
			);

			expect(names).toContain("count");
		});
	});

	describe("isMember", () => {
		it.each([
			["a property", "name"],
			["an accessor", "total"],
			["a method", "describe"],
			["a property of the base class", "inherited"]
		])("tells %s of the component class", (_name, member) => {
			expect.assertions(1);

			expect(contextOf("members.ts", "Members").isMember(member)).toBe(true);
		});

		it.each([
			["the name of an ES private member", "secret"],
			["a member every object has", "toString"],
			["a name the component does not declare", "missing"]
		])("does not tell %s", (_name, member) => {
			expect.assertions(1);

			expect(contextOf("members.ts", "Members").isMember(member)).toBe(false);
		});
	});

	describe("typeOf", () => {
		it.each([
			["a member of the component", "title", "WritableSignal<string>"],
			["a member of an imported type", "name", "string"],
			["a method of the component", "format", "(value: string) => string"]
		])("gives the type of %s", (_name, name, expected) => {
			expect.assertions(1);

			expect(typeOfName(contextOf("card.ts", "Card"), name)).toBe(expected);
		});

		it("gives each component its own type for the same expression of a shared template", () => {
			expect.assertions(1);

			const types = ["First", "Second"].map((component) =>
				typeOfName(contextOf("shared.ts", component), "title")
			);

			expect(types).toStrictEqual(["WritableSignal<string>", "() => string"]);
		});

		it("gives nothing for a node Angular did not compile for the component", () => {
			expect.assertions(1);

			const [read] = propertyReads(parseTemplate("{{ title }}", "card.html").nodes);

			expect(read === undefined || contextOf("card.ts", "Card").typeOf(read)).toBeNull();
		});
	});

	describe("typeAtUse", () => {
		it("gives the type the template narrows a variable to where it reads it", () => {
			expect.assertions(1);

			const context = contextOf("narrowed.ts", "Narrowed");
			const reads = propertyReads(context.nodes).filter((candidate) => candidate.name === "current");
			const types = reads.map((read) =>
				[context.typeOf(read), context.typeAtUse(read)].map(
					(type) => type && context.checker.typeToString(type)
				)
			);

			expect(types).toStrictEqual([["Model | null", "Model"]]);
		});

		it("gives what typeOf gives for an expression that is no variable", () => {
			expect.assertions(1);

			const context = contextOf("card.ts", "Card");
			const read = propertyReads(context.nodes).find((candidate) => candidate.name === "title");

			expect(read && context.typeAtUse(read)).toBe(read && context.typeOf(read));
		});
	});

	describe("compilerOptions", () => {
		it("gives the options of the project", () => {
			expect.assertions(1);

			expect(contextOf("card.ts", "Card").compilerOptions).toMatchObject({ strict: true });
		});
	});

	describe("symbolOf", () => {
		it("gives what Angular resolved an expression to", () => {
			expect.assertions(1);

			expect(resolved(contextOf("card.ts", "Card"), "title")).toMatchObject({
				kind: angularCompiler().ngc.SymbolKind.Expression
			});
		});

		it("gives nothing for a node Angular did not compile for the component", () => {
			expect.assertions(1);

			const [read] = propertyReads(parseTemplate("{{ title }}", "card.html").nodes);

			expect(read === undefined || contextOf("card.ts", "Card").symbolOf(read)).toBeNull();
		});
	});

	describe("tsSymbolOf", () => {
		it.each([
			["a member of the component", "title", "card.ts"],
			["a member of an imported type", "name", "model.ts"]
		])("gives the declaration of %s", (_name, name, file) => {
			expect.assertions(1);

			expect(declaringFile(contextOf("card.ts", "Card"), name)).toBe(`${workspaceFixture}/app/${file}`);
		});

		it("gives each component its own member for the same expression of a shared template", () => {
			expect.assertions(1);

			const kinds = ["First", "Second"].map((component) => {
				const context = contextOf("shared.ts", component);
				const symbol = resolved(context, "title");

				return symbol !== null && context.tsSymbolOf(symbol)?.valueDeclaration?.kind;
			});

			expect(kinds).toStrictEqual([
				angularCompiler().ts.SyntaxKind.PropertyDeclaration,
				angularCompiler().ts.SyntaxKind.MethodDeclaration
			]);
		});
	});

	describe("acceptedTypeOf", () => {
		it("gives what each kind of input accepts, and nothing for what sets no input", () => {
			expect.assertions(1);

			expect(acceptedTypes()).toStrictEqual([
				"string",
				"number",
				"string | undefined",
				"string | number",
				"unknown",
				"string[]",
				"boolean",
				null,
				null,
				null,
				null,
				null,
				null
			]);
		});
	});

	describe("callSignaturesOf", () => {
		it("gives the signature of each call and pipe, and nothing for a callee typed any", () => {
			expect.assertions(1);

			expect(signaturesOfCalls()).toStrictEqual([
				"(n: number): void of 1",
				"(n: number): void of 2",
				"(n: number): void | undefined of 1",
				"(value: number, code: string): string of 1",
				null
			]);
		});
	});
});
