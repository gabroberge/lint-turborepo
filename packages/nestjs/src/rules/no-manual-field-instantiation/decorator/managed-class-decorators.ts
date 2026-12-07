/** Class decorators that hand a class to the Nest container, by the module that exports them. */
export const MANAGED_CLASS_DECORATORS: ReadonlyMap<string, ReadonlySet<string>> = new Map([
	["@nestjs/bull", new Set(["Processor"])],
	["@nestjs/bullmq", new Set(["Processor"])],
	["@nestjs/common", new Set(["Catch", "Controller", "Injectable"])],
	["@nestjs/cqrs", new Set(["CommandHandler", "EventsHandler", "QueryHandler"])],
	["@nestjs/graphql", new Set(["Resolver"])],
	["@nestjs/websockets", new Set(["WebSocketGateway"])]
]);
