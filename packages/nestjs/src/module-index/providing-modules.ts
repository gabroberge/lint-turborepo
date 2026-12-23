import type { TokenIdentity } from "../module-metadata";
import { sameToken } from "../module-metadata";
import type { IndexedModule, ModuleIndex } from "./module-index";

/**
 * The modules of `index` that provide `token` by naming it in `providers`,
 * in `@Module` or in an object one of their static methods returns, each
 * once, in the order of the index. The token is a class of the project or
 * of a package. A provider object that registers or instantiates the class
 * does not name it, and neither does a forward reference.
 */
export function providingModules(index: ModuleIndex, token: TokenIdentity): IndexedModule[] {
	return index.modules.filter((module) => {
		const { definition } = module;

		return [definition.decorator, ...definition.dynamic].some((metadata) =>
			metadata.providers.entries.some((entry) => entry.kind === "reference" && sameToken(entry.token, token))
		);
	});
}
