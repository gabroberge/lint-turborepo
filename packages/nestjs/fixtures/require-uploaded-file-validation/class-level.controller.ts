import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";

import { FILE_SIZE_LIMIT } from "./file-size-limit.js";

@Controller("class-level")
@UseInterceptors(FileInterceptor("file", { limits: { fileSize: FILE_SIZE_LIMIT } }))
export class ClassLevelController {
	@Post()
	public upload(@UploadedFile() file: unknown): void {}
}
