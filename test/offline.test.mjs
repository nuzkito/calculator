import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')

function importedFiles(file, found = new Set()) {
    if (!found.has(file)) {
        found.add(file)

        for (const [, path] of read(file).matchAll(/^import .* from ['"](.+)['"]/gm)) {
            importedFiles(new URL(path, new URL(file, root)).href.slice(root.href.length), found)
        }
    }

    return found
}

test('the service worker stores every file the page uses', () => {
    const [, list] = read('sw.js').match(/const FILES = \[([^\]]*)\]/)
    const stored = [...list.matchAll(/'(.+)'/g)].map(([, file]) => file)
    const linked = [...read('index.html').matchAll(/<(?:link|script)[^>]* (?:href|src)="([^"]+)"/g)].map(([, file]) => file)
    const used = new Set(['./', ...linked, ...importedFiles('index.js')])

    assert.deepEqual(stored.sort(), [...used].sort())
})
