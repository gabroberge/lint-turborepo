import type { Context } from "@oxlint/plugins";

interface Options {
	sortOrderSensitive?: boolean;
}

export function sortOrderSensitiveOption(context: Context): boolean {
	const options = context.options[0] as Options | undefined;
	return options?.sortOrderSensitive ?? false;
}
