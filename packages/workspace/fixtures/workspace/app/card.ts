import { Model } from "./model";

export class Card {
	readonly model: Model = new Model();
}

const title = new Card().model.name;

console.log(title);
