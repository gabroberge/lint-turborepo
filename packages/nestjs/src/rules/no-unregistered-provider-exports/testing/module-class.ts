import "reflect-metadata";

import type { ModuleMetadata, Type } from "@nestjs/common";
import { Module } from "@nestjs/common";

/** A new class named `name` under `@Module(metadata)`, which extends `base` when one is given. */
export function moduleClass(name: string, metadata: ModuleMetadata, base: Type<object> = Object): Type<object> {
	class NamedModule extends base {
		public probe(): string {
			return name;
		}
	}

	Object.defineProperty(NamedModule, "name", { value: name });
	Module(metadata)(NamedModule);

	return NamedModule;
}
