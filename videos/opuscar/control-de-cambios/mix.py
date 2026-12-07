"""Mezcla: foley de papel y dibujo (desde events.json) + partitura → out/mix.wav. Sin voz.
Funciones de foley adaptadas del demo Blueprint de Lemo-Opuscar (MIT). Uso: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ['LIB']; sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, limit
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR = ev['dur']; N = int(DUR * SR)
FX = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def ex(d, tau): return np.exp(-tt(d) / tau)
def fit(x, d): n = int(round(d * SR)); return np.pad(x, (0, max(0, n - len(x))))[:n]
def pen(d, v=1.0):
    d = max(d, .05); x = bp(nz(d), 1800, 6500, 2)
    grain = np.clip(lp(rng.standard_normal(len(x)), 60) * 6 + 1, .2, 2)
    e = np.minimum(1, tt(d) / .015) * np.minimum(1, (d - tt(d)) / .03)
    return norm(x * grain * e) * .5 * v
def letter(d, v=1.0):
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        L = rng.uniform(.04, .11); s = pen(L, rng.uniform(.5, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += L + rng.uniform(.02, .07)
    return out * v
def hatchs(d, v=1.0):
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        s = pen(.05, rng.uniform(.6, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += 1 / 13
    return out * v
def slide(d, v=1.0, f=900):
    q = tt(d); x = lp(nz(d), f) * (1 + .3 * np.sin(2 * np.pi * 31 * q)); e = np.sin(np.pi * np.minimum(1, q / d)) ** .7
    return norm(x * e) * .5 * v
def slap():
    d = .4; x = fit(sfx.thump(1, 95) * .9, d); c = hp(nz(d), 1200) * ex(d, .012); return norm(x + c * .9) * .9
def lift(d=1.0):
    q = tt(d); x = hp(nz(d), 2500) * (np.abs(lp(rng.standard_normal(len(q)), 30)) * 4) * np.sin(np.pi * q / d) ** .5
    return norm(x + lp(nz(d), 300) * .4 * np.sin(np.pi * q / d)) * .5
def tick(v=1.0):
    d = .07; q = tt(d)
    return norm(np.sin(2 * np.pi * 1900 * q) * ex(d, .006) * .5 + hp(nz(d), 2500) * ex(d, .003)) * v
def tickdown(d):
    out = np.zeros(int(d * SR) + SR // 5); p = 0.0; gap = .12
    while p < d:
        s = tick(.6); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += gap; gap *= 1.3
    return out
def creak(d):
    q = tt(d); f0 = 90 + 40 * np.sin(2 * np.pi * .7 * q)
    x = np.sin(2 * np.pi * np.cumsum(f0) / SR) * (1 + .5 * np.sign(np.sin(2 * np.pi * 23 * q)))
    return norm(bp(x + nz(d) * .3, 120, 1800) * np.sin(np.pi * q / d)) * .35
def rubberstamp():
    d = .5; x = fit(sfx.thump(1, 60), d) + hp(nz(d), 800) * ex(d, .01) * .7 + lp(nz(d), 1500) * ex(d, .04) * .3
    return norm(x)
for e in ev['ev']:
    t, ty, v, d = e['t'], e['type'], e.get('v', 1.0), e.get('d', .5)
    if ty == 'pen': add(FX, pen(d, v), t, .55)
    elif ty == 'letter': add(FX, letter(d, v), t, .45)
    elif ty == 'hatch': add(FX, hatchs(d, v), t, .45)
    elif ty == 'slap': add(FX, slap(), t, .9)
    elif ty == 'slide': add(FX, slide(d), t, .6, -.2)
    elif ty == 'lift': add(FX, lift(d), t, .9, .2)
    elif ty == 'tick': add(FX, tick(v), t, .5, .2)
    elif ty == 'tickdown': add(FX, tickdown(d), t, .4)
    elif ty == 'creak': add(FX, creak(d), t, .6)
    elif ty == 'whoosh': add(FX, lp(sfx.whoosh(.25, .5), 2500), t, .3)
    elif ty == 'stamp': add(FX, rubberstamp(), t, 1.0)
    elif ty == 'cut': add(FX, slide(.12, .5, 1500), t, .25)
# fondo de sala muy bajo
add(FX, norm(lp(sfx.brown(DUR), 400)) * .02, 0, 1.0)
mus, msr = sf.read(os.path.join(HERE, 'out', 'score.wav'))
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
mix = M * 1.0 + FX * .6
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix ok', mix.shape, 'music', rms(M), 'fx', rms(FX * .6))
