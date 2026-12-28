import Interpreter from './Interpreter/Interpreter.js'
import Lexer from './Lexer/Lexer.js'
import Parser from './Parser/Parser.js'
import SyntaxHighlighter from './SyntaxHighlighter.js'

function calculate(source) {
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokens())
    const interpreter = new Interpreter(parser)
    const results = interpreter.execute()

    document.querySelector('#results').innerHTML = results.joinMap((result, operator) => {
        // Errors and empty lines have no operator column.
        const column = typeof result === 'number' ? `<span class="result-operator">${operator}</span>` : ''

        return `<div class="result">${column}${result}</div>`
    })
    document.querySelector('#total').innerHTML = results.total()
}

function highlightSyntax() {
    const lexer = new Lexer(textarea.value)
    const syntaxHighlighter = new SyntaxHighlighter(lexer.tokens())
    const result = syntaxHighlighter.highlight()
    document.querySelector('#syntax-highlighted').innerHTML = result
}

const textarea = document.querySelector('#input')
const savedInput = localStorage.getItem('input')

function refresh() {
    calculate(textarea.value)
    highlightSyntax()
}

textarea.addEventListener('input', () => {
    localStorage.setItem('input', textarea.value)
    refresh()
})

// An empty string is a valid saved value: only first-time visitors get the sample.
if (savedInput !== null) {
    textarea.value = savedInput
}

refresh()
