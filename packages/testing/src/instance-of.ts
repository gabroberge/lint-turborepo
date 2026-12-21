/** `value` typed as an instance of `type`; throws when it is not one, so a test fails on its setup. */
export function instanceOf<T>(value: unknown, type: abstract new (...args: never[]) => T): T {
	if (!(value instanceof type)) {
		throw new TypeError(`Expected an instance of ${type.name}`);
	}

	return value;
}
