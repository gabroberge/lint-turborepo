/** Whether a string option is set. Like Sheriff, an empty string counts as unset. */
export function isSet(value: string | undefined): value is string {
	return value !== undefined && value !== "";
}
