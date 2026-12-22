import { Component, type Signal, viewChild } from "@angular/core";

import { Cart } from "./cart";

@Component({ imports: [Cart], selector: "app-checkout", template: `<app-cart />` })
export class Checkout {
	private readonly cart: Signal<Cart> = viewChild.required(Cart);

	protected pay(): void {
		this.cart().checkout();
	}
}
