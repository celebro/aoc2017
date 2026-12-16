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
`,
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
    // Linear equations sum(coef * pos) = rhs, for the elimination fallback
    let equations = [];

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
            equations.push({
                terms: [
                    [id, 2],
                    [A, -1],
                    [B, -1],
                ],
                rhs: [0, 0],
            });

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
            equations.push({
                terms: [
                    [id, 1],
                    [refId, -1],
                ],
                rhs: [dx, dy],
            });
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

    // Propagation stalls where every equation left has 2+ unknowns, e.g.
    // A = mid(K1, B), B = mid(K2, A). Solve the rest jointly.
    solveRemaining(equations, values);

    part1 = values['SHOVEL'];
    part2 = values['X'];

    return [part1, part2];
}

// Exact rationals as [numerator, denominator] BigInt pairs, denominator > 0
const abs = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => (b === 0n ? abs(a) : gcd(b, a % b));
function frac(n, d = 1n) {
    if (d < 0n) {
        n = -n;
        d = -d;
    }
    let g = gcd(n, d) || 1n;
    return [n / g, d / g];
}
const fsub = (a, b) => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fmul = (a, b) => frac(a[0] * b[0], a[1] * b[1]);
const fdiv = (a, b) => frac(a[0] * b[1], a[1] * b[0]);
const isZero = (a) => a[0] === 0n;
// Propagated values are halves of halves of integers, so they are exact in a double
function numToFrac(x) {
    let d = 1n;
    while (!Number.isInteger(x)) {
        x *= 2;
        d *= 2n;
    }
    return frac(BigInt(x), d);
}

/**
 * Gauss-Jordan elimination over the unknowns that propagation left unresolved.
 * x and y share the same coefficients, so each row carries both right-hand sides.
 * Writes every uniquely determined position into `values`.
 */
function solveRemaining(equations, values) {
    /** @type {Map<string, {coef: Map<string, [bigint, bigint]>, rhs: [bigint, bigint][]}>} */
    let pivots = new Map();

    // row -= factor * pivotRow
    function subtractRow(row, factor, pivotRow) {
        for (const [v, c] of pivotRow.coef) {
            let next = fsub(row.coef.get(v) ?? frac(0n), fmul(factor, c));
            if (isZero(next)) row.coef.delete(v);
            else row.coef.set(v, next);
        }
        row.rhs = row.rhs.map((r, i) => fsub(r, fmul(factor, pivotRow.rhs[i])));
    }

    for (const { terms, rhs } of equations) {
        let row = { coef: new Map(), rhs: rhs.map((r) => frac(BigInt(r))) };
        for (const [v, k] of terms) {
            if (values[v]) {
                // Known: move it to the right-hand side
                row.rhs = row.rhs.map((r, i) =>
                    fsub(r, fmul(frac(BigInt(k)), numToFrac(values[v][i]))),
                );
            } else {
                let next = fsub(row.coef.get(v) ?? frac(0n), frac(BigInt(-k)));
                if (isZero(next)) row.coef.delete(v);
                else row.coef.set(v, next);
            }
        }

        // Pivot rows never contain another pivot's variable, so one pass suffices
        for (const v of [...row.coef.keys()]) {
            let pivotRow = pivots.get(v);
            let c = row.coef.get(v);
            if (pivotRow && c) subtractRow(row, c, pivotRow);
        }

        if (row.coef.size === 0) {
            if (row.rhs.some((r) => !isZero(r)))
                throw new Error('Inconsistent input');
            continue;
        }

        let [v, c] = row.coef.entries().next().value;
        for (const [u, uc] of row.coef) row.coef.set(u, fdiv(uc, c));
        row.rhs = row.rhs.map((r) => fdiv(r, c));

        for (const pivotRow of pivots.values()) {
            let pc = pivotRow.coef.get(v);
            if (pc) subtractRow(pivotRow, pc, row);
        }
        pivots.set(v, row);
    }

    // A pivot row with no free variables left pins its variable down
    for (const [v, row] of pivots) {
        if (row.coef.size === 1) {
            values[v] = row.rhs.map(([n, d]) => Number(n) / Number(d));
        }
    }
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
