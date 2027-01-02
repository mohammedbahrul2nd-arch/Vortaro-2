"""Romanisasi Arab berharakat. Dipakai pasang_kosakata.py dan gram_baru.py."""
import re
# Romanisasi otomatis (ISO sederhana) dari tulisan berharakat
H = dict(zip('بتثجحخدذرزسشصضطظعغفقكلمنهوي', ['b','t','th','j','ḥ','kh','d','dh','r','z','s','sh','ṣ','ḍ','ṭ','ẓ','ʿ','gh','f','q','k','l','m','n','h','w','y']))
H.update({'ء':'ʾ','أ':'ʾ','إ':'ʾ','ؤ':'ʾ','ئ':'ʾ','آ':'ʾā','ة':'t','ى':'ā','ا':'ā','ـ':'-'})
V = {'\u064e':'a','\u064f':'u','\u0650':'i','\u064b':'an','\u064c':'un','\u064d':'in','\u0652':''}
def kata(w, akhir):
    w = w.replace('\u0650\u0627', '\u0627\u0650')  # kasra sebelum alif wasl (الِاسْم)
    utuh = w; asli = w.rstrip('\u064b\u064c\u064d\u064e\u064f\u0650')
    out = []; i = 0
    al = re.match('^([وبفك]?[\u064e\u0650]?)(?:ا|(?<=ل\u0650))ل(?![\u064b-\u0650])\u0652?(?=.)', w)
    lil = re.match('^ل\u0650ل\u0652?', w)
    pre = ''
    if 'الَّذ' in w: return 'alladhī' if w.endswith('ي') else 'alladhīna'
    if lil: pre = 'lil-'; w = w[lil.end():]
    elif al and len(w) - al.end() > 1:
        pre = ''.join(H.get(c, V.get(c, '')) for c in al.group(1)); pre = (pre + '-' if pre else '') + 'al-'; w = w[al.end():]
    while i < len(w):
        c = w[i]; j = i + 1
        while j < len(w) and w[j] in '\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670': j += 1
        m = w[i+1:j]; i = j
        v = ''.join(V.get(x, '') for x in m)
        prev = out[-1] if out else ''
        if c in 'اى':
            if prev.endswith('an'): continue
            if not out: out.append(v or 'a'); continue
            if prev.endswith('a'): out[-1] = prev[:-1] + 'ā'; continue
            if c == 'ا' and prev == 'ū': continue
            out.append('ā'); continue
        if c == 'و' and not m and prev.endswith('u'): out[-1] = prev[:-1] + 'ū'; continue
        if c == 'ي' and not m and prev.endswith('i'): out[-1] = prev[:-1] + 'ī'; continue
        if c == 'إ' and not v: v = 'i'
        if c == 'ا' and m == '\u0650' and not out: out.append('i'); continue
        k = H.get(c, c)
        if c == 'ة' and (akhir and not v.startswith('a') or not m): k = ''
        if c == 'ة' and akhir: k = ''; v = ''
        if c == 'ة' and not k and prev.endswith('ā'): k = 'h'
        if '\u0651' in m: k = k + k
        if not out and c in 'أإ': k = ''
        out.append(k + v)
    if pre.endswith('al-') and out and w[1:3].count('\u0651'):
        h = out[0][:len(out[0].rstrip('aiuāīū')) // 2]; pre = pre[:-2] + h + '-'; out[0] = out[0][len(h):]
    if pre == 'lil-' and out and w[1:3].count('\u0651'):  # لِلصِّحَّة → liṣ-ṣiḥḥa
        h = out[0][:len(out[0].rstrip('aiuāīū')) // 2]; pre = 'li' + h + '-'; out[0] = out[0][len(h):]
    s = pre + ''.join(out)
    s = re.sub('(?<=a)h$', 'h', s)
    if akhir and re.search('[\u064b-\u0650]\u0651?$', utuh) and not asli.endswith('ة'): s = re.sub('(?<=[^aāiīuū-])(u|i|a|un|in)$', '', s) if len(s) > 3 else s
    return s
def latin(t, verba=False):
    t = t.replace('لِلهِ', 'lillāh')
    t = re.sub(r'(?<![\u0621-\u0670])الله([\u064e\u064f\u0650]?)(?![\u0621-\u0670])', lambda m: 'Allāh' + V.get(m[1], ''), t)
    b = re.split(r'(\s+|\.\.\.|[.،؟!])', t); hasil = []
    for k, x in enumerate(b):
        if not x: continue
        if re.match(r'[\u0621-\u0670]', x):
            sisa = ''.join(b[k+1:]).strip()
            hasil.append(kata(x, not verba and (not sisa or sisa[0] in '.،؟!')))
        else: hasil.append(x.translate(str.maketrans('،؟', ',?')))
    t = ''.join(hasil)
    t = re.sub(r'\bbāl(sh|th|dh|[^aiuāīū])\1', r'bi\1-\1', t); t = re.sub(r'\bbāl(?=[^aiuāīū])', 'bil-', t)  # بِال → bil- / bit-
    t = re.sub(r'\bwabālʾ?(?=[^aiuāīū]|[iau])', 'wabil-', t); t = re.sub(r'\bbā(?=ntiẓ|stimr|khti|ḥti|ʿti|htim|qti|rti)', 'bi-', t)
    t = re.sub(r'ūā\b', 'ū', t)  # alif akhir pada ـوا tidak dibaca
    for a, b in (('hadh(?!dh)', 'hādh'), ('((?:wa)?li|wa)hadhā', r'\1hādhā'), ('((?:wa)?)hakadhā', r'\1hākadhā'), ('dhalik', 'dhālik'), ('lakin', 'lākin')): t = re.sub(r'\b' + a, b, t)
    return t

