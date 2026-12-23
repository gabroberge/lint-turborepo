import "reflect-metadata";

import { Inject, Injectable, Module, Scope } from "@nestjs/common";
import { ModuleRef, NestFactory, REQUEST } from "@nestjs/core";
import { Cron, Interval, ScheduleModule, Timeout } from "@nestjs/schedule";

const EVERY_SECOND = "* * * * * *";

/** Long enough for a job scheduled every second to run once. */
const OBSERVED_MILLISECONDS = 1500;

const LABELS = [
	"singleton",
	"scoped",
	"durable",
	"injects-scoped",
	"injects-nested",
	"injects-durable",
	"injects-request",
	"replaced",
	"module-ref"
];

const constructed = new Map<string, number>();
const ran = new Map<string, Set<string>>();

function count(label: string): void {
	constructed.set(label, (constructed.get(label) ?? 0) + 1);
}

function run(label: string, method: string): void {
	ran.set(label, (ran.get(label) ?? new Set()).add(method));
}

@Injectable({ scope: Scope.REQUEST })
class TenantContext {
	public readonly tenant = "acme";
}

@Injectable({ scope: Scope.REQUEST, durable: true })
class DurableTenant {
	public readonly tenant = "acme";
}

@Injectable({ scope: Scope.REQUEST })
class Settings {
	public readonly retries = 3;
}

@Injectable()
class TenantRepository {
	constructor(public readonly context: TenantContext) {}
}

@Injectable()
class SingletonJobs {
	constructor() {
		count("singleton");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("singleton", "cron");
	}

	@Interval(50)
	public interval(): void {
		run("singleton", "interval");
	}

	@Timeout(50)
	public timeout(): void {
		run("singleton", "timeout");
	}
}

@Injectable({ scope: Scope.REQUEST })
class ScopedJobs {
	constructor() {
		count("scoped");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("scoped", "cron");
	}

	@Interval(50)
	public interval(): void {
		run("scoped", "interval");
	}

	@Timeout(50)
	public timeout(): void {
		run("scoped", "timeout");
	}
}

@Injectable({ scope: Scope.REQUEST, durable: true })
class DurableJobs {
	constructor() {
		count("durable");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("durable", "cron");
	}
}

@Injectable()
class InjectsScopedJobs {
	constructor(public readonly context: TenantContext) {
		count("injects-scoped");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("injects-scoped", "cron");
	}

	@Interval(50)
	public interval(): void {
		run("injects-scoped", "interval");
	}

	@Timeout(50)
	public timeout(): void {
		run("injects-scoped", "timeout");
	}
}

@Injectable()
class InjectsNestedJobs {
	constructor(public readonly repository: TenantRepository) {
		count("injects-nested");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("injects-nested", "cron");
	}
}

@Injectable()
class InjectsDurableJobs {
	constructor(public readonly context: DurableTenant) {
		count("injects-durable");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("injects-durable", "cron");
	}
}

@Injectable()
class InjectsRequestJobs {
	constructor(@Inject(REQUEST) public readonly request: object) {
		count("injects-request");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("injects-request", "cron");
	}
}

@Injectable()
class ReplacedJobs {
	constructor(public readonly settings: Settings) {
		count("replaced");
	}

	@Cron(EVERY_SECOND)
	public cron(): void {
		run("replaced", "cron");
	}
}

@Injectable()
class ModuleRefJobs {
	constructor(public readonly moduleRef: ModuleRef) {
		count("module-ref");
	}

	@Cron(EVERY_SECOND)
	public async cron(): Promise<void> {
		const context = await this.moduleRef.resolve(TenantContext);

		run("module-ref", `cron for ${context.tenant}`);
	}
}

@Module({
	imports: [ScheduleModule.forRoot()],
	providers: [
		TenantContext,
		DurableTenant,
		TenantRepository,
		{ provide: Settings, useValue: new Settings() },
		SingletonJobs,
		ScopedJobs,
		DurableJobs,
		InjectsScopedJobs,
		InjectsNestedJobs,
		InjectsDurableJobs,
		InjectsRequestJobs,
		ReplacedJobs,
		ModuleRefJobs
	]
})
class AppModule {}

const warnings: string[] = [];

const logger = {
	error(): void {},
	log(): void {},
	warn(message: unknown): void {
		warnings.push(String(message));
	}
};

function elapsed(milliseconds: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, milliseconds);
	});
}

async function main(): Promise<void> {
	const application = await NestFactory.createApplicationContext(AppModule, { abortOnError: false, logger });

	await elapsed(OBSERVED_MILLISECONDS);
	await application.close();

	for (const label of LABELS) {
		const methods = [...(ran.get(label) ?? [])].toSorted().join(", ");

		console.log(`${label}: constructed ${constructed.get(label) ?? 0}, ran [${methods}]`);
	}

	for (const warning of warnings.toSorted()) {
		console.log(`warning: ${warning}`);
	}
}

void main();
