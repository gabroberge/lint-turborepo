import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";

import { FILE_SIZE_LIMIT } from "./file-size-limit.js";

@UseInterceptors(FileInterceptor("file", { limits: { fileSize: FILE_SIZE_LIMIT } }))
class LimitedUploads {}

@Controller("inherited")
export class InheritedController extends LimitedUploads {
	@Post()
	public upload(@UploadedFile() file: unknown): void {}
}
