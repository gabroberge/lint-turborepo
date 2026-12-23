/** A Passport strategy as a library ships one: the class `PassportStrategy()` is given. */
export class HeaderStrategy {
	public readonly name: string = "header";

	public authenticate(): void {
		throw new Error("not called by the fixture");
	}
}
