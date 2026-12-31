const CACHE = 'calculator'

// Every file the calculator needs, so it works offline after the first visit.
const FILES = [
    './',
    'apple-touch-icon.png',
    'favicon.ico',
    'favicon.svg',
    'calculadora.css',
    'index.js',
    'SyntaxHighlighter.js',
    'Tabs.js',
    'Interpreter/Interpreter.js',
    'Interpreter/Results.js',
    'Interpreter/operate.js',
    'Lexer/Lexer.js',
    'Lexer/Token.js',
    'Lexer/TokenType.js',
    'Parser/Parser.js',
    'Parser/Tree/Assignement.js',
    'Parser/Tree/BinaryOperation.js',
    'Parser/Tree/EmptyStatement.js',
    'Parser/Tree/InvalidStatement.js',
    'Parser/Tree/LineOperation.js',
    'Parser/Tree/NumericValue.js',
    'Parser/Tree/Operator.js',
    'Parser/Tree/Percentage.js',
    'Parser/Tree/UnaryOperation.js',
    'Parser/Tree/Variable.js',
]

// The page can be opened as `/`, `/index.html` or with a query, but it is stored only once.
function cacheKey(request) {
    const url = new URL(request.url)

    return url.origin + url.pathname.replace(/\/index\.html$/, '/')
}

// The network goes first, so a new version is seen as soon as it is published.
async function respond(event) {
    const key = cacheKey(event.request)

    try {
        const response = await fetch(event.request)

        if (response.ok) {
            const copy = response.clone()
            event.waitUntil(caches.open(CACHE).then(cache => cache.put(key, copy)))
        }

        return response
    } catch (error) {
        const saved = await caches.match(key)

        if (saved) {
            return saved
        }

        throw error
    }
}

self.addEventListener('install', event => {
    // `no-cache` avoids storing outdated copies from the browser's HTTP cache.
    const requests = FILES.map(file => new Request(file, { cache: 'no-cache' }))

    self.skipWaiting()
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)))
})

self.addEventListener('fetch', event => {
    const { method, url } = event.request

    if (method === 'GET' && new URL(url).origin === self.location.origin) {
        event.respondWith(respond(event))
    }
})
