import { Linter } from "eslint";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import plugin from "../../dist/index.mjs";

const projectRoot = fileURLToPath(new URL("./project/", import.meta.url));
const file = `${projectRoot}src/main.js`;
const linter = new Linter({ configType: "flat", cwd: projectRoot });
const loadedModules = createRequire(import.meta.url).cache;

function typescriptIsLoaded() {
	return Object.keys(loadedModules).some((loaded) => loaded.includes("/node_modules/typescript/"));
}

console.log(`plugin imported, typescript loaded: ${typescriptIsLoaded()}`);

const messages = linter.verify(readFileSync(file, "utf8"), [{ files: ["**/*.js"], ...plugin.configs.all }], {
	filename: file
});

console.log(`file linted with ${messages.length} messages, typescript loaded: ${typescriptIsLoaded()}`);
