import type { BindingKey } from "../binding/binding-key";

/** A method named statically on a receiver variable, as in `receiver.method`. */
export interface MethodTarget {
	method: string;
	receiver: BindingKey;
}
