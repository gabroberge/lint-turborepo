import type { SingleValueDecorator } from "../decorator/single-value-decorators";

export interface RepeatedDecorator {
	/** The first decorator of the group on the target. */
	first: SingleValueDecorator;
	repeated: SingleValueDecorator;
}

/**
 * The second and later decorators of each group among the decorators of one
 * target, in source order, each with the first of its group.
 */
export function repeatedDecorators(decorators: readonly SingleValueDecorator[]): RepeatedDecorator[] {
	const firsts = new Map<string, SingleValueDecorator>();
	const repeated: RepeatedDecorator[] = [];

	for (const decorator of decorators) {
		const key = `${decorator.origin}:${decorator.group}`;
		const first = firsts.get(key);

		if (first === undefined) {
			firsts.set(key, decorator);
		} else {
			repeated.push({ first, repeated: decorator });
		}
	}

	return repeated;
}
