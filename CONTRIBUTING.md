# Contributing to Better PL/SQL

Thank you for helping improve this VS Code language extension. The notes below keep changes consistent and easy to review.

## 🧰 Prerequisites

-   Node.js 18+ and a compatible version of pnpm
-   VS Code with the `code` command on your PATH for editor tests
-   The `vsce` CLI from `@vscode/vsce` for packaging

Install dependencies once:

```bash
pnpm install --frozen-lockfile
```

## ✍️ Making changes

-   **Grammar**: `syntaxes/plsql.tmLanguage` (TextMate grammar) and `syntaxes/plsql.configuration.json` (brackets, comments, word patterns).
-   **Snippets**: `snippets/plsql.snippets.json` and `snippets/pldoc.json`.
-   **Extension metadata**: `package.json` (display name, categories, activation, contributed languages).

Tips:

-   Keep scope names stable to avoid breaking user themes.
-   If you add new file extensions, register them in `contributes.languages[0].extensions` and ensure sample files exist for testing.
-   Prefer small, focused pull requests with a short rationale for each change.

## Verification

Run `pnpm test` to check the grammar with TextMate and Oniguruma, validate snippet registration, and test the language configuration. Add a regression case for each bug. Include the next line of SQL when testing multiline tokens.

Check the XML separately with `xmllint --noout syntaxes/plsql.tmLanguage`. The TextMate parser accepts some malformed XML.

Run the editor tests in an isolated VS Code profile from the repository root on macOS or Linux.

```sh
profile=$(mktemp -d)
code --wait --disable-extensions \
  --user-data-dir="$profile/user" --extensions-dir="$profile/extensions" \
  --extensionDevelopmentPath="$PWD" --extensionTestsPath="$PWD/tests/extension.cjs"
```

The tests open an untitled document, check word boundaries and folding, and expand every registered snippet.

Use `pnpm run package` to build the VSIX. Pass `--out <path>` to keep an existing package. The extension has no runtime dependencies.

## 🚀 Opening pull requests

-   Describe the change and its motivation in the PR body.
-   Include screenshots when altering highlighting or snippets.
-   Mention any known regressions or follow-up work.

Thanks for contributing!
