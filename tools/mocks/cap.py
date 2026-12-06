import sys,glob,os
from playwright.sync_api import sync_playwright
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_page(viewport={"width":1440,"height":900},device_scale_factor=1)
    errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+"/*.html")):
        n=os.path.basename(f)[:-5]
        if n.startswith("v-"): continue
        pg.goto("file://"+f); pg.wait_for_timeout(300)
        pg.screenshot(path=f"{out}/{n}.png")
    print(errs)
    b.close()
