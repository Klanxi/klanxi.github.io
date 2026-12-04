"""Stage 4 Chromium UI smoke/regression test. Requires Python Playwright.
Default: real HTTP navigation and assets from a checkout. --inject is for
restricted runners; it loads the same JS/CSS and assets into a real Chromium DOM
with a storage fixture. Never treat fixture art as visual validation.
"""
import json, pathlib, re, sys, os, threading, functools, http.server
from playwright.sync_api import sync_playwright
p=pathlib.Path(os.environ.get('PLUSH_ROOT',str(pathlib.Path(__file__).resolve().parents[2])))
inject='--inject' in sys.argv
key='plush-house-next-preview-v1'; checks=0; errors=[]; geometry=[]
server=None
if not inject:
 class Handler(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args): pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(p)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/next/index.html?classic=1'
def check(v,m):
 global checks
 assert v,m
 checks+=1
with sync_playwright() as pw:
 args={'headless':True}
 if os.environ.get('CHROMIUM_PATH'): args['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**args)
 ctx=browser.new_context(viewport={'width':1024,'height':768},reduced_motion='no-preference')
 page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 def load(page,stored=None):
  if inject:
   html=(p/'next/index.html').read_text();html=re.sub(r'<script[^>]*></script>','',html);html=re.sub(r'<link[^>]*stylesheet[^>]*>','',html)
   page.set_content(html);page.add_style_tag(content=(p/'next/style.css').read_text())
   page.evaluate("""(stored)=>{const m=new Map(Object.entries(stored||{}));Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}""",stored)
   page.evaluate("""()=>{window.oscStarts=0;const f=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){const n=f.call(this),start=n.start;n.start=function(...a){window.oscStarts++;return start.apply(this,a)};return n}}""")
   for f in ['next/games.js','next/core.js','next/original-assets.js','wardrobe-assets.js','fit-assets-v07.js','animal-audio.js','next/wardrobe.js','next/motion.js','next/voice-pack.js','next/audio.js','next/rooms.js','next/props.js','next/games-ui.js','next/rig.js','next/save.js','next/offline.js','next/app.js']:page.add_script_tag(content=(p/f).read_text())
  else:
   page.add_init_script("""window.oscStarts=0;const f=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){const n=f.call(this),start=n.start;n.start=function(...a){window.oscStarts++;return start.apply(this,a)};return n}""")
   page.goto(url)
  page.wait_for_selector('.pet-target')
 load(page)
 def st():return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
 def room(r):page.locator(f'#nav [data-id="{r}"]').click()
 def group(g):page.locator(f'#objects [data-group="{g}"]').click()
 def tool(id):return page.locator(f'#actions [data-id="{id}"]')
 def pet(i):return page.locator(f'.pet[data-pet="{i}"] .pet-target')
 def act(id,i):
  if st()['active']!=i:pet(i).click()
  tool(id).click()
  targets={'cutFruit':'kitchenPrep','mixFruit':'kitchenPrep','jug':'table','dishes':'table','plant':'gardenPlants','grow':'gardenPlants','harvest':'gardenPlants'}
  if id in targets:group(targets[id])
  elif id not in ['faucet','tubFill','tubDrain','light']:pet(i).click()
 def drag(id,i):
  a=tool(id);a.scroll_into_view_if_needed();r=a.bounding_box();q=pet(i).bounding_box()
  page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down();page.mouse.move(q['x']+q['width']/2,q['y']+q['height']*.52,steps=10);check(page.locator(".pet-target.drop-ready").count()==3,"drag highlights valid pets");page.mouse.up()
 page.locator('#roster').click();page.locator('#dialogBody .choice-grid button').nth(2).click();page.locator('#dialogBody .choice-grid button').nth(10).click();page.locator('#close').click()
 check(st()['party']==[0,2,10],'party');check(page.locator('#objects button').count()==4,'kitchen groups');check(page.locator('#actions button').count()==5,'fridge compact')
 for w,h in [(320,568),(390,844),(768,1024),(820,1180),(1024,768),(1180,820),(1280,800),(1920,1080),(568,320),(844,390)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80)
  g=page.evaluate("""()=>{const r=[...document.querySelectorAll('.pet-target')].map(n=>n.getBoundingClientRect().toJSON()),v=document.querySelector('#viewport'),nav=document.querySelector('#nav').getBoundingClientRect();return {r,scroll:v.scrollWidth>v.clientWidth+1,navBottom:nav.bottom,bodyWidth:document.documentElement.scrollWidth}}""");r=g['r']
  check(len(r)==3,'3 pets');check(r[0]['height']>=185,'no tiny pets on short screens');check(max(x['bottom'] for x in r)-min(x['bottom'] for x in r)<1,'same baseline');check(max(x['height'] for x in r)-min(x['height'] for x in r)<1,'same height');check(all(r[i]['right']<=r[i+1]['left']+.1 for i in range(2)),'nonoverlap');check(g['bodyWidth']<=w+1,'no page horizontal overflow')
  geometry.append({'viewport':f'{w}x{h}','height':round(r[0]['height'],1),'stage_scroll':g['scroll'],'navBottom':round(g['navBottom'])})
  if os.environ.get('PLUSH_SCREENSHOTS'):
   dest=pathlib.Path(os.environ['PLUSH_SCREENSHOTS']);dest.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(dest/f'{w}x{h}.png'),full_page=True)
 page.set_viewport_size({'width':1024,'height':768});page.wait_for_timeout(100)
 page.locator('#wardrobe').click();page.locator('#dialogBody .choice-grid button').nth(2).click();page.locator('#dialogBody .fit-controls button').nth(1).click();active=st()['active'];check(st()['styles'][active]['shirtFit'][2]==1,'individual wardrobe correction');page.locator('#dialogBody .fit-controls button').nth(2).click();check(st()['styles'][active]['shirtFit'][2]==0,'wardrobe correction reset');page.locator('#dialogBody .choice-grid button').first.click();page.locator('#close').click()
 before=st()['stats'];drag('apple',2);check(st()['stats'][2][0]==before[2][0]+10,'native drag apple');check(st()['stats'][0][0]==before[0][0],'pet independence');check(page.locator('.pet[data-pet="2"] .room-fx .fx-prop').count()==1,'pet-specific fx');check(page.locator('.drag-ghost').count()==0,'ghost cleared');page.wait_for_function('oscStarts>0');check(page.evaluate('oscStarts')>0,'actual WebAudio start')
 group('kitchenPrep');act('fruitBowl',0);check(st()['prep'][0]==0,'cannot serve');check(page.locator('.pet[data-pet="0"] .room-fx').count()==0,'no denied FX');act('cutFruit',0);check(st()['prep'][0]==1,'cut');act('mixFruit',0);check(st()['prep'][0]==2,'mix');check(st()['prep'][2]==0,'separate prep');act('fruitBowl',0);check(st()['prep'][0]==0 and st()['stats'][0][0]==78,'serve');group('table');act('cup',10);check(st()['stats'][10][0]==60,'empty cup');act('jug',10);check(st()['cups'][10] and not st()['cups'][0],'pour');act('cup',10);check(not st()['cups'][10] and st()['stats'][10][0]==68,'drink')
 room('bath');check(page.locator('.pet-tub:visible').count()==1,'active pet immediately in tub');check(page.locator('#actions button').count()>=12,'all bath actions available');tool('tubFill').click();check(st()['bathLevel']==3,'fill');tool('faucet').click();check(st()['tap'],'direct faucet');act('water',2);check(st()['care'][2]['wet'],'wet');act('shampoo',2);act('sponge',2);check(st()['care'][2]['foam']==2,'foam state');check(page.locator('.pet[data-pet="2"] .foam').count()==6,'foam display');act('shower',2);check(st()['care'][2]['washed'],'rinsed');act('hairdryer',2);check(not st()['care'][2]['wet'],'dry');check(not st()['care'][0]['wet'],'other pet dry');act('comb',2);room('sleep');check(not st()['tap'],'tap off on exit');check(inject or page.locator('#art .scene-backdrop').get_attribute('src')=='bedroom.svg','new bedroom art');check(inject or page.locator('#art .scene-backdrop').evaluate('(im)=>im.decode().then(()=>im.naturalWidth>0)'),'bedroom art loaded');check(page.locator('.pet-target > .pet-bed:visible').count()==3,'three independent beds');check(page.locator('.pet-layers .pet-bed').count()==0,'beds outside outfits');check(page.locator('.bed-front:visible').count()==0,'awake paws unobstructed');act('bedStyle',10);check(st()['beds'][10]==1 and st()['beds'][0]==0,'bed style independent');act('cover',10);check(not st()['care'][10]['asleep'],'cover no automatic sleep');act('bed',10);act('cover',10);check(st()['care'][10]['asleep'],'bed');check(page.locator('.pet[data-pet="10"] .bed-front').is_visible(),'sleep front rail');check(page.locator('.pet[data-pet="10"] .bed-cover').is_visible(),'separate blanket');group('night');tool('light').click();check(st()['dark'],'direct scene nightlight');check(inject or page.locator('#art .scene-backdrop').get_attribute('src')=='bedroom-night.svg','night backdrop');tool('light').click();check(not st()['dark'],'nightlight tool fallback');check(inject or page.locator('#art .scene-backdrop').get_attribute('src')=='bedroom.svg','day backdrop');act('story',10);check('звёздочка' in page.locator('#feedback').inner_text(),'story');room('food');act('wake',10);check(not st()['care'][10]['asleep'],'wake other room')
 room('garden');group('gardenPlants');tool('plant').click();group('gardenPlants');check(st()['plant']==1,'selected seed');a=tool('grow');a.scroll_into_view_if_needed();r=a.bounding_box();q=page.locator('#objects [data-group="gardenPlants"]').bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down();page.mouse.move(q['x']+q['width']/2,q['y']+q['height']/2,steps=10);page.mouse.up();check(st()['plant']==3,'native drag to garden bed');check(page.locator('.drop-ready,.drag-source,.drag-ghost').count()==0,'object drag cleanup');check(st()['plant']==3,'berries');before=st()['stars'];act('harvest',0);check(st()['plant']==0 and st()['stars']==before+1,'harvest');act('harvest',0);check(st()['stars']==before+1,'no double star')
 room('play');group('musical');check(tool('drum').is_visible(),'music tab opens tools');tool('piano').click();check(page.locator('.mini-key').count()==8,'piano opens');page.locator('#close').click();group('creative');tool('matchGame').click();check(page.locator('#dialog').evaluate('(n)=>n.open'),'match opens');shape=int(page.locator('.game-target').get_attribute('data-shape'));before=st()['stars'];page.locator(f'.game-shape[data-choice="{(shape+1)%3}"]').click();check(st()['stars']==before,'wrong choice');page.locator(f'.game-shape[data-choice="{shape}"]').click();check(st()['stars']==before+1 and st()['games'][0]['wins']==1,'match reward');page.locator('#close').click();tool('draw').click();cv=page.locator('canvas');r=cv.bounding_box();page.mouse.move(r['x']+30,r['y']+30);page.mouse.down();page.mouse.move(r['x']+150,r['y']+100,steps=8);page.mouse.up();check(cv.evaluate('(c)=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)'),'canvas native draw');page.get_by_role('button',name='Очистить',exact=True).click();check(cv.evaluate('(c)=>!c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)'),'canvas clear');page.locator('#close').click()
 # Stage 5: real UI mini-games and illustrated tool/furniture assets.
 room('food');check(page.locator('#objects .furniture-picture').count()==4,'four illustrated furniture groups')
 if not inject:
  for rid,asset in [('food','kitchen.svg'),('bath','bathroom.svg'),('play','playroom.svg'),('sleep','bedroom.svg'),('garden','garden.svg')]:
   room(rid);check(page.locator('#art .scene-backdrop').get_attribute('src')==asset,'scene '+rid);check(page.locator('#art .scene-backdrop').evaluate('(im)=>im.decode().then(()=>im.naturalWidth>0)'),'decoded '+rid)
  room('food')
 page.wait_for_function("Array.from(document.querySelectorAll('#objects img,#actions img')).every(i=>i.complete&&i.naturalWidth>0)")
 check(page.locator('#actions .tool-picture').count()==5,'fridge tools illustrated')
 fridge=page.locator('#objects [data-group="fridge"] img');opened=fridge.get_attribute('src')
 group('cupboard');check(fridge.get_attribute('src')!=opened,'fridge visual closes')
 group('fridge');check(fridge.get_attribute('src')==opened,'fridge visual opens')
 room('play');group('creative');tool('gameHub').click();check(page.locator('.mini-menu-item').count()==12,'twelve game modes')
 def menu_game(id):page.locator(f'.mini-menu-item[data-game="{id}"]').click()
 def board(id):return page.evaluate("([id,i,r])=>PlushGames.board(id,i,r)",[id,0,st()['activities'][0][id]['round']])
 def choice(n):page.locator(f'.mini-tile[data-choice="{n}"]').click()
 def back():page.locator('.mini-back').click()
 for id in ['color','shape','count','size','sort','hide','pyramid','puzzle','memory','bubble']:
  menu_game(id);b=board(id);stars=st()['stars']
  if id=='memory':
   for val in set(b['cards']):
    pair=[j for j,v in enumerate(b['cards']) if v==val]
    choice(pair[0]);choice(pair[1])
  elif id=='bubble':
   for j in range(6):choice(j)
  elif id in ['pyramid','puzzle']:
   choice(2);check(st()['activities'][0][id]['step']==0,'wrong sequence rejected')
   for j in range(3):choice(j)
  elif id=='hide':
   wrong=(b['target']+1)%3;choice(wrong);check(page.locator(f'.mini-tile[data-choice="{wrong}"]').is_disabled(),'empty chest disabled');choice(b['target'])
  else:
   choice((b['target']+1)%3);check(st()['stars']==stars,'wrong answer no star');choice(b['target'])
  check(st()['stars']==stars+1 and st()['activities'][0][id]['wins']==1,'one star '+id)
  check(page.locator('.mini-celebrate').count()==1,'celebration '+id)
  check(st()['activities'][2][id]['wins']==0,'friend unchanged '+id)
  back()
 menu_game('piano');check(page.locator('.mini-key').count()==8,'piano keys');n=page.evaluate('oscStarts');page.locator('.mini-key').nth(3).click();page.wait_for_function('n=>oscStarts>n',arg=n);check(page.evaluate('oscStarts')>n,'piano WebAudio note');back()
 menu_game('coloring');check(page.locator('.flower-part').count()==7,'coloring regions');page.locator('.color-swatch').nth(2).click();page.locator('.flower-part').first.click();check(page.locator('.flower-part').first.evaluate("(n)=>!!n.style.backgroundColor"),'painted region');back()
 page.locator('#close').click()
 page.locator('#settings').click();page.get_by_role('button',name='RO',exact=True).click();check(page.locator('html').get_attribute('lang')=='ro','language');check('Jucării' in page.locator('#objects button').first.inner_text(),'room translations');page.get_by_role('button',name='RU',exact=True).click();page.locator('#volume-sound').focus();page.keyboard.press('Home');check(st()['volumes']['sound']==0,'volume saved');check(page.locator('.speaker').first.is_disabled(),'speaker zero disabled');page.locator('#close').click()
 # Stage 6: opt-in face motion and persistence. Image fixtures may have other intrinsic dimensions.
 check(not st()['faceMotion'],'experimental face motion disabled by default')
 page.locator('#settings').click();page.get_by_role('button',name='Экспериментальная мимика',exact=True).click();check(st()['faceMotion'],'face motion toggle saved');page.locator('#close').click()
 check(page.locator('.face-rig').count()==3,'one local rig per pet')
 if not inject:
  page.wait_for_function("document.querySelectorAll('.rig-blink').length===6")
  check(page.locator('.rig-blink').count()==6,'real image eye patches loaded')
 room('sleep');act('bed',0);check(page.locator('.pet[data-pet="0"] .rig-asleep').count()==1,'sleep local face state')
 act('wake',0);check(page.locator('.rig-asleep').count()==0,'wake clears local face state')
 page.locator('#settings').click();page.get_by_role('button',name='Экспериментальная мимика',exact=True).click();page.locator('#close').click()
 check(not st()['faceMotion'] and page.locator('.face-rig').count()==0,'disable removes all face layers')
 before=st();page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));load(page,{key:json.dumps(before)});check({k:v for k,v in st().items() if k not in ('updatedAt','writer')}=={k:v for k,v in before.items() if k not in ('updatedAt','writer')},'state roundtrip in new document');check(not errors,str(errors));browser.close()
if server:server.shutdown()
print(json.dumps({'checks':checks,'errors':errors,'geometry':geometry,'injected':inject},ensure_ascii=False,indent=2))
