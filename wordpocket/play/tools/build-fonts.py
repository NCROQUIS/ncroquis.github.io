"""언어 파일과 화면 문구에 나오는 글자만 담아 wordcards/fonts/를 만들어요.
낱말이나 문구를 바꾸면 다시 실행해요: python3 tools/build-fonts.py <원본 ttf 폴더>
원본(모두 SIL OFL 1.1, github.com/google/fonts/ofl): ko=Jua, latin=Baloo2(700), th=Itim, ja=YuseiMagic, hans=ZCOOLKuaiLe, hant=Huninn"""
import sys,re,json,gzip,base64,pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
root=pathlib.Path(__file__).resolve().parent.parent; src=pathlib.Path(sys.argv[1]); out=root/'wordcards/fonts'
def words(code):
    t=(root/f'wordcards/lang/{code}.js').read_text(encoding='utf-8'); m=re.search(r'="([A-Za-z0-9+/=]+)"',t)
    return gzip.decompress(base64.b64decode(m[1])).decode('utf-8') if m else t
ui=(root/'index.html').read_text(encoding='utf-8').split('<footer hidden>')[0]
ui+=ui.encode('utf-8','ignore').decode('unicode_escape','ignore')
basic=''.join(map(chr,range(32,127)))+'…·×–—‘’“”✓＋'
langs={'ko':['ko'],'latin':['en','id','pt-BR','es-MX','vi','pl','tr','ms','fr','de','es','it'],'th':['th'],'ja':['ja'],'hans':['zh-Hans'],'hant':['zh-Hant']}
for name,codes in langs.items():
    f=TTFont(src/f'{name}.ttf')
    if name=='latin': f=instancer.instantiateVariableFont(f,{'wght':700})
    want=set(basic+ui+''.join(words(c) for c in codes))
    if name=='latin': want|={chr(c) for a,b in((0xa0,0x250),(0x1e00,0x1f00),(0x300,0x330)) for c in range(a,b)}
    if name=='th': want|={chr(c) for c in range(0xe00,0xe60)}
    have=set(f.getBestCmap()); miss=[c for c in want if ord(c)>126 and ord(c) not in have and any(c in words(k) for k in codes)]
    o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.hinting=False
    s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in want]); s.subset(f); f.flavor='woff2'; f.save(out/f'{name}.woff2')
    print(name,(out/f'{name}.woff2').stat().st_size//1024,'KB missing',len(miss),''.join(sorted(miss))[:60])
