#!/usr/bin/env python3
"""מקשיב לכל הקלטה ומשווה להגייה שתוכננה (28/12/2026). מודל שמתמלל עברית להגייה (IPA), לא לאותיות: notmax123/whisper-heb-ipa, בהמרה ל-CTranslate2.
הרצה: python tools/voice/verify.py <תיקיית המודל המומר> [/tmp/voice-made.json]
קובץ שמרחק ההגייה שלו מעל LIMIT נכתב ל-/tmp/voice-bad.json, ואז: make.py <מודל> redo /tmp/voice-bad.json, ושוב verify רק עליהם.
מהיר פי כמה: ארבעה תהליכים במקביל, כל אחד עם חלק מהרשימה: verify.py <מודל> <רשימה> <חלק> <כמה חלקים>. הפלט אז: /tmp/voice-bad-<חלק>.json.
הקשבה בקבוצות של עד 26 שניות, החשודים שוב בקבוצות של 5 עם שכנים אחרים, ומה שעדיין חשוד נבדק לבד."""
import json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SR = 16000; LIMIT = .2
def load(k): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{ROOT}/shared/voice/{k}.mp3', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True, check=True).stdout, 'f4')
def norm(p): return re.sub('[^a-zʁχʃɡ]', '', p.replace('g', 'ɡ').replace('x', 'χ').replace('r', 'ʁ').replace('ʦ', 'ts').replace('ʒ', 'z')).replace('h', '')
def dist(a, b, free=False):
    """מרחק עריכה. free: b ארוך יותר, ומחפשים בתוכו. מחזיר (מרחק, סוף ההתאמה)"""
    P = [0] * (len(b) + 1) if free else list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        C = [i]
        for j, y in enumerate(b, 1): C.append(min(P[j] + 1, C[-1] + 1, P[j - 1] + (x != y)))
        P = C
    return (min(P), P.index(min(P))) if free else (P[-1], len(b))
def main():
    M = WhisperModel(sys.argv[1], device='cpu', compute_type='int8', cpu_threads=1 if len(sys.argv) > 4 else os.cpu_count()); R = json.load(open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/voice-made.json'))
    def hear(x): return norm(''.join(s.text for s in M.transcribe(x, language='he', beam_size=1, temperature=0, condition_on_previous_text=False, without_timestamps=True)[0]))
    pad = np.zeros(int(.7 * SR), 'f4'); sus, group, sec = [], [], 0; items = list(R.items()); done = 0; out = '/tmp/voice-bad.json'
    if len(sys.argv) > 4: items = items[int(sys.argv[3])::int(sys.argv[4])]; out = f'/tmp/voice-bad-{sys.argv[3]}.json'
    def flush():
        nonlocal done
        if not group: return
        h = hear(np.concatenate([y for _, x in group for y in (x, pad)]))
        for k, _ in group:
            w = norm(R[k][1]); d, _ = dist(w, h, True)
            if d > LIMIT * .6 * max(len(w), 4): sus.append(k)
        done += len(group)
        if done % 400 < len(group): print(done, '/', len(items), 'חשודים', len(sus), flush=True)
    for k, _ in items:
        x = load(k)
        if group and sec + len(x) / SR + .7 > 26: flush(); group, sec = [], 0
        group.append((k, x)); sec += len(x) / SR + .7
    flush(); bad = {}; first, sus = sus[::2] + sus[1::2], []
    for i in range(0, len(first), 5): group = [(k, load(k)) for k in first[i:i + 5]]; flush()
    for k in sus:
        h, w = hear(np.concatenate([pad, load(k), pad])), norm(R[k][1]); d = dist(w, h)[0]
        if d > max(LIMIT * len(w), .9): bad[k] = [R[k][0], R[k][1], h, round(d / len(w), 2)]
    json.dump(bad, open(out, 'w'), ensure_ascii=False, indent=0); print('נבדקו', len(items), 'חשודים', len(first), 'אחרי סבב שני', len(sus), 'לא עברו', len(bad))
main()
