import { Component, type WritableSignal, signal } from "@angular/core";

interface Order {
	id: number;
}

@Component({ selector: "app-panel", templateUrl: "./panel.html" })
export class Panel {
	protected readonly orders: WritableSignal<Order[]> = signal([]);

	protected readonly selected: WritableSignal<Order | undefined> = signal(undefined);

	protected clear(): void {
		this.selected.set(undefined);
	}

	protected select(order: Order): void {
		this.selected.set(order);
	}
}
