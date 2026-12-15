/** A module: a directory whose files share an encapsulation boundary and tags. */
export interface ModuleInfo {
	/** The module has a barrel file, its only file other modules may import. */
	hasBarrel: boolean;
	path: string;
}
