import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly value: any = 0;

	protected select(id: number): void {
		void id;
	}
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly value: number = 0;

	protected select(id: number): void {
		void id;
	}
}
