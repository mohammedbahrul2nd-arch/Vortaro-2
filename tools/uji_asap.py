#!/usr/bin/env python3
"""Uji asap browser: buka HTML tunggal, jelajahi semua tab, jawab 5 kartu; gagal bila ada layar «gagal dimuat» / error.
   python3 tools/uji_asap.py berkas.html   (butuh playwright; rakit.py melewatinya bila tidak ada)"""
import sys,os,asyncio
try:from playwright.async_api import async_playwright
except ImportError:print('~ uji asap dilewati (playwright tidak ada)');sys.exit(0)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':360,'height':740});err=[]
        pg.on('pageerror',lambda e:err.append(str(e)[:200]))
        async def cek(di):
            await pg.wait_for_timeout(250)
            t=await pg.inner_text('body')
            if 'gagal dimuat' in t or err:print('GAGAL di',di,err[:3],t[:300] if 'gagal dimuat' in t else '');sys.exit(1)
        await pg.goto('file://'+os.path.abspath(sys.argv[1]))
        await pg.wait_for_function("typeof render=='function'&&!document.querySelector('.skl')",timeout=90000);await cek('buka')
        await pg.locator('.lks [data-cd=lklewat]').click()
        if await pg.locator('.vrob >> text=Lewati').count():await pg.locator('.vrob >> text=Lewati').click()
        if await pg.locator('.vrob').count():
            for t in ('[data-ob=ko]','[data-ob=ja]','.pri','[data-ob="l:ja:N4"]','.pri'):await pg.locator('.vrob >> '+t).click()
            ff=await pg.evaluate("S.o.ff.join()+'|'+S.o.gff.join()")
            if ff!='ko:TOPIK 1,ja:N5,ja:N4|ko:A0,ko:TOPIK 1,ja:A0,ja:N5,ja:N4':print('GAGAL pilihan bahasa+level sambutan:',ff);sys.exit(1)
            for t in ('text=Kembali','text=Kembali'):await pg.locator('.vrob >> '+t).click()
        for t in ('text=Pilih semua bahasa','.pri','text=/^Semua level$/','.pri'):
            if await pg.locator('.vrob').count():await pg.locator('.vrob >> '+t).click()
        if await pg.locator('.vrob >> text=Biasa').count():await pg.locator('.vrob >> text=Biasa').click()
        for t in ('[data-ob=ko]','[data-ob=ru]','[data-ob=ar]','.pri'):
            if await pg.locator('.vrob:not(.out)').count():await pg.locator('.vrob >> '+t).click()
        await pg.wait_for_timeout(500)
        if await pg.locator('.vrob').count():print('GAGAL sambutan tidak tertutup');sys.exit(1)
        # 9.2.0: pemula Jepang/Korea langsung masuk pelajaran A0; tutup lalu lanjut
        await pg.wait_for_timeout(300)
        if await pg.locator('.hrm').count():
            if not await pg.locator('.hrm >> text=Mulai pelajaran 1').count():print('GAGAL pelajaran A0 tidak siap');sys.exit(1)
            await pg.locator('.hrm [data-hr=tutup]').first.click()
        # jalur lain ke pemilih bahasa: data kosong tapi sambutan pernah ditutup, dan «Ubah» di Beranda
        r=await pg.evaluate("""()=>{const a=document.querySelectorAll('.vrob').length;delete S.o.onb;S.o.ff=[];S.o.gff=[];try{localStorage.setItem('vr_onb','1')}catch(e){}onbCheck();const q=s=>document.querySelector('.vrob '+s);q('[data-ob=ko]').click();q('[data-ob=ja]').click();const n=document.querySelectorAll('.vrobu.on').length;document.querySelector('.vrob').remove();vrobBuka('ubah');const m=!!q('.vrobu');document.querySelector('.vrob').remove();S.o.onb=1;save();return[a,n,m]}""")
        if r!=[0,2,True]:print('GAGAL pemilih bahasa jalur lain:',r);sys.exit(1)
        klik="s=>{scrollTo(0,0);const e=document.querySelector(s);if(!e)throw new Error('tidak ada '+s);e.click()}"
        for t in ('hm','gr','list','lib','stats','set','gm','fc'):
            await pg.evaluate('t=>vrTab(t)',t);await cek('tab '+t)
        for i in range(5):
            await pg.get_by_role('button',name='Tampilkan jawaban').click(timeout=10000);await cek('jawaban %d'%i)
            await pg.evaluate("()=>[...document.querySelectorAll('#v button')].find(e=>/^Baik/.test(e.innerText.trim())).click()");await cek('nilai %d'%i)
        await b.close();print('uji asap browser lulus')
asyncio.run(main())
