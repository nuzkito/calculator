// Each tab is { number, name, text }. The number never repeats among the open tabs, and names those without a name.
export default class Tabs {
    #tabs
    #active

    constructor({ tabs, active }) {
        this.#tabs = tabs
        this.#active = tabs.find(({ number }) => number === active) ?? tabs[0]
    }

    // `saved` has all the tabs, and `savedInput` the only text of the versions without tabs.
    static load(saved, savedInput, sample) {
        if (saved !== null) {
            return new Tabs(JSON.parse(saved))
        }

        // An empty string is a valid saved value: only first-time visitors get the sample.
        return new Tabs({ tabs: [{ number: 1, text: savedInput ?? sample }], active: 1 })
    }

    static defaultName({ number }) {
        return `Tab ${number}`
    }

    static nameOf(tab) {
        return tab.name ?? Tabs.defaultName(tab)
    }

    get active() {
        return this.#active
    }

    get size() {
        return this.#tabs.length
    }

    map(callback) {
        return this.#tabs.map(callback)
    }

    write(text) {
        this.#active.text = text
    }

    // Without a name, the tab gets its default one back.
    rename(tab, name) {
        tab.name = name.trim() || undefined
    }

    select(tab) {
        this.#active = tab
    }

    add() {
        const number = Math.max(...this.#tabs.map(tab => tab.number)) + 1

        this.#active = { number, text: '' }
        this.#tabs.push(this.#active)
    }

    // The last tab can't be closed. Closing the active one selects the next, or the previous at the end.
    close(tab) {
        if (this.size === 1) {
            return
        }

        const index = this.#tabs.indexOf(tab)
        this.#tabs.splice(index, 1)

        if (tab === this.#active) {
            this.#active = this.#tabs[Math.min(index, this.size - 1)]
        }
    }

    toJSON() {
        return { tabs: this.#tabs, active: this.#active.number }
    }
}
