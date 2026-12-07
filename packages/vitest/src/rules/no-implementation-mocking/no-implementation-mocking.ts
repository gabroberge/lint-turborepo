/**
 * Disallow asserting the result of a method the test itself mocked.
 *
 * `vi.spyOn(service, "calculateTotal").mockReturnValue(42)` followed by
 * `expect(service.calculateTotal()).toBe(42)` checks the mock, not the code.
 * Mocking a dependency and asserting the code that uses it is fine, and so is
 * asserting how a mock was called (`expect(spy).toHaveBeenCalledWith(...)`).
 *
 * Reported: the argument of a direct `expect(value).matcher(...)` statement in
 * an `it` / `test` body (through `.not`, `.resolves`, `.rejects`) when it is
 * - `receiver.method(...)`, optionally awaited,
 * - a variable declared in the same test body with `const` or `let` and
 *   initialized with `[await] receiver.method(...)` or with another such
 *   variable (aliases, followed one declaration at a time), or
 * - `result.field` where `result` is a `const` object literal with static keys
 *   whose `field` was initialized that way (`{ field: ... }` or `{ field }`),
 * and that method had a value-mocking spy when the call ran.
 *
 * A captured variable stops counting after any write to it: `=`, `+=`, `++`,
 * a destructuring assignment (which forgets everything), or a `for...of` /
 * `for...in` target, including writes inside conditions and blocks. A `let`
 * written from a nested function is never followed. A captured object stops
 * counting once a later statement mentions it at all, since that may mutate
 * it, and an object with a spread or computed key is never followed.
 *
 * A value-mocking spy is `vi.spyOn(receiver, "method")` (or `jest.spyOn`)
 * configured with `mockReturnValue`, `mockResolvedValue`, `mockRejectedValue`,
 * or `mockImplementation`, or one of their `Once` forms. The configuration may
 * be chained on the `spyOn` call or made later on a variable that holds the
 * spy. A bare `vi.spyOn` keeps the original implementation and is ignored.
 *
 * The rule replays, in execution order, the statements written directly in:
 * - each applicable `beforeEach`: the inline callbacks of `beforeEach` calls
 *   written directly at module level and in each enclosing `describe` callback,
 *   outermost first, each level in source order. Hooks of sibling `describe`s
 *   do not apply. When the test or one of its `describe`s is not written
 *   directly in the level around it (a loop, a helper function), or a level
 *   has a `beforeEach(setup)` passed by reference, no hook applies and only
 *   the test body counts.
 * - the test body, up to the `expect` statement.
 * Only top-level statements apply a mock: configuration inside a condition, a
 * loop, `try`, a logical expression, or a callback is not followed. A direct
 * `return` or `throw` ends its callback.
 *
 * Identity: the receiver of `vi.spyOn(receiver, "method")` and of
 * `receiver.method(...)` must resolve to the same variable through the scope
 * manager, so a shadowing declaration on either side is a different receiver.
 * Only identifier receivers are compared. The method name must be static: an
 * identifier, a string literal, or a template without expressions.
 *
 * A mock stops counting, without trying to prove it did not, after:
 * - `mockReset()` / `mockRestore()` on that spy, or on a spy the rule cannot
 *   identify (which forgets every mock);
 * - `vi.restoreAllMocks()` / `vi.resetAllMocks()` (or `jest.*`);
 * - any assignment to the receiver, to `receiver.method`, or to a destructuring
 *   pattern;
 * - for `Once` forms only, any later step that calls or constructs anything,
 *   since that call may consume the value.
 * Resets count anywhere in a step, including inside conditions and callbacks.
 * A `*Once` value layered on a persistent mock leaves the method mocked. A
 * constant that captured a mocked result is still reported after a reset.
 *
 * Deliberate limitations:
 * - Setup in `beforeAll`, in helpers, in callbacks nested in a hook or test,
 *   or in other modules is not followed. Neither are resets made there.
 * - `vi.mocked(...)`, `vi.fn()` assignments, `mock*` calls on a method through
 *   its receiver (`service.run.mockReturnValue`), and getter / setter spies
 *   are not value-mocking spies for this rule.
 * - Expectations nested in blocks or callbacks, `expect.soft`, and calls of
 *   the spy variable itself are not checked.
 * - Results captured by assignment (`result = service.run()`), in `var`, in a
 *   hook, through destructuring, in nested objects or arrays, or through an
 *   alias of an object's field are not followed.
 * - Hooks at one level are assumed to run in source order (Vitest's default
 *   `sequence.hooks`), and config-level `mockReset` / `restoreMocks` are
 *   assumed to run before the hooks.
 * - The subject under test is never inferred from names or titles.
 *
 * No autofix: the fix is to mock a dependency instead, which needs judgment.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noImplementationMockingRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow asserting the result of a method the test itself mocked."
		},
		messages: {
			mockedImplementation:
				"This asserts the value this method was mocked to produce. Mock its dependencies instead and assert the real implementation."
		},
		schema: [],
		type: "problem"
	},
	name: "no-implementation-mocking"
};
