"""Partitura original de "Control de cambios" (Re mayor). Clave, arpa y glockenspiel (VCSL, CC0).
A 0–10 s a 96 bpm: invención ordenada · B 10–16 s a 120 bpm: ostinato que se acelera · 16–19 s ritardando
y las voces caen · 19–22 s silencio · C desde 22 s a 96 bpm: pregunta, orden, cadencia en el sello (29.5 s)
y tema en aumentación. Uso: $LIB/.venv/bin/python score.py  (con LIB en el entorno) → out/score.wav"""
import sys, os
LIB = os.environ['LIB']; sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

HERE = os.path.dirname(os.path.abspath(__file__))
S.seed(11)
DUR = 37.0
HS, BS, HP, GL = [], [], [], []
def seq(ev, inst, t0, notes, step, vel=.7, pan=0., dur=None, gain=1.):
    for i, n in enumerate(notes):
        if n is None: continue
        v = vel * (1.08 if i % 4 == 0 else .92)
        ev.append((t0 + i * step, inst, n, dur or step * 1.15, min(1, v), pan, gain))
def tr(notes, s): return [None if n is None else S.name(S.midi(n) + s) for n in notes]

# ——— A: 96 bpm ———
b = 60 / 96; s16 = b / 4
THEME = ['D4', 'F#4', 'A4', 'D5', 'C#5', 'A4', 'E4', 'A4', 'B4', 'G4', 'D4', 'G4', 'A4', 'F#4', 'E4', 'C#4']
ANSW = ['A3', 'C#4', 'E4', 'A4', 'G4', 'E4', 'B3', 'E4', 'F#4', 'D4', 'A3', 'D4', 'E4', 'C#4', 'B3', 'A3']
seq(HS, 'harpsichord', 0.0, THEME, s16 * 2, vel=.62, pan=.15)                  # compás 1: tema en corcheas (eje que cruza)
seq(HS, 'harpsichord', 2.5, THEME, s16, vel=.7, pan=.15)                       # compás 2: REV. 0 se dibuja
seq(HS, 'harpsichord', 2.5 + 16 * s16, ANSW, s16, vel=.68, pan=.15)
seq(BS, 'harpsichord', 2.5, tr(['D3', None, 'A2', None, 'B2', None, 'F#2', None], 0), b / 2, vel=.6, pan=-.25, dur=b)
seq(BS, 'harpsichord', 5.0, tr(THEME, -24), s16, vel=.55, pan=-.25)          # imitación en el bajo
seq(HS, 'harpsichord', 5.0, ['F#5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'G4', 'F#4'], b / 2, vel=.6, pan=.15)
seq(HP, 'harp', 5.625, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], s16, vel=.45, pan=-.1, dur=1.2)
seq(HS, 'harpsichord', 7.5, ['G4', 'B4', 'D5', 'B4', 'A4', 'C#5', 'E5', 'C#5'], b / 2, vel=.62, pan=.15)
seq(BS, 'harpsichord', 7.5, ['G2', 'D3', 'A2', 'E3'], b, vel=.55, pan=-.25, dur=b * 1.1)
for n in ['D3', 'A3', 'D4', 'F#4']: HP.append((8.75, 'harp', n, 1.4, .5, -.1, 1))  # corte al cajetín

# ——— B: 120 bpm, el ostinato se llena ———
b2 = .5; e16 = b2 / 4
OST = ['D4', 'A4', 'F4', 'A4', 'E4', 'A4', 'F4', 'A4']
for bar in range(3):
    t0 = 10.0 + bar * 2.0
    up = [0, 1, 3][bar]
    seq(HS, 'harpsichord', t0, tr(OST * 2, up), e16, vel=.62 + .06 * bar, pan=.15)
    seq(BS, 'harpsichord', t0, tr(['D2', 'D3', 'A2', 'D3'] * 2, up), b2 / 2, vel=.6, pan=-.25, dur=.3)
for i, r in enumerate([10.0, 12.0, 13.5, 14.5]):                                 # cada REV entra en tiempo fuerte
    for n in tr(['D3', 'F3', 'A3', 'C#4'], [0, 1, 3, 4][i]): HP.append((r, 'harp', n, .8, .6, -.1, 1))
    GL.append((r, 'glockenspiel', S.name(86 + [0, 1, 3, 4][i]), .4, .45, .3, 1))
seq(HS, 'harpsichord', 15.0, ['G#4', 'B4', 'D5', 'F5'] * 2, e16, vel=.75, pan=.15)
# ——— colapso: ritardando escrito, las voces caen ———
t, gap, k = 16.0, .14, 0
FALL = ['F5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C#4', 'B3', 'A3']
while t < 19.0 and k < len(FALL):
    HS.append((t, 'harpsichord', FALL[k], gap * 1.3, max(.25, .7 - k * .04), .15, 1))
    if k < 5: BS.append((t, 'harpsichord', S.name(S.midi(FALL[k]) - 24), gap * 1.2, .5, -.25, 1))
    t += gap; gap *= 1.2; k += 1

# ——— C: 96 bpm ———
for i, n in enumerate(['A4', 'C#5', 'E5', 'G5']): HP.append((22.0 + i * b * .5, 'harp', n, 1.6, .45, -.1, 1))   # pregunta sin resolver
seq(HS, 'harpsichord', 23.25, THEME[:8], s16 * 2, vel=.58, pan=.15)
seq(HS, 'harpsichord', 23.25 + 8 * s16 * 2, THEME, s16, vel=.66, pan=.15)
seq(BS, 'harpsichord', 24.4, ['D3', 'A2', 'B2', 'F#2', 'G2', 'D2', 'G2', 'A2'], b / 2 * 1.0, vel=.55, pan=-.25, dur=b * .6)
seq(HS, 'harpsichord', 26.25, ANSW + THEME[:8], s16, vel=.66, pan=.15)
seq(BS, 'harpsichord', 26.25, tr(ANSW, -12)[::2] + ['D3', 'A2', 'B2', 'G2'], b / 2, vel=.55, pan=-.25, dur=b * .5)
seq(HS, 'harpsichord', 28.875, ['E4', 'G4', 'A4', 'C#5'], s16, vel=.6, pan=.15)   # dominante hacia el sello
BS.append((28.875, 'harpsichord', 'A2', .6, .6, -.25, 1))
ST = 29.5
for n in ['D2', 'A2', 'D3']: BS.append((ST, 'harpsichord', n, 2.0, .85, -.25, 1))
for k, n in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']): HS.append((ST + k * .05, 'harpsichord', n, 2.0, .75, .15, 1))
for n in ['D3', 'A3', 'D4', 'F#4', 'A4']: HP.append((ST, 'harp', n, 2.5, .6, -.1, 1))
GL.append((ST, 'glockenspiel', 'D6', 1.2, .55, .3, 1))
# aumentación: el tema en negras, arpa + glock como cajita de música
AUG = THEME[::2]
seq(HP, 'harp', 31.0, AUG, b, vel=.45, pan=-.1, dur=1.2)
seq(GL, 'glockenspiel', 31.0, tr(AUG, 24), b, vel=.32, pan=.3, dur=.8)
seq(BS, 'harpsichord', 31.0, ['D3', None, 'A2', None, 'B2', None, 'F#2', None], b, vel=.4, pan=-.25, dur=b * 1.6)
END = 31.0 + 8 * b + .2
for n in ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']: HP.append((END, 'harp', n, 3.0, .5, -.1, 1))
for k, n in enumerate(['D3', 'A3', 'F#4', 'D5']): HS.append((END + k * .06, 'harpsichord', n, 2.5, .5, .15, 1))
GL.append((END, 'glockenspiel', 'D6', 2.0, .4, .3, 1))

N = int(DUR * SR)
def rend(ev):
    x = S.render(ev, dur=DUR, master=False).astype(np.float32)
    return x[:N] if len(x) >= N else np.pad(x, ((0, N - len(x)), (0, 0)))
stems = {'harpsichord': rend(HS), 'bass': rend(BS), 'harp': rend(HP), 'glock': rend(GL)}
room = {'harpsichord': (.35, .16), 'bass': (.35, .14), 'harp': (.5, .22), 'glock': (.5, .25)}
for k in stems: stems[k] = S.room(stems[k], size=room[k][0], mix=room[k][1]).astype(np.float32)[:N]
stems['bass'] *= 1.1; stems['glock'] *= .7
mix = sum(stems.values())
# silencio real 19.3–22.0 (solo papel)
gt = np.arange(N) / SR
gmask = np.clip(np.minimum(np.abs(gt - 19.3) / .25, 1), 0, 1)
gmask[(gt > 19.3) & (gt < 21.98)] = 0
mix *= gmask[:, None]
mix *= 10 ** (-3 / 20) / np.abs(mix).max()
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'score.wav'), mix, SR, subtype='PCM_24')
print('score ok', mix.shape, 'silencio rms', float(np.sqrt(np.mean(mix[int(19.6 * SR):int(21.8 * SR)] ** 2))))
print('\n'.join(S.credits(['harpsichord', 'harp', 'glockenspiel'])))
