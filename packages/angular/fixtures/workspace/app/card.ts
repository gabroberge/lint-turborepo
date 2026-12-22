import { Component, Input, type WritableSignal, signal } from "@angular/core";

import { Model } from "./model";

@Component({ selector: "app-card", templateUrl: "./card.html" })
export class Card {
	@Input() public label: string = "";

	protected readonly model: Model = new Model();

	protected readonly title: WritableSignal<string> = signal("Card");

	protected format(value: string): string {
		return value;
	}
}
