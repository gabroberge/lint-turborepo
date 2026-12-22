---
"@gabroberge/eslint-plugin-nestjs": minor
---

Add `nestjs/require-uploaded-file-validation`, which reports an `@UploadedFile()` or `@UploadedFiles()` parameter of a controller handler without a declared size protection: `limits.fileSize` on the Multer interceptor, or a `MaxFileSizeValidator`. `sizeLimit: "reception"` accepts the interceptor limit only, and `requireTypeValidation` also requires a `FileTypeValidator`. It is a warning, outside `recommended`, without a fix, with the options `validationPipes` and `validationDecorators` for custom pipes and decorators.
