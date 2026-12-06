#!/usr/bin/env python3
"""Muzik latar lembut & emosi (disintesis sendiri, bebas hak cipta) untuk video konten 10s.

Guna:  python3 muzik-lembut.py keluaran.wav [saat] [saat_kilauan]
Gaya:  piano lembut ~76 BPM, kord F–Dm–Bb–C, pad hangat, kilauan loceng pada babak photobook (5.5s).
"""
import sys
import wave
from pathlib import Path

import numpy as np

KADAR = 44100
SAAT = float(sys.argv[2]) if len(sys.argv) > 2 else 10.0
KELUAR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("muzik.wav")
BEAT = 60 / 76
KILAU = float(sys.argv[3]) if len(sys.argv) > 3 else 5.5  # saat kilauan loceng (babak jenama)

n = int(SAAT * KADAR)
kiri = np.zeros(n)
kanan = np.zeros(n)


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def tambah(isyarat: np.ndarray, mula: float, pan: float = 0.0) -> None:
    i = int(mula * KADAR)
    if i >= n:
        return
    s = isyarat[: n - i]
    kiri[i : i + len(s)] += s * (1 - pan) / 2
    kanan[i : i + len(s)] += s * (1 + pan) / 2


def piano(midi: float, panjang: float, kuat: float) -> np.ndarray:
    t = np.arange(int(panjang * KADAR)) / KADAR
    f = hz(midi)
    nada = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 for k in range(1, 6))
    sampul = np.exp(-t * 2.6) * np.minimum(1, t / 0.008)
    return nada * sampul * kuat


def pad(midis: list[int], panjang: float) -> np.ndarray:
    t = np.arange(int(panjang * KADAR)) / KADAR
    nada = sum(np.sin(2 * np.pi * hz(m) * t + 0.3 * np.sin(2 * np.pi * 0.4 * t)) for m in midis)
    sampul = np.minimum(1, t / 0.8) * np.minimum(1, (panjang - t) / 0.8)
    return nada * sampul * 0.05


def loceng(midi: float, panjang: float) -> np.ndarray:
    t = np.arange(int(panjang * KADAR)) / KADAR
    f = hz(midi)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3.5) * 0.12


KORD = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]]  # F, Dm, Bb, C
panjang_kord = BEAT * 4
for b in range(int(SAAT / panjang_kord) + 1):
    kord = KORD[b % 4]
    mula = b * panjang_kord
    tambah(pad([m + 12 for m in kord], panjang_kord + 0.6), mula)
    tambah(piano(kord[0] - 12, 3.0, 0.22), mula)
    corak = [0, 1, 2, 1, 2, 1, 0, 2]
    for k, c in enumerate(corak):
        tambah(piano(kord[c] + 12, 1.6, 0.1 + 0.03 * (k % 2 == 0)), mula + k * BEAT / 2, pan=0.3 if k % 2 else -0.3)

# Kilauan masuk photobook (5.5s) dan nada akhir
for k, m in enumerate([77, 81, 84, 89]):
    tambah(loceng(m, 2.0), KILAU + k * 0.09, pan=-0.4 + k * 0.27)
tambah(loceng(84, 2.5), KILAU + 2.9, pan=0.2)

stereo = np.stack([kiri, kanan], axis=1)
t = np.arange(n) / KADAR
stereo *= (np.minimum(1, t / 0.6) * np.minimum(1, (SAAT - t) / 1.2))[:, None]
stereo /= np.max(np.abs(stereo)) + 1e-9
stereo *= 0.8
data = (stereo * 32767).astype(np.int16)
with wave.open(str(KELUAR), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(KADAR)
    w.writeframes(data.tobytes())
print(f"Muzik: {KELUAR} ({SAAT}s)")
