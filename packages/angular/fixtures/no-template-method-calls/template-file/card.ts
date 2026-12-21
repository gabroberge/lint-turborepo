import { Component, type WritableSignal, signal } from "@angular/core";

@Component({ selector: "app-card", templateUrl: "./card.html" })
export class Card {
	protected readonly title: WritableSignal<string> = signal("Card");

	protected format(value: string): string {
		return value;
	}
}
