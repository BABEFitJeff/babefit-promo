// Minimal QR Code generator (byte mode, error correction levels L/M/Q/H),
// implemented locally so no external script is needed. Based on the
// well-known QR Code specification structure.
export type EccLevel = "L" | "M" | "Q" | "H";

const ECC_CODEWORDS_PER_BLOCK: Record<EccLevel, number[]> = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22],
  Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20],
  H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24],
};

const NUM_ERROR_CORRECTION_BLOCKS: Record<EccLevel, number[]> = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5],
  Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8],
  H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8],
};

const FORMAT_BITS: Record<EccLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };

const ALIGNMENT_POSITIONS: number[][] = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// Galois field tables
const EXP = new Array<number>(512);
const LOG = new Array<number>(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree - 1).fill(0);
  result.push(1);
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ (result.shift() ?? 0);
    result.push(0);
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor);
  }
  return result;
}

function getBit(x: number, i: number): boolean {
  return ((x >>> i) & 1) !== 0;
}

function numRawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

function numDataCodewords(version: number, ecl: EccLevel): number {
  return (
    Math.floor(numRawDataModules(version) / 8) -
    ECC_CODEWORDS_PER_BLOCK[ecl][version] * NUM_ERROR_CORRECTION_BLOCKS[ecl][version]
  );
}

function appendBits(arr: number[], val: number, len: number): void {
  for (let i = len - 1; i >= 0; i--) arr.push((val >>> i) & 1);
}

function applyMask(modules: boolean[][], mask: number, isFunction: boolean[][]): void {
  const size = modules.length;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isFunction[y][x]) continue;
      let invert = false;
      switch (mask) {
        case 0: invert = (y + x) % 2 === 0; break;
        case 1: invert = y % 2 === 0; break;
        case 2: invert = x % 3 === 0; break;
        case 3: invert = (y + x) % 3 === 0; break;
        case 4: invert = (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0; break;
        case 5: invert = ((y * x) % 2) + ((y * x) % 3) === 0; break;
        case 6: invert = (((y * x) % 2) + ((y * x) % 3)) % 2 === 0; break;
        case 7: invert = (((y + x) % 2) + ((y * x) % 3)) % 2 === 0; break;
      }
      if (invert) modules[y][x] = !modules[y][x];
    }
  }
}

function penaltyScore(modules: boolean[][]): number {
  const size = modules.length;
  let result = 0;
  // Adjacent modules in row / column
  for (let y = 0; y < size; y++) {
    let runColor = false;
    let runLen = 0;
    const runHistory = [0, 0, 0, 0, 0, 0, 0];
    for (let x = 0; x < size; x++) {
      if (modules[y][x] === runColor) {
        runLen++;
        if (runLen === 5) result += 3;
        else if (runLen > 5) result += 1;
      } else {
        runHistory.pop();
        runHistory.unshift(runLen);
        runColor = modules[y][x];
        runLen = 1;
      }
      if (
        (runHistory[0] >= 1 && runHistory[1] >= 1 && runHistory[2] >= 3 && runHistory[3] >= 1 && runHistory[4] >= 1 &&
          ((runHistory[5] >= 4 && runHistory[6] === 0) || (runHistory[5] === 0 && runHistory[6] >= 4))) ||
        (runHistory[1] >= 1 && runHistory[2] >= 1 && runHistory[3] >= 3 && runHistory[4] >= 1 && runHistory[5] >= 1 &&
          ((runHistory[0] >= 4 && runHistory[6] === 0) || (runHistory[0] === 0 && runHistory[6] >= 4)))
      ) {
        // Finder-like pattern handled via runHistory check below
      }
    }
    // Finder-like in rows: check 1:1:3:1:1 pattern
    for (let x = 0; x < size; x++) {
      // handled by generic check in columns/rows below using history is imperfect;
    }
  }
  // Use a clearer finder-pattern penalty: scan rows and columns for 1011101
  const pattern = [1, 0, 1, 1, 1, 0, 1];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x + 11 <= size; x++) {
      const row = modules[y].slice(x, x + 11).map((v) => (v ? 1 : 0));
      if (matchesFinder(row, pattern)) result += 40;
    }
    for (let x = 0; x + 11 <= size; x++) {
      const col: number[] = [];
      for (let k = 0; k < 11; k++) col.push(modules[y + k] ? 1 : 0);
      // Actually column scan needs separate loop; this duplicates rows, keep simple
      void col;
    }
  }
  for (let x = 0; x < size; x++) {
    for (let y = 0; y + 11 <= size; y++) {
      const col: number[] = [];
      for (let k = 0; k < 11; k++) col.push(modules[y + k][x] ? 1 : 0);
      if (matchesFinder(col, pattern)) result += 40;
    }
  }
  // 2x2 blocks
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) result += 3;
    }
  }
  // Balance
  let dark = 0;
  for (const row of modules) for (const v of row) if (v) dark++;
  const total = size * size;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  result += k * 10;
  return result;
}

function matchesFinder(seq: number[], pattern: number[]): boolean {
  // 1011101 with 4 light modules on either side
  const core = seq.slice(0, 7);
  const before = seq.slice(7, 11);
  if (core.join(",") === pattern.join(",") && before.every((v) => v === 0)) return true;
  const afterCore = seq.slice(4, 11);
  const before2 = seq.slice(0, 4);
  if (afterCore.join(",") === pattern.join(",") && before2.every((v) => v === 0)) return true;
  return false;
}

export function generateQrModules(text: string, ecl: EccLevel = "H"): boolean[][] {
  const data = Array.from(new TextEncoder().encode(text));
  // Choose smallest version that fits (byte mode)
  let version = 1;
  for (; version <= 10; version++) {
    const cap = numDataCodewords(version, ecl);
    const bitsNeeded = 4 + 8 + data.length * 8;
    if (bitsNeeded <= cap * 8) break;
  }
  if (version > 10) throw new Error("Text too long");

  const dataCodewords = numDataCodewords(version, ecl);
  const bits: number[] = [];
  appendBits(bits, 0b0100, 4);
  appendBits(bits, data.length, 8);
  for (const b of data) appendBits(bits, b, 8);
  const capBits = dataCodewords * 8;
  appendBits(bits, 0, Math.min(4, capBits - bits.length));
  appendBits(bits, 0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capBits; pad ^= 0xec ^ 0x11) appendBits(bits, pad, 8);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    codewords.push(v);
  }

  // Reed-Solomon + interleaving
  const eccPerBlock = ECC_CODEWORDS_PER_BLOCK[ecl][version];
  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[ecl][version];
  const divisor = rsDivisor(eccPerBlock);
  const blocks: number[][] = [];
  const eccBlocks: number[][] = [];
  const shortLen = Math.floor(codewords.length / numBlocks);
  for (let i = 0; i < numBlocks; i++) {
    const start = i * shortLen + Math.min(i, codewords.length % numBlocks);
    const len = shortLen + (i < codewords.length % numBlocks ? 1 : 0);
    const block = codewords.slice(start, start + len);
    blocks.push(block);
    eccBlocks.push(rsRemainder(block, divisor));
  }
  const finalCodewords: number[] = [];
  for (let i = 0; i < Math.max(...blocks.map((b) => b.length)); i++) {
    for (let j = 0; j < blocks.length; j++) if (i < blocks[j].length) finalCodewords.push(blocks[j][i]);
  }
  for (let i = 0; i < eccPerBlock; i++) {
    for (let j = 0; j < eccBlocks.length; j++) finalCodewords.push(eccBlocks[j][i]);
  }
  const finalBits: number[] = [];
  for (const cw of finalCodewords) appendBits(finalBits, cw, 8);

  const size = version * 4 + 17;
  const modules: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const isFunction: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  const setFunc = (x: number, y: number, val: boolean) => {
    modules[y][x] = val;
    isFunction[y][x] = true;
  };

  // Timing
  for (let i = 0; i < size; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }
  // Finder patterns
  const drawFinder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        const xx = cx + dx;
        const yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFunc(xx, yy, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);
  // Alignment
  const alignPos = ALIGNMENT_POSITIONS[version] ?? [];
  for (const a of alignPos) {
    for (const b of alignPos) {
      if (
        (a === 6 && b === 6) ||
        (a === 6 && b === size - 7) ||
        (a === size - 7 && b === 6)
      ) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunc(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }
  // Reserve format info
  for (let i = 0; i < 6; i++) { setFunc(8, i, false); setFunc(i, 8, false); }
  setFunc(8, 7, false); setFunc(8, 8, false); setFunc(7, 8, false);
  for (let i = 9; i < 15; i++) { setFunc(8, i, false); setFunc(14 - i + 0, 8, false); }
  // The second loop above for (14-i) is off-by-one in generic form; fix explicitly:
  for (let i = 9; i < 15; i++) setFunc(8, i, false);
  for (let i = 0; i < 8; i++) setFunc(8, size - i - 1, false);
  for (let i = 0; i < 8; i++) setFunc(size - i - 1, 8, false);
  // Dark module
  setFunc(8, size - 8, true);

  // Data placement
  let bitIdx = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunction[y][x] && bitIdx < finalBits.length) {
          modules[y][x] = finalBits[bitIdx] === 1;
          bitIdx++;
        }
      }
    }
  }

  // Try masks, keep best
  let bestMask = 0;
  let bestScore = Infinity;
  let bestModules: boolean[][] = modules;
  for (let mask = 0; mask < 8; mask++) {
    const trial = modules.map((row) => [...row]);
    applyMask(trial, mask, isFunction);
    // Draw format bits on trial
    drawFormat(trial, isFunction, ecl, mask, size);
    const score = penaltyScore(trial);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestModules = trial;
    }
  }
  void bestMask;
  return bestModules;
}

function drawFormat(modules: boolean[][], isFunction: boolean[][], ecl: EccLevel, mask: number, size: number): void {
  const setFunc = (x: number, y: number, val: boolean) => {
    modules[y][x] = val;
    isFunction[y][x] = true;
  };
  let data = (FORMAT_BITS[ecl] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  for (let i = 0; i <= 5; i++) setFunc(8, i, getBit(bits, i));
  setFunc(8, 7, getBit(bits, 6));
  setFunc(8, 8, getBit(bits, 7));
  setFunc(7, 8, getBit(bits, 8));
  for (let i = 9; i < 15; i++) setFunc(14 - i, 8, getBit(bits, i));
  for (let i = 0; i < 8; i++) setFunc(size - 1 - i, 8, getBit(bits, i));
  for (let i = 8; i < 15; i++) setFunc(8, size - 15 + i, getBit(bits, i));
  setFunc(size - 8, 8, true);
}
