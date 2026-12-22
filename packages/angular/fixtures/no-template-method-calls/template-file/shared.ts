import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-first", templateUrl: "./shared.html" })
export class First {
	protected readonly label: WritableSignal<string> = signal("First");

	protected readonly title: WritableSignal<string> = signal("First");

	protected format(): string {
		return "";
	}
}

@Component({ selector: "app-second", templateUrl: "./shared.html" })
export class Second {
	protected readonly label: WritableSignal<string> = signal("Second");

	protected title(): string {
		return "Second";
	}

	protected format(): string {
		return "";
	}
}
