"""나무결 텍스처 굽기: 게임을 한 번 계산 모드(window.__BAKE)로 열어 시작할 때 그리는 나무결 캔버스를 tex/w<n>.webp로 저장해요.
나무결 값(game.js의 wood·woodFill 호출)을 바꾸면 다시 실행해요.  사용: python3 tools/bake/bake.py  (playwright + 크롬 필요)"""
import asyncio,base64,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':412,'height':854})
    await pg.add_init_script("window.__BAKE=1")
    await pg.goto('file://'+ROOT+'/index.html?lang=en');await pg.wait_for_function("window.__WBAKE&&Object.keys(window.__WBAKE).length>=5",timeout=60000)
    out=await pg.evaluate("Object.fromEntries(Object.entries(window.__WBAKE).map(([k,c])=>[k,c.toDataURL('image/webp',0.9)]))")
    os.makedirs(ROOT+'/tex',exist_ok=True)
    for k,v in out.items():
      d=base64.b64decode(v.split(',',1)[1]);open(f'{ROOT}/tex/{k}.webp','wb').write(d);print(k,len(d)//1024,'KB')
    await b.close()
asyncio.run(main())
