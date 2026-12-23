### Releases

A manual release goes through `bun run release:packages`, which versions, packs, pushes, publishes to npm and creates the GitHub releases. Running it is the release itself: run it only when asked to release. To resume a release that failed, run it again. `bun run release:pack` alone prepares the tarballs without publishing. Never publish with `bun publish` in a package directory.

### Shared primitives

Place general-purpose functionality in the appropriate shared package, even when it currently has only one consumer.

A helper's ownership is determined by its responsibility, not its number of callers. Generic AST operations belong in `oxlint-estree`, generic testing utilities belong in `oxlint-testing`, and rule-specific logic belongs in the rule itself.

Do not wait for duplication to extract an already identifiable, general-purpose operation. However, do not invent speculative abstractions or generalize rule-specific behavior merely to make it reusable.

Shared primitives must have focused contracts, dedicated unit tests, and documentation.
