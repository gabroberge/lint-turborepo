import { Injectable, Scope } from "@nestjs/common";
import { Cron, Interval } from "@nestjs/schedule";

@Injectable()
export class HeartbeatJob {
	public beats = 0;

	@Interval(60_000)
	public beat(): void {
		this.beats += 1;
	}
}

@Injectable({ scope: Scope.REQUEST })
export class ScopedJob {
	@Cron("0 * * * *")
	public run(): void {}
}
