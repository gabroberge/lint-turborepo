import { ConfigService } from "./config.service";

export class Mailer {
	constructor(public readonly config: ConfigService) {}
}

export class SmtpTransport {
	constructor(public readonly config: ConfigService) {}
}

export class PlainController {
	constructor(public readonly config: ConfigService) {}
}

export class MailGuard {
	constructor(public readonly config: ConfigService) {}

	public canActivate(): boolean {
		return true;
	}
}

export class TrimPipe {
	constructor(public readonly config: ConfigService) {}

	public transform(value: unknown): unknown {
		return value;
	}
}

export class TimingInterceptor {
	constructor(public readonly config: ConfigService) {}

	public intercept(_context: unknown, next: { handle(): unknown }): unknown {
		return next.handle();
	}
}

export class MailFilter {
	constructor(public readonly config: ConfigService) {}

	public catch(): void {}
}

export class Shared {
	constructor(public readonly config: ConfigService) {}
}
