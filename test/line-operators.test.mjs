import assert from 'node:assert/strict'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import Parser from '../Parser/Parser.js'

function execute(source) {
    const results = new Interpreter(new Parser(new Lexer(source).tokens())).execute()
    const lines = []
    results.joinMap((value, operator) => lines.push([operator, value]))

    return { lines, total: results.total() }
}

test('lines are added unless they start with an operator', () => {
    assert.deepEqual(execute('2+3\n(-1)**2\n/ 4-1'), {
        lines: [['', 5], ['+', 1], ['/', 3]],
        total: 2,
    })
})

for (const [operator, total] of [['+', 13], ['-', 7], ['*', 30], ['/', 10 / 3], ['%%', 1], ['**', 1000]]) {
    test(`a line can start with ${operator}`, () => {
        assert.deepEqual(execute(`10\n${operator} 4-1`), { lines: [['', 10], [operator, 3]], total })
    })
}

test('lines run from top to bottom, without precedence between them', () => {
    assert.equal(execute('2\n3\n* 4').total, 20)
})

test('the operand can be negative', () => {
    assert.deepEqual(execute('10\n- -3\n* -2'), { lines: [['', 10], ['-', -3], ['*', -2]], total: -26 })
})

test('+ and - without a space after them are the sign of a number', () => {
    assert.deepEqual(execute('10\n-3 + 5\n+4\n-(4-1)'), { lines: [['', 10], ['+', 2], ['+', 4], ['+', -3]], total: 13 })
    assert.deepEqual(execute('-3 + 5'), { lines: [['', 2]], total: 2 })
})

test('+ and - with a space after them apply to the whole line', () => {
    assert.deepEqual(execute('10\n- 3 + 5\n  -\t1'), { lines: [['', 10], ['-', 8], ['-', 1]], total: 1 })
})

test('* and / do not need a space after them', () => {
    assert.equal(execute('10\n*3\n/4+1').total, 6)
})

test('an operator on the first line applies to 0', () => {
    assert.deepEqual(execute('- 4-1'), { lines: [['-', 3]], total: -3 })
    assert.equal(execute('* 5\n2').total, 2)
})

test('empty lines, comments and errors do not change the total', () => {
    assert.deepEqual(execute('# note\n\n5\n\n/\n* 2'), {
        lines: [['', ''], ['', ''], ['', 5], ['', ''], ['', 'Unexpected \n after /'], ['*', 2]],
        total: 10,
    })
})

test('operators work with variables and assignments', () => {
    assert.deepEqual(execute('x = 4\ny = -1\n* x'), { lines: [['', 4], ['+', -1], ['*', 4]], total: 12 })
})

test('% is not a line operator', () => {
    assert.deepEqual(execute('5\n% 2'), { lines: [['', 5], ['', 'Invalid "%"']], total: 5 })
})
