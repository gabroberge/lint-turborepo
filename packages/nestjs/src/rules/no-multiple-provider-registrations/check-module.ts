import type { Context, ESTree } from "@oxlint/plugins";

import { lintedDeclaration, locatedEntries, providingModules } from "../../module-index";
import { moduleDefinitionOf } from "../../module-metadata";
import { classProviders } from "./candidate/class-providers";
import { classExport } from "./export/class-export";
import { registrationMessage } from "./message/registration-message";
import { duplicateRegistration } from "./registration/duplicate-registration";
import { isInstanceShared } from "./scope/is-instance-shared";

export function checkModule(context: Context, node: ESTree.Class, allowedProviders: ReadonlySet<string>): void {
	const definition = moduleDefinitionOf(context.sourceCode, node);
	if (definition === null) {
		return;
	}

	// The program of the project is asked for only once the file shows a name in `providers`.
	const written = classProviders(definition).map((provider) => provider.entry);
	if (written.length === 0) {
		return;
	}

	const declared = lintedDeclaration(context, node);
	const indexed = declared?.index.moduleOf(declared.token) ?? null;
	if (declared === null || indexed === null) {
		return;
	}

	const { index } = declared;

	for (const { entry, token } of classProviders(indexed.definition)) {
		const scope = index.classOf(token)?.scope ?? null;
		if (allowedProviders.has(token.name) || !isInstanceShared(scope)) {
			continue;
		}

		const registrations = providingModules(index, token).map((providing) => ({
			exports: classExport(providing.definition, token),
			module: providing.token
		}));
		const duplicate = duplicateRegistration(indexed.token, registrations);
		const [located] = locatedEntries(indexed, [entry], written);
		if (duplicate !== null && located !== undefined) {
			context.report({ ...registrationMessage(token.name, duplicate), node: located.node });
		}
	}
}
