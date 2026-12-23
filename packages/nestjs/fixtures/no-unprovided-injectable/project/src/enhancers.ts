import type {
	CallHandler,
	CanActivate,
	ExceptionFilter,
	NestInterceptor,
	NestMiddleware,
	PipeTransform
} from "@nestjs/common";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SessionGuard implements CanActivate {
	public canActivate(): boolean {
		return true;
	}
}

@Injectable()
export class TrimPipe implements PipeTransform {
	public transform(value: unknown): unknown {
		return value;
	}
}

@Injectable()
export class TimingInterceptor implements NestInterceptor {
	public intercept(_context: unknown, next: CallHandler): ReturnType<CallHandler["handle"]> {
		return next.handle();
	}
}

@Injectable()
export class ErrorFilter implements ExceptionFilter {
	public catch(): void {}
}

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
	public use(_request: unknown, _response: unknown, next: () => void): void {
		next();
	}
}
