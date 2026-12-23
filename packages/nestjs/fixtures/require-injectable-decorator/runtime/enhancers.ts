import type { ArgumentsHost, CallHandler, ExecutionContext } from "@nestjs/common";

import { Dep, received } from "./dep.js";

interface Reply {
	json(body: object): void;
	status(code: number): Reply;
}

export class PlainGuard {
	constructor(private readonly dep: Dep) {}

	public canActivate(): boolean {
		console.log(`PlainGuard: ${received(this.dep)}`);

		return true;
	}
}

export class PlainPipe {
	constructor(private readonly dep: Dep) {}

	public transform(value: unknown): unknown {
		console.log(`PlainPipe: ${received(this.dep)}`);

		return value;
	}
}

export class PlainInterceptor {
	constructor(private readonly dep: Dep) {}

	public intercept(_context: ExecutionContext, next: CallHandler): ReturnType<CallHandler["handle"]> {
		console.log(`PlainInterceptor: ${received(this.dep)}`);

		return next.handle();
	}
}

export class PlainFilter {
	constructor(private readonly dep: Dep) {}

	public catch(_exception: unknown, host: ArgumentsHost): void {
		console.log(`PlainFilter: ${received(this.dep)}`);

		host.switchToHttp().getResponse<Reply>().status(500).json({});
	}
}
