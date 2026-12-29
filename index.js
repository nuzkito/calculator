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
function calculateRows(source) {
    const tokens = new Lexer(source).tokens()
    const results = calculate(tokens)
    const cells = []
    results.joinMap((result, operator) => cells.push(resultCell(result, operator)))

    const rows = splitLines(tokens).map((line, index) => {
        const text = new SyntaxHighlighter(line).highlight()

        return `<div class="line">${text}</div>${cells[index] ?? '<div class="result"></div>'}`
    }).join('')

    return { rows, total: results.total() }
}

function render(source) {
    const { rows, total } = calculateRows(source)

    document.querySelector('#rows').innerHTML = rows
    document.querySelector('#total').textContent = total
}

// The guide's examples go through the calculator, so their results are always the real ones.
function renderGuideExample(example) {
    const { rows, total } = calculateRows(example.textContent)
    const totalRow = `<div class="line guide-total">Total</div><div class="result guide-total"><span class="result-value">${total}</span></div>`

    example.innerHTML = 'total' in example.dataset ? rows + totalRow : rows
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

const guide = document.querySelector('#guide')

document.querySelectorAll('.guide-example').forEach(renderGuideExample)
document.querySelector('#guide-open').addEventListener('click', () => guide.showModal())

// Browsers only offer service workers over HTTPS or on localhost.
navigator.serviceWorker?.register('sw.js')
