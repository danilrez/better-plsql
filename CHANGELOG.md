### 2.1.0

#### Added

- Added 15 snippets for bulk operations, dynamic SQL, pipelined functions, object types, transactions, JSON, and more. The extension now includes 40 snippets.
- Added highlighting for `FORALL`, `PIPE ROW`, `AUTHID`, `PRAGMA UDF`, savepoints, and SQL/JSON functions.

#### Changed

- The `__doc` snippet inserts the current date and provides editable fields for the author, parameter, and descriptions.
- The `exn`, `ext`, and `exo` snippets now re-raise exceptions by default. Replace `raise;` to handle an exception locally.
- Predefined exceptions now use the `support.constant.exception.oracleplsql` scope so themes can distinguish them from syntax errors.

#### Fixed

- Fixed highlighting after multiline `q` and `nq` literals and inline comments next to identifiers.
- Fixed tokenization of subtraction without spaces, interval types with precision, labels, schema-qualified declarations, and quoted type names.
- Fixed highlighting for trigger records, cursor attributes, sequence values, and collection methods.
- Fixed word boundaries for identifiers with underscores and folding for `BEGIN` blocks with nested control flow.
- Fixed invalid XML in the TextMate grammar.

### 2.0.1

- Added a temporary migration note to the README for users coming from `crappycodemaker.ccm-plsql-oracle`.

### 2.0.0

- This extension has been migrated from `crappycodemaker.ccm-plsql-oracle` to `danilrez.better-plsql`. Version 1.2.7 was the final release under the old ID. Future versions will only be published under the new `danilrez.better-plsql` identifier.

### 1.0.1 - 1.2.7

- **Enhanced Syntax Highlighting**: Added support for q-quotes, exponent-aware strings/numbers, `FETCH NEXT ... ROWS ONLY`, and other modern SQL keywords. Aligned type lists with JSON data types.
- **Improved Snippets**: Bundled a comprehensive set of PL/SQL code snippets and PL/Doc templates, fixing issues with missing semicolons, simplifying prefixes for easier access, and refreshing descriptions.
- **Better Editor Integration**: Implemented auto-closing for optimizer hints and registered snippets with VS Code for better discovery.
- **Documentation and Packaging**: Expanded README with configuration guidance, updated icons and preview images, and refined packaging to keep the extension lightweight.

### 1.0.0

- Initial public release with enhanced Oracle PL/SQL syntax highlighting.
