"""Stage 7 actual Service Worker + CacheStorage + localStorage smoke test.
Requires Python Playwright Chromium and access to localhost HTTP.
Not executed in restricted runner; run against a real checkout.
"""
import functools, http.server, json, os, pathlib, threading
from playwright.sync_api import sync_playwright

root=pathlib.Path(os.environ.get("PLUSH_ROOT",str(pathlib.Path(__file__).resolve().parents[2])))
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/next/?classic=1"
key="plush-house-next-preview-v1"
checks=0
def check(v,m):
    global checks
    assert v,m
    checks+=1
try:
    with sync_playwright() as pw:
        options={"headless":True}
        if os.environ.get("CHROMIUM_PATH"): options["executable_path"]=os.environ["CHROMIUM_PATH"]
        browser=pw.chromium.launch(**options)
        ctx=browser.new_context(accept_downloads=True)
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.wait_for_selector(".pet-target")
        page.wait_for_function("navigator.serviceWorker.controller && PlushOffline.status === 'ready'",timeout=30000)
        check(page.evaluate("PlushOffline.status")=="ready","worker controls page; cache verified")
        check(page.evaluate("navigator.serviceWorker.controller.scriptURL").endswith("/next/sw.js"),"correct worker")
        page.locator("#nav [data-id='garden']").click()
        page.locator("#objects [data-group='gardenPlants']").click()
        page.locator("#actions [data-id='plant']").click()
        page.locator("#objects [data-group='gardenPlants']").click()
        saved=page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",key)
        check(saved["plant"]==1,"plant saved")
        check(page.evaluate("(k)=>!!localStorage.getItem(k+'-backup')",key),"backup present")
        ctx.set_offline(True)
        page.reload()
        page.wait_for_selector(".pet-target")
        check(page.evaluate("(k)=>JSON.parse(localStorage.getItem(k)).plant",key)==1,"offline reload preserves progress")
        check(page.locator("#nav [data-id='garden']").get_attribute("aria-pressed")=="true","offline room restored")
        page.locator("#objects [data-group='gardenPlants']").click()
        page.locator("#actions [data-id='grow']").click()
        page.locator("#objects [data-group='gardenPlants']").click()
        check(page.evaluate("(k)=>JSON.parse(localStorage.getItem(k)).plant",key)==3,"offline interaction works: one watering makes berries ripe")
        for room in ("food","bath","play","sleep","garden"):
            page.locator(f"#nav [data-id='{room}']").click()
            check(page.locator("#art .scene-backdrop").evaluate("(im)=>im.decode().then(()=>im.naturalWidth>0)"),"offline backdrop "+room)
        page.locator("#settings").click()
        with page.expect_download() as download:
            page.get_by_role("button",name="Скачать прогресс",exact=True).click()
        data=json.loads(download.value.path().read_text())
        check(data["state"]["plant"]==3,"export actual saved progress")
        page.locator("#close").click()
        ctx.set_offline(False)
        other=ctx.new_page()
        other.goto(url)
        other.wait_for_selector(".pet-target")
        other.locator("#nav [data-id='food']").click()
        page.wait_for_function("!document.getElementById('saveWarning').hidden")
        check("другом окне" in page.locator("#saveWarning").inner_text(),"other tab conflict visible")
        check(not errors,str(errors))
        browser.close()
finally:
    server.shutdown()
print(json.dumps({"checks":checks,"status":"pass","environment":"real Chromium HTTP/offline"}))
