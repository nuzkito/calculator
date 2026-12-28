import assert from 'node:assert/strict'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import Parser from '../Parser/Parser.js'

function results(source) {
    const parser = new Parser(new Lexer(source).tokens())
    const values = []

    new Interpreter(parser).execute().joinMap(value => values.push(value))

    return values
}

function testCases(cases) {
    for (const [source, expected] of cases) {
        test(`${source} = ${expected}`, () => assert.deepEqual(results(source), [expected]))
    }
}

test.describe('powers', () => testCases([
    ['2**8', 256],
    ['2**3**2', 512],
    ['(2**3)**2', 64],
    ['x = -2**2', -4],
    ['(-2)**2', 4],
    ['x = +2**2', 4],
    ['2**-1', 0.5],
    ['2**-1**2', 0.5],
    ['x = -2**-2', -0.25],
    ['2*3**2', 18],
    ['2**3*2', 16],
    ['2**8 - 2', 254],
    ['10 - 2**2', 6],
    ['3 * -2**2', -12],
]))

test.describe('powers with percentages and remainders', () => testCases([
    ['4**50%', 2],
    ['4**-50%', 0.5],
    ['50%**2', 0.25],
    ['x = -50%**2', -0.25],
    ['(-50%)**2', 0.25],
    ['2**3**200%', 512],
    ['10 %% 2**3', 2],
    ['2**3**2 %% 10', 2],
    ['x = -2**2 %% 3', -1],
]))

test.describe('basic arithmetic', () => testCases([
    ['1 + 2', 3],
    ['5 - 7', -2],
    ['4 * 2.5', 10],
    ['9 / 2', 4.5],
    ['10 - 3 - 2', 5],
    ['16 / 4 / 2', 2],
    ['2 + 3 * 4', 14],
    ['(2 + 3) * 4', 20],
    ['x = -3 + 5', 2],
    ['2 * -3', -6],
    ['(-40 + 25) * 8', -120],
]))

test('powers of variables', () => {
    assert.deepEqual(results('x = 3\ny = -x**2\n2**x**2'), [3, -9, 512])
})
