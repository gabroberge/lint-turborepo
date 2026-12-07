import type { ESTree, Variable } from "@oxlint/plugins";

/**
 * The variable an identifier resolves to. An identifier no declaration in the
 * file binds is keyed by its name: every such use refers to the same global.
 */
export type BindingKey = Variable | string;

export type Resolve = (node: ESTree.Node) => BindingKey | null;
