const fs = require('fs');
const sscanf = require('scan.js').scan;
const Grid = require('../utils/Grid');
const List = require('../utils/LinkedList');

let input = fs.readFileSync(__filename.replace('.js', '.txt'), 'utf8').trim();
const testInputs = [
    `
#.###
.##.#
##.##
.#.#.
.##.#
`,
    `
.##..
.##.#
.....
#.##.
..##.
`,
    `
#.#.#
.....
#.#.#
.....
#.#.#
`,
    `
#####
#####
#####
#####
#####
`,
    `
#...#
.....
.....
.....
#...#
`,
    `
.#...
....#
.....
#....
...#.
`,
    `
..#..
.....
#...#
.....
..#..
`,
    `
....#..
.......
#......
.......
......#
.......
..#....
`,
    `
#######
#######
#######
#######
#######
#######
#######
`
].map((x) => x.trim());

// const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * @param {string} input
 */
function run(input) {
    let part1 = 0;
    let part2 = 0;
    let lines = readInput(input);

    let grid = new Grid();

    for (let y = 0; y < lines.length; y++) {
        let line = lines[y];
        for (let x = 0; x < line.length; x++) {
            grid.set(x, y, line[x]);
        }
    }

    grid.forEach((v, x, y) => {
        if (v !== '#') return;

        let maxDelta = Math.min(grid.maxCol - x, grid.maxRow - y);

        for (let d = 1; d <= maxDelta; d++) {
            if (grid.get(x + d, y) === '#' && grid.get(x, y + d) === '#' && grid.get(x + d, y + d) === '#') {
                part1++;
            }
        }
    });

    grid.forEach((v, x, y) => {
        if (v !== '#') return;

        for (let dx = 1; dx <= grid.maxCol - x; dx++) {
            for (let dy = 0; dy <= grid.maxCol - y; dy++) {
                let vector = /** @type {const} */ ([dx, dy]);
                let p1 = add([x, y], vector);
                vector = rotate(vector);
                let p2 = add(p1, vector);
                vector = rotate(vector);
                let p3 = add(p2, vector);

                if (grid.get(p1[0], p1[1]) === '#' && grid.get(p2[0], p2[1]) === '#' && grid.get(p3[0], p3[1]) === '#') {
                    part2++;
                }
            }
        }
    });

    /**
     *
     * @param {readonly [number, number]} vector
     * @returns {readonly [number, number]}
     */
    function rotate(vector) {
        return [-vector[1], vector[0]];
    }

    /**
     *
     * @param {readonly [number, number]} vector1
     * @param {readonly [number, number]} vector2
     * @returns {readonly [number, number]}
     */
    function add(vector1, vector2) {
        return [vector1[0] + vector2[0], vector1[1] + vector2[1]];
    }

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
