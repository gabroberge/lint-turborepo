import type ts from "typescript";

import type { ProjectConfiguration } from "../project/project-configuration";
import { configurationErrors } from "./configuration-errors";
import type { TypeScript } from "./type-script";

/**
 * The configuration of the project of `tsconfig`, as TypeScript reads it.
 * Throws when the tsconfig file cannot be used: a rule that went on without
 * the project would report nothing, as if the code were clean.
 */
export function typescriptConfiguration(typescript: TypeScript, tsconfig: string): ProjectConfiguration {
	const unreadable: ts.Diagnostic[] = [];
	const parsed = typescript.getParsedCommandLineOfConfigFile(tsconfig, undefined, {
		...typescript.sys,
		onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
			unreadable.push(diagnostic);
		}
	});
	const messages = configurationErrors(typescript, [...unreadable, ...parsingDiagnostics(typescript, parsed)]);

	if (parsed === undefined || messages.length > 0) {
		throw new Error(`The TypeScript project of ${tsconfig} cannot be read: ${messages.join(" ")}`);
	}

	return { options: parsed.options, rootNames: parsed.fileNames };
}

function parsingDiagnostics(
	typescript: TypeScript,
	parsed: ts.ParsedCommandLine | undefined
): readonly ts.Diagnostic[] {
	if (parsed === undefined) {
		return [];
	}

	return typescript.getConfigFileParsingDiagnostics(parsed);
}
