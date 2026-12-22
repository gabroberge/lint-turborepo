/**
 * An array of module metadata. `resolved` is `false` when the array as a
 * whole cannot be read: it is not written as an array, or it has a spread or
 * a hole. `entries` then still holds the elements that could be read, in
 * order. A property that is not set is a resolved empty list.
 */
export interface MetadataList<T> {
	entries: T[];
	resolved: boolean;
}
