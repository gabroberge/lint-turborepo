import type { CallExpression } from "typescript";

import type { ValueTrace } from "../application-bootstrap";
import type { ModuleEntry } from "../module-metadata";
import type { ApplicationModules } from "./application-modules";

/** An application a file of the project creates with `NestFactory`. */
export interface ProjectApplication {
	/** The call of `NestFactory` that creates it. */
	creation: CallExpression;
	/** The method of `NestFactory` called: `create`, `createMicroservice`… */
	method: string;
	/** The modules of the project reached from `root`. */
	modules: ApplicationModules;
	/**
	 * The first argument of the creation, read as an entry of `imports` is:
	 * a module class, a call of a static method of one, or unknown.
	 */
	root: ModuleEntry;
	/** What the code does with the application, read the first time it is asked for. */
	trace: () => ValueTrace<CallExpression>;
}
