import { Inject, Injectable, Optional } from "@nestjs/common";

import type { DeclarationService, GenericService } from "./services";
import type * as services from "./services";
import { type InlineService, USERS_PORT, ValueService } from "./services";

function Custom(): ParameterDecorator {
	return () => undefined;
}

@Injectable()
export class DeclarationTypeParameter {
	constructor(public readonly users: DeclarationService) {}
}

@Injectable()
export class InlineTypeParameter {
	constructor(public readonly users: InlineService) {}
}

@Injectable()
export class NamespaceTypeParameter {
	constructor(public readonly users: services.NamespaceService) {}
}

@Injectable()
export class GenericTypeParameter {
	constructor(public readonly users: GenericService<string>) {}
}

@Injectable()
export class BareInjectParameter {
	constructor(@Inject() public readonly users: DeclarationService) {}
}

@Injectable()
export class OptionalParameter {
	constructor(@Optional() public readonly users: DeclarationService) {}
}

@Injectable()
export class BareInjectProperty {
	@Inject()
	public readonly users!: DeclarationService;
}

@Injectable()
export class TokenParameter {
	constructor(@Inject(USERS_PORT) public readonly users: DeclarationService) {}
}

@Injectable()
export class CustomDecoratorParameter {
	constructor(@Custom() public readonly users: DeclarationService) {}
}

@Injectable()
export class ValueParameter {
	constructor(public readonly users: ValueService) {}
}
