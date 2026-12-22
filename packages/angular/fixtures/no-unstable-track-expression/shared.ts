import { Component } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly items: { id: number }[] = [];

	protected readonly key = (item: { id: number }): number => item.id;
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly items: { id: number }[] = [];

	protected readonly key: number = 0;
}
