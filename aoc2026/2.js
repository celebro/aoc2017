const fs = require('fs');
const sscanf = require('scan.js').scan;
const Grid = require('../utils/Grid');
const List = require('../utils/LinkedList');

let input = fs.readFileSync(__filename.replace('.js', '.txt'), 'utf8').trim();
const testInputs = [
    `
rybryb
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

    let pattern = 'roygbv';

    /**
     * @param {string} prog
     */
    function subpart(prog) {
        let position = 0;
        let sum = 0;
        for (const char of prog) {
            let dist = 0;
            do {
                dist++;
                position = (position + 1) % pattern.length;
            } while (pattern[position] !== char);
            sum += dist;
        }
        return sum;
    }

    part1 = subpart(lines[0]);

    let map = Object.fromEntries(Object.entries(pattern.slice(1) + pattern[0]).map(([a, b]) => [b, +a]));
    console.log(map);
    let prog2 = lines[0]
        .split('')
        .sort((a, b) => map[b] - map[a])
        .join('');

    console.log(prog2);

    part2 = subpart(prog2);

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
