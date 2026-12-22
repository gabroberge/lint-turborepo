import { describe, expect, it } from "vitest";

import type { ModuleMetadata } from "../model/module-metadata";
import { metadataOf } from "../testing/metadata-of";
import { plainMetadata } from "../testing/plain-metadata";
import { referenceTo } from "../testing/reference-to";
import { visitStaticFunctions } from "../testing/visit-static-functions";
import { methodMetadata } from "./method-metadata";

interface Summary {
	metadata: ModuleMetadata[];
	resolved: boolean;
}

const IMPORT = 'import { ConnectionPool, ConnectionRegistry } from "./imported";';

/** The metadata the static member of `DatabaseModule` returns, reduced to the model. */
function returned(...member: string[]): Summary | undefined {
	const code = [IMPORT, "class DatabaseModule {", ...member, "}"];
	const [found] = visitStaticFunctions(code, (sourceCode, moduleClass, method) => {
		const { metadata, resolved } = methodMetadata(sourceCode, moduleClass, method);

		return { metadata: metadata.map((item) => plainMetadata(item)), resolved };
	});

	return found;
}

describe(methodMetadata, () => {
	describe("when every return is an object for the class", () => {
		it("reads the returned object", () => {
			expect.assertions(1);

			const found = returned(
				"static forRoot(): DynamicModule {",
				"\treturn { module: DatabaseModule, providers: [ConnectionRegistry], exports: [ConnectionRegistry] };",
				"}"
			);

			expect(found).toStrictEqual({
				metadata: [
					metadataOf({
						exports: [referenceTo("ConnectionRegistry")],
						providers: [referenceTo("ConnectionRegistry")]
					})
				],
				resolved: true
			});
		});

		it("reads the object of a method without an annotation", () => {
			expect.assertions(1);

			expect(
				returned("static register = () => ({ module: DatabaseModule, providers: [ConnectionPool] });")
			).toStrictEqual({
				metadata: [metadataOf({ providers: [referenceTo("ConnectionPool")] })],
				resolved: true
			});
		});

		it("reads one metadata per return", () => {
			expect.assertions(1);

			const found = returned(
				"static forRoot(pooled: boolean) {",
				"\tif (pooled) {",
				"\t\treturn { module: DatabaseModule, providers: [ConnectionPool] };",
				"\t}",
				"\treturn { module: this, providers: [ConnectionRegistry] };",
				"}"
			);

			expect(found).toStrictEqual({
				metadata: [
					metadataOf({ providers: [referenceTo("ConnectionPool")] }),
					metadataOf({ providers: [referenceTo("ConnectionRegistry")] })
				],
				resolved: true
			});
		});
	});

	describe("when a method that returns module metadata has a return that cannot be read", () => {
		it.each([
			["an annotated method that returns a call", "static forRoot(): DynamicModule { return buildModule(); }"],
			[
				"an annotated asynchronous method that returns a call",
				"static async forRootAsync(): Promise<DynamicModule> { return buildModule(); }"
			],
			[
				"an annotated method that returns an object for another class",
				"static forRoot(): DynamicModule { return { module: OtherModule }; }"
			]
		])("is unresolved without metadata for %s", (_, member) => {
			expect.assertions(1);

			expect(returned(member)).toStrictEqual({ metadata: [], resolved: false });
		});

		it("is unresolved and keeps the returns that could be read", () => {
			expect.assertions(1);

			const found = returned(
				"static forRoot(options?: Options) {",
				"\tif (options === undefined) {",
				"\t\treturn { module: DatabaseModule, providers: [ConnectionRegistry] };",
				"\t}",
				"\treturn buildModule(options);",
				"}"
			);

			expect(found).toStrictEqual({
				metadata: [metadataOf({ providers: [referenceTo("ConnectionRegistry")] })],
				resolved: false
			});
		});
	});

	describe("when the method does not return module metadata", () => {
		it.each([
			["a method that returns a value", "static create() { return new DatabaseModule(); }"],
			["a method that returns nothing", "static register(): void { registry.add(DatabaseModule); }"],
			["a method that returns an object for another class", "static other() { return { module: OtherModule }; }"]
		])("adds nothing and stays resolved for %s", (_, member) => {
			expect.assertions(1);

			expect(returned(member)).toStrictEqual({ metadata: [], resolved: true });
		});
	});
});
