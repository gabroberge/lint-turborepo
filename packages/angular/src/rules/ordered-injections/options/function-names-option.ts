import type { Context } from "@oxlint/plugins";

interface Options {
	functionNames?: string[];
}

export function functionNamesOption(context: Context): readonly string[] {
	const options = context.options[0] as Options | undefined;
	return options?.functionNames ?? ["inject"];
}
