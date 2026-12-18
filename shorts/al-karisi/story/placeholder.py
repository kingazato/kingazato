import re, json
txt = re.sub(r'\[\w+\]\s*', '', open('script.txt').read())
V = set('aeıioöuüAEIİOÖUÜâî')
t, out = 0.15, []
for w in txt.split():
    syl = max(1, sum(ch in V for ch in w)); d = 0.04 + 0.125 * syl
    out.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)}); t += d
    if w.endswith('…'): t += 0.42
    elif re.search(r'[.!?]["”]?$', w): t += 0.3
    elif re.search(r'[,:]$', w): t += 0.12
    else: t += 0.02
json.dump(out, open('words.json', 'w'), ensure_ascii=False); print(len(out), round(t, 2))
