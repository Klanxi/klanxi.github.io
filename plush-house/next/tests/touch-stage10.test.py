"""Stage 10 actual Chromium touch gestures, responsive layout and tab takeover."""
import json, pathlib, functools, http.server, threading
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/next/rooms-100.html?classic=1"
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
        page.add_init_script("""window.tapTrace=[];for(const type of ["pointerdown","pointerup","pointercancel","touchstart","touchend","click"])document.addEventListener(type,e=>{window.tapTrace.push({type,target:e.target.closest?.("button")?.dataset.id||e.target.id||e.target.tagName,detail:e.detail,pointer:e.pointerType,x:e.clientX,y:e.clientY});if(window.tapTrace.length>40)window.tapTrace.shift()},true)""")
        page.goto(url)
        page.wait_for_selector(".pet-target")
        def state():return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",key)
        def tool(id):return page.locator(f'#actions [data-id="{id}"]')
        def room(id):
            page.locator(f'#nav [data-id="{id}"]').tap()
            try:
                page.wait_for_function("(id)=>document.querySelector('.room').dataset.room===id",arg=id,timeout=4000)
            except Exception:
                print(json.dumps({"target":id,"actual":state()["room"],"trace":page.evaluate("tapTrace"),"errors":errors},ensure_ascii=False),flush=True)
                raise
        def pet():return page.locator(".pet-target").first
        def drag(a,b):
            a.scroll_into_view_if_needed()
            ra=a.bounding_box();rb=b.bounding_box()
            x,y=ra["x"]+ra["width"]/2,ra["y"]+ra["height"]/2
            tx,ty=rb["x"]+rb["width"]/2,rb["y"]+rb["height"]/2
            session=ctx.new_cdp_session(page)
            def event(t,points):session.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":points})
            event("touchStart",[{"x":x,"y":y,"id":1}])
            for k in range(1,11):event("touchMove",[{"x":x+(tx-x)*k/10,"y":y+(ty-y)*k/10,"id":1}])
            event("touchEnd",[])
            session.detach()
        n=state()["stars"]
        tool("apple").tap()
        check(state()["stars"]==n and tool("apple").get_attribute("aria-pressed")=="true","tap selects without rewarding")
        pet().tap()
        check(state()["stars"]==n+1,"tap applies exactly once")
        drag(tool("banana"),pet())
        check(state()["meals"][0]==2 and state()["stars"]==n+2,"real touch drag")
        n=state()["stars"]
        drag(tool("berry"),page.locator("#roomBadge"))
        check(state()["stars"]==n and page.locator(".drag-ghost").count()==0,"cancel outside")
        room("bath")
        page.locator(".pet-tub:visible").wait_for(timeout=4000)
        check(page.locator(".pet-tub:visible").count()==1,"bath immediate")
        tool("tubFill").tap()
        tool("shampoo").tap();pet().tap()
        check(state()["care"][0]["wet"],"water-backed shampoo")
        tool("shower").tap();pet().tap()
        n=state()["stars"];tool("towel").tap();pet().tap()
        check(not state()["care"][0]["wet"] and state()["stars"]==n+1,"dry once")
        for id in ["food","bath","play","sleep","garden"]:
            room(id)
            check(page.locator("#nav [aria-pressed=true]").get_attribute("data-id")==id,"active room "+id)
            check(page.locator(".room").get_attribute("data-room")==id,"scene "+id)
            check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"no page overflow "+id)
            check(page.locator("#saveWarning").is_hidden(),"no false conflict "+id)
        page.locator('#objects [data-group="gardenPlants"]').tap()
        tool("plant").tap();page.locator('#objects [data-group="gardenPlants"]').tap()
        check(state()["plant"]==1,"seed via tap")
        tool("grow").tap();page.locator('#objects [data-group="gardenPlants"]').tap()
        check(state()["plant"]==3,"one water")
        second=ctx.new_page();second.goto(url);second.wait_for_selector(".pet-target");second.locator('#nav [data-id="food"]').tap()
        page.wait_for_function("!document.getElementById('saveWarning').hidden")
        page.get_by_role("button",name="Продолжить здесь",exact=True).tap()
        check(page.locator("#saveWarning").is_hidden(),"one tap takeover")
        check(not errors,str(errors))
        browser.close()
finally:
    server.shutdown()
print(json.dumps({"checks":checks,"status":"pass","environment":"Chromium CDP touch"}))
