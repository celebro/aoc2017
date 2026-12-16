// @ts-nocheck
const fs = require('fs');
const sscanf = require('scan.js').scan;
const Grid = require('../utils/Grid');
const List = require('../utils/LinkedList');

let input = fs.readFileSync(__filename.replace('.js', '.txt'), 'utf8').trim();
const testInputs = [
    `
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
`
].map((x) => x.trim());

// const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * @param {string} input
 */
function run(input) {
    let part1 = undefined;
    let part2 = undefined;
    let lines = readInput(input);

    let values = {};
    let inst = new Map();

    function add(id, executor) {
        let list = inst.getOrInsert(id, []);
        list.push(executor);
    }

    for (let lineIx = 0; lineIx < lines.length; lineIx++) {
        let line = lines[lineIx];
        let [id, _, ...rest] = line.split(' ');

        let op = rest.join(' ');

        if (op.startsWith('at')) {
            values[id] = sscanf(op, 'at %d,%d');
        } else if (op.startsWith('between')) {
            let [A, B] = sscanf(op, 'between %s and %s');

            add(id, () => {
                let p1 = values[A];
                let p2 = values[B];
                if (p1 && p2) {
                    return [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
                }
            });

            add(A, () => {
                let p = values[id];
                let p2 = values[B];
                if (p && p2) {
                    let dx = p2[0] - p[0];
                    let dy = p2[1] - p[1];
                    return [p[0] - dx, p[1] - dy];
                }
            });

            add(B, () => {
                let p = values[id];
                let p2 = values[A];
                if (p && p2) {
                    let dx = p2[0] - p[0];
                    let dy = p2[1] - p[1];
                    return [p[0] - dx, p[1] - dy];
                }
            });
        } else {
            let [dx, dy, refId] = sscanf(op, '%d,%d from %s');
            add(id, () => {
                let p = values[refId];
                if (p) {
                    return [p[0] + dx, p[1] + dy];
                }
            });
            add(refId, () => {
                let p = values[id];
                if (p) {
                    return [p[0] - dx, p[1] - dy];
                }
            });
        }
    }

    while (inst.size > 0) {
        let update = false;
        for (const [id, ops] of inst.entries()) {
            for (const op of ops) {
                let result = op();
                if (result) {
                    inst.delete(id);
                    values[id] = result;
                    update = true;
                }
            }
        }
        console.log({ inst: inst.size, values: Object.keys(values).length });
        if (!update) {
            break;
        }
    }

    part1 = values['SHOVEL'];
    part2 = values['X'];

    // /**
    //  * @param {string} id
    //  * @returns {[number, number]}
    //  */
    // function resolve(id) {
    //     if (id in values) {
    //         return values[id];
    //     }

    //     let ops = inst[id];
    //     if (!ops) {
    //         throw new Error();
    //     }

    //     for (const exec of ops) {
    //         let result = exec();
    //         if (result) {
    //             values[id] = result;
    //             delete inst[id];
    //             return result;
    //         }
    //     }
    // }

    // part1 = resolve('SHOVEL').join(',');
    // if ('X' in inst) {
    //     part2 = resolve('X').join(',');
    // }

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
