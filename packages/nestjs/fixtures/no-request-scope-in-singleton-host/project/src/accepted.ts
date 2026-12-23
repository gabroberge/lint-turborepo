import { Inject, Injectable, Module, Scope } from "@nestjs/common";
import { ModuleRef, Reflector } from "@nestjs/core";
import { PassportStrategy } from "@nestjs/passport";
import { Cron, Timeout } from "@nestjs/schedule";

import { HeaderStrategy } from "./header.strategy";
import type { Mailer } from "./providers";
import { Clock, RequestLogger, Settings, TenantContext } from "./providers";
import { TenantModule } from "./tenant.module";

@Injectable()
class ModuleRefStrategy extends PassportStrategy(HeaderStrategy, "module-ref") {
	constructor(
		public readonly moduleRef: ModuleRef,
		public readonly clock: Clock
	) {
		super();
	}

	public async validate(): Promise<boolean> {
		const context = await this.moduleRef.resolve(TenantContext);

		return context.tenant === "acme";
	}
}

@Injectable()
export class CleanupJob {
	constructor(
		public readonly settings: Settings,
		@Inject("tenant") public readonly tenant: TenantContext,
		@Inject("mailer") public readonly mailer: Mailer,
		public readonly logger: RequestLogger,
		public readonly reflector: Reflector
	) {}

	@Timeout(1000)
	public purge(): void {}
}

@Injectable({ scope: Scope.TRANSIENT })
export class TransientJob {
	constructor(public readonly tenant: TenantContext) {}

	@Cron("0 * * * *")
	public run(): void {}
}

@Injectable()
export class BuiltJob {
	constructor(public readonly tenant: TenantContext) {}

	@Cron("0 * * * *")
	public run(): void {}
}

@Injectable()
export class TenantReports {
	constructor(public readonly tenant: TenantContext) {}

	public send(): void {}
}

@Module({
	imports: [TenantModule],
	providers: [
		ModuleRefStrategy,
		CleanupJob,
		TransientJob,
		TenantReports,
		{ provide: Settings, useValue: new Settings() },
		{ provide: "tenant", useValue: new TenantContext() },
		{ provide: "mailer", useValue: { send: (): void => {} } },
		{
			provide: BuiltJob,
			useFactory: (tenant: TenantContext): BuiltJob => new BuiltJob(tenant),
			inject: [TenantContext]
		}
	]
})
export class AcceptedModule {}
