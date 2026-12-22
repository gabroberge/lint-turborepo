import { Inject, Injectable } from "@nestjs/common";

export class Dep {}

export class Other {}

function Marker(): ClassDecorator {
	return () => undefined;
}

function Tracked(): MethodDecorator {
	return () => undefined;
}

export class Undecorated {
	constructor(public readonly dep: Dep) {}
}

@Injectable()
export class ClassDecorated {
	constructor(public readonly dep: Dep) {}
}

@Marker()
export class AnyClassDecorator {
	constructor(public readonly dep: Dep) {}
}

export class EveryParameterDecorated {
	constructor(
		@Inject(Dep) public readonly dep: Dep,
		@Inject(Other) public readonly other: Other
	) {}
}

export class OneParameterDecorated {
	constructor(
		@Inject(Dep) public readonly dep: Dep,
		public readonly other: Other
	) {}
}

export class MethodDecorated {
	constructor(public readonly dep: Dep) {}

	@Tracked()
	public run(): void {}
}

export class InheritingUndecorated extends ClassDecorated {}

export class OwnConstructorUndecorated extends ClassDecorated {
	constructor(dep: Dep) {
		super(dep);
	}
}
