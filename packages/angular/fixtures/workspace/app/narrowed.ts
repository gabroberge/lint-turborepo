import { Component, type WritableSignal, signal } from "@angular/core";

import { Model } from "./model";

@Component({
	selector: "app-narrowed",
	template: `@if (model(); as current) {
		<p>{{ current.name }}</p>
	}`
})
export class Narrowed {
	protected readonly model: WritableSignal<Model | null> = signal(null);
}
