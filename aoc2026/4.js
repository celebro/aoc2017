const fs = require('fs');
const sscanf = require('scan.js').scan;
const Grid = require('../utils/Grid');
const List = require('../utils/LinkedList');

let input = fs.readFileSync(__filename.replace('.js', '.txt'), 'utf8').trim();
const testInputs = [
    `
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
`
].map((x) => x.trim());

// const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * @param {string} input
 */
function run(input) {
    let part1 = 0;
    let part2 = undefined;
    let lines = readInput(input);

    /**
     * @param {string} barcode
     */
    function process(barcode) {
        nextlength: for (let len = 1; len <= barcode.length; len++) {
            let buckets = Array.from({ length: len });
            for (let i = 0; i < barcode.length; i++) {
                let char = barcode[i];
                let index = i % len;
                if (char === '?') continue;
                if (!buckets[index]) {
                    buckets[index] = char;
                } else if (buckets[index] !== char) {
                    continue nextlength;
                }
            }
            return len;
        }
        throw new Error('broken');
    }

    for (let line of lines) {
        part1 += process(line);
    }

    part2 = process(lines.join(''));

    return [part1, part2];
}

/**
 * @param {string} input
 */
function readInput(input) {
    let lines = input.split('\n');
    let startIx = 0;
    let endIx = lines.length;
    while (lines[startIx] === '\n' || lines[startIx] === '') {
        startIx++;
    }
    while (lines[endIx - 1] === '\n' || lines[endIx - 1] === '') {
        endIx--;
    }
    return lines.slice(startIx, endIx);
}

for (const testInput of testInputs) {
    if (testInput) {
        const testResult = run(testInput);
        console.log('test: ', testResult.join(' / '));
    }
}

const result = run(input);
console.log('result: ', result.join(' / '));
