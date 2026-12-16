const fs = require('fs');
const sscanf = require('scan.js').scan;
const Grid = require('../utils/Grid');
const List = require('../utils/LinkedList');

let input = fs.readFileSync(__filename.replace('.js', '.txt'), 'utf8').trim();
const testInputs = [
    `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`
].map((x) => x.trim());

// const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * @param {string} input
 * @param {Record<number, [number,number]>} orient
 * @param {number} target
 */
function run(input, orient, target) {
    let part1 = undefined;
    let part2 = undefined;
    let lines = readInput(input);

    /** @type {Map<number, Set<number>>} */
    let connections = new Map();

    /**
     * @param {number} a
     * @param {number} b
     */
    function add(a, b) {
        let list = connections.get(a);
        if (list) {
            list.add(b);
        } else {
            connections.set(a, new Set([b]));
        }
    }

    /**
     * @param {number} a
     * @param {number} b
     */
    function remove(a, b) {
        let list = connections.get(a);
        list?.delete(b);
        list = connections.get(b);
        list?.delete(a);
    }

    for (let lineIx = 0; lineIx < lines.length; lineIx++) {
        let line = lines[lineIx];
        let split = line.split('-');
        let src = +split[0];
        let dstList = split[1].split(',').map(Number);
        for (let dst of dstList) {
            add(src, dst);
            add(dst, src);
        }
    }

    let corner = connections
        .entries()
        .filter(([id, adj]) => adj.size === 2)
        .toArray()[1];

    let map = new Grid();
    map.set(0, 0, corner[0]);

    let col = 1;
    let row = 0;

    while (true) {
        let leftId = map.get(col - 1, row);
        let candidates = orderedNeighbours(leftId);

        if (candidates.length === 1) {
            // end of the row
            break;
        }

        let placedId = candidates[0].id;
        map.set(col++, row, placedId);
        remove(leftId, placedId);
    }

    row = 1;
    col = 0;

    while (true) {
        let upperId = map.get(col, row - 1);
        if (!upperId) {
            row++;
            col = 0;
            continue;
        }

        let candidates = orderedNeighbours(upperId);
        if (candidates.length === 0) {
            // end
            break;
        }

        let placedId = candidates[0].id;

        remove(upperId, placedId);
        let leftId = map.get(col - 1, row);
        if (leftId) {
            remove(leftId, placedId);
        }

        map.set(col++, row, placedId);
    }

    part1 = map.get(map.maxCol / 2, map.maxRow / 2);

    /**
     * @param {number} id
     */
    function orderedNeighbours(id) {
        let adjacent = connections.get(id);
        if (!adjacent) {
            throw new Error();
        }

        let ordered = adjacent
            .values()
            .map((adjacentId) => {
                return {
                    id: adjacentId,
                    size: connections.get(adjacentId)?.size || 0
                };
            })
            .toArray()
            .sort((a, b) => a.size - b.size);

        return ordered;
    }

    /** @type {Record<number, [number, number]>} */
    let refs = {};
    map.forEach((id, col, row) => {
        if (id in orient || id === target) {
            refs[id] = [col, row];
        }
    });

    let dx = orient[1][0] - orient[2][0];
    let dy = orient[1][1] - orient[2][1];

    for (let flip = 0; flip <= 1; flip++) {
        /**
         * @param {[number, number]} value
         * @returns {[number, number]}
         */
        let t = ([x, y]) => [x, y];
        if (flip) {
            t = compose(t, ([x, y]) => [-x, y]);
        }

        for (let rotate = 0; rotate < 4; rotate++) {
            if (rotate) {
                t = compose(t, ([x, y]) => [y, -x]);
            }

            const test = Object.fromEntries(Object.entries(refs).map(([id, coords]) => [id, t(coords)]));

            if (test[1][0] - test[2][0] === dx && test[1][1] - test[2][1] === dy) {
                t = compose(t, ([x, y]) => [x + orient[1][0] - test[1][0], y + orient[1][1] - test[1][1]]);

                const final = Object.fromEntries(Object.entries(refs).map(([id, coords]) => [id, t(coords)]));
                part2 = final[target].join(',');
            }
        }
    }

    return [part1, part2];
}

/**
 * @template T
 * @param {(input: T) => T} f1
 * @param {(input: T) => T} f2
 * @returns {(input: T) => T}
 */
function compose(f1, f2) {
    return (input) => f2(f1(input));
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
        const testResult = run(
            testInput,
            {
                1: [11, 20],
                2: [10, 22],
                3: [12, 20]
            },
            7
        );
        console.log('test: ', testResult.join(' / '));
    }
}

const result = run(
    input,
    {
        1: [47, 30],
        2: [29, 59],
        3: [56, 35]
    },
    2026
);
console.log('result: ', result.join(' / '));
