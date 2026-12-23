import "reflect-metadata";

import { Controller, Get, Inject, Injectable, Module, Scope, UseGuards } from "@nestjs/common";
import { ContextIdFactory, ModuleRef, NestFactory, REQUEST } from "@nestjs/core";
import { AuthGuard, PassportStrategy } from "@nestjs/passport";

type Done = (error: unknown, user?: unknown) => void;

type Verify = (request: object, done: Done) => void;

interface Outcome {
	error(error: unknown): void;
	success(user: unknown): void;
}

const constructed = new Map<string, number>();

function count(name: string): void {
	constructed.set(name, (constructed.get(name) ?? 0) + 1);
}

/** A strategy as a Passport library ships one: it hands the request to the callback `PassportStrategy()` gives it. */
class HeaderStrategy {
	constructor(private readonly verify: Verify) {}

	public authenticate(this: HeaderStrategy & Outcome, request: object): void {
		this.verify(request, (error, user) => {
			if (error !== null) {
				this.error(error);

				return;
			}

			this.success(user);
		});
	}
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
class SingletonStrategy extends PassportStrategy(HeaderStrategy, "singleton") {
	constructor() {
		super();
		count("singleton");
	}

	public validate(): string {
		return "singleton";
	}
}

@Injectable({ scope: Scope.REQUEST })
class ScopedStrategy extends PassportStrategy(HeaderStrategy, "scoped") {
	constructor() {
		super();
		count("scoped");
	}

	public validate(): string {
		return "scoped";
	}
}

@Injectable({ scope: Scope.REQUEST, durable: true })
class DurableStrategy extends PassportStrategy(HeaderStrategy, "durable") {
	constructor() {
		super();
		count("durable");
	}

	public validate(): string {
		return "durable";
	}
}

@Injectable()
class InjectsScopedStrategy extends PassportStrategy(HeaderStrategy, "injects-scoped") {
	constructor(public readonly context: TenantContext) {
		super();
		count("injects-scoped");
	}

	public validate(): string {
		return this.context.tenant;
	}
}

@Injectable()
class InjectsNestedStrategy extends PassportStrategy(HeaderStrategy, "injects-nested") {
	constructor(public readonly repository: TenantRepository) {
		super();
		count("injects-nested");
	}

	public validate(): string {
		return this.repository.context.tenant;
	}
}

@Injectable()
class InjectsDurableStrategy extends PassportStrategy(HeaderStrategy, "injects-durable") {
	constructor(public readonly context: DurableTenant) {
		super();
		count("injects-durable");
	}

	public validate(): string {
		return this.context.tenant;
	}
}

@Injectable()
class InjectsRequestStrategy extends PassportStrategy(HeaderStrategy, "injects-request") {
	constructor(@Inject(REQUEST) public readonly request: object) {
		super();
		count("injects-request");
	}

	public validate(): string {
		return "injects-request";
	}
}

@Injectable()
class ReplacedStrategy extends PassportStrategy(HeaderStrategy, "replaced") {
	constructor(public readonly settings: Settings) {
		super();
		count("replaced");
	}

	public validate(): string {
		return `retries ${this.settings.retries}`;
	}
}

@Injectable()
class ModuleRefStrategy extends PassportStrategy(HeaderStrategy, "module-ref") {
	constructor(public readonly moduleRef: ModuleRef) {
		super();
		count("module-ref");
	}

	public async validate(request: object): Promise<string> {
		const context = await this.moduleRef.resolve(TenantContext, ContextIdFactory.getByRequest(request));

		return context.tenant;
	}
}

const ROUTES = [
	"singleton",
	"scoped",
	"durable",
	"injects-scoped",
	"injects-nested",
	"injects-durable",
	"injects-request",
	"replaced",
	"module-ref",
	"unregistered"
];

@Controller()
class ProbeController {
	@Get("singleton")
	@UseGuards(AuthGuard("singleton"))
	public singleton(): string {
		return "authenticated";
	}

	@Get("scoped")
	@UseGuards(AuthGuard("scoped"))
	public scoped(): string {
		return "authenticated";
	}

	@Get("durable")
	@UseGuards(AuthGuard("durable"))
	public durable(): string {
		return "authenticated";
	}

	@Get("injects-scoped")
	@UseGuards(AuthGuard("injects-scoped"))
	public injectsScoped(): string {
		return "authenticated";
	}

	@Get("injects-nested")
	@UseGuards(AuthGuard("injects-nested"))
	public injectsNested(): string {
		return "authenticated";
	}

	@Get("injects-durable")
	@UseGuards(AuthGuard("injects-durable"))
	public injectsDurable(): string {
		return "authenticated";
	}

	@Get("injects-request")
	@UseGuards(AuthGuard("injects-request"))
	public injectsRequest(): string {
		return "authenticated";
	}

	@Get("replaced")
	@UseGuards(AuthGuard("replaced"))
	public replaced(): string {
		return "authenticated";
	}

	@Get("module-ref")
	@UseGuards(AuthGuard("module-ref"))
	public moduleRef(): string {
		return "authenticated";
	}

	@Get("unregistered")
	@UseGuards(AuthGuard("unregistered"))
	public unregistered(): string {
		return "authenticated";
	}
}

@Module({
	controllers: [ProbeController],
	providers: [
		TenantContext,
		DurableTenant,
		TenantRepository,
		{ provide: Settings, useValue: new Settings() },
		SingletonStrategy,
		ScopedStrategy,
		DurableStrategy,
		InjectsScopedStrategy,
		InjectsNestedStrategy,
		InjectsDurableStrategy,
		InjectsRequestStrategy,
		ReplacedStrategy,
		ModuleRefStrategy
	]
})
class AppModule {}

async function request(url: string, route: string): Promise<void> {
	const response = await fetch(`${url}/${route}`);
	await response.text();

	console.log(`${route}: status ${response.status}, constructed ${constructed.get(route) ?? 0}`);
}

async function main(): Promise<void> {
	const application = await NestFactory.create(AppModule, { forceCloseConnections: true, logger: false });
	await application.listen(0, "127.0.0.1");

	const url = await application.getUrl();

	for (const route of ROUTES) {
		await request(url, route);
	}

	await application.close();
}

void main();
