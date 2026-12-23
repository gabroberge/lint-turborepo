import { Controller, Get, Query, UseFilters, UseGuards, UseInterceptors, UsePipes } from "@nestjs/common";

import { PlainFilter, PlainGuard, PlainInterceptor, PlainPipe } from "./enhancers.js";

@Controller()
export class EnhancedController {
	@Get("guard")
	@UseGuards(PlainGuard)
	public guard(): string {
		return "served";
	}

	@Get("pipe")
	@UsePipes(PlainPipe)
	public pipe(@Query("value") value: string): string {
		return value;
	}

	@Get("interceptor")
	@UseInterceptors(PlainInterceptor)
	public interceptor(): string {
		return "served";
	}

	@Get("filter")
	@UseFilters(PlainFilter)
	public filter(): string {
		throw new Error("refused");
	}
}
