import { Linter } from "eslint";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import plugin from "../../dist/index.mjs";

// The typed rule to prove, and the fixture file it has something to check in.
const [typedRule, checkedFile] = process.argv.slice(2);

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const fixtures = `${packageRoot}fixtures/`;
const linter = new Linter({ configType: "flat", cwd: packageRoot });
const loadedModules = createRequire(import.meta.url).cache;

// Files of TypeScript projects in which no typed rule has anything to ask a program:
// a class without a module, a class whose parameters all name their token, a controller
// whose handlers are decided by their decorators, their parameters or their written return type,
// classes with a decorator, a decorated constructor parameter or no constructor parameter,
// modules whose arrays name no class, scheduled classes without a constructor parameter,
// and an application a function of its own file covers before an imported one is read.
const idleFiles = [
	"no-unregistered-provider-exports/src/users/users.service.ts",
	"no-uninjectable-parameter/enabled/src/tokens.facade.ts",
	"prefer-no-content-response/project/src/decided.controller.ts",
	"require-injectable-decorator/project/src/decided.ts",
	"no-misplaced-module-metadata/project/src/decided.module.ts",
	"no-multiple-provider-registrations/project/src/decided.module.ts",
	"no-request-scope-in-singleton-host/project/src/decided.ts",
	"require-shutdown-hooks/project/src/decided.main.ts"
];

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
	filename: `${fixtures}typescript-loading/app.module.js`
});

console.log(`syntactic rules report ${reportedRules(syntactic)}, typescript loaded: ${typescriptIsLoaded()}`);

// The TypeScript parser loads `typescript` for itself. Once it has parsed a file, its copy is
// forgotten, so that `typescript` is loaded again only when the plugin asks for it.
const { parser } = await import("typescript-eslint");
const typescriptFiles = { files: ["**/*.ts"], languageOptions: { parser } };

linter.verify("export {};\n", [typescriptFiles], { filename: `${fixtures}${idleFiles[0]}` });

for (const file of Object.keys(loadedModules)) {
	if (file.includes("/node_modules/typescript/")) {
		delete loadedModules[file];
	}
}

function lintedInProject(name, config) {
	const file = `${fixtures}${name}`;

	return linter.verify(readFileSync(file, "utf8"), [{ ...typescriptFiles, ...config }], { filename: file });
}

// Each file above declares a provider or a controller, which `no-unprovided-injectable` looks up
// in the modules of its project: that rule is off for them, and has an idle file of its own.
const withoutUnprovided = {
	...plugin.configs.all,
	rules: { ...plugin.configs.all.rules, "nestjs/no-unprovided-injectable": "off" }
};

// One of them declares a controller whose handlers have no guard, which `require-route-guard` looks up
// in the applications of its project: that rule is off for them as well, and has an idle file of its own,
// a controller guarded on its class.
const withoutApplicationRules = {
	...withoutUnprovided,
	rules: { ...withoutUnprovided.rules, "nestjs/require-route-guard": "off" }
};

for (const file of idleFiles) {
	lintedInProject(file, withoutApplicationRules);
}

lintedInProject("require-route-guard/project/src/decided.controller.ts", withoutUnprovided);
lintedInProject("no-unprovided-injectable/project/src/decided.ts", plugin.configs.all);

console.log(`every rule linted project files with nothing to check, typescript loaded: ${typescriptIsLoaded()}`);

const typed = lintedInProject(checkedFile, {
	plugins: plugin.configs.all.plugins,
	rules: { [typedRule]: "error" }
});

console.log(`the typed rule reports ${reportedRules(typed)}, typescript loaded: ${typescriptIsLoaded()}`);
