export class DeclarationService {}

export class InlineService {}

export class NamespaceService {}

export class GenericService<Item> {
	public items: Item[] = [];
}

export class ValueService {}

export const USERS_PORT: unique symbol = Symbol("users-port");
