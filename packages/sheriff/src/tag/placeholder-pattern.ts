/** Every `<name>` placeholder in a module path matcher. */
export function placeholderPattern(): RegExp {
	return /<[a-zA-Z-_]+>/g;
}
