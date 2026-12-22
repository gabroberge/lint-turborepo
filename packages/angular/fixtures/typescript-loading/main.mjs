import * as templateParser from "@angular-eslint/template-parser";
import { Linter } from "eslint";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import plugin from "../../dist/index.mjs";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const linter = new Linter({ configType: "flat", cwd: packageRoot });
const loadedModules = createRequire(import.meta.url).cache;

function typescriptIsLoaded() {
	return Object.keys(loadedModules).some((file) => file.includes("/node_modules/typescript/"));
}

function reportedRules(messages) {
	return [...new Set(messages.map((message) => message.ruleId))].join(", ");
}

console.log(`plugin imported, typescript loaded: ${typescriptIsLoaded()}`);

const unsortedSignals = "class Counter {\n\tzoom = signal(1);\n\tpage = signal(0);\n}\n";
const syntactic = linter.verify(unsortedSignals, [{ files: ["**/*.js"], ...plugin.configs.recommended }], {
	filename: `${packageRoot}fixtures/typescript-loading/counter.js`
});

console.log(`syntactic rules report ${reportedRules(syntactic)}, typescript loaded: ${typescriptIsLoaded()}`);

const card = `${packageRoot}fixtures/workspace/app/card.html`;
const typed = linter.verify(
	readFileSync(card, "utf8"),
	[{ files: ["**/*.html"], languageOptions: { parser: templateParser }, ...plugin.configs.templates }],
	{ filename: card }
);

console.log(`typed rules report ${reportedRules(typed)}, typescript loaded: ${typescriptIsLoaded()}`);
