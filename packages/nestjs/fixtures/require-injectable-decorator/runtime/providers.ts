import { Inject, Injectable } from "@nestjs/common";

import { Clock, Dep } from "./dep.js";

export class PlainProvider {
	constructor(public readonly dep: Dep) {}
}

@Injectable()
export class DecoratedBase {
	constructor(public readonly dep: Dep) {}
}

export class InheritingProvider extends DecoratedBase {}

export class OwnConstructorProvider extends DecoratedBase {
	constructor(dep: Dep) {
		super(dep);
	}
}

export class DifferentConstructorProvider extends DecoratedBase {
	public readonly first: Clock;

	constructor(clock: Clock, dep: Dep) {
		super(dep);
		this.first = clock;
	}
}

export class OneInjectProvider {
	constructor(
		@Inject(Dep) public readonly dep: Dep,
		public readonly clock: Clock
	) {}
}

export class PlainController {
	constructor(public readonly dep: Dep) {}
}
