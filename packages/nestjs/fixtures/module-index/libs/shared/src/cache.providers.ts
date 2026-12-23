import type { Provider } from "@nestjs/common";

import { CacheService } from "./cache.service";
import { CACHE, CACHE_OPTIONS } from "./tokens";

export const cacheProvider: Provider = { provide: CACHE, useExisting: CacheService };

export const CACHE_PROVIDERS: Provider[] = [CacheService, cacheProvider, { provide: CACHE_OPTIONS, useValue: {} }];
