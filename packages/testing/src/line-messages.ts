/** A lint message reduced to its line and text. */
export interface LineMessage {
	line: number;
	message: string;
}

/** `messages`, each reduced to its line and text, for comparing what rules report. */
export function lineMessages(messages: readonly LineMessage[]): LineMessage[] {
	return messages.map(({ line, message }) => ({ line, message }));
}
