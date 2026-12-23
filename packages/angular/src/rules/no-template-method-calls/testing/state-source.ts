import type { TypedSource } from "@gabroberge/oxlint-testing";
import { lines, suiteScoped, typedSource } from "@gabroberge/oxlint-testing";

import { fixtureDir } from "./fixture-dir";

const CODE = lines(
	'import type { Signal, WritableSignal } from "@angular/core";',
	'import { computed, input, linkedSignal, model, signal } from "@angular/core";',
	'import { SIGNAL as ANGULAR_SIGNAL } from "@angular/core/primitives/signals";',
	'import type { FormControl } from "@angular/forms";',
	'import type { Field, FieldState, FieldTree, ReadonlyFieldTree } from "@angular/forms/signals";',
	'import { form } from "@angular/forms/signals";',
	"",
	"declare const SIGNAL: unique symbol;",
	"type TitleSignal = Signal<string>;",
	"type StoreSignal = Signal<{ count: number }> & { count: Signal<number> };",
	"type EmailField = FieldTree<string>;",
	"",
	'export const title = signal("Orders");',
	"export const total = computed(() => 0);",
	'export const label = input("");',
	"export const code = input.required<string>();",
	"export const quantity = model(0);",
	"export const selected = linkedSignal(() => 0);",
	"export declare const aliasedSignal: TitleSignal;",
	"export declare const storeSignal: StoreSignal;",
	"export declare const eitherSignal: Signal<string> | WritableSignal<number>;",
	"export declare const brandedSignal: (() => string) & { [ANGULAR_SIGNAL]: unknown };",
	"export declare const fakeSignal: (() => string) & { [SIGNAL]: unknown };",
	'export declare const namedLikeBrand: (() => string) & { "__@SIGNAL@99": unknown };',
	"",
	'export const accountForm = form(signal({ email: "", tags: [""] }));',
	"export const email = accountForm.email;",
	"export const firstTag = accountForm.tags[0];",
	"export declare const readonlyEmail: ReadonlyFieldTree<string>;",
	"export declare const aliasedField: EmailField;",
	"export declare const plainField: Field<string>;",
	"export declare const controlField: FieldTree<FormControl<string>>;",
	"export declare const eitherField: FieldTree<string> | FieldTree<number>;",
	"export const readEmailState = (): FieldState<string> => email();",
	"export declare const ownField: (() => FieldState<string>) & { touched: boolean };",
	"export declare const fieldOrFunction: FieldTree<string> | (() => FieldState<string>);",
	"",
	"export declare const signalOrField: Signal<string> | FieldTree<string>;",
	"export declare const signalOrFunction: Signal<string> | (() => string);",
	"export const format = (value: number): string => String(value);",
	"export const maybeFormat: typeof format | undefined = format;",
	"export const holder = { name: signal('Ada') };",
	"export const anything: any = undefined;"
);

const source = suiteScoped(() => typedSource(CODE, `${fixtureDir}/state-source.ts`));

/**
 * A typed source with Angular state and plain values, compiled once for the
 * spec file that uses it. Its top-level declarations:
 *
 * - signals: `title`, `total`, `label`, `code`, `quantity`, `selected`,
 *   `aliasedSignal`, `storeSignal`, `eitherSignal` and `brandedSignal`;
 * - look-alikes of a signal: `fakeSignal` and `namedLikeBrand`;
 * - Signal Forms fields: `accountForm`, `email`, `firstTag`,
 *   `readonlyEmail`, `aliasedField`, `plainField`, `controlField` and
 *   `eitherField`;
 * - look-alikes of a field: `readEmailState`, `ownField` and
 *   `fieldOrFunction`;
 * - `signalOrField`, `signalOrFunction`, `format`, `maybeFormat`, `holder`
 *   and `anything`.
 */
export function stateSource(): TypedSource {
	return source();
}
