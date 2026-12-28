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

test('% gives the remainder of a division', () => {
    assert.deepEqual(lines('10%3\n10 % 5\n5.5 % 2'), [1, 0, 1.5])
})

test('% takes the sign of the left operand', () => {
    assert.deepEqual(lines('-10 % 3\n10 % -3'), [-1, 1])
})

test('% binds tighter than + and -', () => {
    assert.deepEqual(lines('1 + 10 % 3\n10 % 3 - 1\n(1 + 10) % 3'), [2, 0, 2])
})

test('% has the same precedence as * and /, from left to right', () => {
    assert.deepEqual(lines('10 % 4 * 3\n3 * 10 % 4\n20 / 2 % 3'), [6, 2, 1])
})

test('** binds tighter than %', () => {
    assert.deepEqual(lines('10 % 2 ** 3'), [2])
})

test('% works with variables', () => {
    assert.deepEqual(lines('a = 10\nb = 3\na % b\nc = a % b + 1\nc'), [10, 3, 1, 2, 2])
})

test('% results count towards the total', () => {
    assert.equal(execute('10 % 3\n5').total(), 6)
})

test('% without a right operand is an error, and later lines still run', () => {
    const [error, next] = lines('10 %\n10 % 3')

    assert.equal(typeof error, 'string')
    assert.equal(next, 1)
})

test('% is highlighted as an operator', () => {
    const highlight = source => new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    assert.equal(highlight('10 % 3'), highlight('10 / 3').replace('>/<', '>%<'))
})
