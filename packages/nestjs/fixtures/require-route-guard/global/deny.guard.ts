import { Injectable } from "@nestjs/common";

@Injectable()
export class DenyGuard {
	public canActivate(): boolean {
		return false;
	}
}
