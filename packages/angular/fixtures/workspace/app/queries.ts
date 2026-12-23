import {
	ElementRef,
	type Signal,
	ViewChild,
	computed,
	contentChild,
	viewChild,
	viewChild as query,
	viewChildren
} from "@angular/core";

import { viewChild as localViewChild } from "./local-queries";

/** Fields initialized with each kind of query, for the specs that read their declarations. */
export class Queries {
	@ViewChild("decorated") public decorated: ElementRef | undefined;

	public readonly aliased: Signal<ElementRef | undefined> = query("aliased");

	public readonly byType: Signal<ElementRef | undefined> = viewChild(ElementRef);

	public readonly content: Signal<ElementRef | undefined> = contentChild("content");

	public readonly label: string = "";

	public readonly local: string = localViewChild("local");

	public readonly needed: Signal<ElementRef> = viewChild.required("anchor");

	public readonly plural: Signal<readonly ElementRef[]> = viewChildren("plural");

	public readonly single: Signal<ElementRef | undefined> = viewChild("single");

	public readonly unrelated: Signal<number> = computed(() => 1);

	public readonly unsubstituted: Signal<ElementRef | undefined> = viewChild(`unsubstituted`);

	public readonly withDebugName: Signal<ElementRef | undefined> = viewChild("withDebugName", { debugName: "name" });

	public readonly withRead: Signal<ElementRef | undefined> = viewChild("withRead", { read: ElementRef });

	public describe(): string {
		return this.label;
	}
}
