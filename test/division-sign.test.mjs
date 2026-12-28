import assert from 'node:assert/strict'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import Parser from '../Parser/Parser.js'
import SyntaxHighlighter from '../SyntaxHighlighter.js'

function execute(source) {
    return new Interpreter(new Parser(new Lexer(source).tokens())).execute()
}

function lines(source) {
    const values = []
    execute(source).joinMap(value => values.push(value))

    return values
}

test('÷ divides, with or without spaces', () => {
    assert.deepEqual(lines('6 ÷ 3\n6÷3\n1 000 ÷ 10\n12 ÷ 2 / 3'), [2, 2, 100, 2])
})

test('÷ has the same precedence as /', () => {
    assert.deepEqual(lines('1 + 6 ÷ 2\n12 ÷ 2 * 3\n18 ÷ 3 ** 2'), [4, 18, 2])
})

test('÷ is not part of a name', () => {
    assert.deepEqual(lines('price = 40\nprice÷4\n80÷price'), [40, 10, 2])
})

test('a line can start with ÷', () => {
    const results = execute('10\n÷ 4+1')

    assert.equal(results.total(), 2)
    assert.deepEqual(results.joinMap((value, operator) => `[${operator}${value}]`), '[10][÷5]')
})

test('a ÷ without a value is an error', () => {
    assert.deepEqual(lines('2 ÷'), ['Unexpected \n after ÷'])
})

test('÷ is highlighted as an operator', () => {
    const html = new SyntaxHighlighter(new Lexer('6 ÷ 3').tokens()).highlight()

    assert.match(html, /<span class="token-operator">÷<\/span>/)
})
