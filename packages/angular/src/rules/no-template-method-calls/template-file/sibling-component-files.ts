import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/**
 * The TypeScript files next to `templateFile` that may declare its
 * component: they mention `templateUrl` and the template's file name.
 */
export function siblingComponentFiles(templateFile: string): string[] {
	const directory = dirname(templateFile);
	const templateName = basename(templateFile);

	return readdirSync(directory)
		.filter((name) => name.endsWith(".ts") && !name.endsWith(".d.ts"))
		.map((name) => join(directory, name))
		.filter((file) => {
			const text = readFileSync(file, "utf8");

			return text.includes("templateUrl") && text.includes(templateName);
		});
}
