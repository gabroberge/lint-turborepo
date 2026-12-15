// Fixes the given files with Oxlint, then reports what is left, for lint-staged.
//
// Oxlint applies one pass of fixes: a fix that overlaps another, such as a statement fixed inside a function that
// `perfectionist/sort-modules` moves, is left for the next run. ESLint repeats up to 10 passes; this does the same, and
// stops as soon as a pass changes nothing.
//
// `.oxlintrc.json` loads the Sheriff plugin from `packages/sheriff/dist`, so the plugin is built first. Turbo replays
// the cached build when the sources have not changed.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../..");
const oxlint = join(root, "node_modules/.bin/oxlint");
const maxPasses = 10;
const files = process.argv.slice(2);

function contents() {
	return files.map((file) => readFileSync(file, "utf8"));
}

function run(command, args, stdio) {
	return spawnSync(command, args, { cwd: root, stdio }).status ?? 1;
}

const buildStatus = run(
	"bunx",
	["turbo", "run", "build", "--filter=@gabroberge/oxlint-plugin-sheriff", "--output-logs=errors-only"],
	"inherit"
);

if (buildStatus !== 0) {
	process.exit(buildStatus);
}

for (let pass = 0; pass < maxPasses; pass++) {
	const before = contents();

	run(oxlint, ["--fix", ...files], "ignore");

	if (contents().every((content, index) => content === before[index])) {
		break;
	}
}

process.exit(run(oxlint, files, "inherit"));
