/**
 * Disallow a decorator that stores one value applied more than once on the
 * same class, member or parameter. Decorators run from the last to the first,
 * so the one written first overwrites the others, silently.
 *
 * Checked by default, each bound to its `@nestjs/common` import: `Catch`,
 * `Controller`, `Global`, `HttpCode`, `Injectable`, `Module`, `Redirect`,
 * `Render`, `Sse`, `Version`, and the HTTP method decorators as one group, so
 * that `@Get()` with `@Post()` is reported too. The second and later
 * applications are reported.
 *
 * `additionalDecorators` adds names to that list, for decorators that cannot
 * be recognized by their import, such as those made with
 * `Reflector.createDecorator`. They are matched by the name they are written
 * with, and their message does not say which application wins.
 *
 * Nothing is reported for decorators that accumulate (`UseGuards`, `Header`,
 * `SetMetadata`), for a local decorator named like a default one, nor for
 * two different decorators such as `@Injectable()` with `@Controller()`.
 *
 * Deliberate limitations:
 * - `@Sse()` with an HTTP method decorator is not reported.
 * - Decorators applied through `applyDecorators` or a local factory are not
 *   seen.
 * - Accessor properties are not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noDuplicateDecoratorsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [
			{
				additionalDecorators: []
			}
		],
		docs: {
			description: "Disallow a decorator that stores one value applied more than once on the same target.",
			recommended: true
		},
		messages: {
			conflictingHttpMethods:
				"`@{{first}}()` and `@{{decorator}}()` are both applied on {{target}} and only the first one counts. Declare one handler per HTTP method.",
			repeated: "`@{{decorator}}()` is applied more than once on {{target}} and only the first one counts.",
			repeatedConfigured:
				"`@{{decorator}}()` is applied more than once on {{target}}, and one application replaces the other.",
			repeatedRoute:
				"`@{{decorator}}()` is applied more than once on {{target}} and only the first one counts. To answer several paths, pass them to one decorator as an array."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					additionalDecorators: {
						items: {
							type: "string"
						},
						type: "array",
						uniqueItems: true
					}
				},
				type: "object"
			}
		],
		type: "problem"
	},
	name: "no-duplicate-decorators"
};
