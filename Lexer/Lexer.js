import Token from './Token.js'
import TokenType from './TokenType.js'

export default class Lexer {
    #source
    #previous = ''
    #current = ''
    #position = -1
    #names = new Set()
    #lastToken // Whitespace doesn't count.

    constructor(source) {
        this.#source = source + '\n'
        this.#advance()
    }

    tokens() {
        const tokens = []
        let token

        do {
            tokens.push(token = this.#token())

            if (!token.check(TokenType.Whitespace)) {
                this.#lastToken = token
            }
        } while (!token.check(TokenType.EndOfFile));

        return tokens
    }

    #token() {
        if (this.#match('=')) return Token.equal(this.#previous)
        if (this.#match('+')) return Token.plus(this.#previous)
        if (this.#match('-')) return Token.minus(this.#previous)
        if (this.#match('/', '÷')) return Token.slash(this.#previous)
        if (this.#match('(')) return Token.leftRoundBracket(this.#previous)
        if (this.#match(')')) return Token.rightRoundBracket(this.#previous)
        if (this.#match('\n')) return Token.newline(this.#previous)
        if (this.#match('\0')) return Token.endOfFile()

        if (this.#match('*')) {
            if (this.#match('*')) {
                return Token.doubleAsterisk('**')
            }

            return Token.asterisk(this.#previous)
        }

        if (this.#match('%')) {
            if (this.#match('%')) {
                return Token.doublePercentage('%%')
            }

            return Token.percentage(this.#previous)
        }

        if (this.#isDigit(this.#current)) {
            const startPosition = this.#position

            this.#advanceDigits()

            if (this.#peek() === '.') {
                this.#advance()

                if (!this.#isDigit(this.#peek())) {
                    return Token.number(this.#source.substring(startPosition, this.#position))
                }

                this.#advanceDigits()
            }

            this.#advance()

            return Token.number(this.#source.substring(startPosition, this.#position))
        }

        if (this.#isMultiplicationSign()) {
            this.#advance()

            return Token.asterisk(this.#previous)
        }

        if (this.#isAlphabetic(this.#current)) {
            const startPosition = this.#position

            while (this.#isAlphanumeric(this.#peek())) {
                this.#advance()
            }

            this.#advance()

            const name = this.#source.substring(startPosition, this.#position)

            if (this.#isLineStart() && this.#isFollowedByEqual(this.#position)) {
                this.#names.add(name)
            }

            return Token.variable(name)
        }

        if (this.#match(' ', '\t', '\r')) {
            const startPosition = this.#position - 1

            while (this.#check(' ', '\t', '\r')) {
                this.#advance()
            }

            return Token.whitespace(this.#source.substring(startPosition, this.#position))
        }

        if (this.#match('#')) {
            const startPosition = this.#position - 1

            while (!this.#check('\n')) {
                this.#advance()
            }

            return Token.comment(this.#source.substring(startPosition, this.#position))
        }

        return this.#unknown()
    }

    #unknown() {
        // Characters such as emojis take two positions in the string. Splitting them would break the character.
        const text = String.fromCodePoint(this.#source.codePointAt(this.#position))

        for (let i = 0; i < text.length; i += 1) {
            this.#advance()
        }

        return Token.unknown(text)
    }

    // An "x" is a multiplication where an operator can go, and part of a name anywhere else.
    #isMultiplicationSign() {
        if (!this.#check('x')) {
            return false
        }

        // Two values can't go together, so there is no need for a space after it: "2x3" or "2xprice".
        if (this.#lastToken?.check(TokenType.Number, TokenType.Variable, TokenType.Percentage, TokenType.RightRoundBracket)) {
            return true
        }

        if (!this.#isLineStart()) {
            return false
        }

        // A line can start with "x 3" or "x3", unless that is the name of a variable.
        const [name] = this.#source.slice(this.#position).match(/^[A-Za-z0-9]+/)

        return /^x([0-9]|$)/.test(name)
            && !this.#names.has(name)
            && !this.#isFollowedByEqual(this.#position + name.length)
    }

    #isLineStart() {
        return this.#lastToken === undefined || this.#lastToken.check(TokenType.Newline)
    }

    #isFollowedByEqual(position) {
        return /^[ \t\r]*=/.test(this.#source.slice(position))
    }

    #match(...chars) {
        if (this.#check(...chars)) {
            this.#advance()

            return true
        }

        return false
    }

    #check(...chars) {
        for (const char of chars) {
            if (this.#current === char) {
                return true
            }
        }

        return false
    }

    #advance() {
        this.#position += 1
        this.#previous = this.#current

        if (this.#position >= this.#source.length) {
            this.#current = '\0'
        } else {
            this.#current = this.#source[this.#position]
        }
    }

    // Stops at the last digit of the group. Spaces are only part of the number between two digits.
    #advanceDigits() {
        const [digits] = this.#source.slice(this.#position + 1).match(/^(?: *[0-9])*/)

        for (let i = 0; i < digits.length; i += 1) {
            this.#advance()
        }
    }

    #peek() {
        if (this.#position + 1 >= this.#source.length) {
            return '\0'
        }

        return this.#source[this.#position + 1]
    }

    #isDigit(char) {
        return char >= '0' && char <= '9'
    }

    #isAlphabetic(char) {
        return (char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z');
    }

    #isAlphanumeric(char) {
        return this.#isDigit(char) || this.#isAlphabetic(char);
    }
}
