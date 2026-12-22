import { NgModule, Pipe, type PipeTransform } from "@angular/core";

@Pipe({ name: "label" })
export class LabelPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

@Pipe({ name: "explicit", pure: true })
export class ExplicitPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

@Pipe({ name: "poll", pure: false })
export class PollPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

/** An impure pipe with the name of the pure `LabelPipe`. */
@Pipe({ name: "label", pure: false })
export class LiveLabelPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

/** An impure pipe of the application with the name of the `AsyncPipe` of `@angular/common`. */
@Pipe({ name: "async", pure: false })
export class LocalAsyncPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

@Pipe({ name: "legacy", pure: false, standalone: false })
export class LegacyPipe implements PipeTransform {
	public transform(value: unknown): string {
		return String(value);
	}
}

@NgModule({ declarations: [LegacyPipe], exports: [LegacyPipe] })
export class LegacyModule {}
