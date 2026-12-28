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

test('a number can start with a dot', () => {
    assert.deepEqual(lines('.5\n.25\n.000 001'), [0.5, 0.25, 0.000001])
})

test('the decimal point can have spaces around it', () => {
    assert.deepEqual(lines('10 .5\n10. 5\n10 . 5\n. 5\n1 000  .2 5'), [10.5, 10.5, 10.5, 0.5, 1000.25])
})

test('numbers that start with a dot work in operations', () => {
    assert.deepEqual(lines('1+.5\n-.5\n- .5\n2*.5\n(.5)\n.5**2\n.5%\nx = .5\nx / .5'), [1.5, -0.5, 0.5, 1, 0.5, 0.25, 0.005, 0.5, 1])
})

test('x multiplies numbers that start with a dot', () => {
    assert.deepEqual(lines('2x.5\n.5 x .5\nx.5\nx .5'), [1, 0.25, 0.5, 0.5])
})

test('a dot without digits after it is still an error', () => {
    assert.deepEqual(lines('10.\n10 .\n10 . + 5\n10 .\n5'), ['Invalid "."', 'Invalid "."', 'Invalid "."', 'Invalid "."', 5])
    assert.equal(typeof lines('.')[0], 'string')
})

test('a number can only have one decimal point', () => {
    assert.deepEqual(lines('1.2.3\n1.2 .3'), ['Invalid ".3"', 'Invalid ".3"'])
})

test('a name followed by a decimal is still an error', () => {
    assert.deepEqual(lines('a = 1\na.5\na .5'), [1, 'Invalid ".5"', 'Invalid ".5"'])
})

test('a number that starts with a dot is highlighted as one number', () => {
    const highlight = source => new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    assert.ok(highlight('.5').startsWith('<span class="token-number">.5</span>'))
    assert.ok(highlight('10 .5').startsWith('<span class="token-number">10<span class="digit-space"> </span>.5</span>'))
})
