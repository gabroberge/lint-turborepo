import { Injectable } from "@nestjs/common";

import type { ErrorFilter, LoggerMiddleware, SessionGuard, TimingInterceptor, TrimPipe } from "./enhancers";
import { ReportsService } from "./reported";

export type Enhancer = ErrorFilter | LoggerMiddleware | SessionGuard | TimingInterceptor | TrimPipe;

@Injectable()
export class ReportsFacade {
	constructor(public readonly reports: ReportsService) {}
}
