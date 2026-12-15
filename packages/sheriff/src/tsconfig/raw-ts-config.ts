/** The parts of a `tsconfig.json` file that Sheriff reads, as written. */
export interface RawTsConfig {
	compilerOptions?: {
		baseUrl?: string;
		paths?: Record<string, string[]>;
	};
	extends?: string;
}
