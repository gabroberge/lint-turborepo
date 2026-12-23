import { Injectable } from "@nestjs/common";

export interface User {
	id: string;
}

export type Done = Promise<void>;

export type MaybeUser = User | undefined;

@Injectable()
export class UsersService {
	public activate(id: string): void {
		void id;
	}

	public find(id: string): Promise<MaybeUser> {
		return Promise.resolve({ id });
	}

	public remove(id: string): Promise<void> {
		void id;

		return Promise.resolve();
	}
}
