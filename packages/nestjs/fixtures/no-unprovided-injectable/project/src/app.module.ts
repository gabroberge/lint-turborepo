import type { DynamicModule, Provider } from "@nestjs/common";
import { Module } from "@nestjs/common";

import {
	ArchiveService,
	ClassOnlyService,
	EnvService,
	EventsGateway,
	ExistingService,
	HeldService,
	ListedController,
	ListedHandler,
	ListedService,
	ReportsResolver,
	WorkerService
} from "./accepted";
import { ReportsFacade } from "./consumers";

const HELD_PROVIDERS: Provider[] = [HeldService];

export interface QueueOptions {
	worker: new () => object;
}

@Module({})
export class QueueModule {
	public static register(options: QueueOptions): DynamicModule {
		return { module: QueueModule, providers: [{ provide: "queue options", useValue: options }] };
	}
}

@Module({})
export class ArchiveModule {
	public static forRoot(): DynamicModule {
		return { module: ArchiveModule, providers: [ArchiveService] };
	}
}

@Module({ providers: HELD_PROVIDERS })
export class HeldModule {}

@Module({
	imports: [ArchiveModule.forRoot(), HeldModule, QueueModule.register({ worker: WorkerService })],
	controllers: [ListedController],
	providers: [
		ListedService,
		ListedHandler,
		ReportsFacade,
		ReportsResolver,
		EventsGateway,
		{ provide: EnvService, useFactory: (): EnvService => new EnvService() },
		{ provide: "reports", useClass: ClassOnlyService },
		{ provide: "existing", useExisting: ExistingService }
	]
})
export class AppModule {}
