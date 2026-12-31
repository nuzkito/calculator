import assert from 'node:assert/strict'
import test from 'node:test'
import Tabs from '../Tabs.js'

const open = (active, ...numbers) => new Tabs({ tabs: numbers.map(number => ({ number, text: `${number}` })), active })
const numbers = tabs => tabs.map(({ number }) => number)

test('first-time visitors get the sample', () => {
    assert.deepEqual(Tabs.load(null, null, 'sample').active, { number: 1, text: 'sample' })
})

test('the text saved before there were tabs is kept in the first one', () => {
    assert.equal(Tabs.load(null, '2 + 3', 'sample').active.text, '2 + 3')
    assert.equal(Tabs.load(null, '', 'sample').active.text, '')
})

test('saved tabs are restored with the active one', () => {
    const tabs = Tabs.load(null, '1', 'sample')
    tabs.add()
    tabs.write('2')
    tabs.add()
    tabs.write('3')
    tabs.select(tabs.map(tab => tab)[1])

    const restored = Tabs.load(JSON.stringify(tabs), 'old', 'sample')

    assert.deepEqual(restored.map(({ text }) => text), ['1', '2', '3'])
    assert.equal(restored.active.number, 2)
})

test('a new tab is empty, active and has a free number', () => {
    const tabs = open(1, 1, 3)
    tabs.add()

    assert.deepEqual(numbers(tabs), [1, 3, 4])
    assert.deepEqual(tabs.active, { number: 4, text: '' })
})

test('closing the active tab selects a neighbor', () => {
    const tabs = open(2, 1, 2, 3)
    tabs.close(tabs.active)
    assert.equal(tabs.active.number, 3)
    tabs.close(tabs.active)
    assert.equal(tabs.active.number, 1)
})

test('closing another tab keeps the active one', () => {
    const tabs = open(3, 1, 2, 3)
    tabs.close(tabs.map(tab => tab)[0])
    assert.deepEqual(numbers(tabs), [2, 3])
    assert.equal(tabs.active.number, 3)
})

test('the last tab is not closed', () => {
    const tabs = open(1, 1)
    tabs.close(tabs.active)
    assert.deepEqual(numbers(tabs), [1])
})

test('the first tab is active when the saved one is missing', () => {
    assert.equal(open(9, 1, 2).active.number, 1)
})

test('a tab keeps its new name when it is restored', () => {
    const tabs = open(1, 1, 2)
    tabs.rename(tabs.active, ' Rent ')
    const restored = Tabs.load(JSON.stringify(tabs), null, 'sample')

    assert.deepEqual(restored.map(Tabs.nameOf), ['Rent', 'Tab 2'])
})

test('a tab with an empty name gets its default one back', () => {
    const tabs = open(1, 1)
    tabs.rename(tabs.active, 'Rent')
    tabs.rename(tabs.active, '  ')

    assert.equal(Tabs.nameOf(tabs.active), 'Tab 1')
})
