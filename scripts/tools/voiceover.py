#!/usr/bin/env python3
"""Voix off française — synthèse neuronale locale (Piper), traitement broadcast, calage sur la timeline.

Usage : python3 scripts/tools/voiceover.py <dossier_modèles_piper>
  Modèle : fr_FR-upmc-medium (locuteur « pierre ») — https://huggingface.co/rhasspy/piper-voices
  Entrée : src/dimension/voiceover.json (script approuvé + positions)
  Sorties : public/audio/voiceover/lines/<id>.wav · public/audio/voiceover/voiceover.wav (30 s, 48 kHz)
            src/dimension/vo-timing.json (durées réelles + horodatage des mots via Whisper, si disponible)
"""
import io, json, os, subprocess, sys, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CFG = json.load(open(os.path.join(ROOT, 'src/dimension/voiceover.json'), encoding='utf8'))
OUT = os.path.join(ROOT, 'public/audio/voiceover'); os.makedirs(OUT + '/lines', exist_ok=True)
SR, DUR = 48000, 30.0
voice_cfg = CFG['voice']
model = os.path.join(sys.argv[1], voice_cfg['model'] + '.onnx')
v = PiperVoice.load(model)
sid = json.load(open(model + '.json'))['speaker_id_map'][voice_cfg['speaker']]
ratio = 2 ** (voice_cfg.get('pitchSemitones', 0) / 12)

# Chaîne broadcast : passe-haut, chaleur, présence, de-essing, compression douce, -1 semitone (rubberband, tempo inchangé).
CHAIN = ','.join([
    f'aresample={SR}', f'rubberband=pitch={ratio:.5f}:formant=preserved:pitchq=quality',
    'highpass=f=75', 'equalizer=f=160:t=q:w=0.9:g=2.5', 'equalizer=f=420:t=q:w=1.2:g=-1.5',
    'equalizer=f=3200:t=q:w=1.0:g=2.0', 'deesser=i=0.35', 'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2',
])

def piper_pcm(text, length_scale):
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        v.synthesize_wav(text, w, syn_config=SynthesisConfig(speaker_id=sid, length_scale=length_scale,
                         noise_scale=voice_cfg['noiseScale'], noise_w_scale=voice_cfg['noiseW']))
    buf.seek(0)
    with wave.open(buf) as w: return w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), np.int16)

def trim(a, sr, tail=0.03):
    env = np.convolve(np.abs(a.astype(np.float32)), np.ones(sr // 100) / (sr // 100), 'same'); idx = np.where(env > 32768 * 10 ** (-50 / 20))[0]
    return a[max(0, idx[0] - sr // 200): idx[-1] + int(sr * tail)]

def synth(line):
    parts = line.get('parts') or [{'text': line['text'], 'lengthScale': line['lengthScale']}]
    assert ' '.join(p['text'] for p in parts) == line['text'], f"{line['id']} : les parties doivent reproduire le texte exact"
    chunks = []
    for p in parts:
        sr, a = piper_pcm(p['text'], p['lengthScale'])
        chunks += [trim(a, sr), np.zeros(int(sr * p.get('gapAfter', 0)), np.int16)]
    raw = f"{OUT}/lines/{line['id']}.raw.wav"
    with wave.open(raw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.concatenate(chunks).tobytes())
    out = f"{OUT}/lines/{line['id']}.wav"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN,
                    '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s24le', out], check=True)
    os.remove(raw)
    # lecture float
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', out, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(pcm, np.float32)
    # Rognage des silences de tête/queue uniquement (les pauses internes sont conservées)
    env = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); idx = np.where(env > 10 ** (-50 / 20))[0]
    return a[max(0, idx[0] - 240): idx[-1] + 2400]

try:
    from faster_whisper import WhisperModel
    import librosa
    ASR = WhisperModel('small', device='cpu', compute_type='int8')
except Exception as e:
    ASR = None; print('  (Whisper indisponible : prise unique)', e)

def score(a, text):
    segs, _ = ASR.transcribe(librosa.resample(a, orig_sr=SR, target_sr=16000), language='fr', beam_size=5, initial_prompt='Business Propulseur, agence de communication.')
    segs = list(segs)
    return float(np.mean([x.avg_logprob for x in segs])) if segs else -9

def best_take(line):
    n = voice_cfg.get('takes', 1) if ASR else 1
    takes = []
    for k in range(n):
        a = synth(line); takes.append((score(a, line['text']) if ASR else 0, k, a))
    takes.sort(key=lambda x: -x[0])
    print(f"  {line['id']:4} prises : " + ' '.join(f'{sc:.3f}' for sc, _, _ in takes))
    return takes[0][2]

track = np.zeros(int(SR * DUR), np.float32)
timing = []
for line in CFG['lines']:
    a = best_take(line)
    s = int(round(line['start'] * SR))
    if s + len(a) > len(track): raise SystemExit(f"{line['id']} dépasse 30 s ({line['start'] + len(a)/SR:.2f} s)")
    track[s:s + len(a)] += a
    timing.append({'id': line['id'], 'text': line['text'], 'start': line['start'], 'duration': round(len(a) / SR, 3), 'end': round(line['start'] + len(a) / SR, 3)})
    print(f"  {line['id']:4} {line['start']:6.2f} → {timing[-1]['end']:6.2f} s  ({len(line['text'].split()) / (len(a)/SR):.2f} mots/s)")

# chevauchements interdits
for p, n in zip(timing, timing[1:]):
    if n['start'] < p['end'] + 0.12: raise SystemExit(f"Chevauchement {p['id']} / {n['id']}")

peak = np.max(np.abs(track)); track *= 0.89 / peak
pcm = (np.clip(track, -1, 1) * 8388607).astype('<i4')
b = pcm.astype('<i4').view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
with wave.open(f'{OUT}/voiceover.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(3); w.setframerate(SR); w.writeframes(b)

# Horodatage des mots (contrôle + synchronisation des animations)
try:
    asr = ASR
    a16 = librosa.resample(track, orig_sr=SR, target_sr=16000)
    segs, _ = asr.transcribe(a16, language='fr', beam_size=5, word_timestamps=True, initial_prompt='Business Propulseur, agence de communication.')
    words = [{'w': x.word.strip(), 't0': round(x.start, 3), 't1': round(x.end, 3)} for s_ in segs for x in s_.words if x.start < timing[-1]['end']]  # coupe les hallucinations Whisper après la dernière ligne
    print('  ASR :', ' '.join(x['w'] for x in words))
except Exception as e:  # Whisper optionnel
    words = []; print('  (horodatage Whisper indisponible :', e, ')')
json.dump({'lines': timing, 'words': words}, open(os.path.join(ROOT, 'src/dimension/vo-timing.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(f'✓ {OUT}/voiceover.wav')
