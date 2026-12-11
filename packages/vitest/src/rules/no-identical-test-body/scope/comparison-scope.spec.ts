import { arrowFunctionExpression, blockStatement, expressionStatement, withParents } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { describeCall } from "../../../testing/describe-call";
import { itCall } from "../../../testing/it-call";
import { createComparisonScope } from "./comparison-scope";

function describeWith(statements: ESTree.Statement[]): ESTree.CallExpression {
	return describeCall(arrowFunctionExpression(blockStatement(statements)));
}

describe(createComparisonScope, () => {
	describe("when the same identity is recorded twice in the file", () => {
		it("treats only the later copy as a repeat", () => {
			expect.assertions(3);

			const first = itCall();
			const second = itCall();
			const third = itCall();
			withParents(blockStatement([first, second, third].map((test) => expressionStatement(test))));
			const scope = createComparisonScope();

			expect(scope.isLaterCopy(first, "body")).toBe(false);
			expect(scope.isLaterCopy(second, "body")).toBe(true);
			expect(scope.isLaterCopy(third, "body")).toBe(true);
		});
	});

	describe("when two identities are recorded in the file", () => {
		it("treats them as distinct", () => {
			expect.assertions(2);

			const first = itCall();
			const second = itCall();
			const third = itCall();
			withParents(blockStatement([first, second, third].map((test) => expressionStatement(test))));
			const scope = createComparisonScope();
			scope.isLaterCopy(first, "first");

			expect(scope.isLaterCopy(second, "second")).toBe(false);
			expect(scope.isLaterCopy(third, "first")).toBe(true);
		});
	});

	describe("when a test sits in a describe", () => {
		it("does not share identities with the file", () => {
			expect.assertions(2);

			const inFile = itCall();
			const inSuite = itCall();
			const later = itCall();
			withParents(
				blockStatement([
					expressionStatement(inFile),
					expressionStatement(describeWith([expressionStatement(inSuite), expressionStatement(later)]))
				])
			);
			const scope = createComparisonScope();
			scope.isLaterCopy(inFile, "body");

			expect(scope.isLaterCopy(inSuite, "body")).toBe(false);
			expect(scope.isLaterCopy(later, "body")).toBe(true);
		});
	});

	describe("when tests sit in sibling describes", () => {
		it("does not share identities between them", () => {
			expect.assertions(1);

			const first = itCall();
			const second = itCall();
			withParents(
				blockStatement([
					expressionStatement(describeWith([expressionStatement(first)])),
					expressionStatement(describeWith([expressionStatement(second)]))
				])
			);
			const scope = createComparisonScope();
			scope.isLaterCopy(first, "body");

			expect(scope.isLaterCopy(second, "body")).toBe(false);
		});
	});

	describe("when a describe is nested inside another", () => {
		it("does not share identities with the parent", () => {
			expect.assertions(1);

			const outer = itCall();
			const inner = itCall();
			withParents(
				describeWith([
					expressionStatement(outer),
					expressionStatement(describeWith([expressionStatement(inner)]))
				])
			);
			const scope = createComparisonScope();
			scope.isLaterCopy(outer, "body");

			expect(scope.isLaterCopy(inner, "body")).toBe(false);
		});
	});

	describe("when a test sits in a function that is not a describe callback", () => {
		it("stays in the file scope", () => {
			expect.assertions(1);

			const inFile = itCall();
			const inHelper = itCall();
			withParents(
				blockStatement([
					expressionStatement(inFile),
					expressionStatement(arrowFunctionExpression(blockStatement([expressionStatement(inHelper)])))
				])
			);
			const scope = createComparisonScope();
			scope.isLaterCopy(inFile, "body");

			expect(scope.isLaterCopy(inHelper, "body")).toBe(true);
		});
	});
});
