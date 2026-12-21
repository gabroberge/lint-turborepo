/** `node` with the source range `[start, end]`, for code that reads where a built node sits in its source. */
export function withRange<T extends object>(node: T, start: number, end: number): T & { range: [number, number] } {
	return { ...node, range: [start, end] };
}
