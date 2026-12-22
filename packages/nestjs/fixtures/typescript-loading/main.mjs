import { Linter } from "eslint";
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
