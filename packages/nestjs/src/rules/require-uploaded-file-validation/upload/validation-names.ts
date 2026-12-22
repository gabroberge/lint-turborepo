/** The names the options list as validating size and type, which the rule cannot read. */
export interface ValidationNames {
	/** Parameter decorators that wrap `@UploadedFile()` with a validating pipe. */
	decorators: ReadonlySet<string>;
	/** Pipe and validator classes. */
	pipes: ReadonlySet<string>;
}
