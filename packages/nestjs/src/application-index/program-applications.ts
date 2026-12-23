import type { CallExpression, Program } from "typescript";

import type { FactoryCall, ValueTrace } from "../application-bootstrap";
import { factoryCalls, typedApplicationTrace } from "../application-bootstrap";
import { programModuleIndex } from "../module-index";
import type { ModuleEntry, ProgramReader } from "../module-metadata";
import { elementEntry } from "../module-metadata";
import { applicationModules } from "./application-modules";
import type { ProjectApplication } from "./project-application";

const applications = new WeakMap<Program, ProjectApplication[]>();

/**
 * The applications the files of a project create with a method of
 * `NestFactory` of `@nestjs/core`, one per call, in the order of the files
 * of the program, each with the modules reached from its root module.
 *
 * Built the first time the program is asked for and kept as long as the
 * program is, like the module index it reads: the workspace gives a new
 * program after any change, an unsaved edit included.
 */
export function programApplications(reader: ProgramReader): ProjectApplication[] {
	const known = applications.get(reader.program);
	if (known !== undefined) {
		return known;
	}

	const created = factoryCalls(reader).map((found) => projectApplication(reader, found));
	applications.set(reader.program, created);

	return created;
}

function projectApplication(reader: ProgramReader, found: FactoryCall): ProjectApplication {
	const root = rootEntry(reader, found.call);
	let trace: ValueTrace<CallExpression> | undefined;

	return {
		creation: found.call,
		method: found.method,
		modules: applicationModules(programModuleIndex(reader.ts, reader.program), root),
		root,
		trace: () => {
			trace ??= typedApplicationTrace(reader, found.call);

			return trace;
		}
	};
}

function rootEntry(reader: ProgramReader, creation: CallExpression): ModuleEntry {
	const [root] = creation.arguments;
	if (root === undefined || reader.ts.isSpreadElement(root)) {
		return { kind: "unknown" };
	}

	return elementEntry(reader, root);
}
