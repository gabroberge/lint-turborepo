import { Module } from "@nestjs/common";

import { ConfiguredLogger, MailService, ReportsService, RequestLogger } from "./providers";
import { UsersModule } from "./users.module";

@Module({
	imports: [UsersModule],
	providers: [MailService, ReportsService, ReportsService, RequestLogger, ConfiguredLogger]
})
export class MailModule {}
