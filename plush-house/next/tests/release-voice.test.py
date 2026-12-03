"""Stage 9 release overlay smoke test: real offline MP3 playback and content.
Run against the generated candidate via PLUSH_ROOT.
"""
import functools, http.server, json, os, pathlib, threading
from playwright.sync_api import sync_playwright
root=pathlib.Path(os.environ["PLUSH_ROOT"])
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/next/"
checks=0
def check(v,m):
    global checks
    assert v,m
    checks+=1
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        ctx=browser.new_context(viewport={"width":1024,"height":768})
        page=ctx.new_page()
        page.add_init_script("""window.voicePlayed=[];document.addEventListener('playing',e=>{if(e.target instanceof HTMLAudioElement && e.target.src.startsWith('data:audio/mpeg;base64,'))window.voicePlayed.push(e.target.src.length)},true);const Native=window.Audio;window.Audio=function(...args){const a=new Native(...args);a.addEventListener('playing',()=>{if(a.src.startsWith('data:audio/mpeg;base64,'))window.voicePlayed.push(a.src.length)});return a};window.Audio.prototype=Native.prototype;""")
        errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.wait_for_selector(".pet-target")
        page.wait_for_function("navigator.serviceWorker.controller && PlushOffline.status==='ready'",timeout=30000)
        check(page.evaluate("Object.values(PLUSH_VOICE_PACK).flatMap(Object.values).flat().length") == 639,"639 embedded clips")
        ctx.set_offline(True)
        page.reload()
        page.wait_for_selector(".pet-target")
        page.locator("#settings").click()
        for lang,button in [("ru","RU"),("en","EN"),("ro","RO")]:
            page.get_by_role("button",name=button,exact=True).click()
            check(page.locator("html").get_attribute("lang")==lang,"language "+lang)
            # Invoke the actual app's test-voice button with a trusted click.
            voice=page.locator("#voiceStatus")
            test=voice.locator("..").get_by_role("button").last
            before=page.evaluate("voicePlayed.length")
            test.click()
            page.wait_for_function("n=>voicePlayed.length>n",arg=before,timeout=12000)
            check(page.evaluate("voicePlayed.length")>before,"offline speech "+lang)
        check(not errors,str(errors))
        browser.close()
finally:
    server.shutdown()
print(json.dumps({"checks":checks,"status":"pass","environment":"Chromium offline voice playback"}))
