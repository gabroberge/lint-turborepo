import type { OutputEmitterRef } from "@angular/core";
import { Component, output, Pipe } from "@angular/core";

@Component({ selector: "app-picker", template: "" })
export class Picker {
	public readonly picked: OutputEmitterRef<any> = output<any>();

	public readonly pickedNumber: OutputEmitterRef<number> = output<number>();
}

@Pipe({ name: "money" })
export class Money {
	public transform(value: number, code: string): string {
		return `${String(value)} ${code}`;
	}
}
