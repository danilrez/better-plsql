import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { languages, snippets } = require('../package.json').contributes;
const loadConfig = () => require('../' + languages[0].configuration);

test('word boundaries preserve Oracle identifiers and snippet prefixes', () => {
    const words = new RegExp(loadConfig().wordPattern, 'g');
    assert.deepEqual('l_user_id := dbms_output.put_line(__doc, emp#1, a$b);'.match(words),
        ['l_user_id', 'dbms_output', 'put_line', '__doc', 'emp#1', 'a$b']);
});

test('folding markers pair BEGIN with its own END', () => {
    const { markers } = loadConfig().folding;
    const start = new RegExp(markers.start);
    const end = new RegExp(markers.end);
    for (const s of ['begin', '  BeGiN -- main']) assert.match(s, start);
    for (const s of ['end;', ' END main;', 'end "Run Job"; -- done']) assert.match(s, end);
    for (const s of ['-- weekend', '-- begin', 'start_begin', 'begin null; end;', 'end if;',
        '  END LOOP outer_loop;', 'end case;', 'end_date := sysdate;', 'x := 1; -- begin']) {
        assert.doesNotMatch(s, start);
        assert.doesNotMatch(s, end);
    }
});

test('registered snippets have unique prefixes and usable bodies', () => {
    const prefixes = new Set();
    for (const entry of snippets) {
        assert.equal(entry.language, languages[0].id);
        for (const { prefix, body } of Object.values(require('../' + entry.path))) {
            assert.ok(prefix && !prefixes.has(prefix), prefix);
            prefixes.add(prefix);
            assert.ok(body.length && body.every(line => typeof line === 'string'), prefix);
        }
    }
});

test('PL/Doc uses built-in date variables and editable fields', () => {
    const { pldoc } = require('../snippets/pldoc.json');
    assert.equal(pldoc.prefix, '__doc');
    const body = pldoc.body.join('\n');
    assert.doesNotMatch(body, /PLDOC_/);
    assert.ok(body.includes('${CURRENT_YEAR}-${CURRENT_MONTH}-${CURRENT_DATE}'));
    assert.ok(body.includes('${1:Description}'));
});
