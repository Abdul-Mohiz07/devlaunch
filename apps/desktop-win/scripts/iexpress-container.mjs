// Builds an IExpress installer without Windows.
//
// An IExpress installer is Microsoft's extractor (wextract) plus resources: a cabinet with the files, the command to
// run and a title. This takes the extractor from an installer that IExpress built, unchanged, and gives it new
// resources. The template file is only read.
import fs from 'node:fs';
import path from 'node:path';

const RT_RCDATA = 10;
const align = (n, to) => Math.ceil(n / to) * to;

function cabChecksum(data, seed = 0) {
  let sum = seed;
  const whole = data.length & ~3;
  for (let i = 0; i < whole; i += 4) sum ^= data.readUInt32LE(i);
  let rest = 0;
  // The last 1-3 bytes are read in the opposite order
  for (let i = whole; i < data.length; i++) rest = (rest << 8) | data[i];
  return (sum ^ rest) >>> 0;
}

/** One uncompressed folder: the payload is already a compressed zip. */
export function createCabinet(files) {
  const BLOCK = 32768;
  const data = Buffer.concat(files.map((f) => f.data));
  const blockCount = Math.ceil(data.length / BLOCK);
  if (blockCount > 65535) throw new Error('Too much data for one cabinet folder');

  const entries = [];
  let offset = 0;
  for (const file of files) {
    const entry = Buffer.alloc(16);
    const d = file.modified;
    entry.writeUInt32LE(file.data.length, 0);
    entry.writeUInt32LE(offset, 4);
    entry.writeUInt16LE(0, 8);
    entry.writeUInt16LE(((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate(), 10);
    entry.writeUInt16LE((d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | (d.getUTCSeconds() >> 1), 12);
    entry.writeUInt16LE(0x20, 14); // archive
    entries.push(entry, Buffer.from(`${file.name}\0`, 'ascii'));
    offset += file.data.length;
  }
  const directory = Buffer.concat(entries);
  const dataStart = 36 + 8 + directory.length;

  const blocks = [];
  for (let at = 0; at < data.length; at += BLOCK) {
    const chunk = data.subarray(at, at + BLOCK);
    const header = Buffer.alloc(8);
    header.writeUInt16LE(chunk.length, 4);
    header.writeUInt16LE(chunk.length, 6);
    header.writeUInt32LE(cabChecksum(header.subarray(4), cabChecksum(chunk)), 0);
    blocks.push(header, chunk);
  }
  const body = Buffer.concat(blocks);

  const head = Buffer.alloc(44);
  head.write('MSCF', 0, 'ascii');
  head.writeUInt32LE(dataStart + body.length, 8);
  head.writeUInt32LE(44, 16);
  head.writeUInt8(3, 24);
  head.writeUInt8(1, 25);
  head.writeUInt16LE(1, 26);
  head.writeUInt16LE(files.length, 28);
  head.writeUInt32LE(dataStart, 36);
  head.writeUInt16LE(blockCount, 40);
  head.writeUInt16LE(0, 42); // stored
  return Buffer.concat([head, directory, body]);
}

/** Space the files need, in KB, for disk cluster sizes from 512 bytes to 64 KB, then their total size in bytes. */
export function fileSizesResource(sizes) {
  const out = Buffer.alloc(36);
  for (let i = 0; i < 8; i++) {
    const cluster = 512 << i;
    out.writeUInt32LE(Math.ceil(sizes.reduce((sum, s) => sum + align(s, cluster), 0) / 1024), i * 4);
  }
  out.writeUInt32LE(sizes.reduce((a, b) => a + b, 0), 32);
  return out;
}

function parsePe(pe) {
  const nt = pe.readUInt32LE(60);
  if (pe.toString('latin1', nt, nt + 4) !== 'PE\0\0') throw new Error('The template is not a Windows program');
  const optional = nt + 24;
  if (pe.readUInt16LE(optional) !== 0x20b) throw new Error('The template is not a 64-bit Windows program');
  const sectionTable = optional + pe.readUInt16LE(nt + 20);
  const sections = Array.from({ length: pe.readUInt16LE(nt + 6) }, (_, i) => {
    const at = sectionTable + i * 40;
    return {
      at,
      name: pe.toString('latin1', at, at + 8).replace(/\0+$/, ''),
      virtualSize: pe.readUInt32LE(at + 8),
      rva: pe.readUInt32LE(at + 12),
      rawSize: pe.readUInt32LE(at + 16),
      rawAt: pe.readUInt32LE(at + 20),
    };
  });
  return { optional, sections, directory: (i) => optional + 112 + i * 8 };
}

/** Every resource in the program: where its 16-byte data entry is, its type and its name. */
export function readResources(pe) {
  const { sections } = parsePe(pe);
  const section = sections.find((s) => s.name === '.rsrc');
  if (!section) throw new Error('The template has no resources');
  const rsrc = pe.subarray(section.rawAt, section.rawAt + section.rawSize);
  const found = [];
  const walk = (at, trail) => {
    const count = rsrc.readUInt16LE(at + 12) + rsrc.readUInt16LE(at + 14);
    for (let i = 0; i < count; i++) {
      const id = rsrc.readUInt32LE(at + 16 + i * 8);
      const child = rsrc.readUInt32LE(at + 20 + i * 8);
      let key = id;
      if (id & 0x80000000) {
        const nameAt = id & 0x7fffffff;
        key = rsrc.toString('utf16le', nameAt + 2, nameAt + 2 + rsrc.readUInt16LE(nameAt) * 2);
      }
      if (child & 0x80000000) walk(child & 0x7fffffff, [...trail, key]);
      else {
        const start = rsrc.readUInt32LE(child) - section.rva;
        found.push({ entryAt: child, type: trail[0], name: trail[1], data: rsrc.subarray(start, start + rsrc.readUInt32LE(child + 4)) });
      }
    }
  };
  walk(0, []);
  return { section, rsrc, found };
}

function peChecksum(pe, checksumAt) {
  let sum = 0;
  for (let i = 0; i < pe.length; i += 2) {
    if (i === checksumAt || i === checksumAt + 2) continue;
    sum += i + 1 < pe.length ? pe.readUInt16LE(i) : pe[i];
    sum = (sum & 0xffff) + (sum >>> 16);
  }
  sum = (sum & 0xffff) + (sum >>> 16);
  return (sum + pe.length) >>> 0;
}

export function assembleInstaller({ template, output, title, command, files }) {
  if (fs.existsSync(output)) throw new Error(`${output} already exists`);
  const pe = fs.readFileSync(template);
  const { optional, sections, directory } = parsePe(pe);
  const { section, rsrc, found } = readResources(pe);
  const text = (value) => Buffer.from(`${value}\0`, 'latin1');
  const contents = files.map((file) => ({ name: path.basename(file), data: fs.readFileSync(file), modified: fs.statSync(file).mtime }));
  const replacements = {
    CABINET: createCabinet(contents),
    FILESIZES: fileSizesResource(contents.map((f) => f.data.length)),
    RUNPROGRAM: text(command),
    TITLE: text(title),
  };
  for (const name of Object.keys(replacements)) {
    if (!found.some((r) => r.type === RT_RCDATA && r.name === name)) throw new Error(`The template has no ${name}: it was not built by IExpress`);
  }

  // Keep the resource tables, then lay out all data again behind them
  const tablesEnd = Math.min(...found.map((r) => rsrc.readUInt32LE(r.entryAt) - section.rva));
  const parts = [Buffer.from(rsrc.subarray(0, tablesEnd))];
  let size = tablesEnd;
  for (const resource of found) {
    const data = (resource.type === RT_RCDATA && replacements[resource.name]) || resource.data;
    const start = align(size, 8);
    parts.push(Buffer.alloc(start - size), data);
    parts[0].writeUInt32LE(section.rva + start, resource.entryAt);
    parts[0].writeUInt32LE(data.length, resource.entryAt + 4);
    size = start + data.length;
  }

  const sectionAlign = pe.readUInt32LE(optional + 32);
  const fileAlign = pe.readUInt32LE(optional + 36);
  const newRaw = align(size, fileAlign);
  const after = sections.filter((s) => s.rawAt > section.rawAt).sort((a, b) => a.rawAt - b.rawAt);
  const headAndCode = Buffer.from(pe.subarray(0, section.rawAt));
  headAndCode.writeUInt32LE(size, section.at + 8);
  headAndCode.writeUInt32LE(newRaw, section.at + 16);
  headAndCode.writeUInt32LE(size, directory(2) + 4);

  const out = [headAndCode, ...parts, Buffer.alloc(newRaw - size)];
  let rva = section.rva + align(size, sectionAlign);
  let rawAt = section.rawAt + newRaw;
  for (const s of after) {
    // Only the relocation table follows. It describes the code, so it can move as a whole.
    if (s.name !== '.reloc') throw new Error(`Unexpected section ${s.name} after the resources`);
    headAndCode.writeUInt32LE(rva, s.at + 12);
    headAndCode.writeUInt32LE(rawAt, s.at + 20);
    headAndCode.writeUInt32LE(rva, directory(5));
    out.push(pe.subarray(s.rawAt, s.rawAt + s.rawSize));
    rva += align(s.virtualSize, sectionAlign);
    rawAt += s.rawSize;
  }
  headAndCode.writeUInt32LE(rva, optional + 56); // SizeOfImage
  const oldInit = pe.readUInt32LE(optional + 8);
  headAndCode.writeUInt32LE(oldInit - section.rawSize + newRaw, optional + 8); // SizeOfInitializedData

  const result = Buffer.concat(out);
  result.writeUInt32LE(peChecksum(result, optional + 64), optional + 64);

  // Read the finished program back: it must hold exactly the files that were given
  const cabinet = readResources(result).found.find((r) => r.type === RT_RCDATA && r.name === 'CABINET').data;
  const unpacked = [];
  for (let at = cabinet.readUInt32LE(36), n = cabinet.readUInt16LE(40); n > 0; n--) {
    const length = cabinet.readUInt16LE(at + 4);
    unpacked.push(cabinet.subarray(at + 8, at + 8 + length));
    at += 8 + length;
  }
  if (!Buffer.concat(unpacked).equals(Buffer.concat(contents.map((f) => f.data)))) throw new Error('The installer does not contain the given files');

  fs.writeFileSync(output, result, { flag: 'wx' });
}
