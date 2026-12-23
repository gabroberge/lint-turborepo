import { Module } from "@nestjs/common";

import { Aliased, Archive, Outbox, Report } from "./accepted";
import { ConfigService } from "./config.service";
import { Clock, Decorated, EveryInject, Inheriting, OneInject } from "./decided";
import { InboxController } from "./inbox.controller";
import { Mailer, PlainController, Shared, SmtpTransport } from "./reported";

@Module({
	controllers: [InboxController, PlainController],
	providers: [
		ConfigService,
		Clock,
		Decorated,
		EveryInject,
		OneInject,
		Inheriting,
		Mailer,
		Outbox,
		Shared,
		{ provide: "transport", useClass: SmtpTransport },
		{
			provide: Archive,
			useFactory: (config: ConfigService): Archive => new Archive(config),
			inject: [ConfigService]
		},
		{ provide: "report", useValue: new Report(new ConfigService()) },
		{ provide: "aliased", useExisting: Aliased }
	]
})
export class MailModule {}
