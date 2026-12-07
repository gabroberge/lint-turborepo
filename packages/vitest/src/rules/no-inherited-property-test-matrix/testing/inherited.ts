export function inherited(
	property: string,
	owner: string,
	line?: number
): {
	line?: number;
	message: string;
	messageId: "inheritedPropertyMatrix";
} {
	return {
		message: `\`${property}\` is inherited from \`${owner}\`. Test that inherited behavior on the declaring type. A subclass test may compose it with a property the subclass declares.`,
		messageId: "inheritedPropertyMatrix" as const,
		...(line !== undefined && { line })
	};
}
