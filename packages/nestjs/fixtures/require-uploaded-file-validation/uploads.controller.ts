import {
	Controller,
	MaxFileSizeValidator,
	ParseFilePipe,
	ParseFilePipeBuilder,
	Post,
	UploadedFile,
	UploadedFiles,
	UseInterceptors
} from "@nestjs/common";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";

import { FILE_SIZE_LIMIT } from "./file-size-limit.js";
import { ReceivedSize } from "./received-size.pipe.js";

@Controller()
export class UploadsController {
	@Post("unprotected")
	@UseInterceptors(FileInterceptor("file"))
	public unprotected(@UploadedFile() file: unknown): void {}

	@Post("empty-pipe")
	@UseInterceptors(FileInterceptor("file"))
	public emptyPipe(@UploadedFile(new ParseFilePipe()) file: unknown): void {}

	@Post("reception-limit")
	@UseInterceptors(FileInterceptor("file", { limits: { fileSize: FILE_SIZE_LIMIT } }))
	public receptionLimit(@UploadedFile(new ReceivedSize("reception-limit")) file: unknown): void {}

	@Post("size-validator")
	@UseInterceptors(FileInterceptor("file"))
	public sizeValidator(
		@UploadedFile(
			new ReceivedSize("size-validator"),
			new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: FILE_SIZE_LIMIT })] })
		)
		file: unknown
	): void {}

	@Post("size-builder")
	@UseInterceptors(FileInterceptor("file"))
	public sizeBuilder(
		@UploadedFile(new ParseFilePipeBuilder().addMaxSizeValidator({ maxSize: FILE_SIZE_LIMIT }).build())
		file: unknown
	): void {}

	@Post("type-builder")
	@UseInterceptors(FileInterceptor("file"))
	public typeBuilder(
		@UploadedFile(new ParseFilePipeBuilder().addFileTypeValidator({ fileType: "image/png" }).build())
		file: unknown
	): void {}

	@Post("files-count")
	@UseInterceptors(FilesInterceptor("file", 10))
	public filesCount(@UploadedFiles() files: unknown): void {}

	@Post("files-limit")
	@UseInterceptors(FilesInterceptor("file", 10, { limits: { fileSize: FILE_SIZE_LIMIT } }))
	public filesLimit(@UploadedFiles() files: unknown): void {}
}
