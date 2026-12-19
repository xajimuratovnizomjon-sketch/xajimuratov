import pymupdf, json, re, sys, html, os
sys.path.insert(0,'/tmp/conv'); from toc import TOPICS
OUT=sys.argv[1]  # site dir
D=pymupdf.open('/tmp/pdf/a.pdf')
KEY='ГВАБАГАААГГГВГАБВГББАБАБВБББГА'
TESTS=json.load(open('/tmp/conv/tests.json'))
E=lambda s: html.escape(s, quote=False)
os.makedirs(f'{OUT}/content/audit/img', exist_ok=True)

def inside(b, boxes):
    x0,y0,x1,y1=b
    for t in boxes:
        if x0>=t[0]-3 and y0>=t[1]-3 and x1<=t[2]+3 and y1<=t[3]+3: return True
    return False

def line_html(l):
    out=''
    for s in l["spans"]:
        t=E(s["text"])
        if not t.strip(): out+=t; continue
        if "Bold" in s["font"]: t=f'<b>{t}</b>'
        elif "Italic" in s["font"]: t=f'<i>{t}</i>'
        out+=t
    return out.replace('</b><b>','').replace('</i><i>','')

def join(a,b):
    if not a: return b
    if re.search(r'[-‑]$', re.sub(r'<[^>]+>','',a)) : return a+b
    return a+' '+b

BULLET=re.compile(r'^\s*(?:<[bi]>)?\s*(—|•|◆|–|\d+\)|[а-я]\))\s')
def page_elems(pno, tag, imgc):
    p=D[pno]; H=p.rect.height
    tabs=p.find_tables().tables
    tboxes=[t.bbox for t in tabs]
    els=[]
    for t in tabs:
        rows=t.extract()
        if not rows: continue
        h='<table>'
        for ri,r in enumerate(rows):
            cells=[E(re.sub(r'\s*\n\s*',' ',c or '')) for c in r]
            tg='th' if ri==0 else 'td'
            h+='<tr>'+''.join(f'<{tg}>{c}</{tg}>' for c in cells)+'</tr>'
        els.append((t.bbox[1],'table',h+'</table>'))
    for b in p.get_text("dict")["blocks"]:
        bb=b["bbox"]
        if b["type"]==1:
            if bb[3]-bb[1]<40: continue
            imgc[0]+=1
            fn=f'{tag}-{imgc[0]}.webp'
            pix=p.get_pixmap(clip=pymupdf.Rect(bb), dpi=170)
            from PIL import Image
            im=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
            im.save(f'{OUT}/content/audit/img/{fn}','WEBP',quality=80)
            els.append((bb[1],'img',f'<img src="content/audit/img/{fn}" alt="" loading="lazy">'))
            continue
        if inside(bb,tboxes): continue
        lines=[l for l in b["lines"] if ''.join(s["text"] for s in l["spans"]).strip()]
        if not lines: continue
        sp0=[s for s in lines[0]["spans"] if s["text"].strip()][0]
        txt=''.join(s["text"] for l in lines for s in l["spans"]).strip()
        if sp0["size"]<=9.6 and (bb[1]<60 or bb[3]>H-50): continue  # header/footer
        if re.fullmatch(r'\d{1,3}',txt) and bb[1]>H-80: continue
        allbold=all("Bold" in s["font"] for l in lines for s in l["spans"] if s["text"].strip())
        if allbold and sp0["size"]>=14.5:
            els.append((bb[1],'h',E(txt))); continue
        italic_all=all("Italic" in s["font"] for l in lines for s in l["spans"] if s["text"].strip())
        paras=[]; cur=''; left=min(l["bbox"][0] for l in lines)
        for k,l in enumerate(lines):
            lh=line_html(l).strip()
            indent=l["bbox"][0]-left>12
            if cur and (BULLET.match(lh) or (indent and k>0)):
                paras.append(cur); cur=lh
            else: cur=join(cur,lh)
        paras.append(cur)
        for ph in paras:
            cls='cap' if italic_all and len(txt)<200 else ''
            els.append((bb[1],'p'+(' '+cls if cls else ''),ph))
    els.sort(key=lambda e:e[0])
    return els

def render(pages, tag, stop=None, resume=None):
    out=[]; imgc=[0]; skipping=False
    for pno in pages:
        for y,k,h in page_elems(pno-1, tag, imgc):
            if k=='h':
                if stop and h.startswith(stop): skipping=True
                if resume and h.startswith(resume): skipping=False
            if skipping: continue
            out.append([k,h])
    # merge paragraphs split mid-sentence (within and across pages)
    res=[]
    for k,h in out:
        if res and k==res[-1][0] and k in ('p','p cap'):
            ph=res[-1][1]; prev=re.sub(r'<[^>]+>','',ph).rstrip()
            allb=ph.startswith('<b>') and ph.endswith('</b>')
            if prev and not allb and not re.search(r'[.:;!?]$',prev):
                res[-1][1]=join(ph,h); continue
        res.append([k,h])
    if tag.endswith('-t'):
        i=next((j for j,(k,h) in enumerate(res) if k=='h' and h.startswith('Амалий топшириқлар')),0)
        res=[r for r in res[i:] if not (r[0]=='p cap' and ('Муаллиф' in r[1]))]
    html_=''
    for k,h in res:
        if k=='h': html_+=f'<h3>{h}</h3>\n'
        elif k=='table': html_+=f'<div class="jadval">{h}</div>\n'
        elif k=='img': html_+=f'<figure>{h}</figure>\n'
        elif k=='p cap': html_+=f'<p class="izoh">{h}</p>\n'
        else: html_+=f'<p>{h}</p>\n'
    return html_

def full_img(pno, fn, dpi=130):
    p=D[pno-1]; pix=p.get_pixmap(dpi=dpi)
    from PIL import Image
    im=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
    im.save(f'{OUT}/content/audit/img/{fn}','WEBP',quality=82)
    return f'<img src="content/audit/img/{fn}" alt="" loading="lazy">'

def bpmn_imgs(a,b,nn):
    h=''
    for pno in range(a,b):
        p=D[pno-1]
        title=p.get_text().strip().split('\n')[0]
        for k,im in enumerate(p.get_image_info(xrefs=True)):
            pix=pymupdf.Pixmap(D, im['xref'])
            if pix.n>3 or pix.alpha: pix=pymupdf.Pixmap(pymupdf.csRGB,pix)
            from PIL import Image
            img=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
            if img.width>2000: img=img.resize((2000,int(img.height*2000/img.width)))
            fn=f'{nn}-bpmn-{pno}.webp'
            img.save(f'{OUT}/content/audit/img/{fn}','WEBP',quality=82)
            h+=f'<h4>{E(title.replace("Аудит фани · ",""))}</h4><div class="bpmn-rasm"><img src="content/audit/img/{fn}" alt="" loading="lazy"></div>\n'
    return h

titles={}
for t in TOPICS:
    n=t['n']; nn=f'{n:02d}'
    cover=D[t['cover']-1].get_text().strip().split('\n')
    title=' '.join(cover[2:cover.index('Мавзу таркиби')]).strip() if 'Мавзу таркиби' in cover else cover[2]
    titles[n]=title
    maruza=render(range(t['L']+1,t['T']), f'{nn}-m', stop='Тест топшириқлари', resume='Глоссарий')
    topshiriq=render(range(t['K'],t['I']), f'{nn}-t')
    info=full_img(t['I'], f'{nn}-info.webp')
    bp=bpmn_imgs(t['B'],t['end'],nn)
    test=[{'s':q['s'],'v':[q['o'][k] for k in 'АБВГ'],'t':'АБВГ'.index(KEY[q['n']-1])} for q in TESTS[str(n)]]
    obj={'maruza':maruza,'test':test,'topshiriq':topshiriq,'taqdimot':[],'video':'','infografika':'<div class="info-rasm">'+info+'</div>','bpmn':bp}
    js=f'/* Аудит — {n}-мавзу. Манба: «Аудит фани — ягона ўқув-услубий мажмуа», муаллиф проф. Н.Ш. Хажимуратов */\nwindow.MAZMUN = window.MAZMUN || {{}};\nwindow.MAZMUN["audit-{n}"] = '+json.dumps(obj,ensure_ascii=False)+';\n'
    open(f'{OUT}/content/audit/{nn}.js','w').write(js)
    print(n, title, len(maruza), len(topshiriq), file=sys.stderr)
json.dump(titles, open('/tmp/conv/titles.json','w'), ensure_ascii=False)
