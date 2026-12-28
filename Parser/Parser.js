import TokenType from '../Lexer/TokenType.js'
import Assignement from './Tree/Assignement.js'
import BinaryOperation from './Tree/BinaryOperation.js'
import EmptyStatement from './Tree/EmptyStatement.js'
import InvalidStatement from './Tree/InvalidStatement.js'
import LineOperation from './Tree/LineOperation.js'
import NumericValue from './Tree/NumericValue.js'
import Operator from './Tree/Operator.js'
import Percentage from './Tree/Percentage.js'
import UnaryOperation from './Tree/UnaryOperation.js'
import Variable from './Tree/Variable.js'

export default class Parser {
    #previous = undefined
    #current = undefined
    #peek = undefined
    #symbols = []
    #tokens
    #tokensBeforeSpace
    #position = -1

    constructor(tokens) {
        this.#tokensBeforeSpace = new Set(tokens.filter((_, index) => tokens[index + 1]?.check(TokenType.Whitespace)))
        this.#tokens = this.#filterNotEvaluableTokens(tokens)
        this.#peek = this.#tokens[0]
        this.#advance()
    }

    parse() {
        return this.#program()
    }

    #filterNotEvaluableTokens(tokens) {
        return tokens.filter(token => !token.check(TokenType.Comment, TokenType.Whitespace))
    }

    #isNotLastToken() {
        return !this.#check(TokenType.EndOfFile)
    }

    #check(...kinds) {
        return this.#current.check(...kinds)
    }

    #match(...kinds) {
        if (this.#check(...kinds)) {
            this.#advance()

            return true
        }

        return false
    }

    #advance() {
        this.#position += 1
        this.#previous = this.#current
        this.#current = this.#peek
        this.#peek = this.#tokens[this.#position + 1]
    }

    #program() {
        let statements = []

        while (this.#isNotLastToken()) {
            try {
                statements.push(this.#statement())
            } catch(error) {
                statements.push(new InvalidStatement(error.message))

                while (!this.#check(TokenType.Newline)) {
                    this.#advance()
                }

                this.#advance()
            }
        }

        return statements
    }

    #statement() {
        if (this.#match(TokenType.Newline)) {
            return new EmptyStatement()
        }

        let node

        if (this.#check(TokenType.Variable) && this.#peek.check(TokenType.Equal)) {
            const variable = new Variable(this.#current)
            this.#advance()
            this.#advance()
            node = new Assignement(variable, new Operator(this.#previous), this.#expression())
            this.#addSymbol(variable.name())
        } else if (this.#isLineOperator()) {
            // A leading operator applies the whole line to the total, so "- 4-1" subtracts 3.
            this.#advance()
            node = new LineOperation(new Operator(this.#previous), this.#expression())
        } else if (this.#check(TokenType.Variable, TokenType.Number, TokenType.Plus, TokenType.Minus, TokenType.LeftRoundBracket, TokenType.RightRoundBracket)) {
            node = this.#expression()
        }

        if (this.#match(TokenType.Newline)) {
            return node
        }

        this.#error(`Invalid "${this.#current.text}"`)
    }

    #isLineOperator() {
        // "-3 + 5" starts with a negative number, but "- 3 + 5" subtracts the line from the total.
        if (this.#check(TokenType.Plus, TokenType.Minus)) {
            return this.#tokensBeforeSpace.has(this.#current)
        }

        return this.#check(TokenType.Asterisk, TokenType.Slash, TokenType.DoublePercentage, TokenType.DoubleAsterisk)
    }

    #addSymbol(symbol) {
        if (!this.#symbols.includes(symbol)) {
            this.#symbols.push(symbol)
        }
    }

    #expression() {
        let node = this.#term()

        while (this.#match(TokenType.Plus, TokenType.Minus)) {
            node = new BinaryOperation(node, new Operator(this.#previous), this.#term())
        }

        return node
    }

    #term() {
        let node = this.#unary()

        while (this.#match(TokenType.Asterisk, TokenType.Slash, TokenType.DoublePercentage)) {
            node = new BinaryOperation(node, new Operator(this.#previous), this.#unary())
        }

        return node
    }

    #unary() {
        if (this.#match(TokenType.Plus, TokenType.Minus)) {
            return new UnaryOperation(new Operator(this.#previous), this.#exponent())
        }

        return this.#exponent()
    }

    #exponent() {
        const node = this.#percentage()

        if (this.#match(TokenType.DoubleAsterisk)) {
            // The right side goes back through #unary, so 2**3**2 is 2**(3**2) and 2**-1 is allowed.
            return new BinaryOperation(node, new Operator(this.#previous), this.#unary())
        }

        return node
    }

    #percentage() {
        const node = this.#primary()

        if (this.#match(TokenType.Percentage)) {
            return new Percentage(node)
        }

        return node
    }

    #primary() {
        if (this.#match(TokenType.Number)) {
            return new NumericValue(this.#previous)
        }

        if (this.#match(TokenType.LeftRoundBracket)) {
            const node = this.#expression()

            if (this.#match(TokenType.RightRoundBracket)) {
                return node
            }

            this.#error(`Expected ")"`)
        }

        if (!this.#match(TokenType.Variable)) {
            this.#error(`Unexpected ${this.#current.text} after ${this.#previous.text}`)
        }

        const variable = new Variable(this.#previous)

        if (this.#symbols.includes(variable.name())) {
            return variable
        }

        this.#error(`"${this.#previous.text}" is not defined.`)
    }

    #error(message) {
        throw new Error(message)
    }
}
