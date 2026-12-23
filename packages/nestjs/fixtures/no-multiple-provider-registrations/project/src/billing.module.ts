import { Logger, Module } from "@nestjs/common";

import { AuditService, Clock, ConfiguredLogger, MailService, RequestLogger } from "./providers";

@Module({
	providers: [
		Clock,
		AuditService,
		Logger,
		RequestLogger,
		ConfiguredLogger,
		{ provide: MailService, useClass: MailService }
	],
	exports: [AuditService]
})
export class BillingModule {}
