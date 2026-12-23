import { Inject, Injectable } from "@nestjs/common";

import { ConfigService } from "./config.service";

export class Clock {
	public now(): number {
		return Date.now();
	}
}

@Injectable()
export class Decorated {
	constructor(@Inject("host") public readonly host: string) {}
}

export class EveryInject {
	constructor(
		@Inject(ConfigService) public readonly config: ConfigService,
		@Inject("transport") public readonly transport: unknown
	) {}
}

export class OneInject {
	constructor(
		@Inject(ConfigService) public readonly config: ConfigService,
		public readonly clock: Clock
	) {}
}

export class Inheriting extends Decorated {}
