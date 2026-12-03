"""Isolated Chromium face-rig smoke test; does not replace full app/visual QA.
Run: python plush-house/next/tests/rig-browser.test.py
Optional PLUSH_VOICE_PACK points to a generated voice-pack.js.
Optional --fixture uses synthetic same-size raster images (not actual toys).
Requires Python Playwright and Chromium; CHROMIUM_PATH overrides executable.
"""
import json, pathlib, os, sys
from playwright.sync_api import sync_playwright
p=pathlib.Path(__file__).resolve().parents[1]
fixture='--fixture' in sys.argv
checks=0; errors=[]; voice_checked=False
def check(v,m):
 global checks
 assert v,m
 checks+=1
with sync_playwright() as pw:
 args={'headless':True}
 if os.environ.get('CHROMIUM_PATH'):args['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**args)
 page=browser.new_page(viewport={'width':1100,'height':850});page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<button id="speak">Play test clip</button><main id="stage"></main><style>#stage{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.pet{height:200px;display:grid;place-items:center;background:#f5e9ed}.sprite{position:relative;height:180px;transform-origin:50% 100%}.original{width:100%;height:100%;display:block}.face-rig,.pet-layers{position:absolute;inset:0;pointer-events:none}.rig-patch{position:absolute;opacity:0;pointer-events:none}.rig-asleep .rig-blink{opacity:1}.rig-speaking .rig-mouth{opacity:1}</style>')
 for name in ['core.js','rig.js','audio.js','motion.js']:page.add_script_tag(content=(p/name).read_text())
 if not fixture:page.add_script_tag(content=(p/'original-assets.js').read_text())
 pack=pathlib.Path(os.environ.get('PLUSH_VOICE_PACK',str(p/'voice-pack.js')))
 if pack.exists():page.add_script_tag(content=pack.read_text())
 page.evaluate("""async fixture=>{window.F=PlushRig.create();window.S=PlushAudio.create();window.events=[];S.onVoice((i,on)=>{events.push([i,on]);F.voice(i,on)});window.cards=[];for(let i=0;i<13;i++){const [w,h]=PlushCore.sizes[i],p=F.profiles[i];let src;if(fixture){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle='#d9adbd';ctx.fillRect(0,0,w,h);for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=4){ctx.fillStyle=(x+y)%7===0?'#e7c7cf':'#c99aaf';ctx.fillRect(x,y,2,1)}for(const [cx,cy,rx,ry] of p.slice(0,2)){ctx.fillStyle='#453540';ctx.beginPath();ctx.ellipse(cx,cy,rx*.92,ry*.92,0,0,2*Math.PI);ctx.fill()}if(p[2]){const [x,y,rx,ry]=p[2];ctx.fillStyle='#72515f';ctx.beginPath();ctx.ellipse(x,y,rx*.7,ry*.28,0,0,2*Math.PI);ctx.fill()}ctx.fillStyle='#543b50';ctx.font='18px sans-serif';ctx.fillText('TEST '+i,10,h-20);src=c.toDataURL('image/png')}else src=PlushAssets.sprites[i];const card=document.createElement('article');card.className='pet';const sprite=document.createElement('div');sprite.className='sprite';sprite.style.width=(180*w/h)+'px';const im=new Image();im.className='original';im.src=src;await im.decode();const layers=document.createElement('div');layers.className='pet-layers';sprite.append(im,layers);card.append(sprite);document.querySelector('#stage').append(card);cards.push(card);F.attach(card,i);F.sleeping(i,false)}document.querySelector('#speak').onclick=()=>S.voice('Спасибо, что помыл меня!',0,'ru','rinsed:0')}""",fixture)
 check(page.evaluate('F.inspect().ready.length')==13,'all 13 patches ready')
 check(page.locator('.rig-blink').count()==26,'26 eye patches')
 check(page.locator('.rig-mouth').count()==12,'12 muzzle patches')
 for i in range(13):
  check(page.evaluate("""i=>{const card=cards[i],sprite=card.querySelector('.sprite'),r=sprite.getBoundingClientRect();return [...card.querySelectorAll('canvas')].every(c=>{const b=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return b.left>=r.left-.1&&b.right<=r.right+.1&&b.top>=r.top-.1&&b.bottom<=r.bottom+.1&&d.some((v,k)=>k%4===3&&v>0)&&d[3]===0})}""",i),f'patch bounds and alpha {i}')
 page.evaluate('F.attach(cards[0],0);F.attach(cards[0],0)');check(page.locator('.face-rig').count()==13,'no duplicate layers')
 page.evaluate('F.sleeping(2,true)');check(page.locator('.rig-asleep').count()==1,'sleep independent')
 page.evaluate('F.voice(2,true)');check(page.locator('.rig-speaking').count()==0,'asleep does not animate mouth')
 page.evaluate('F.clear();F.sleeping(2,false)');check(page.locator('.rig-asleep').count()==0,'wake')
 if page.evaluate("!!globalThis.PLUSH_VOICE_PACK?.ru?.['rinsed:0']?.[1]"):
  page.locator('#speak').click();page.wait_for_function('S.inspect().voicePlaying===0');check(page.locator('.rig-speaking').count()==1,'actual playback starts mouth');check(page.evaluate('events.at(-1).join(",")')=='0,true','play event')
  page.wait_for_function('S.inspect().voicePlaying===null',timeout=10000);check(page.locator('.rig-speaking').count()==0,'actual ended clears mouth');check(page.evaluate('events.at(-1).join(",")')=='0,false','end event')
  page.locator('#speak').evaluate("(b)=>b.onclick=()=>S.voice('Другой питомец',1,'ru','rinsed:0')");page.locator('#speak').click();page.wait_for_function('S.inspect().voicePlaying===1');check(page.locator('.rig-speaking').count()==1,'second pet speaks');page.evaluate('S.stopPet(0)');check(page.evaluate('S.inspect().voicePlaying===1'),'unrelated pet stop safe');page.evaluate('S.apply({voice:false})');check(page.locator('.rig-speaking').count()==0,'mute clears mouth');voice_checked=True
 page.evaluate('F.voice(1,true);F.detach(1);F.attach(cards[1],1);F.sleeping(1,false)');check(page.locator('.rig-speaking').count()==1,'reattach during speech');page.evaluate('F.clear()');check(page.locator('.rig-speaking').count()==0,'clear')
 page.emulate_media(reduced_motion='reduce');page.evaluate('F.voice(1,true)');check(page.locator('.rig-speaking').count()==0,'reduced motion');page.evaluate('F.clear()');page.emulate_media(reduced_motion='no-preference')
 page.evaluate("PlushMotion.play(cards[0],0,'miniWin')");check(page.evaluate("cards[0].querySelector('.sprite').getAnimations().length")>0,'win motion');page.evaluate('PlushMotion.stop(0)');check(page.evaluate("cards[0].querySelector('.sprite').getAnimations().length")==0,'motion cancelled')
 page.evaluate('for(let i=0;i<13;i++)F.detach(i)');check(page.locator('.face-rig').count()==0,'all layers removed');check(not errors,str(errors));browser.close()
print(json.dumps({'checks':checks,'errors':errors,'asset_mode':'fixture' if fixture else 'original','actual_voice_checked':voice_checked}))
