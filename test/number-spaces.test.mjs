import assert from 'node:assert/strict'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import Parser from '../Parser/Parser.js'
import SyntaxHighlighter from '../SyntaxHighlighter.js'

function lines(source) {
    const values = []
    new Interpreter(new Parser(new Lexer(source).tokens())).execute().joinMap(value => values.push(value))

    return values
}

test('spaces between digits are ignored', () => {
    assert.deepEqual(lines('100 000\n1 00 00 00\n1  000'), [100000, 1000000, 1000])
})

test('decimals can have spaces between digits', () => {
    assert.deepEqual(lines('1 234.5\n0.000 001\n1 234.567 8'), [1234.5, 0.000001, 1234.5678])
})

test('numbers with spaces work in operations', () => {
    assert.deepEqual(lines('1 000 + 2 000 * 3\n-1 000\nx = 10 000\nx / 1 00\n1 000%'), [7000, -1000, 10000, 100, 10])
})

test('numbers on different lines are not joined', () => {
    assert.deepEqual(lines('1 \n 000 \n2'), [1, 0, 2])
})

test('a name followed by a number is still an error', () => {
    assert.deepEqual(lines('x = 1\nx 000'), [1, 'Invalid "000"'])
})

test('only spaces inside numbers are marked in the highlighted text', () => {
    const highlight = source => new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    assert.ok(highlight('10 000 * 2').startsWith(
        '<span class="token-number">10<span class="digit-space"> </span>000</span> <span class="token-operator">*</span>'
    ))
    assert.doesNotMatch(highlight('10 * 2 # 10 000'), /digit-space/)
})

test('underscores between digits are ignored', () => {
    assert.deepEqual(lines('10 000\n10_000\n10000'), [10000, 10000, 10000])
    assert.deepEqual(lines('1_000 000\n1__000\n1_234.567_8\n.000_5'), [1000000, 1000, 1234.5678, 0.0005])
})

test('numbers with underscores work in operations', () => {
    assert.deepEqual(lines('1_000 + 2_000 * 3\n-1_000\n1_000%\n2x1_000\n1_000x2'), [7000, -1000, 10, 2000, 2000])
})

test('underscores are only part of a number between its digits', () => {
    assert.deepEqual(lines('_000 = 1\n_000 + 1\n10 _000\n10_\n1_.5\n1._5'), [
        1, 2, 'Invalid "_000"', 'Invalid "_"', 'Invalid "_"', 'Invalid "."',
    ])
})

test('typed underscores are highlighted as part of the number', () => {
    const highlight = source => new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    assert.ok(highlight('10_000').startsWith('<span class="token-number">10_000</span>'))
})
