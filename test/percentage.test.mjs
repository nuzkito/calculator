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

test('% divides the value before it by 100', () => {
    assert.deepEqual(lines('10%\n12.5 %\n(5 + 5)%'), [0.1, 0.125, 0.1])
})

test('% works in products and divisions', () => {
    assert.deepEqual(lines('200 * 10%\n10% * 200\n20 / 10%'), [20, 20, 200])
})

test('% is a plain number in sums', () => {
    assert.deepEqual(lines('200 + 10%\n50% - 1\n50% + 25%'), [200.1, -0.5, 0.75])
})

test('% binds tighter than ** and the sign', () => {
    assert.deepEqual(lines('4 ** 50%\nx = -10%'), [2, -0.1])
})

test('% works with variables', () => {
    assert.deepEqual(lines('rate = 10%\n200 * rate\nn = 50\nn%\n200 * n%'), [0.1, 20, 50, 0.5, 100])
})

test('% results count towards the total', () => {
    assert.equal(execute('50%\n5').total(), 5.5)
})

test('% between two values is an error, and later lines still run', () => {
    assert.deepEqual(lines('10 % 3\n10%'), ['Invalid "3"', 0.1])
})

test('% without a value before it is an error', () => {
    assert.deepEqual(lines('%\n5 + %'), ['Invalid "%"', 'Unexpected % after +'])
})

test('% is highlighted as an operator', () => {
    const highlight = source => new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    assert.equal(highlight('10%'), highlight('10/').replace('>/<', '>%<'))
})
