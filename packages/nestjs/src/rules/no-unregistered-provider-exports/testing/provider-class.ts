import type { Type } from "@nestjs/common";

/** A new provider class named `name`, without dependencies. */
export function providerClass(name: string): Type<object> {
	class NamedProvider {
		public probe(): string {
			return name;
		}
	}

	Object.defineProperty(NamedProvider, "name", { value: name });

	return NamedProvider;
}
