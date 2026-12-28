import TokenType from '../Lexer/TokenType.js'

export default function operate(kind, left, right) {
    if (kind === TokenType.Plus) return left + right
    if (kind === TokenType.Minus) return left - right
    if (kind === TokenType.Asterisk) return left * right
    if (kind === TokenType.Slash) return left / right
    if (kind === TokenType.DoublePercentage) return left % right
    if (kind === TokenType.DoubleAsterisk) return left ** right
}
