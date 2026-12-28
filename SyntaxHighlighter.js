import TokenType from './Lexer/TokenType.js'

export default class SyntaxHighlighter {
    #tokens

    constructor(tokens) {
        this.#tokens = tokens
    }

    highlight() {
        return this.#tokens.map(token => {
            if (this.#isComment(token)) return this.#comment(token)
            if (this.#isVariable(token)) return this.#variable(token)
            if (this.#isNumber(token)) return this.#number(token)
            if (this.#isRoundBracket(token)) return this.#roundBracket(token)
            if (this.#isOperator(token)) return this.#operator(token)
            if (this.#isUnknown(token)) return this.#unknown(token)

            return this.#escape(token.text)
        }).join('')
    }

    #isComment(token) {
        return token.check(TokenType.Comment)
    }

    #isVariable(token) {
        return token.check(TokenType.Variable)
    }

    #isNumber(token) {
        return token.check(TokenType.Number)
    }

    #isRoundBracket(token) {
        return token.check(TokenType.LeftRoundBracket, TokenType.RightRoundBracket)
    }

    #isOperator(token) {
        return token.check(TokenType.Equal, TokenType.Plus, TokenType.Minus, TokenType.Asterisk, TokenType.DoubleAsterisk, TokenType.Slash, TokenType.Percentage, TokenType.DoublePercentage)
    }

    #isUnknown(token) {
        return token.check(TokenType.Unknown)
    }

    #comment(token) {
        return `<span class="token-comment">${this.#escape(token.text)}</span>`
    }

    #variable(token) {
        return `<span class="token-variable">${this.#escape(token.text)}</span>`
    }

    #number(token) {
        // The space stays in the text, so the line wraps like the editor. The underscore is drawn over it with CSS.
        const text = this.#escape(token.text).replaceAll(' ', '<span class="digit-space"> </span>')

        return `<span class="token-number">${text}</span>`
    }

    #roundBracket(token) {
        return `<span class="token-bracket">${this.#escape(token.text)}</span>`
    }

    #operator(token) {
        return `<span class="token-operator">${this.#escape(token.text)}</span>`
    }

    #unknown(token) {
        return `<span class="token-unknown">${this.#escape(token.text)}</span>`
    }

    #escape(text) {
        return text
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
    }
}
