import type { SharedService } from "@app/shared";

export class ApiService {
	private readonly shared: SharedService;

	constructor(shared: SharedService) {
		this.shared = shared;
	}

	greet(): string {
		return this.shared.greet();
	}
}
