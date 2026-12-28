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

test('names can have underscores', () => {
    assert.deepEqual(lines('total_anual = 12\ntotal_anual / 12'), [12, 1])
    assert.deepEqual(names('a_1 a1_b a__b a_ ñ_á'), ['a_1', 'a1_b', 'a__b', 'a_', 'ñ_á'])
    assert.deepEqual(lines('total = 1\ntotal_anual'), [1, '"total_anual" is not defined.'])
})

test('names can start with an underscore', () => {
    assert.deepEqual(lines('_total = 12\n_total / 12\n2x_total\n_total x _total'), [12, 1, 24, 144])
    assert.deepEqual(names('_a __a _1 _ _ñ'), ['_a', '__a', '_1', '_', '_ñ'])
    assert.deepEqual(lines('total = 1\n_total'), [1, '"_total" is not defined.'])
})

test('an underscore inside a number is still an error', () => {
    assert.deepEqual(lines('100_000\n_000 = 1\n100_000'), ['Invalid "_000"', 1, 'Invalid "_000"'])
})

test('names can have an x next to an underscore', () => {
    assert.deepEqual(lines('x_1 = 2\ntax_x = 3\nx_1 + 1\nx_1 x tax_x\n2xtax_x'), [2, 3, 3, 6, 6])
    assert.deepEqual(lines('x3_a = 2\nx3_a + 1'), [2, 3])
})

test('names still have only letters, digits and underscores, and start with a letter or an underscore', () => {
    assert.deepEqual(lines('€ = 1\n\u0301 = 1'), ['Invalid "€"', 'Invalid "\u0301"'])
    assert.deepEqual(names('ñ-a π 2ñ'), ['ñ', 'a', 'ñ'])
})

test('× and ÷ are not letters', () => {
    assert.deepEqual(names('ñ×á÷é'), ['ñ', 'á', 'é'])
})
