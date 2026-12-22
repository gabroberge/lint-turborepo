import type { InputSignal } from "@angular/core";
import { Component, input } from "@angular/core";
import type { Observable } from "rxjs";

@Component({ selector: "app-card", template: "" })
export class Card {
	readonly count: InputSignal<number | undefined> = input<number>();

	readonly source: InputSignal<Observable<number> | undefined> = input<Observable<number>>();
}
