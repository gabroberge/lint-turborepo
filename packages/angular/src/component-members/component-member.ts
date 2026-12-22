import type ts from "typescript";

/** A member of a component class, with every declaration of its name: both accessors, or each overload of a method. */
export interface ComponentMember {
	/** The keyword of the first declaration, `public` when it has none. */
	accessibility: "private" | "protected" | "public";
	declarations: readonly ts.Declaration[];
	name: string;
	/** The name of the first declaration, where a rule reports the member. */
	nameNode: ts.Identifier | ts.StringLiteral;
}
