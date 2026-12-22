import { Pipe, type PipeTransform } from "@angular/core";

/** A pipe of the application with the name of the `AsyncPipe` of `@angular/common`. */
@Pipe({ name: "async", pure: false })
export class LocalAsyncPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}
