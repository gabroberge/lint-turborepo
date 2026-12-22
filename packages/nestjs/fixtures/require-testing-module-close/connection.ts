import type { OnModuleDestroy } from "@nestjs/common";
import { Injectable } from "@nestjs/common";

@Injectable()
export class Connection implements OnModuleDestroy {
	public state = "open";

	public onModuleDestroy(): void {
		this.state = "closed";
	}
}
