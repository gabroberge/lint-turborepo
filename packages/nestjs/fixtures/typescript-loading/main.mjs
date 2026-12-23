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

const forwardedImport =
	'import { forwardRef } from "@nestjs/common";\nexport const imports = [forwardRef(() => imports)];\n';
const syntactic = linter.verify(forwardedImport, [{ files: ["**/*.js"], ...plugin.configs.all }], {
	filename: `${packageRoot}fixtures/typescript-loading/app.module.js`
});

console.log(`syntactic rules report ${reportedRules(syntactic)}, typescript loaded: ${typescriptIsLoaded()}`);

// The TypeScript parser loads `typescript` for itself. Once it has parsed a file, its copy is
// forgotten, so that `typescript` is loaded again only when the plugin asks for it.
const { parser } = await import("typescript-eslint");
const project = `${packageRoot}fixtures/no-unregistered-provider-exports/src/users/`;
const typescriptFiles = { files: ["**/*.ts"], languageOptions: { parser } };

linter.verify("export {};\n", [typescriptFiles], { filename: `${project}parsed.ts` });

for (const file of Object.keys(loadedModules)) {
	if (file.includes("/node_modules/typescript/")) {
		delete loadedModules[file];
	}
}

function lintedInProject(name, config) {
	const file = `${project}${name}`;

	return linter.verify(readFileSync(file, "utf8"), [{ ...typescriptFiles, ...config }], { filename: file });
}

lintedInProject("users.service.ts", plugin.configs.all);

console.log(`every rule linted a project file without a module, typescript loaded: ${typescriptIsLoaded()}`);

const typed = lintedInProject("users.module.ts", {
	plugins: plugin.configs.all.plugins,
	rules: { "nestjs/no-unregistered-provider-exports": "error" }
});

console.log(`typed rules report ${reportedRules(typed)}, typescript loaded: ${typescriptIsLoaded()}`);
