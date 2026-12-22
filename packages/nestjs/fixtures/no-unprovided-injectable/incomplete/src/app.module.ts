import type { Provider } from "@nestjs/common";
import { Module } from "@nestjs/common";

import type { TypedService } from "./services";

export type Needed = TypedService;

declare function builtProviders(): Provider[];

@Module({ providers: builtProviders() })
export class AppModule {}
