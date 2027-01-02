"""Rujukan level, daftar tag fungsi, dan arah tulisan Arab untuk kartu grammar bahasa baru (dipakai gramdb, gram_blok)."""
import os,re,json
from latin_ar import latin
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUJUK={'ko':'Level: daftar grammar TOPIK I (tingkat {n}).','ru':'Level: standar TORFL A1 (ТЭУ).','tr':'Level: silabus Turki A1 (Maarif Türkçe).',
'tl':'Level: silabus kursus pemula; Tagalog tidak punya ujian CEFR resmi.','pt':'Level: silabus kursus A1 Brasil; Celpe-Bras tidak menguji A1.','ar':'Level: silabus kursus A1 bahasa Arab baku.'}
RUJUK.update({('ko','TOPIK 3'):'Level: pola tingkat menengah TOPIK II. Penjelasan dan kalimat ditulis sendiri; batas tingkat 3 dan 4 adalah perkiraan.',('ko','TOPIK 4'):'Level: pola tingkat menengah TOPIK II. Penjelasan dan kalimat ditulis sendiri; batas tingkat 3 dan 4 adalah perkiraan.',('ko','TOPIK 2'):'Level: pola TOPIK I tingkat 2, dicocokkan ke dua daftar pola ujian (analisis soal TOPIK pemula dan daftar 170 pola TOPIK I).',
('ru','A2'):'Level: standar negara Rusia untuk ujian TORFL tingkat dasar (ТБУ/А2).',('tr','A2'):'Level: program Türkiye Maarif Vakfı, A2.',
('tl','B1'):'Level: pola yang lazim diajarkan di kursus Filipino tingkat menengah. Tagalog tidak punya ujian CEFR resmi; batas levelnya perkiraan.',
('tl','A2'):'Level: silabus kuliah Filipino dasar 2. Tagalog tidak punya ujian CEFR resmi.',('tr','B1'):'Level: pola yang tercantum di buku ajar Turki tingkat B1 (antara lain İstanbul Yabancılar İçin Türkçe). Penjelasan dan kalimat ditulis sendiri.',('ar','B1'):'Level: pola yang lazim di kursus bahasa Arab baku tingkat B1. Batas levelnya perkiraan; penjelasan dan kalimat ditulis sendiri.',('ru','B1'):'Level: pola untuk TORFL tingkat 1 (B1). Batas levelnya perkiraan; penjelasan dan kalimat ditulis sendiri.',('pt','B1'):'Level: pola yang tercantum di silabus dan ujian Portugis tingkat B1 (antara lain CILP B1 dan kursus universitas di Brasil). Penjelasan dan kalimat ditulis sendiri.',('pt','A2'):'Level: Referencial Camões A2 dan silabus ujian CILP A2 (Brasil).',
('ar','A2'):'Level: daftar grammar Cambridge IGCSE Arabic 0544, ujian Arab baku setingkat A2.'})
FN={r[0] for r in json.load(open(os.path.join(R,'docs/database/tag_grammar.json'),encoding='utf8'))['baris']}
AR='[\u0600-\u06ff\u0640]'
def arah(t):
    """Kurung potongan Arab dengan isolat arah agar kalimat campuran Indonesia-Arab tidak teracak."""
    return re.sub(f'{AR}+(?:[ ]{AR}+)*','\u2068\\g<0>\u2069',t)
