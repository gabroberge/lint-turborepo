import { Injectable } from "@nestjs/common";

@Injectable()
export class ConfigService {
	readonly port: number = Number(process.env["PORT"] ?? 3000);
}
