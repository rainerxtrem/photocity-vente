import sys,os,glob,shutil
from playwright.sync_api import sync_playwright
d=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for n,dur in [("v-tri",11000),("v-vente",10500),("v-liens",9500)]:
        tmp="/tmp/rec_"+n;shutil.rmtree(tmp,True)
        ctx=b.new_context(viewport={"width":1440,"height":900},record_video_dir=tmp,record_video_size={"width":1440,"height":900})
        pg=ctx.new_page();pg.goto("file://"+d+"/"+n+".html");pg.wait_for_timeout(dur)
        pg.screenshot(path=f"{out}/{n}-last.png");ctx.close()
        print(n,glob.glob(tmp+"/*.webm"))
    b.close()
