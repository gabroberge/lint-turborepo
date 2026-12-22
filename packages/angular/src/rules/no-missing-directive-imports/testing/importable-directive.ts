import type { ImportableDirective } from "../../../workspace";
import { typescript } from "../../../workspace";

/** An importable directive named `name`, with a class declaration of its own, standalone unless NgModules export it. */
export function importableDirective(
	name: string,
	selector: string,
	ngModules: readonly string[] = []
): ImportableDirective {
	const { factory } = typescript();
	const declaration = factory.createClassDeclaration(undefined, name, undefined, undefined, []);

	return { declaration, name, ngModules, selector, standalone: ngModules.length === 0 };
}
