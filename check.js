const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

let stack = [];
const lines = content.split('\n');

// This is a naive regex, it's easier to just use typescript compiler.
// tsc already told us 4194 and 4801.
