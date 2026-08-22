# Design: Svelte NLP/CLI Harness Contract

## Commands

```
valoric generate --prompt <text> --out <file> [--provider mock|remote] [--overwrite]
valoric validate <document-file>
valoric emit <document-file> --target svelte|html [--out <file>] [--overwrite]
```

`generate` returns a typed result envelope to stdout and sends diagnostics to stderr. `validate` and
`emit` accept only canonical Valoric document JSON. Filesystem writes require a caller-provided path;
the default is no write. The CLI never reads a repository, executes generated code, or makes network
calls unless an explicit remote provider is selected.

## Error contract

Every command returns one JSON envelope:

```ts
type CliResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: 'VALIDATION' | 'GENERATION' | 'IO' | 'CONFIG'; message: string } }
```

The existing parser refusal is mapped to `VALIDATION`; provider failures become `GENERATION`; absent
provider configuration becomes `CONFIG`; an existing output path without `--overwrite` becomes `IO`.
No stack trace or provider secret is included in the public envelope.

## Safety boundary

The CLI owns argument parsing, environment loading, and writes. Core and AI modules remain pure and
receive validated data. This preserves the one-version generator factory and prevents a future agent
from treating arbitrary repository source as a promptable mutation target.
