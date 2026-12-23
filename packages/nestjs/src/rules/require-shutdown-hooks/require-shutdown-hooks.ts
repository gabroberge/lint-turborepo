/**
 * Require an application that starts listening to have a shutdown strategy
 * for termination signals. Nest listens to no signal by default, so
 * `SIGTERM` ends the process before `onModuleDestroy`,
 * `beforeApplicationShutdown` and `onApplicationShutdown` run.
 *
 * An application is the result of `NestFactory.create()` or
 * `NestFactory.createMicroservice()`, `NestFactory` bound to its import from
 * `@nestjs/core`. It is judged when the same code calls `listen()` or
 * `startAllMicroservices()` on it, and the report is on the first such call.
 * The application is followed through the `const` or once-assigned variable
 * that holds it, through the methods that return it, and into the functions
 * it is passed to.
 *
 * Covered, and not reported:
 * - `enableShutdownHooks()` is called on it by code that runs whenever the
 *   starting call does: outside any condition, loop, `catch` or nested
 *   function that does not also hold the starting call, or in every branch
 *   of an `if` / `else`;
 * - a function nested in that code always calls `close()` on it, itself or
 *   through a function it passes it to, and is registered with
 *   `process.on()` or `process.once()` for a constant signal name by code
 *   that runs in the same sense.
 *
 * A function the application is passed to is read with its parameter
 * standing for the application: on the file for a function it declares, on
 * the program of the TypeScript project for an imported one, three calls
 * deep. The program is asked for only when an application reaches an
 * imported function while nothing in the file covers it.
 *
 * `close()` anywhere else covers nothing, nor does a signal handler that
 * does something else. `enableShutdownHooks()` reached under a condition
 * only gets a message of its own, without suggestion.
 *
 * Nothing is reported when what may cover cannot be established:
 * - the application is returned, exported, stored in a property, in a
 *   destructuring pattern or in a variable declared outside the function, or
 *   passed to a method, to a function that cannot be read or to `new`. A
 *   function, static method or class imported from a `@nestjs/…` package is
 *   not such an escape;
 * - `enableShutdownHooks()` or `close()` is called in a callback that is not
 *   a readable signal handler, under a condition inside a handler, or after
 *   a statement that may return or throw;
 * - `enableShutdownHooks()` is called on what `connectMicroservice()`
 *   returns.
 *
 * Deliberate limitations:
 * - Which signals are listened to is not judged.
 * - An application returned by a function of the project, or received from
 *   a promise callback, is not followed.
 * - Listening started inside a function the application is passed to is not
 *   reported.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

const MISSING =
	"This application starts without shutdown hooks, so a termination signal ends the process before `onModuleDestroy` and `onApplicationShutdown` run.";

export const requireShutdownHooksRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		docs: {
			description: "Require an application that starts listening to enable shutdown hooks or close on a signal.",
			recommended: false
		},
		hasSuggestions: true,
		messages: {
			conditional:
				"This application enables shutdown hooks only under a condition, so it can start without them.",
			enableHooks: "Call `{{name}}.enableShutdownHooks()` before this statement.",
			missing: `${MISSING} Call \`{{name}}.enableShutdownHooks()\` before it starts listening.`,
			missingAfterSetup: `${MISSING} Nothing enables them in {{functions}} either. Call \`enableShutdownHooks()\` on the application before it starts listening.`,
			missingOnExpression: `${MISSING} Call \`enableShutdownHooks()\` on it before it starts listening.`
		},
		schema: [],
		type: "suggestion"
	},
	name: "require-shutdown-hooks"
};
