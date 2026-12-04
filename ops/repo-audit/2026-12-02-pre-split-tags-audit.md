# Pre-Split Git Tag Audit Receipt (2026-12-02)

Six pre-consolidation git tags are resolved via `git rev-parse` after `git fetch` and verified live on GitHub ahead of the three-repository consolidation. No repository, branch, or tag was moved, renamed, archived, transferred, or deleted.

## Pinned Tags and Full Commit IDs

- `Trollz1004/ANTIGRAVITY` (`main` short commit `00f34d9`): tag `pre-split-2026-12-02` at `00f34d9f4d4631d08d581c31a167bb2cd659a54f`
- `Trollz1004/dream-online` (`main` short commit `0ec7644`): tag `pre-split-2026-12-02` at `0ec764489e611abd868aa37721df6cb05a7633d9`
- `Trollz1004/dream-intake` (`main` short commit `0c269e0`): tag `pre-split-2026-12-02` at `0c269e009fcf6bf7d6aba31c9c6a37f51da2f067`
- `Trollz1004/swarm-command` (`main` short commit `3455bf7`): tag `pre-split-2026-12-02` at `3455bf7b4f08fe829db36c51f0bd9e354f5831b9`
- `Trollz1004/ANTIGRAVITY-sandbox` (`main` short commit `e5cd700`): tag `pre-split-2026-12-02` at `e5cd700f707ab6dd65b92338da695501cb104782`
- `Trollz1004/ANTIGRAVITY-sandbox` (`feat/eval-nov29-workbench` short commit `8f8c278`): tag `pre-split-2026-12-02-workbench` at `8f8c2788b69d88dae792d356eb78323b67df036f`

## Remote Verification Output

```text
$ git ls-remote --tags https://github.com/Trollz1004/ANTIGRAVITY.git "refs/tags/pre-split-2026-12-02*"
00f34d9f4d4631d08d581c31a167bb2cd659a54f	refs/tags/pre-split-2026-12-02

$ git ls-remote --tags https://github.com/Trollz1004/dream-online.git "refs/tags/pre-split-2026-12-02*"
0ec764489e611abd868aa37721df6cb05a7633d9	refs/tags/pre-split-2026-12-02

$ git ls-remote --tags https://github.com/Trollz1004/dream-intake.git "refs/tags/pre-split-2026-12-02*"
0c269e009fcf6bf7d6aba31c9c6a37f51da2f067	refs/tags/pre-split-2026-12-02

$ git ls-remote --tags https://github.com/Trollz1004/swarm-command.git "refs/tags/pre-split-2026-12-02*"
3455bf7b4f08fe829db36c51f0bd9e354f5831b9	refs/tags/pre-split-2026-12-02

$ git ls-remote --tags https://github.com/Trollz1004/ANTIGRAVITY-sandbox.git "refs/tags/pre-split-2026-12-02*"
e5cd700f707ab6dd65b92338da695501cb104782	refs/tags/pre-split-2026-12-02
8f8c2788b69d88dae792d356eb78323b67df036f	refs/tags/pre-split-2026-12-02-workbench
```
