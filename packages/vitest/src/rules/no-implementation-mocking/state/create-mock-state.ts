import type { BindingKey } from "../binding/binding-key";
import type { MethodTarget } from "../target/method-target";

/** `once` lasts until a later call may have consumed it; `persistent` until a reset. */
export type MockKind = "once" | "persistent";

export interface MockState {
	bindSpy: (spy: BindingKey, target: MethodTarget | null) => void;
	clearOnce: () => void;
	forgetAll: () => void;
	forgetBinding: (binding: BindingKey) => void;
	forgetFields: (binding: BindingKey) => void;
	isMocked: (target: MethodTarget) => boolean;
	isMockedField: (binding: BindingKey, field: string) => boolean;
	isMockedResult: (binding: BindingKey) => boolean;
	mock: (target: MethodTarget, kind: MockKind) => void;
	rememberFields: (binding: BindingKey, fields: ReadonlySet<string>) => void;
	rememberResult: (binding: BindingKey) => void;
	reset: (target: MethodTarget | null) => void;
	spyTarget: (spy: BindingKey) => MethodTarget | null;
}

/**
 * What one test has established so far, in execution order: which methods
 * have a value-mocking spy, which variables hold a spy, which variables hold
 * a mocked method's result, and which fields of a captured object literal do.
 *
 * Uncertainty only ever removes state. A reset whose target is unknown
 * (`null`) forgets every mock and every spy variable. Results already captured
 * stay: a value produced by a mock is still the mock's value after a reset.
 * A write the rule cannot attribute forgets everything.
 */
export function createMockState(): MockState {
	const mocks = new Map<BindingKey, Map<string, MockKind>>();
	const spies = new Map<BindingKey, MethodTarget>();
	const results = new Set<BindingKey>();
	const fields = new Map<BindingKey, ReadonlySet<string>>();

	function unbindSpies(isAffected: (target: MethodTarget) => boolean): void {
		for (const [spy, target] of spies) {
			if (isAffected(target)) {
				spies.delete(spy);
			}
		}
	}

	return {
		bindSpy(spy: BindingKey, target: MethodTarget | null): void {
			if (target === null) {
				spies.delete(spy);
				return;
			}

			spies.set(spy, target);
		},
		clearOnce(): void {
			for (const methods of mocks.values()) {
				for (const [method, kind] of methods) {
					if (kind === "once") {
						methods.delete(method);
					}
				}
			}
		},
		forgetAll(): void {
			mocks.clear();
			spies.clear();
			results.clear();
			fields.clear();
		},
		forgetBinding(binding: BindingKey): void {
			mocks.delete(binding);
			spies.delete(binding);
			results.delete(binding);
			fields.delete(binding);
			unbindSpies((target) => target.receiver === binding);
		},
		forgetFields(binding: BindingKey): void {
			fields.delete(binding);
		},
		isMocked(target: MethodTarget): boolean {
			return mocks.get(target.receiver)?.has(target.method) === true;
		},
		isMockedField(binding: BindingKey, field: string): boolean {
			return fields.get(binding)?.has(field) === true;
		},
		isMockedResult(binding: BindingKey): boolean {
			return results.has(binding);
		},
		mock(target: MethodTarget, kind: MockKind): void {
			const methods = mocks.get(target.receiver) ?? new Map<string, MockKind>();
			if (methods.get(target.method) !== "persistent") {
				methods.set(target.method, kind);
			}

			mocks.set(target.receiver, methods);
		},
		rememberFields(binding: BindingKey, mockedFields: ReadonlySet<string>): void {
			fields.set(binding, mockedFields);
		},
		rememberResult(binding: BindingKey): void {
			results.add(binding);
		},
		reset(target: MethodTarget | null): void {
			if (target === null) {
				mocks.clear();
				spies.clear();
				return;
			}

			mocks.get(target.receiver)?.delete(target.method);
			unbindSpies((spied) => spied.receiver === target.receiver && spied.method === target.method);
		},
		spyTarget(spy: BindingKey): MethodTarget | null {
			return spies.get(spy) ?? null;
		}
	};
}
