import { Component } from "@angular/core";

@Component({ selector: "app-cart", template: `<button (click)="checkout()">{{ total }}</button>` })
export class Cart {
	public total: number = 0;

	public checkout(): void {
		this.total = 0;
	}
}
