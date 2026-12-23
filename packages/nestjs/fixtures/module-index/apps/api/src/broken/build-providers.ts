import type { DynamicModule, Provider } from "@nestjs/common";

export const featureEnabled: boolean = Date.now() > 0;

export function buildProviders(): Provider[] {
	return [];
}

export function buildModule(module: DynamicModule["module"]): DynamicModule {
	return { module };
}
