"""Re-bake prototype/maps/*.png after changing the bar's wording or layout.
   pip install playwright pillow && playwright install chromium ; run from the pack folder: python tools/bake.py"""
import base64, http.server, os, threading, functools
from PIL import Image
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8199), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME")); g = b.new_page(); g.goto("http://127.0.0.1:8199/tools/bake.html"); g.wait_for_function("window.bakeAll")
    out = g.evaluate("""async()=>{const r=await bakeAll(),o={};for(const k in r){let s='';const d=r[k].data;for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode(...d.subarray(i,i+32768));o[k]=[r[k].w,r[k].h,btoa(s)]}return o}""")
    for k, (w, hh, d) in out.items(): Image.frombytes("RGBA", (w, hh), base64.b64decode(d)).save(f"{root}/prototype/maps/{k}.png")
    b.close()
