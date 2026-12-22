import { Component } from "@angular/core";

class Base {
	protected inherited: number = 0;
}

@Component({ selector: "app-members", template: "" })
export class Members extends Base {
	public name: string = "";

	#secret: number = 1;

	protected get total(): number {
		return this.#secret;
	}

	protected describe(): string {
		return this.name;
	}
}
