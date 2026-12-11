export interface MutableBase {
	readonly inheritedField?: number;
}

export let mutableBaseDto: new () => MutableBase = class {
	public readonly inheritedField?: number;
};

export function replaceMutableBaseDto(next: typeof mutableBaseDto): void {
	mutableBaseDto = next;
}
