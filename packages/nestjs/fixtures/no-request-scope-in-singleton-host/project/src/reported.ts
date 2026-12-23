import { Inject, Injectable, Module, Scope } from "@nestjs/common";
import { ModuleRef, REQUEST } from "@nestjs/core";
import { PassportStrategy } from "@nestjs/passport";
import { Cron, Interval, ScheduleModule } from "@nestjs/schedule";

import { HeaderStrategy } from "./header.strategy";
import { Clock, DurableTenant, TenantContext, UsersService } from "./providers";
import { TenantModule } from "./tenant.module";

@Injectable({ scope: Scope.REQUEST })
class ScopedStrategy extends PassportStrategy(HeaderStrategy, "scoped") {
	public validate(): boolean {
		return true;
	}
}

@Injectable()
class TenantStrategy extends PassportStrategy(HeaderStrategy, "tenant") {
	constructor(
		public readonly moduleRef: ModuleRef,
		public readonly tenant: TenantContext
	) {
		super();
	}

	public validate(): boolean {
		return this.tenant.tenant === "acme";
	}
}

@Injectable()
class RequestStrategy extends PassportStrategy(HeaderStrategy, "request") {
	constructor(@Inject(REQUEST) public readonly request: unknown) {
		super();
	}

	public validate(): boolean {
		return true;
	}
}

@Injectable({ scope: Scope.REQUEST, durable: true })
export class DurableJob {
	@Cron("0 * * * *")
	public run(): void {}
}

@Injectable()
export class ReportsJob {
	constructor(
		public readonly clock: Clock,
		public readonly users: UsersService,
		@Inject(DurableTenant) public readonly tenant: unknown,
		@Inject(REQUEST) public readonly request: unknown
	) {}

	@Interval(60_000)
	public send(): void {}
}

@Module({
	imports: [ScheduleModule.forRoot(), TenantModule],
	providers: [ScopedStrategy, TenantStrategy, RequestStrategy, DurableJob, ReportsJob]
})
export class ReportedModule {}
