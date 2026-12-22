import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly title: WritableSignal<string> = signal("First");
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected title(): string {
		return "Second";
	}
}
