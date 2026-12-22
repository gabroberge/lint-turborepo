import { Injectable } from "@nestjs/common";

@Injectable()
export class AppGuard {
	canActivate(): boolean {
		return true;
	}
}
