import { AsyncPipe, JsonPipe, UpperCasePipe } from "@angular/common";
import { Component } from "@angular/core";
import { type Observable, of } from "rxjs";

@Component({ imports: [AsyncPipe, JsonPipe, UpperCasePipe], selector: "app-card", templateUrl: "./card.html" })
export class Card {
	protected readonly title: string = "Card";

	protected readonly total$: Observable<number> = of(1);
}
