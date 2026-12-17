/* Muxer MP4 mínimo para una pista H.264 de WebCodecs (formato avc: NAL con
   prefijo de longitud). Sin B-frames, cadencia fija, moov delante de mdat
   para que el video empiece a reproducirse antes de descargarse entero.
   Evita instalar mp4-muxer o ffmpeg solo para el prototipo. */

export type Sample = { data: Uint8Array; key: boolean };

const enc = new TextEncoder();

function u32(n: number) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n);
  return b;
}
function u16(n: number) {
  const b = new Uint8Array(2);
  new DataView(b.buffer).setUint16(0, n);
  return b;
}
const u8 = (...n: number[]) => new Uint8Array(n);
const zeros = (n: number) => new Uint8Array(n);

function concat(parts: Uint8Array[]) {
  const len = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function box(type: string, ...payload: Uint8Array[]) {
  const body = concat(payload);
  return concat([u32(body.length + 8), enc.encode(type), body]);
}
const fullBox = (type: string, version: number, flags: number, ...payload: Uint8Array[]) =>
  box(type, u8(version, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255), ...payload);

const MATRIX = concat([u32(0x00010000), u32(0), u32(0), u32(0), u32(0x00010000), u32(0), u32(0), u32(0), u32(0x40000000)]);

export type ColorInfo = { primaries: number; transfer: number; matrix: number; fullRange: boolean };

export function muxMp4({
  samples,
  avcC,
  width,
  height,
  fps,
  color,
}: {
  samples: Sample[];
  avcC: Uint8Array;
  width: number;
  height: number;
  fps: number;
  color?: ColorInfo;
}) {
  const timescale = fps * 1000;
  const delta = 1000;
  const n = samples.length;
  const mediaDuration = n * delta;
  const movieDuration = Math.round((n / fps) * 1000);

  const ftyp = box("ftyp", enc.encode("isom"), u32(512), enc.encode("isom"), enc.encode("iso2"), enc.encode("avc1"), enc.encode("mp41"));

  const build = (chunkOffset: number) => {
    const colr = color
      ? box("colr", enc.encode("nclx"), u16(color.primaries), u16(color.transfer), u16(color.matrix), u8(color.fullRange ? 0x80 : 0))
      : new Uint8Array(0);
    const avc1 = box(
      "avc1",
      zeros(6),
      u16(1),
      zeros(16),
      u16(width),
      u16(height),
      u32(0x00480000),
      u32(0x00480000),
      u32(0),
      u16(1),
      zeros(32),
      u16(0x0018),
      u16(0xffff),
      box("avcC", avcC),
      colr,
      box("pasp", u32(1), u32(1)),
    );
    const stsd = fullBox("stsd", 0, 0, u32(1), avc1);
    const stts = fullBox("stts", 0, 0, u32(1), u32(n), u32(delta));
    const keys = samples.map((s, i) => (s.key ? i + 1 : 0)).filter(Boolean);
    const stss = fullBox("stss", 0, 0, u32(keys.length), ...keys.map(u32));
    const stsc = fullBox("stsc", 0, 0, u32(1), u32(1), u32(n), u32(1));
    const stsz = fullBox("stsz", 0, 0, u32(0), u32(n), ...samples.map((s) => u32(s.data.length)));
    const stco = fullBox("stco", 0, 0, u32(1), u32(chunkOffset));
    const stbl = box("stbl", stsd, stts, stss, stsc, stsz, stco);
    const dinf = box("dinf", fullBox("dref", 0, 0, u32(1), fullBox("url ", 0, 1)));
    const vmhd = fullBox("vmhd", 0, 1, zeros(8));
    const minf = box("minf", vmhd, dinf, stbl);
    const hdlr = fullBox("hdlr", 0, 0, u32(0), enc.encode("vide"), zeros(12), enc.encode("VideoHandler\0"));
    const mdhd = fullBox("mdhd", 0, 0, u32(0), u32(0), u32(timescale), u32(mediaDuration), u16(0x55c4), u16(0));
    const mdia = box("mdia", mdhd, hdlr, minf);
    const tkhd = fullBox(
      "tkhd",
      0,
      3,
      u32(0),
      u32(0),
      u32(1),
      u32(0),
      u32(movieDuration),
      zeros(8),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      MATRIX,
      u32(width << 16),
      u32(height << 16),
    );
    const trak = box("trak", tkhd, mdia);
    const mvhd = fullBox(
      "mvhd",
      0,
      0,
      u32(0),
      u32(0),
      u32(1000),
      u32(movieDuration),
      u32(0x00010000),
      u16(0x0100),
      zeros(10),
      MATRIX,
      zeros(24),
      u32(2),
    );
    return box("moov", mvhd, trak);
  };

  const moovSize = build(0).length;
  const moov = build(ftyp.length + moovSize + 8);
  const payload = concat(samples.map((s) => s.data));
  const mdat = concat([u32(payload.length + 8), enc.encode("mdat"), payload]);
  return concat([ftyp, moov, mdat]);
}
