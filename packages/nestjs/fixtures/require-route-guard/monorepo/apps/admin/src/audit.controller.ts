import { Controller, Get } from "@nestjs/common";

@Controller("audit")
export class AuditController {
	@Get()
	public entries(): string[] {
		return [];
	}
}
