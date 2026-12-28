export default class Variable {
    constructor(token) {
        this.token = token
    }

    // The same accented letter can be written with different characters, but it is the same name.
    name() {
        return this.token.text.normalize('NFC')
    }
}
