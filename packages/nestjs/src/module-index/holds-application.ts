import { factoryCalls } from "../application-bootstrap";
import type { ProgramReader } from "../module-metadata";

/**
 * Whether a file of the project starts a Nest application: it calls a
 * method of `NestFactory`, bound to its value import from `@nestjs/core`.
 * Only a project that holds an application shows which of its classes no
 * module provides; the classes of any other project, a library for one, are
 * provided by the applications of other projects.
 *
 * Read once per program.
 */
export function holdsApplication(reader: ProgramReader): boolean {
	return factoryCalls(reader).length > 0;
}
