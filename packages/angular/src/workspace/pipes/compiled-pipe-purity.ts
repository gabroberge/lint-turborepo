import { packagePipePurities } from "./package-pipe-purities";
import { packageRoot } from "./package-root";

/** The pipe purities of the packages read so far, by package root: an installed package does not change while linting. */
const packages = new Map<string, Map<string, boolean | null>>();

/**
 * Whether the pipe class `className`, declared in the declaration file
 * `declarationFile`, is pure, as the JavaScript of its package compiles it:
 * a declaration file does not say. `null` when the package does not compile
 * the class in a script its `package.json` leads to.
 */
export function compiledPipePurity(declarationFile: string, className: string): boolean | null {
	const root = packageRoot(declarationFile);
	if (root === null) {
		return null;
	}

	let purities = packages.get(root);

	if (purities === undefined) {
		purities = packagePipePurities(root);
		packages.set(root, purities);
	}

	return purities.get(className) ?? null;
}
