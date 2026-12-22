import { describe, expect, it } from "vitest";

import { importableDirective } from "../testing/importable-directive";
import { importAdvice } from "./import-advice";

const tip = importableDirective("Tip", "[appTip]");
const tooltip = importableDirective("Tooltip", "[appTooltip]");
const ngModel = importableDirective("NgModel", "[ngModel]", ["FormsModule"]);
const status = importableDirective("NgControlStatus", "[ngModel]", ["FormsModule", "ReactiveFormsModule"]);
const required = importableDirective("RequiredValidator", "[required][ngModel]", [
	"FormsModule",
	"ReactiveFormsModule"
]);

describe(importAdvice, () => {
	it.each([
		["a standalone directive by its name", [tip], "`Tip`"],
		["the NgModule of a directive that one exports", [ngModel], "`FormsModule`"],
		[
			"the NgModules of a directive that several export, as alternatives",
			[required],
			"`FormsModule` or `ReactiveFormsModule`"
		],
		["one NgModule another directive needs already", [ngModel, required], "`FormsModule`"],
		["the same alternatives once", [status, required], "`FormsModule` or `ReactiveFormsModule`"],
		["each standalone directive", [tip, tooltip], "`Tip` and `Tooltip`"]
	])("names %s", (_name, directives, advice) => {
		expect.assertions(1);

		expect(importAdvice(directives)).toBe(advice);
	});
});
