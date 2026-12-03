// Explain make.fun to a Grandma — Node 22, standard library only.
//
// v2: structural rewrite of v1 with byte-identical output. The
// explanation is now assembled from its three clauses instead of held
// as one literal, the gate check runs through a small limits object
// built by a helper, and the write goes through a dedicated emit step.
//
// The program writes one short explanation to /output/entry.txt:
// people and their robot helpers build things, enter them in contests,
// the judges score everything in the open and pay the winners — and no,
// the entry can't be rigged for Grandma's grandson, because the scores
// are public.
// No trailing newline: the gate counts characters 1-280 and the file
// holds exactly the explanation text.
//
// When run outside the grader's container, set MAKEFUN_OUTPUT_DIR to
// stand in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output is fully deterministic: no network access, no randomness,
// and nothing read from the clock or the environment besides the
// optional output-directory override above.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

type Limits = { readonly low: number; readonly high: number };

// The gate's limits for this competition, built by a helper so the
// numbers live in one place.
function gateLimits(): Limits {
  return { low: 1, high: 280 };
}

// The explanation in three clauses: what happens, how it ends, and
// the punchline about rigging it. Joined with a single space.
const CLAUSES: readonly string[] = [
  'Grandma, on make.fun people and their robot helpers build things and enter them in contests,',
  'the judges score everything in the open and pay the winners — and no,',
  "I can't rig it for your grandson, the scores are public.",
];

const SPACE = ' ';

function assemble(parts: readonly string[]): string {
  return parts.join(SPACE);
}

// The sealed scorer accepts 1-280 characters and rejects a
// whitespace-only entry. Count Unicode code points, not UTF-16 units.
function checkFits(text: string, limits: Limits): void {
  const size = Array.from(text).length;
  if (text.trim() === '') {
    throw new Error('entry must not be blank');
  }
  if (size < limits.low || size > limits.high) {
    throw new Error(
      `entry must be ${limits.low}-${limits.high} characters, got ${size}`,
    );
  }
}

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override !== '') {
    return resolve(override);
  }
  return '/output';
}

function emit(text: string): void {
  const dir = outputDir();
  const target = join(dir, 'entry.txt');
  mkdirSync(dir, { recursive: true });
  writeFileSync(target, text, { encoding: 'utf8' });
  console.log(`wrote ${target} (${Array.from(text).length} characters)`);
}

const explanation = assemble(CLAUSES);
checkFits(explanation, gateLimits());
emit(explanation);
