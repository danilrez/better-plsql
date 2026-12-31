# Better PL/SQL

Brings fast, lightweight, and accurate PL/SQL syntax highlighting and snippets to VS Code-compatible editors including **VS Code**, **Cursor**, **Windsurf**, **Antigravity**, and other **Code OSS builds** (via Open VSX).

## ✨ Features

- **Accurate Highlighting**: Precisely highlights PL/SQL reserved words, data types, and built-in functions.
- **Practical Snippets**: Includes ready-to-use snippets for common structures like packages, procedures, functions, and PL/Doc blocks.
- **Broad File Support**: Works out of the box with all common Oracle file extensions (`.sql`, `.pck`, `.pkb`, `.trg`, `.vw`, and more).
- **Lightweight**: No unnecessary extras—just the essentials for efficient PL/SQL editing.

![Preview](https://raw.githubusercontent.com/danilrez/better-plsql/master/images/Preview.png)

## 🚀 Install

1.  **Install the extension** from your editor's marketplace:
    - [![VS Marketplace](https://img.shields.io/badge/VS%20Marketplace-2C94FC?logo=visualstudiocode&logoColor=fff&style=flat)](https://marketplace.visualstudio.com/items?itemName=danilrez.better-plsql)
    - [![Open VSX](https://img.shields.io/badge/Open%20VSX-A46CF9?logo=visualstudiocode&logoColor=fff&style=flat)](https://open-vsx.org/extension/danilrez/better-plsql) _(for Cursor, Windsurf, Antigravity, and other Code OSS builds)_

    > Or, open the **Extensions** view and search for **`danilrez.better-plsql`**.

2.  **Enjoy automatic highlighting!** The extension automatically activates for all common PL/SQL file types (`.sql`, `.pck`, `.pkb`, etc.).

3.  To use **custom file extensions**, add a manual association in your `settings.json`:

    ```json
        "files.associations": {
            "*.myplsql": "better-plsql",
            "*.sql": "better-plsql"
        }
    ```

## Snippets

In a PL/SQL file, type a prefix and select the snippet from the suggestions. Press Tab to move through the editable fields.

| Task | Prefixes |
| --- | --- |
| Package, procedure, or function | `pkg`, `pkgb`, `prs`, `pr`, `fns`, `fn` |
| Bulk operations and dynamic SQL | `bulk`, `forall`, `eximm` |
| Pipelined functions and object types | `pipelined`, `piperow`, `typebody` |
| Rights and compiler directives | `authid`, `udf` |
| Transactions | `savepoint`, `rollbackto` |
| Merge and query-local functions | `merge`, `withfn` |
| JSON expressions | `jtable`, `jobject`, `jarrayagg` |
| Exception handlers | `exn`, `ext`, `exo` |
| PL/Doc with the current date | `__doc` |

The exception snippets re-raise the original error by default. Replace the selected `raise` statement to handle the error locally.

## 🔁 Migration note (temporary)

If you previously installed this extension as **`crappycodemaker.ccm-plsql-oracle`**, uninstall/disable the old extension and install **`danilrez.better-plsql`** instead.

## 💬 Feedback

Got questions or ideas? Feel free to [open an issue](https://github.com/danilrez/better-plsql/issues).

---

Made by **[Danil Reznichenko](https://github.com/danilrez)**. Enjoy coding! 🎉
