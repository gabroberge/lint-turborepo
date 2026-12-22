/**
 * Disallow a provider whose token an earlier entry of the same `providers`
 * array already registers. Nest keeps the last one and silently drops the
 * others.
 *
 * Checked on the `providers` array of `@Module` and on the one of each object
 * a static method of the module class returns for it, each array on its own.
 * A class written by name is its own token. Two tokens are the same when they
 * are certainly the same: one class or `Symbol(…)` constant of the file, one
 * export of one module whatever its local alias, or one string, written as a
 * literal or through a constant. The report is on the token of the later
 * entry and names the line of the first one.
 *
 * Nothing is reported for a token whose identity is not certain, nor for
 * `APP_GUARD`, `APP_PIPE`, `APP_FILTER` and `APP_INTERCEPTOR` imported from
 * `@nestjs/core`, under which Nest keeps every provider.
 *
 * Deliberate limitations:
 * - The providers a spread or a variable brings are not read.
 * - The array of `@Module` is not compared with the one a static method
 *   returns, nor the arrays of two modules with each other.
 * - `Test.createTestingModule({ providers })` is not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noDuplicateProviderTokenRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow a provider whose token an earlier provider of the same module already registers.",
			recommended: true
		},
		messages: {
			duplicateToken:
				"`{{token}}` is already provided on line {{line}}. Nest keeps the last definition of a token and ignores the others: remove one of them."
		},
		schema: [],
		type: "problem"
	},
	name: "no-duplicate-provider-token"
};
