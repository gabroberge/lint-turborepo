import { Injectable } from "@nestjs/common";

@Injectable()
export class ConfigService {
	public readonly host: string = "localhost";
}
