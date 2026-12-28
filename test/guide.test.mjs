import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import Parser from '../Parser/Parser.js'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const examples = [...html.matchAll(/<pre class="guide-example"[^>]*>([^<]*)<\/pre>/g)].map(([, source]) => source)

test('the guide has examples', () => {
    assert.notEqual(examples.length, 0)
})

for (const source of examples) {
    test(`the guide example ${JSON.stringify(source)} has no errors`, () => {
        new Interpreter(new Parser(new Lexer(source).tokens())).execute().joinMap(value => {
            assert.ok(value === '' || Number.isFinite(value), value)
        })
    })
}
