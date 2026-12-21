import type { AST } from "@angular/compiler";
import {
	Call,
	KeyedRead,
	NonNullAssert,
	ParenthesizedExpression,
	PropertyRead,
	SafeCall,
	SafeKeyedRead,
	SafePropertyRead
} from "@angular/compiler";
import type ts from "typescript";

import { isWithSource } from "../template/is-with-source";
import { keyedType } from "./keyed-type";
import { propertyType } from "./property-type";
import { returnType } from "./return-type";
import type { TemplateScope } from "./template-scope";

/**
 * The TypeScript type of a template expression, followed from the component
 * through property and keyed reads, calls, `!` and parentheses: `store.items`,
 * `user().name`, `items()[0]`. A name the template declares takes the type of
 * what declares it: a `@let` value, the items of a `@for` collection, an
 * `@if` condition, or the native element of a `#ref`. Any other expression,
 * a `let-` variable, a reference to a directive and a name the component does
 * not have give `null`: their type is unknown.
 */
export function expressionType(ast: AST, scope: TemplateScope): ts.Type | null {
	if (ast instanceof PropertyRead || ast instanceof SafePropertyRead) {
		return propertyType(ast, scope);
	}

	if (ast instanceof KeyedRead || ast instanceof SafeKeyedRead) {
		return keyedType(ast, scope);
	}

	if (ast instanceof Call || ast instanceof SafeCall) {
		return returnType(ast.receiver, scope);
	}

	if (isWithSource(ast)) {
		return expressionType(ast.ast, scope);
	}

	if (ast instanceof NonNullAssert || ast instanceof ParenthesizedExpression) {
		return expressionType(ast.expression, scope);
	}

	return null;
}
