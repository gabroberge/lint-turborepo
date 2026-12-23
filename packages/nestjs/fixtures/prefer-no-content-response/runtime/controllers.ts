import { All, Controller, Delete, Get, HttpCode, HttpStatus, Post } from "@nestjs/common";

@Controller()
export class StatusesController {
	@Get("found")
	public find(): void {}

	@Delete("removed")
	public async remove(): Promise<void> {
		await Promise.resolve();
	}

	@Post("created")
	public create(): void {}

	@Post("undefined")
	public activate(): undefined {
		return undefined;
	}

	@All("any")
	public any(): void {}

	@Get("both")
	@Post("both")
	public both(): void {}

	@Post("declared")
	@HttpCode(HttpStatus.NO_CONTENT)
	public declared(): void {}

	@Get("null")
	public none(): null {
		return null;
	}

	@Get("value")
	public value(): string {
		return "kept";
	}
}
