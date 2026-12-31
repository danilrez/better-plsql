import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import oniguruma from 'vscode-oniguruma';
import textmate from 'vscode-textmate';

const require = createRequire(import.meta.url);
const [definition] = require('../package.json').contributes.grammars;
const source = readFileSync(new URL('../' + definition.path, import.meta.url), 'utf8');
const raw = textmate.parseRawGrammar(source, definition.path);
const wasm = readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm'));
await oniguruma.loadWASM(wasm);
const registry = new textmate.Registry({
    onigLib: Promise.resolve({
        createOnigScanner: patterns => new oniguruma.OnigScanner(patterns),
        createOnigString: text => new oniguruma.OnigString(text)
    }),
    loadGrammar: async scope => scope === raw.scopeName ? raw : null
});
const grammar = await registry.loadGrammar(definition.scopeName);

function tokenize(sql) {
    let stack = textmate.INITIAL;
    return sql.split('\n').flatMap(line => {
        const result = grammar.tokenizeLine(line, stack);
        stack = result.ruleStack;
        return result.tokens.map(token => ({
            text: line.slice(token.startIndex, token.endIndex),
            scope: token.scopes.at(-1)
        }));
    });
}

function expectToken(tokens, text, scope) {
    assert.ok(tokens.some(t => t.text === text && t.scope === scope),
        `Expected ${text} in ${scope}, got ${JSON.stringify(tokens)}`);
}

for (const prefix of ['q', 'NQ']) {
    for (const [open, close] of ['[]', '{}', '()', '<>', '!!', '##', '||']) {
        test(`${prefix} quotes with ${open}${close} span lines and close before SQL`, () => {
            const tokens = tokenize(`${prefix}'${open}it's -- text\n/* text */${close}' from dual;\nselect 1;`);
            const scope = `string.quoted.other.${prefix.toLowerCase()}.oracleplsql`;
            expectToken(tokens, "it's -- text", scope);
            expectToken(tokens, '/* text */', scope);
            expectToken(tokens, 'from', 'keyword.other.sql.oracleplsql');
            expectToken(tokens, 'select', 'keyword.other.sql.oracleplsql');
        });
    }
}

test('subtraction and line comments immediately after identifiers', () => {
    const tokens = tokenize("l_n := pi_x-l_price-1;\nl_name$2#--don't change\nfrom dual;");
    expectToken(tokens, 'pi_x', 'variable.parameter.oracleplsql');
    expectToken(tokens, 'l_price', 'variable.other.oracleplsql');
    expectToken(tokens, 'l_name$2#', 'variable.other.oracleplsql');
    assert.equal(tokens.filter(t => t.text === '-').length, 2);
    expectToken(tokens, "--don't change", 'comment.line.double-dash.oracleplsql');
    expectToken(tokens, 'from', 'keyword.other.sql.oracleplsql');
});

test('attributes and methods take precedence over single operators', () => {
    const tokens = tokenize('SQL%ROWCOUNT cur%notfound :new.id :OLD.id seq.nextval seq.currval arr.extend arr.count count(*)');
    for (const attr of ['%ROWCOUNT', '%notfound']) expectToken(tokens, attr, 'oracleplsql.support.function');
    for (const attr of [':new', ':OLD']) expectToken(tokens, attr, 'variable.trigger.oracleplsql');
    for (const attr of ['.nextval', '.currval']) expectToken(tokens, attr, 'keyword.other.oracleplsql');
    for (const attr of ['.extend', '.count']) expectToken(tokens, attr, 'support.function.builtin.collection.oracleplsql');
    expectToken(tokens, 'count', 'entity.other.attribute-name.builtin.aggregate.oracleplsql');
});

test('interval types include numeric precision', () => {
    for (const type of ['interval year to month', 'INTERVAL YEAR(4) TO MONTH', 'interval day to second', 'interval day (2) to second(3)']) {
        expectToken(tokenize(type + ';'), type, 'support.type.oracleplsql');
    }
    for (const type of ['interval year to second', 'interval day to month']) {
        assert.ok(!tokenize(type).some(t => t.scope === 'support.type.oracleplsql'));
    }
});

test('object declarations highlight the object after the optional schema', () => {
    for (const [sql, name] of [
        ['create or replace procedure hr.calculate_salary is', 'calculate_salary'],
        ['CREATE PACKAGE BODY "App"."My Package" AS', '"My Package"'],
        ['create table hr.t$1# (id number)', 't$1#'],
        ['function f_test return number', 'f_test'],
        ['create or replace type body hr.my_type as', 'my_type']
    ]) {
        expectToken(tokenize(sql), name, 'entity.name.function.oracleplsql');
    }
});

test('single-letter labels and identifiers starting with goto', () => {
    for (const line of ['<<x>>', 'goto x;', 'end loop x;']) {
        expectToken(tokenize(line), 'x', 'support.constant.oracleplsql');
    }
    expectToken(tokenize('goto_var := 1;'), 'goto_var', 'variable.other.oracleplsql');
});

test('predefined exceptions are valid tokens', () => {
    const tokens = tokenize('when no_data_found then null; when others then raise;');
    for (const name of ['no_data_found', 'others']) expectToken(tokens, name, 'support.constant.exception.oracleplsql');
});

test('operator and comment rules preserve ordinary SQL', () => {
    const tokens = tokenize("select 'it''s', 1.2e-3 from dual where a < b and b > &value; /* ok */");
    for (const op of ['<', '>', '&']) expectToken(tokens, op, 'keyword.operator.oracleplsql');
    expectToken(tokens, '1.2e-3', 'constant.numeric.oracleplsql');
    expectToken(tokens, ' ok ', 'comment.block.oracleplsql');
});

test('attributes work after special characters, quoted identifiers and indexing', () => {
    const tokens = tokenize('c#%found "my_seq".nextval seq$.currval nested(1).count');
    expectToken(tokens, '%found', 'oracleplsql.support.function');
    for (const name of ['.nextval', '.currval']) expectToken(tokens, name, 'keyword.other.oracleplsql');
    expectToken(tokens, '.count', 'support.function.builtin.collection.oracleplsql');
});

test('longer names are not split into special attributes', () => {
    const tokens = tokenize('arr.countable arr.count#1 :new_value :old$2 seq.currval$2');
    for (const name of ['.count', ':new', ':old', '.currval']) {
        assert.ok(!tokens.some(t => t.text === name), name);
    }
});

test('collection operations, transaction control and SQL functions', () => {
    for (const [scope, terms] of [
        ['keyword.control', ['forall']],
        ['keyword.other', ['authid definer', 'AUTHID CURRENT_USER', 'pipelined', 'pipe row', 'indices of']],
        ['keyword.other.pragma', ['pragma udf']],
        ['entity.other.attribute-name.builtin.advanced', [
            'json_arrayagg', 'JSON_OBJECT', 'json_table', 'bulk collect', 'execute immediate'
        ]]
    ]) {
        for (const term of terms) expectToken(tokenize(term), term, scope + '.oracleplsql');
    }
    for (const term of ['savepoint', 'rollback to', 'rollback to savepoint']) {
        expectToken(tokenize(term), term, 'oracleplsql.support.function');
    }
});

test('quoted type names are recognized before the generic TYPE keyword', () => {
    expectToken(tokenize('type "Item" is record (id number);'), 'Item', 'entity.name.type.oracleplsql');
});

test('multiple alternative literals on the same line stay separate', () => {
    const tokens = tokenize("Q'[a]' || nq'!b!' || q'{c}' from dual;");
    expectToken(tokens, 'a', 'string.quoted.other.q.oracleplsql');
    expectToken(tokens, 'b', 'string.quoted.other.nq.oracleplsql');
    expectToken(tokens, 'c', 'string.quoted.other.q.oracleplsql');
    expectToken(tokens, 'from', 'keyword.other.sql.oracleplsql');
});
