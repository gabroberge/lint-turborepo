import { Controller, Get, UseFilters, UseGuards, UseInterceptors, UsePipes } from "@nestjs/common";

import { InstanceGuard } from "./accepted";
import { ConfigService } from "./config.service";
import { MailFilter, MailGuard, TimingInterceptor, TrimPipe } from "./reported";

@Controller("inbox")
@UseGuards(MailGuard, new InstanceGuard(new ConfigService()))
export class InboxController {
	@Get()
	@UseInterceptors(TimingInterceptor)
	@UsePipes(TrimPipe)
	@UseFilters(MailFilter)
	public list(): string[] {
		return [];
	}
}
