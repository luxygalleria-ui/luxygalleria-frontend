/**
 * Cart stock caps: adding or setting a quantity never goes past the option's stock or the per-line limit.
 * Run: npx ts-node --transpile-only -O '{"module":"commonjs","moduleResolution":"node"}' src/lib/cartLimits.test.ts
 */
import assert from 'node:assert';
import { addableQty, lineMax, MAX_QTY_PER_LINE } from './cartLimits';

assert.strictEqual(addableQty(0, 15, 13), 13, '15 requested, 13 in stock: add 13');
assert.strictEqual(addableQty(10, 5, 13), 3, 'cart has 10 of 13: add 3');
assert.strictEqual(addableQty(13, 1, 13), 0, 'already at stock: add nothing');
assert.strictEqual(addableQty(15, 1, 13), 0, 'stale cart above stock: add nothing');
assert.strictEqual(addableQty(0, 1, 0), 0, 'out of stock');
assert.strictEqual(addableQty(0, 2, undefined), 2, 'unknown stock: server decides');
assert.strictEqual(addableQty(99, 5, 500), 1, 'per-line limit');
assert.strictEqual(lineMax(-3), 0);
assert.strictEqual(lineMax(), MAX_QTY_PER_LINE);
console.log('cartLimits: all checks passed');
