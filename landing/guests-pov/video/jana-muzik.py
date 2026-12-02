#!/usr/bin/env python3
"""Jana muzik latar ceria (bebas hak cipta, disintesis sendiri) untuk video penerangan Guest's POV.

Guna:  python3 landing/guests-pov/video/jana-muzik.py [keluaran.wav] [saat]
Gaya:  pop ceria ~100 BPM, kord C–G–Am–F, arpeggio pluck + bass + kick/hi-hat lembut.
"""
import sys
import wave
from pathlib import Path

import numpy as np

KADAR = 44100
BPM = 100
DETIK_BEAT = 60 / BPM
SAAT = float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
KELUAR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("muzik.wav")

n = int(SAAT * KADAR)
kiri = np.zeros(n)
kanan = np.zeros(n)


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def tambah(isyarat: np.ndarray, mula: float, pan: float = 0.0) -> None:
    i = int(mula * KADAR)
    if i >= n:
        return
    j = min(n, i + len(isyarat))
    s = isyarat[: j - i]
    kiri[i:j] += s * (1 - max(0.0, pan))
    kanan[i:j] += s * (1 + min(0.0, pan))


def pluck(midi: float, panjang: float, kuat: float) -> np.ndarray:
    t = np.arange(int(panjang * KADAR)) / KADAR
    f = hz(midi)
    nada = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    sampul = np.exp(-t * 6.5) * np.minimum(1, t * 400)
    return kuat * nada * sampul


def pad(midis: list[int], panjang: float, kuat: float) -> np.ndarray:
    t = np.arange(int(panjang * KADAR)) / KADAR
    nada = sum(np.sin(2 * np.pi * hz(m) * t + k) for k, m in enumerate(midis))
    sampul = np.minimum(1, t / 0.4) * np.minimum(1, (panjang - t) / 0.5)
    return kuat * nada * sampul / len(midis)


def bass(midi: float, panjang: float, kuat: float) -> np.ndarray:
    t = np.arange(int(panjang * KADAR)) / KADAR
    nada = np.sin(2 * np.pi * hz(midi) * t) + 0.2 * np.sin(2 * np.pi * 2 * hz(midi) * t)
    return kuat * nada * np.exp(-t * 3) * np.minimum(1, t * 300)


def kick(kuat: float) -> np.ndarray:
    t = np.arange(int(0.25 * KADAR)) / KADAR
    f = 120 * np.exp(-t * 25) + 45
    return kuat * np.sin(2 * np.pi * np.cumsum(f) / KADAR) * np.exp(-t * 14)


RNG = np.random.default_rng(7)


def hihat(kuat: float) -> np.ndarray:
    t = np.arange(int(0.06 * KADAR)) / KADAR
    bising = RNG.standard_normal(len(t))
    bising = np.diff(np.concatenate([[0], bising]))  # tapis lulus-tinggi ringkas
    return kuat * bising * np.exp(-t * 70)


# C – G – Am – F (akar, triad dalam oktaf 4)
KORD = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
MELODI = [72, 76, 79, 76, 74, 79, 74, 71, 72, 76, 72, 69, 72, 77, 76, 72]  # motif riang

bar = 0
masa = 0.0
DETIK_BAR = 4 * DETIK_BEAT
while masa < SAAT:
    akar, triad = KORD[bar % 4]
    tambah(pad(triad, DETIK_BAR, 0.10), masa)
    for b in range(4):
        tb = masa + b * DETIK_BEAT
        tambah(bass(akar, DETIK_BEAT * 0.95, 0.35 if b % 2 == 0 else 0.22), tb)
        if bar >= 1:  # dram masuk selepas bar pertama
            if b in (0, 2):
                tambah(kick(0.55), tb)
            tambah(hihat(0.07), tb + DETIK_BEAT / 2, pan=0.3)
    for e in range(8):  # arpeggio 1/8
        nota = triad[[0, 1, 2, 1, 0, 2, 1, 2][e]] + 12
        tambah(pluck(nota, 0.45, 0.16), masa + e * DETIK_BEAT / 2, pan=-0.25 if e % 2 else 0.25)
    if bar >= 2:  # melodi masuk selepas 2 bar
        for e in range(4):
            tambah(pluck(MELODI[(bar * 4 + e) % len(MELODI)], 0.7, 0.20), masa + e * DETIK_BEAT)
    bar += 1
    masa += DETIK_BAR

# Fade masuk 0.5s & keluar 2s, normalkan
sampul = np.ones(n)
fi, fo = int(0.5 * KADAR), int(2.0 * KADAR)
sampul[:fi] = np.linspace(0, 1, fi)
sampul[-fo:] = np.linspace(1, 0, fo)
stereo = np.stack([kiri * sampul, kanan * sampul], axis=1)
stereo = np.tanh(stereo * 1.2)  # pemampat lembut
stereo /= np.max(np.abs(stereo)) / 0.8
data = (stereo * 32767).astype("<i2")

with wave.open(str(KELUAR), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(KADAR)
    w.writeframes(data.tobytes())
print(f"Ditulis: {KELUAR} ({SAAT:.0f}s)")
