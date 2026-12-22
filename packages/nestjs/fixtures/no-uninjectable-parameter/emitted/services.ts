export class Dep {}

export abstract class AbstractDep {
	public abstract find(id: string): string;
}

export class Gen<Item> {
	public items: Item[] = [];
}

export class TypeOnlyDep {}

export interface ImportedPort {
	find(id: string): string;
}
