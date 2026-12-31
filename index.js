import Interpreter from './Interpreter/Interpreter.js'
import Lexer from './Lexer/Lexer.js'
import TokenType from './Lexer/TokenType.js'
import Parser from './Parser/Parser.js'
import SyntaxHighlighter from './SyntaxHighlighter.js'
import Tabs from './Tabs.js'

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
const tabsList = document.querySelector('#tabs')
const DOUBLE_CLICK_TIME = 500
const tabAdd = document.querySelector('#tab-add')
let tabs = Tabs.load(localStorage.getItem('tabs'), localStorage.getItem('input'), textarea.value)

function save() {
    localStorage.setItem('tabs', JSON.stringify(tabs))
}

function button(className, text, onClick) {
    const element = document.createElement('button')
    element.type = 'button'
    element.className = className
    element.textContent = text
    element.addEventListener('click', onClick)

    return element
}

function tabItem(tab) {
    const item = document.createElement('li')
    let lastClick = -Infinity

    // Not every touch browser sends `dblclick`, so the second click is detected here.
    const select = button('tab-select', '', ({ timeStamp }) => {
        if (timeStamp - lastClick < DOUBLE_CLICK_TIME) {
            renameTab(tab, item)
            return
        }

        lastClick = timeStamp
        tabs.select(tab)
        save()
        showActiveTab()
    })

    select.addEventListener('keydown', ({ key }) => {
        if (key === 'F2') {
            renameTab(tab, item)
        }
    })

    item.className = 'tab'
    item.append(select)

    if (tabs.size > 1) {
        item.append(button('tabs-button', '×', () => closeTab(tab)))
    }

    showTabName(tab, item)

    return item
}

function showTabName(tab, item) {
    const name = Tabs.nameOf(tab)
    const [select, close] = item.querySelectorAll('button')
    select.textContent = select.title = name

    if (close) {
        close.ariaLabel = close.title = `Close ${name}`
    }
}

// The field lies over the name, which follows what is typed to give the tab its width.
function renameTab(tab, item) {
    const select = item.querySelector('.tab-select')
    const previousFocus = document.activeElement
    const input = document.createElement('input')
    input.className = 'tab-name'
    input.ariaLabel = 'Tab name'
    input.placeholder = Tabs.defaultName(tab)
    input.value = Tabs.nameOf(tab)

    // Removing the field also takes its focus away, which must not finish twice.
    let finished = false

    function finish(keep) {
        if (finished) {
            return
        }

        finished = true

        if (keep) {
            tabs.rename(tab, input.value)
            save()
        }

        input.remove()
        showTabName(tab, item)
    }

    input.addEventListener('input', () => {
        select.textContent = input.value || input.placeholder
        item.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
    input.addEventListener('blur', () => finish(true))
    input.addEventListener('keydown', ({ key, isComposing }) => {
        if (!isComposing && (key === 'Enter' || key === 'Escape')) {
            finish(key === 'Enter')
            previousFocus.focus()
        }
    })

    item.append(input)
    input.focus()
    input.select()
}

function closeTab(tab) {
    if (tab.text.trim() !== '' && !confirm(`Close ${Tabs.nameOf(tab)}? What it contains will be deleted.`)) {
        return
    }

    tabs.close(tab)
    save()
    showTabs()
}

function showTabs() {
    const hadFocus = tabsList.contains(document.activeElement)
    tabsList.replaceChildren(...tabs.map(tabItem))
    showActiveTab()

    if (hadFocus) {
        tabsList.querySelector('[aria-current="true"]').focus()
    }
}

// Keeps the elements of the tabs, so a second click still finds the one of the first.
function showActiveTab() {
    tabs.map((tab, index) => {
        const item = tabsList.children[index]
        const isActive = tab === tabs.active
        item.querySelector('.tab-select').setAttribute('aria-current', isActive)

        if (isActive) {
            item.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        }
    })

    // Setting the same text again would move the cursor.
    if (textarea.value !== tabs.active.text) {
        textarea.value = tabs.active.text
    }

    render(textarea.value)
}

textarea.addEventListener('input', () => {
    tabs.write(textarea.value)
    save()
    render(textarea.value)
})

tabAdd.addEventListener('click', () => {
    tabs.add()
    save()
    showTabs()
    textarea.focus()
})

// Clicking a tab leaves the focus in the editor, so you can keep typing. While renaming, the field has to lose it to finish.
tabsList.addEventListener('mousedown', event => {
    if (!tabsList.querySelector('.tab-name')) {
        event.preventDefault()
    }
})

// All the tabs are saved together, so without this another window would overwrite them with its old copy.
window.addEventListener('storage', ({ key, newValue }) => {
    if (key === 'tabs' && newValue !== null) {
        tabs = new Tabs({ ...JSON.parse(newValue), active: tabs.active.number })
        showTabs()
    }
})

showTabs()

const guide = document.querySelector('#guide')

document.querySelectorAll('.guide-example').forEach(renderGuideExample)
document.querySelector('#guide-open').addEventListener('click', () => guide.showModal())

// Browsers only offer service workers over HTTPS or on localhost.
navigator.serviceWorker?.register('sw.js')
