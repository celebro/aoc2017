const fs = require('fs');
const sscanf = require('scan.js').scan;
const Grid = require('../utils/Grid');
const List = require('../utils/LinkedList');

let input = fs.readFileSync(__filename.replace('.js', '.txt'), 'utf8').trim();
const testInputs = [
    `
[9] [*9] [/2] [1->9] [oct] [bksp]
`
].map((x) => x.trim());

// const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * @param {string} input
 */
function run(input) {
    let part1 = undefined;
    let part2 = undefined;
    let line = readInput(input)[0];

    /** @type {Array<(input: number) => number>} */
    let ops = [];

    for (let part of line.split(' ')) {
        part = part.slice(1, -1);
        if (part.startsWith('*')) {
            let mul = +part[1];
            ops.push((value) => value * mul);
        } else if (part.startsWith('/')) {
            let div = +part[1];
            ops.push((value) => Math.floor(value / div));
        } else if (part === 'oct') {
            ops.push((value) => +value.toString(8));
        } else if (part === 'bksp') {
            ops.push((value) => Math.floor(value / 10));
        } else if (part.slice(1, -1) === '->') {
            let from = part[0];
            let to = part[3];
            ops.push((value) => +value.toString().replaceAll(from, to));
        } else {
            let append = +part[0];
            ops.push((value) => value * 10 + append);
        }
    }

    /** @param {number} limit */
    function execute(limit) {
        /** @type {Set<number>} */
        let reachable = new Set();

        /**
         * @param {number} value
         * @param {number} depth
         */
        function rec(value, depth) {
            if (reachable.has(value)) {
                return;
            }
            reachable.add(value);

            if (depth === limit) {
                return;
            }

            for (let op of ops) {
                let nextValue = op(value);
                if (nextValue.toString().length > 4) {
                    continue;
                }
                if (nextValue !== value) {
                    rec(nextValue, depth + 1);
                }
            }
        }

        rec(0, 0);

        return reachable.values().reduce((a, b) => a + b);
    }

    part1 = execute(3);
    part2 = execute(Infinity);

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
