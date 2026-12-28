import assert from 'node:assert/strict'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import TokenType from '../Lexer/TokenType.js'
import Parser from '../Parser/Parser.js'

function lines(source) {
    const values = []
    new Interpreter(new Parser(new Lexer(source).tokens())).execute().joinMap(value => values.push(value))

    return values
}

function names(source) {
    return new Lexer(source).tokens().filter(token => token.check(TokenType.Variable)).map(token => token.text)
}

test('names can have accented letters', () => {
    assert.deepEqual(lines('año = 12\nmañana2 = 3\naño * mañana2'), [12, 3, 36])
    assert.deepEqual(names('ñ á é í ó ú Ñ Á É Í Ó Ú'), [...'ñáéíóúÑÁÉÍÓÚ'])
    assert.deepEqual(names('àèìòù äëïöü âêîôû ãõ ç å ø ß ł'), ['àèìòù', 'äëïöü', 'âêîôû', 'ãõ', 'ç', 'å', 'ø', 'ß', 'ł'])
})

test('names can have an x next to accented letters', () => {
    assert.deepEqual(lines('añox = 2\nxñ = 3\nañox * xñ'), [2, 3, 6])
    assert.deepEqual(lines('añox = 2\nxñ = 3\nxñ + 1\nañox x xñ'), [2, 3, 4, 6])
    assert.deepEqual(lines(`${'x3ñ'.normalize('NFD')} = 2\n${'x3ñ'.normalize('NFC')} + 1`), [2, 3])
})

test('a letter with and without an accent are different names', () => {
    assert.deepEqual(lines('ano = 1\naño = 2\nano'), [1, 2, 1])
    assert.deepEqual(lines('ano = 1\naño'), [1, '"año" is not defined.'])
})

test('an accented letter is the same with a combining accent', () => {
    const composed = 'añó'.normalize('NFC')
    const decomposed = 'añó'.normalize('NFD')

    assert.deepEqual(lines(`${composed} = 2\n${decomposed} * 3`), [2, 6])
    assert.deepEqual(lines(`${decomposed} = 2\n${composed} * 3`), [2, 6])
    // The text stays as it was written, so the highlighted line matches the editor.
    assert.deepEqual(names(decomposed), [decomposed])
})

test('names still have only letters and digits, and start with a letter', () => {
    assert.deepEqual(lines('€ = 1\n\u0301 = 1'), ['Invalid "€"', 'Invalid "\u0301"'])
    assert.deepEqual(names('ñ_a π 2ñ'), ['ñ', 'a', 'ñ'])
})

test('× and ÷ are not letters', () => {
    assert.deepEqual(names('ñ×á÷é'), ['ñ', 'á', 'é'])
})
