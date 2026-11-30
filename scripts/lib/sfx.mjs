// Synthèse procédurale déterministe du sound design (aucune banque de sons externe → zéro problème de droits).
const SR = 48000;

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Filtre passe-bande à état variable (Chamberlin), cutoff modulable par échantillon.
const svf = () => {
  let low = 0, band = 0;
  return (x, fc, q = 0.7) => {
    const f = 2 * Math.sin((Math.PI * Math.min(fc, SR / 6)) / SR);
    low += f * band;
    const high = x - low - q * band;
    band += f * high;
    return {low, band, high};
  };
};

const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

const make = (dur, fn) => {
  const n = Math.round(dur * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  fn(n, L, R);
  return {L, R};
};

export const SFX = {
  whoosh: () => make(0.9, (n, L, R) => {
    const r = rng(11), fl = svf(), fr = svf();
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / 0.9;
      const fc = 300 + 5200 * Math.sin(Math.PI * p) ** 2;
      const e = Math.sin(Math.PI * Math.min(p * 1.4, 1)) ** 2;
      L[i] = fl(r() * 2 - 1, fc, 0.5).band * e * 1.6 * (1 - p * 0.4);
      R[i] = fr(r() * 2 - 1, fc * 1.05, 0.5).band * e * 1.6 * (0.6 + p * 0.4);
    }
  }),
  whooshLong: () => make(1.4, (n, L, R) => {
    const r = rng(23), fl = svf(), fr = svf();
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / 1.4;
      const fc = 180 + 6800 * p ** 2.2 * (1 - p) * 3.2;
      const e = Math.sin(Math.PI * p) ** 1.5;
      const pan = p;
      const s = (r() * 2 - 1);
      L[i] = fl(s, fc, 0.45).band * e * 1.7 * (1 - pan * 0.7);
      R[i] = fr(s, fc, 0.45).band * e * 1.7 * (0.3 + pan * 0.7);
    }
  }),
  impact: () => make(1.6, (n, L, R) => {
    const r = rng(37), f = svf();
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const fq = 38 + 110 * Math.exp(-t * 18);
      ph += (2 * Math.PI * fq) / SR;
      const body = Math.sin(ph) * env(t, 0.002, 0.42) * 0.95;
      const click = f(r() * 2 - 1, 2400, 0.6).band * env(t, 0.0005, 0.03) * 0.9;
      const tail = (r() * 2 - 1) * env(t, 0.003, 0.25) * 0.05;
      const v = Math.tanh((body + click + tail) * 1.4);
      L[i] = v; R[i] = v;
    }
  }),
  riser: () => make(1.2, (n, L, R) => {
    const r = rng(41), fl = svf(), fr = svf();
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / 1.2;
      ph += (2 * Math.PI * (220 + 880 * p * p)) / SR;
      const e = p ** 2.4;
      const tone = Math.sin(ph) * 0.18 + Math.sin(ph * 1.5) * 0.08;
      L[i] = (fl(r() * 2 - 1, 400 + 7000 * p, 0.4).band * 0.9 + tone) * e;
      R[i] = (fr(r() * 2 - 1, 420 + 7200 * p, 0.4).band * 0.9 + tone) * e;
    }
  }),
  sub: () => make(2.0, (n, L, R) => {
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      ph += (2 * Math.PI * (55 - 20 * Math.min(t / 1.5, 1))) / SR;
      const v = Math.sin(ph) * env(t, 0.01, 0.7) * 0.9;
      L[i] = v; R[i] = v;
    }
  }),
  tick: () => make(0.12, (n, L, R) => {
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      ph += (2 * Math.PI * 3200) / SR;
      const v = Math.sin(ph) * env(t, 0.0005, 0.012) * 0.6;
      L[i] = v; R[i] = v * 0.8;
    }
  }),
  shimmer: () => make(2.2, (n, L, R) => {
    const parts = [1046.5, 1318.5, 1568, 2093];
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let l = 0, rr = 0;
      parts.forEach((fq, k) => {
        const e = env(t, 0.02 + k * 0.03, 0.6 + k * 0.1) * 0.12;
        l += Math.sin(2 * Math.PI * fq * t + k) * e * (1 + 0.3 * Math.sin(t * 9 + k));
        rr += Math.sin(2 * Math.PI * fq * 1.003 * t + k * 2) * e * (1 + 0.3 * Math.cos(t * 7 + k));
      });
      L[i] = l; R[i] = rr;
    }
  }),
};

/** Encode en WAV PCM 16 bits stéréo 48 kHz. */
export const toWav = ({L, R}) => {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  return buf;
};
