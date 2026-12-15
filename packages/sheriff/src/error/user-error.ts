/** A problem in the project's configuration, reported with Sheriff's code and message. */
export class UserError extends Error {
	public readonly code: string;

	constructor(code: string, message: string) {
		super(message);
		this.code = code;
	}
}
