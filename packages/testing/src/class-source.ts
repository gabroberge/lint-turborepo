import { lines } from "./lines";

/**
 * The source of `export class Example { … }` with one member line per row,
 * indented by a tab, as `lines` joins them. An empty row stays a blank line,
 * and a row's own tabs add to the indentation.
 */
export function classSource(...members: string[]): string {
	return lines("export class Example {", ...members.map((member) => `\t${member}`.trimEnd()), "}");
}
