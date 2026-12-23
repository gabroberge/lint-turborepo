import type { IndexedModule, ModuleIndex } from "../module-index";
import type { ModuleEntry, ModuleMetadata, SourcedEntry } from "../module-metadata";
import { fullMetadata, tokenKey } from "../module-metadata";

/** The modules of the project an application is made of. */
export interface ApplicationModules {
	/**
	 * `false` when the application may have modules that are not in
	 * `modules`: its root, an `imports` array or one of its entries cannot be
	 * read as a module. What no module of `modules` declares may then still
	 * be declared.
	 */
	complete: boolean;
	/** Each module reached from the root through `imports`, once, the root first. */
	modules: ReachedModule[];
}

/** A module of an application, with the metadata it has there. */
export interface ReachedModule {
	/**
	 * The metadata of `@Module` for a module imported by name. For a module
	 * imported through a call of one of its static methods, that metadata
	 * extended by every object its static methods return, since the index
	 * does not tell which method returns which.
	 */
	metadata: ModuleMetadata<SourcedEntry>;
	module: IndexedModule;
}

type Step = { dynamic: boolean; kind: "module"; module: IndexedModule } | { kind: "package" | "unreadable" };

interface VisitedModule {
	dynamic: boolean;
	module: IndexedModule;
}

const UNREADABLE: Step = { kind: "unreadable" };

/**
 * The modules of the project reached from `root`, the entry an application
 * is created from, through the `imports` of each module: by name, behind
 * `forwardRef()`, or through a call of a static method.
 *
 * A module of an installed package is not read and does not make the
 * application incomplete: its own modules and providers are not looked for.
 */
export function applicationModules(index: ModuleIndex, root: ModuleEntry): ApplicationModules {
	const reached = new Map<string, VisitedModule>();
	const pending: ModuleEntry[] = [root];
	let complete = true;

	for (let entry = pending.shift(); entry !== undefined; entry = pending.shift()) {
		const step = importStep(index, entry);
		if (step.kind === "unreadable") {
			complete = false;
		}

		if (step.kind !== "module") {
			continue;
		}

		const key = tokenKey(step.module.token) ?? "";
		const known = reached.get(key);
		if (known !== undefined && (known.dynamic || !step.dynamic)) {
			continue;
		}

		reached.set(key, { dynamic: step.dynamic, module: step.module });

		const { imports } = metadataOf(step.module, step.dynamic);
		complete &&= imports.resolved;
		pending.push(...imports.entries);
	}

	return {
		complete,
		modules: [...reached.values()].map(({ dynamic, module }) => ({ metadata: metadataOf(module, dynamic), module }))
	};
}

function importStep(index: ModuleIndex, entry: ModuleEntry): Step {
	if (entry.kind === "provider" || entry.kind === "unknown") {
		return UNREADABLE;
	}

	if (entry.token.kind === "import") {
		return { kind: "package" };
	}

	const module = index.moduleOf(entry.token);
	if (module === null) {
		return UNREADABLE;
	}

	return { dynamic: entry.kind === "dynamic-module", kind: "module", module };
}

function metadataOf(module: IndexedModule, dynamic: boolean): ModuleMetadata<SourcedEntry> {
	if (dynamic) {
		return fullMetadata(module.definition);
	}

	return module.definition.decorator;
}
