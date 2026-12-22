import type { DynamicModule } from "@nestjs/common";
import { forwardRef, Injectable, Module } from "@nestjs/common";
import { APP_GUARD, DiscoveryModule } from "@nestjs/core";

const CLOCK = Symbol("clock");
const PREFIX = "standalone";
const LABEL = `${PREFIX}:label`;

@Injectable()
export class Clock {}

@Injectable()
export class StandaloneGuard {
	canActivate(): boolean {
		return true;
	}
}

@Module({})
export class LaterModule {}

@Module({
	imports: [DiscoveryModule, forwardRef(() => LaterModule)],
	providers: [
		Clock,
		{ provide: CLOCK, useExisting: Clock },
		{ provide: LABEL, useValue: "label" },
		{ provide: APP_GUARD, useClass: StandaloneGuard },
		{
			provide: "factory",
			useFactory: (clock: Clock): Clock => clock,
			inject: [Clock, { token: CLOCK, optional: true }]
		}
	],
	exports: [Clock, CLOCK, LABEL]
})
export class StandaloneModule {
	static forRoot(label: string): DynamicModule {
		return {
			module: StandaloneModule,
			providers: [{ provide: "label", useValue: label }],
			exports: ["label"]
		};
	}
}
