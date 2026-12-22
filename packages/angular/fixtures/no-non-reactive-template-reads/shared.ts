import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected count: number = 0;

	protected readonly title: WritableSignal<string> = signal("First");

	protected total: number = 0;
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected count: number = 0;

	protected readonly title: WritableSignal<string> = signal("Second");

	protected readonly total: number = 0;
}
