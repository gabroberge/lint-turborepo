import ts from "typescript";
import { describe, expect, it } from "vitest";

import { parsingKey } from "./parsing-key";

const OPTIONS: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 };

describe(parsingKey, () => {
	it.each<[string, ts.CompilerOptions]>([
		["the same options", {}],
		["another strictness", { strict: true }],
		["other path mappings", { paths: { library: ["./library"] } }],
		["other global types", { types: ["node"] }]
	])("gives the same key for %s", (_name, others) => {
		expect.assertions(1);

		expect(parsingKey(ts, { ...OPTIONS, ...others })).toBe(parsingKey(ts, OPTIONS));
	});

	it.each<[string, ts.CompilerOptions]>([
		["another target", { target: ts.ScriptTarget.ES2023 }],
		["another module format", { module: ts.ModuleKind.NodeNext }],
		["another module resolution", { moduleResolution: ts.ModuleResolutionKind.Bundler }],
		["another module detection", { moduleDetection: ts.ModuleDetectionKind.Force }],
		["another JSX mode", { jsx: ts.JsxEmit.ReactJSX }],
		["unreachable code reported", { allowUnreachableCode: false }]
	])("gives another key for %s", (_name, others) => {
		expect.assertions(1);

		expect(parsingKey(ts, { ...OPTIONS, ...others })).not.toBe(parsingKey(ts, OPTIONS));
	});
});
