import { Injectable, Scope } from "@nestjs/common";

@Injectable({ scope: Scope.REQUEST })
export class TenantContext {
	public readonly tenant: string = "acme";
}

@Injectable({ scope: Scope.REQUEST, durable: true })
export class DurableTenant {
	public readonly tenant: string = "acme";
}

@Injectable({ scope: Scope.REQUEST })
export class Settings {
	public readonly retries: number = 3;
}

@Injectable({ scope: Scope.TRANSIENT })
export class RequestLogger {
	constructor(public readonly tenant: TenantContext) {}
}

@Injectable()
export class Clock {
	public now(): number {
		return Date.now();
	}
}

@Injectable()
export class TenantRepository {
	constructor(
		public readonly clock: Clock,
		public readonly tenant: TenantContext
	) {}
}

@Injectable()
export class UsersService {
	constructor(public readonly repository: TenantRepository) {}
}

export interface Mailer {
	send(message: string): void;
}
