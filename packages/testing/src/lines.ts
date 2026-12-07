/** Join source lines with "\n" and end the text with a newline. */
export function lines(...rows: string[]): string {
	return `${rows.join("\n")}\n`;
}
