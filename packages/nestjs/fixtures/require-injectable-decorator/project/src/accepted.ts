import { ConfigService } from "./config.service";
import { Mailer } from "./reported";

export class Outbox extends Mailer {
	constructor(config: ConfigService) {
		super(config);
	}
}

export class Archive {
	constructor(public readonly config: ConfigService) {}
}

export class Report {
	constructor(public readonly config: ConfigService) {}
}

export class Aliased {
	constructor(public readonly config: ConfigService) {}
}

export class Unlisted {
	constructor(public readonly config: ConfigService) {}
}

export class InstanceGuard {
	constructor(public readonly config: ConfigService) {}

	public canActivate(): boolean {
		return true;
	}
}
