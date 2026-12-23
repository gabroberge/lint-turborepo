import { Injectable } from "@nestjs/common";

@Injectable()
export class AuthGuard {
	public canActivate(): boolean {
		return false;
	}
}
