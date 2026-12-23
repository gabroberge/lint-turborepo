import { Injectable } from "@nestjs/common";

@Injectable()
export class UsersService {}

export abstract class UsersPort {
	public abstract find(id: string): string;
}

@Injectable()
export class Repository<Item> {
	public items: Item[] = [];
}

export interface UsersReader {
	find(id: string): string;
}

export type Users = UsersService;

export const USERS: unique symbol = Symbol("users");

export const RETRIES: unique symbol = Symbol("retries");
