import { NEST_COMMON } from "../nest-decorator";
import { MANAGED_CLASS_DECORATORS } from "./managed-class-decorators";

/**
 * What a class is to the module that lists it: a `module` goes in
 * `imports`, a `controller` in `controllers`, a `provider` in `providers`.
 */
export type ClassRole = "controller" | "module" | "provider";

/** A decorator as either reader names it: the name its NestJS package exports it under. */
export interface DecoratorName {
	name: string;
	package: string;
}

/**
 * The roles the NestJS decorators of a class give it, each once, in
 * alphabetical order: `module` under `@Module()` and `controller` under
 * `@Controller()` of `@nestjs/common`, `provider` under any other decorator
 * that hands a class to the container. None for a class without such a
 * decorator.
 */
export function classRoles(decorators: readonly DecoratorName[]): ClassRole[] {
	const roles = new Set(decorators.flatMap((decorator) => roleOf(decorator)));

	return [...roles].toSorted();
}

function roleOf(decorator: DecoratorName): ClassRole[] {
	if (decorator.package === NEST_COMMON && decorator.name === "Module") {
		return ["module"];
	}

	if (decorator.package === NEST_COMMON && decorator.name === "Controller") {
		return ["controller"];
	}

	if (MANAGED_CLASS_DECORATORS.get(decorator.package)?.has(decorator.name) === true) {
		return ["provider"];
	}

	return [];
}
