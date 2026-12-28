import assert from 'node:assert/strict'
import test from 'node:test'
import Interpreter from '../Interpreter/Interpreter.js'
import Lexer from '../Lexer/Lexer.js'
import Parser from '../Parser/Parser.js'
import SyntaxHighlighter from '../SyntaxHighlighter.js'

function invalidCharacters(source) {
    const html = new SyntaxHighlighter(new Lexer(source).tokens()).highlight()

    return [...html.matchAll(/<span class="token-unknown">(.*?)<\/span>/g)].map(([, text]) => text)
}

test('only the invalid characters are marked', () => {
    assert.deepEqual(invalidCharacters('5 $ + 1,5\nprice@ = 3'), ['$', ',', '@'])
})

test('invalid characters are escaped', () => {
    assert.deepEqual(invalidCharacters('1 < 2 & 3'), ['&lt;', '&amp;'])
})

test('a dot is only marked when it is not part of a number', () => {
    assert.deepEqual(invalidCharacters('1.5'), [])
    assert.deepEqual(invalidCharacters('.5'), [])
    assert.deepEqual(invalidCharacters('5.'), ['.'])
})

test('valid lines, spaces and comments have nothing marked', () => {
    assert.deepEqual(invalidCharacters('x = (1 + 2) * 3 / 4 - 5\n\t2 ** 3 %% 5%\n\n# 5 € & more, "text"'), [])
})

test('emojis are a single character', () => {
    assert.deepEqual(invalidCharacters('2 + 😀3'), ['😀'])

    const values = []
    new Interpreter(new Parser(new Lexer('😀\n2').tokens())).execute().joinMap(value => values.push(value))
    assert.deepEqual(values, ['Invalid "😀"', 2])
})

test('accented letters are not marked', () => {
    assert.deepEqual(invalidCharacters('año = 2\nñ @ á'), ['@'])
})
