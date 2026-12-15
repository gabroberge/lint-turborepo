import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export interface FileTree {
	/** The absolute path of `relativePath` inside the tree. */
	path(relativePath: string): string;
	/** Delete the tree and everything in it. */
	remove(): void;
	/** The absolute, symlink-free path of the tree's root directory. */
	readonly root: string;
}

/**
 * Write `files` (relative path → content) into a new temporary directory, creating parent directories as needed.
 *
 * The root is resolved through symlinks, so it compares equal to the paths tools derive from it.
 */
export function createFileTree(files: Readonly<Record<string, string>>): FileTree {
	const root = realpathSync(mkdtempSync(join(tmpdir(), "file-tree-")));

	for (const [relativePath, content] of Object.entries(files)) {
		const file = join(root, relativePath);

		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, content);
	}

	return {
		path(relativePath) {
			return join(root, relativePath);
		},
		remove() {
			rmSync(root, { force: true, recursive: true });
		},
		root
	};
}
