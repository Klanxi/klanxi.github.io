"""Stage 11 real browser: independent art, tap actions, native touch drag, and offline.
Uses original repository photos, audio and saved game schema.
"""
import json, pathlib, functools, http.server, threading, os
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/next/living-110.html"
key="plush-house-next-preview-v1"
checks=0
def check(v,m):
    global checks
    assert v,m
    checks+=1
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        ctx=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=2)
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.wait_for_selector("#actions button")
        page.wait_for_function("localStorage.getItem('"+key+"')")
        def state():return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",key)
        def tool(id):return page.locator(f'#actions [data-id="{id}"]')
        def item(id):return page.locator(f'#objects .living-item[data-id="{id}"]')
        def group(id):return page.locator(f'#objects [data-group="{id}"]')
        def tap(id):tool(id).tap()
        def room(id):
            page.locator(f'#nav [data-id="{id}"]').tap()
            page.wait_for_function("(id)=>document.querySelector('.room').dataset.room===id",arg=id,timeout=5000)
            check(page.locator("#art .scene-backdrop").evaluate("(im)=>im.decode().then(()=>im.naturalWidth>0 && im.src.startsWith('data:image/webp'))"),id+" background decoded")
            check(page.locator("#objects .living-object img").evaluate_all("async (ims)=>{await Promise.all(ims.map(im=>im.decode()));return ims.every(im=>im.naturalWidth>0)}"),id+" furniture decoded")
            check(page.locator("#actions button").count()<=7,id+" simple actions")
            check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),id+" no horizontal page overflow")
            check(page.locator("#saveWarning").is_hidden(),id+" no false conflict")
            if os.environ.get("PLUSH_SCREENSHOTS"):
                dest=pathlib.Path(os.environ["PLUSH_SCREENSHOTS"]);dest.mkdir(exist_ok=True)
                page.screenshot(path=str(dest/f"living-390-{id}.png"),full_page=True)
        def drag(a,b):
            a.scroll_into_view_if_needed()
            ra=a.bounding_box();rb=b.bounding_box()
            x,y=ra["x"]+ra["width"]/2,ra["y"]+ra["height"]/2
            tx,ty=rb["x"]+rb["width"]/2,rb["y"]+rb["height"]/2
            session=ctx.new_cdp_session(page)
            def event(t,points):session.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":points})
            event("touchStart",[{"x":x,"y":y,"id":1}])
            for k in range(1,13):event("touchMove",[{"x":x+(tx-x)*k/12,"y":y+(ty-y)*k/12,"id":1}])
            event("touchEnd",[])
            session.detach()
        check(page.locator("html").evaluate("(e)=>e.classList.contains('living-house')"),"living enabled")
        check(page.locator("#roomBadge").inner_text().startswith("11.0"),"version")
        check(page.evaluate("Object.values(PlushLivingAssets).reduce((n,r)=>n+Object.keys(r).length,0)") == 60,"60 generated assets")
        group("fridge").tap()
        check(group("fridge").locator("img").evaluate("(im)=>im.src===PlushLivingAssets.food.fridgeOpen"),"fridge opens")
        n=state()["stars"];tap("apple")
        check(state()["meals"][0]==1 and state()["stars"]==n+1,"one tap feed")
        drag(tool("banana"),page.locator(".pet-target").first)
        check(state()["meals"][0]==2 and state()["stars"]==n+2,"touch drag once")
        n=state()["stars"];drag(tool("berry"),page.locator("#roomBadge"))
        check(state()["stars"]==n and page.locator(".drag-ghost").count()==0,"cancel outside")
        room("bath")
        shower=page.locator(".living-shower:visible")
        check(shower.count()==1 and page.locator(".living-rain:visible").count()==0,"dry shower initial")
        shower.tap()
        check(state()["care"][0]["wet"] and page.locator(".living-rain:visible").count()==1,"tap overhead shower runs")
        shower.tap();check(page.locator(".living-rain:visible").count()==0,"shower off")
        tap("shampoo");check(state()["care"][0]["foam"]>0 and page.locator(".foam").count()>0,"soap layer")
        shower.tap();check(state()["care"][0]["foam"]==0 and page.locator(".living-rain:visible").count()==1,"rinse")
        n=state()["stars"];tap("towel")
        check(not state()["care"][0]["wet"] and state()["stars"]==n+1 and page.locator(".living-rain:visible").count()==0,"towel stops water and dries")
        tap("comb");check(state()["care"][0]["wet"]==False,"brush")
        tap("duck");check(page.locator(".living-duck:visible").count()==1,"separate duck")
        room("sleep");tap("bed");check(state()["care"][0]["asleep"] and page.locator(".bed-front:visible").count()==1,"bed")
        tap("cover");check(state()["care"][0]["covered"] and page.locator(".bed-cover:visible").count()==1,"separate blanket")
        tap("light");check(state()["dark"],"night light")
        tap("wake");check(not state()["care"][0]["asleep"] and not state()["dark"] and page.locator(".bed-cover:visible").count()==0,"wake")
        room("play");tap("ball");check(page.locator(".living-ball").count()==1,"rolling ball")
        group("musical").tap();check(page.locator(".mini-key").count()==8,"piano opens")
        page.locator("#close").tap()
        group("creative").tap();check(page.locator(".draw-canvas").count()==1,"drawing opens")
        page.locator("#close").tap();tap("gameHub");check(page.locator("#dialog").evaluate("(d)=>d.open"),"old games hub")
        page.locator("#close").tap()
        room("garden");group("gardenPlants").tap()
        tap("plant");check(state()["plant"]==1,"seed")
        tap("grow");check(state()["plant"]==3,"water")
        n=state()["stars"];tap("harvest");check(state()["plant"]==0 and state()["stars"]==n+1,"harvest")
        room("food")
        page.wait_for_function("navigator.serviceWorker.controller && PlushOffline.status==='ready'",timeout=30000)
        ctx.set_offline(True);page.reload();page.wait_for_selector("#actions button")
        check(page.locator("html").evaluate("(e)=>e.classList.contains('living-house')"),"living offline")
        room("bath");check(page.locator(".living-shower:visible").count()==1,"shower offline")
        tap("shower");check(state()["care"][0]["wet"],"offline bath interaction")
        ctx.set_offline(False)
        page.set_viewport_size({"width":1024,"height":768})
        for id in ["food","bath","play","sleep","garden"]:
            room(id)
        check(not errors,str(errors))
        browser.close()
finally:
    server.shutdown()
print(json.dumps({"checks":checks,"status":"pass","environment":"Chromium touch + offline + generated WebP"}))
