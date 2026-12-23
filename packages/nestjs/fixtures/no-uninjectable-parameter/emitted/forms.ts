import { Inject, Injectable } from "@nestjs/common";

import { AbstractDep, Dep, Gen, type ImportedPort, type TypeOnlyDep } from "./services";

export interface LocalPort {
	find(id: string): string;
}

export type Alias = Dep;

export type Wrapper<Wrapped> = Wrapped;

@Injectable()
export class ClassParameter {
	constructor(public readonly dep: Dep) {}
}

@Injectable()
export class AbstractClassParameter {
	constructor(public readonly dep: AbstractDep) {}
}

@Injectable()
export class GenericClassParameter {
	constructor(public readonly dep: Gen<string>) {}
}

@Injectable()
export class ImportedInterfaceParameter {
	constructor(public readonly dep: ImportedPort) {}
}

@Injectable()
export class LocalInterfaceParameter {
	constructor(public readonly dep: LocalPort) {}
}

@Injectable()
export class ClassAliasParameter {
	constructor(public readonly dep: Alias) {}
}

@Injectable()
export class WrapperAliasParameter {
	constructor(public readonly dep: Wrapper<Dep>) {}
}

@Injectable()
export class ClassUnionParameter {
	constructor(public readonly dep: Dep | Gen<string>) {}
}

@Injectable()
export class IntersectionParameter {
	constructor(public readonly dep: Dep & LocalPort) {}
}

@Injectable()
export class NullableClassParameter {
	constructor(public readonly dep: Dep | null) {}
}

@Injectable()
export class UndefinedClassParameter {
	constructor(public readonly dep: Dep | undefined) {}
}

@Injectable()
export class AnyParameter {
	constructor(public readonly dep: any) {}
}

@Injectable()
export class UnknownParameter {
	constructor(public readonly dep: unknown) {}
}

@Injectable()
export class UnannotatedParameter {
	constructor(public readonly retries = 3) {}
}

@Injectable()
export class NumberParameter {
	constructor(public readonly dep: number) {}
}

@Injectable()
export class StringParameter {
	constructor(public readonly dep: string) {}
}

@Injectable()
export class StringLiteralParameter {
	constructor(public readonly dep: "users") {}
}

@Injectable()
export class FunctionTypeParameter {
	constructor(public readonly dep: () => void) {}
}

@Injectable()
export class ObjectLiteralParameter {
	constructor(public readonly dep: { id: string }) {}
}

@Injectable()
export class ArrayParameter {
	constructor(public readonly dep: Dep[]) {}
}

@Injectable()
export class TupleParameter {
	constructor(public readonly dep: [Dep, Dep]) {}
}

@Injectable()
export class TypeOnlyImportParameter {
	constructor(public readonly dep: TypeOnlyDep) {}
}

@Injectable()
export class ClassProperty {
	@Inject()
	public readonly dep!: Dep;
}

@Injectable()
export class InterfaceProperty {
	@Inject()
	public readonly dep!: LocalPort;
}

@Injectable()
export class ClassAliasProperty {
	@Inject()
	public readonly dep!: Alias;
}

@Injectable()
export class TypeOnlyImportProperty {
	@Inject()
	public readonly dep!: TypeOnlyDep;
}
