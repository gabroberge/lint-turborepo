import type { Context } from "@oxlint/plugins";

interface Options {
	allowedClasses?: string[];
}

export function allowedClassesOption(context: Context): ReadonlySet<string> {
	const options = context.options[0] as Options | undefined;
	return new Set(options?.allowedClasses ?? []);
}
