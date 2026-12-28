import Token from '../Lexer/Token.js'
import operate from './operate.js'

export default class Results {
    #lines
    #total = 0

    // Each line is { value, operator }, where operator is the token the line starts with, if any.
    constructor(lines) {
        let isFirst = true

        this.#lines = lines.map(({ value, operator }) => {
            // Empty lines, errors and NaN don't take part in the total.
            if (typeof value !== 'number' || isNaN(value)) {
                return { value, operator: '' }
            }

            const applied = operator ?? Token.plus('+')
            const shown = isFirst && !operator ? '' : applied.text

            this.#total = operate(applied.kind, this.#total, value)
            isFirst = false

            return { value, operator: shown }
        })
    }

    joinMap(callback) {
        return this.#lines.map(({ value, operator }) => callback(value, operator)).join('')
    }

    total() {
        return this.#total
    }
}
