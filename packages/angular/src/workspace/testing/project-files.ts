const TSCONFIG = JSON.stringify({
	compilerOptions: {
		module: "ESNext",
		moduleResolution: "bundler",
		noEmit: true,
		skipLibCheck: true,
		strict: true,
		target: "ES2023",
		types: []
	},
	include: ["**/*.ts"]
});

/** The files of an Angular project: `files`, and a `tsconfig.json` that includes every TypeScript file. */
export function projectFiles(files: Readonly<Record<string, string>>): Record<string, string> {
	return { ...files, "tsconfig.json": TSCONFIG };
}
