import Interpreter from './Interpreter/Interpreter.js'
import Lexer from './Lexer/Lexer.js'
import TokenType from './Lexer/TokenType.js'
import Parser from './Parser/Parser.js'
import SyntaxHighlighter from './SyntaxHighlighter.js'

function calculate(tokens) {
    const parser = new Parser(tokens)
    const interpreter = new Interpreter(parser)

    return interpreter.execute()
}

function splitLines(tokens) {
    const lines = [[]]

    for (const token of tokens) {
        if (token.check(TokenType.Newline)) {
            lines.push([])
        } else {
            lines.at(-1).push(token)
        }
    }

    // The lexer ends every source with a newline, so the last group only holds the end of file.
    return lines.slice(0, -1)
}

function resultCell(result, operator) {
    if (typeof result !== 'number') {
        return `<div class="result result-message">${result}</div>`
    }

    return `<div class="result"><span class="result-operator">${operator}</span><span class="result-value">${result}</span></div>`
}

// Each line shares a grid row with its result, so they stay aligned when the line wraps.
function render(source) {
    const tokens = new Lexer(source).tokens()
    const results = calculate(tokens)
    const cells = []
    results.joinMap((result, operator) => cells.push(resultCell(result, operator)))

    document.querySelector('#rows').innerHTML = splitLines(tokens).map((line, index) => {
        const text = new SyntaxHighlighter(line).highlight()

        return `<div class="line">${text}</div>${cells[index] ?? '<div class="result"></div>'}`
    }).join('')
    document.querySelector('#total').textContent = results.total()
}

const textarea = document.querySelector('#input')
const savedInput = localStorage.getItem('input')

function refresh() {
    render(textarea.value)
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
