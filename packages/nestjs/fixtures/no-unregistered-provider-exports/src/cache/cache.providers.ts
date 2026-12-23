import type { Provider } from "@nestjs/common";

export const CACHE: unique symbol = Symbol("cache");

export class MemoryCache {}

export const cacheProvider: Provider = { provide: CACHE, useClass: MemoryCache };

export const CACHE_PROVIDERS: Provider[] = [cacheProvider];

export function cacheProviders(): Provider[] {
	return [cacheProvider];
}
