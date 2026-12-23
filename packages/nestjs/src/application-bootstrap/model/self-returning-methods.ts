/**
 * The methods of a Nest application that give the application back, directly
 * or as a promise, as the typings of `@nestjs/common` 12 declare them. A
 * chain through one of them still holds the application.
 */
export const SELF_RETURNING_METHODS: ReadonlySet<string> = new Set([
	"enableCsrfProtection",
	"enableShutdownHooks",
	"enableVersioning",
	"init",
	"setGlobalPrefix",
	"startAllMicroservices",
	"use",
	"useGlobalFilters",
	"useGlobalGuards",
	"useGlobalInterceptors",
	"useGlobalPipes",
	"useSecurityHeaders",
	"useWebSocketAdapter"
]);
