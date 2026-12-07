export type Binding = DecoratorBinding | NamespaceBinding;

interface DecoratorBinding {
	type: "decorator";
}

interface NamespaceBinding {
	exportedNames: ReadonlySet<string>;
	type: "namespace";
}
