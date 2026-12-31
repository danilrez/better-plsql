const assert = require('node:assert/strict');
const vscode = require('vscode');
const { contributes } = require('../package.json');

exports.run = async function () {
    const language = contributes.languages[0].id;
    const doc = await vscode.workspace.openTextDocument({
        language,
        content: 'begin\n  if ok then\n    null;\n  end if;\n  l_user_id := 1;\nend;\n'
    });
    const editor = await vscode.window.showTextDocument(doc);
    const command = vscode.commands.executeCommand;
    try {
        const word = doc.getWordRangeAtPosition(new vscode.Position(4, 6));
        assert.equal(doc.getText(word), 'l_user_id');
        const folds = await command('vscode.executeFoldingRangeProvider', doc.uri);
        assert.ok(folds.some(range => range.start === 0 && range.end === 5));

        const expanded = new Map();
        for (const entry of contributes.snippets) {
            for (const [name, snippet] of Object.entries(require('../' + entry.path))) {
                assert.equal(vscode.window.activeTextEditor, editor);
                await command('leaveSnippet');
                await command('editor.action.selectAll');
                const before = doc.version;
                await command('editor.action.insertSnippet', { langId: language, name });
                assert.ok(doc.version > before, name);
                const text = doc.getText();
                assert.ok(text.length, name);
                assert.doesNotMatch(text, /\$\{|PLDOC_/, name);
                expanded.set(snippet.prefix, text);
            }
        }
        assert.match(expanded.get('__doc'), /Created: \d{4}-\d{2}-\d{2}/);
        assert.ok(expanded.get('jtable').includes("'$[*]'"));
        assert.ok(expanded.get('jtable').includes("'$.id'"));
        assert.ok(expanded.get('withfn').includes('return p_value;'));
        assert.ok(expanded.get('merge').includes('on (t.id = s.id)'));
        for (const prefix of ['exn', 'ext', 'exo']) assert.match(expanded.get(prefix), /raise;$/);
    } finally {
        if (vscode.window.activeTextEditor === editor && doc.isUntitled) {
            await command('workbench.action.revertAndCloseActiveEditor');
        }
    }
};
