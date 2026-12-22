const LIMIT = 5;

/** The members as code, up to `LIMIT` of them, then how many more there are. */
export function memberList(members: readonly string[]): string {
	const shown = members.slice(0, LIMIT).map((member) => `\`${member}\``);
	const hidden = members.length - shown.length;

	if (hidden === 0) {
		return shown.join(", ");
	}

	return `${shown.join(", ")} and ${String(hidden)} more`;
}
