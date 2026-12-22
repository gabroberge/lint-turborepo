import { isCallable, isDeclaredInPackage } from "@gabroberge/typescript-ast";
import type ts from "typescript";

const WRITE_METHODS: ReadonlySet<string> = new Set(["set", "update"]);

/**
 * Whether `method` is the `set` or the `update` of a writable signal of
 * `@angular/core`, called on a value of type `receiver`: `WritableSignal`,
 * `ModelSignal`, what `linkedSignal` returns. It is decided by where the
 * member is declared and by the receiver being a signal, which is callable,
 * not by names: the `set` of a `Map` or of a store is not a signal write.
 */
export function isSignalWrite(checker: ts.TypeChecker, method: ts.Symbol, receiver: ts.Type): boolean {
	if (!WRITE_METHODS.has(method.name) || !isCallable(checker, receiver)) {
		return false;
	}

	return method.declarations?.some((declaration) => isDeclaredInPackage(declaration, "@angular/core")) ?? false;
}
