import { Controller, Delete, Get, HttpCode, HttpStatus, Post, Res } from "@nestjs/common";

export interface Reply {
	end(): void;
}

@Controller("reports")
export class DecidedController {
	@Delete(":id")
	@HttpCode(HttpStatus.NO_CONTENT)
	public remove(): void {}

	@Get("export")
	public export(@Res() reply: Reply): void {
		reply.end();
	}

	@Get("count")
	public count(): number {
		return 0;
	}

	@Post()
	public create(): Promise<string[]> {
		return Promise.resolve([]);
	}
}
