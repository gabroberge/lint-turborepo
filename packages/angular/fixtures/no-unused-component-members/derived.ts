import { Base } from "./base";

export class Derived extends Base {
	public read(): number {
		return this.unused;
	}
}
