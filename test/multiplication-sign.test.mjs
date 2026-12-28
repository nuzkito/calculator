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

test('x multiplies, with or without spaces', () => {
    assert.deepEqual(lines('2 x 3\n2x3\n2x3x4\n1 000 x 2\n1.5x2'), [6, 6, 24, 2000, 3])
})

test('x has the same precedence as *', () => {
    assert.deepEqual(lines('1 + 2 x 3\n2 x 3 ** 2\n12 / 2 x 3'), [7, 18, 18])
})

test('x works after brackets and percentages, and before signs', () => {
    assert.deepEqual(lines('(1 + 2)x(3 + 4)\n10% x 200\n2 x -3'), [21, 20, -6])
})

test('x multiplies variables', () => {
    assert.deepEqual(lines('price = 40\nprice x 3\n3 x price\n3xprice'), [40, 120, 120, 120])
})

test('names can contain x', () => {
    assert.deepEqual(lines('tax = 2\nxray = 3\nx3 = 4\ntax x xray\nxray + 1\nx3 + 1\n2 * x3'), [2, 3, 4, 6, 4, 5, 8])
})

test('a variable can be called x', () => {
    assert.deepEqual(lines('x = 5\nx + 1\nx * 2\n2 * x\nx x 2\n2 x x\nx x x\nx = 6\n(x)'), [5, 6, 10, 10, 10, 10, 25, 6, 6])
})

test('a line can start with x', () => {
    assert.equal(execute('10\nx 4-1').total(), 30)
    assert.equal(execute('10\nx3').total(), 30)
    assert.equal(execute('10\n  x (1 + 2)').total(), 30)
    assert.equal(execute('price = 10\nx price').total(), 100)
})

test('a line that starts with x uses the variable only once it has a value', () => {
    assert.equal(execute('10\nx 2\nx = 5\nx + 1').total(), 31)
})

test('an x without a value is an error', () => {
    assert.deepEqual(lines('2 x\n2 * x'), ['Unexpected \n after x', '"x" is not defined.'])
})

test('x is highlighted as an operator only when it multiplies', () => {
    const highlight = source => new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    assert.match(highlight('2 x 3'), /<span class="token-operator">x<\/span>/)
    assert.match(highlight('x = 3'), /<span class="token-variable">x<\/span>/)
    assert.doesNotMatch(highlight('# 2 x 3'), /token-operator/)
})
