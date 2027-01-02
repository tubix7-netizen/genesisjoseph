"""The way of the fathers: the fire in Goshen, old Jacob and the altar lead into the two older stories.
Walking, the action button and taps on the choices are real. Fades, minigames and the 3D picture are cut short.
Also: a save left while cards were up, a reload in every phase, no input, an old save, the limp and the stone.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright

BOOT="""()=>{
 const g=G.Game,P=g.P,U=G.UI,d=G.DLC,C=G.Cine,i=g.INPUT;
 G.Title.solo=0;g.EP().start.step='p_wake';g.start('joseph',false);
 G.R.render=()=>{};
 U.fade=(mid,end)=>{mid?.();end?.()};U.minigame=(k,o,cb)=>{o.onPress?.();cb(true)};
 const pops=[],pop0=U.pop;U.pop=(...a)=>{pops.push(a[0]);return pop0.apply(U,a)};
 const s=()=>g.S(),state=()=>s().flags.st;
 let t=performance.now();
 const sim=(n=6,x=0,y=0)=>{i.mx=x;i.my=y;while(n-->0)g.frame(t+=1000/30);i.mx=i.my=0;
  if(C.on)C.skipAll();if(!P.rig.bones.every(Number.isFinite))throw Error('pose');return g.ctx()?.key;};
 /* the stick, towards a place */
 const walk=(x,z,near=.4)=>{let k=500;while(k-->0){const a=x-P.x,b=z-P.z,l=Math.hypot(a,b),w=g.CAM.yaw;if(l<near)break;
  const v=Math.min(1,l)/l;sim(1,v*(a*Math.cos(w)-b*Math.sin(w)),v*(b*Math.cos(w)+a*Math.sin(w)));}
  if(k<=0)throw Error('blocked '+[x,z,P.x,P.z,g.ctx()?.key]);return sim(8);};
 /* what the talk offers now: null = still talking (one line on), [] = nobody talks */
 const offers=()=>{sim(3);if(U._bf.narr){U.nextCard();return null;}
  if(dialog.hidden)return [];if(!dChoices.hidden)return [...dChoices.children].map(b=>b.textContent);U.advance();return null;};
 const save=(key,st)=>{d.cur()&&(s().flags.st=st);g.save(true);g.start('dlc_'+key,false);sim(20);return d.cur();};
 const goal=()=>d.defs[d.cur()].target(state());
 Object.assign(window,{g,P,U,d,C,s,state,sim,walk,offers,pops,save,goal,F:G.Fireside});
 const fl=s().flags;s().step='j_end';s().done=true;s().q.goshen=1;fl.freeIntro=1;s().time=15;
 /* as a game before this door left it: one story finished there, one under way in the record alone (v18.60) */
 fl.dlcSt={jacob:{ch:6,done:1,best:70,again:0,rewarded:1},abraham:{v:2,ch:2,ph:2,pc:1,pcGot:['heifer','goat','ram','dove','pigeon']}};fl.dlcJacobDone=1;
  g.save(true);g.start('joseph',false);sim(66); /* (the camp in Goshen stands within two seconds) */
 return [s().step,!!d.fire(),d.ended()];
}"""

def check(page,port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' and 'Failed to load' not in e.text else None)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        sessionStorage.setItem('genesisRotOk','1')""")
    page.set_default_timeout(45000)
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    r=page.evaluate
    def run(code,expected):
        actual=r(code)
        assert actual==expected,(code[:200],actual,expected,r("[d.cur(),g.ctx()?.key,P.x,P.z,state(),U._bf]"))
    def offers():
        for _ in range(160):
            c=r('offers()')
            if c is not None: return c
            page.wait_for_timeout(40)
        raise AssertionError('the talk never ends')
    def pick(text):
        c=offers()
        assert any(text in q for q in c),(text,c)
        page.locator('#dChoices button').filter(has_text=text).first.tap()
        page.wait_for_timeout(70)
        r('sim(4)')
    def sit(hour=15):
        r(f"s().time={hour};(()=>{{const f=d.fire();g.teleport(f.x,f.z+6,3.14);sim(4);walk(f.x,f.z+2.3)}})()")
        assert r("g.ctx().key").startswith('fireside:')
        r("(()=>{g.pressAction();for(let k=0;k<40&&!U.busy();k++)sim(6)})()")
        return offers()
    def leave():
        page.wait_for_function("!dlcExit.hidden")
        page.locator('#dlcExit').dispatch_event('pointerdown')
        pick('이야기에서 나오기')
        run("sim(10);[d.cur(),s().flags.dlcIn]",[None,None])

    run(BOOT,['j_end',True,True])
    # no input at all: nothing opens, he stays where he is, one notice, and the fire is on the map
    here=r("[P.x,P.z]")
    run("sim(300);[d.cur(),U.busy(),pops.filter(x=>x==='조상들의 길').length,!!s().flags.mapKnown['고센 모닥불']]",[None,False,1,True])
    assert r("[P.x,P.z]")==here
    run("sim(200);pops.filter(x=>x==='조상들의 길').length",1)

    # its name on the map is written in one hand (the brush font lacks some letters)
    r("document.fonts.load('20px Journey').then(()=>1)")
    r("(()=>{const q=CanvasRenderingContext2D.prototype,f=q.fillText;window.hand=[];q.fillText=function(t){if(/모닥불/.test(t))hand.push(/Journey/.test(this.font));return f.apply(this,arguments)};const o=d.fire();g.teleport(o.x-34,o.z,0);sim(12)})()")
    page.locator('#minimap').tap()
    page.wait_for_function("(()=>{sim(3);return hand.length})()",timeout=9000)
    run("hand.some(x=>x)",False)
    page.locator('#bmX').tap()
    run("sim(6);U.busy()",False)

    # the fire: four ways at most, the older stories first
    menu=sit()
    assert menu[0]=='조상들의 길 걸어 보기' and len(menu)<=4,menu
    pick('조상들의 길')
    assert offers()==['약속의 별','라헬을 위한 일곱 해','다음에']
    pick('다음에')
    assert offers()==menu
    pick('조상들의 길'); pick('라헬을')
    assert offers()==['처음부터 다시 걷기','다음에']
    pick('다음에'); pick('약속의 별')
    assert offers()==['이어서 걷기','처음부터 다시 걷기','다음에']
    pick('처음부터 다시')
    assert offers()==['처음부터 다시 걷기','그대로 두기']
    pick('그대로 두기'); pick('약속의 별')
    here=r("[P.x,P.z]")
    pick('이어서 걷기')
    run("[d.cur(),state().ch,state().ph,state().pc]",['abraham',2,2,1])
    leave()
    assert max(abs(a-b) for a,b in zip(r("[P.x,P.z]"),here))<.7
    run("const a=s().flags;[a.dlcSt.abraham.ch,!!a.dlcAbrahamDone,F.ring(),g.cineCam||null]",[2,False,None,None])
    print('PASS the fire, the list, an old save, in and out again',flush=True)

    # left while cards were up: the story goes on
    r("d.enter('abraham');sim(6)")
    run("save('abraham',{v:2,ch:1,ph:1,rally:{mamre:1,capt:1,arm:1}});[state().march,!!goal()]",[1,True])
    run("save('abraham',{v:2,ch:1,ph:1,march:0,there:1,rally:{mamre:1,capt:1,arm:1}});[state().ph,!!goal()]",[2,True])
    r("save('abraham',{v:2,renamed:1,ch:5,ph:1,fe:{flour:1,dates:1,mats:1}})")
    page.wait_for_function("U._bf.narr")
    assert offers()==[]
    run("[state().ph,!!goal()]",[2,True])
    # at the foot of the mountain the words are spoken once more, and then the way goes up
    run("save('abraham',{v:2,renamed:1,ch:6,ph:1,saddle:1,wood:1,jr:8});[state().jr,U.busy()]",[8,True])
    assert offers()==[]
    run("[state().ph,state().jr]",[2,8])
    run("save('abraham',{v:2,renamed:1,ch:6,ph:4,done:1,again:1,seen:{0:1,1:1,2:1}});!!goal()",True)
    print('PASS the four dead ends of Abraham',flush=True)

    # a reload in every phase: there is always a way on
    bad=r("""(()=>{const bad=[],at=(key,st)=>{s().flags.st=st;d.loaded(key,s());sim(8);const c=g.ctx();
       if(!goal()&&!c&&!U.busy())bad.push(JSON.stringify(st));if(U.busy()){U.hush();}};
      const A=[[0,0],[0,1],[0,2],[0,3],[0,4],[1,0],[1,1],[1,2],[1,3],[1,4],[2,0],[2,1],[2,2],[3,0],[3,1],[4,0],[5,0],[5,1],[5,2],[6,0],[6,2],[6,3],[6,4]];
      for(const [ch,ph] of A)at('abraham',{v:2,callSeen:1,renamed:ch>2?1:0,ch,ph,got:{}});
      for(let jr=0;jr<9;jr++)at('abraham',{v:2,renamed:1,ch:6,ph:1,saddle:1,wood:1,jr});
      for(let pc=0;pc<4;pc++)at('abraham',{v:2,ch:2,ph:2,pc,pcGot:[]});
      return bad})()""")
    assert not bad,bad
    # the last thicket: the end, and home
    r("save('abraham',{v:2,renamed:1,ch:6,ph:4});state().seen={0:1,1:1}")
    r("(()=>{const t=g.target();g.teleport(t.x+.6,t.z+.6,0);sim(8);g.pressAction();sim(40)})()")
    pick('돌아가기')
    run("sim(10);const b=s().flags;[d.cur(),b.dlcSt.abraham.done,b.dlcSt.abraham.rewarded,b.dlcAbrahamDone,b.dlcJacobDone]",[None,1,1,1,1])
    print('PASS every phase reloads, the end and the way home',flush=True)

    # old Jacob: a request first, then the same list · he spares his right leg
    r("(()=>{const n=g.npc('jacob');s().time=15;g.teleport(n.x+1.2,n.z+1.2,3.9);sim(10)})()")
    run("g.npc('jacob').st.limp",'R')
    r("window.mark0=G.Life.mark;G.Life.mark=id=>id==='jacob'?null:mark0(id);G.Life.talk('jacob');sim(4)")
    assert offers()==['조상들의 길 걸어 보기','다른 이야기를 나눠요','다음에']
    pick('조상들의 길')
    assert offers()==['약속의 별','라헬을 위한 일곱 해','다음에']
    pick('다음에')
    run("[U.busy(),!!g.npc('jacob').talking]",[False,False])
    r("G.Life.mark=mark0")

    # an evening at the fire: the family walks over, a tale is told, and he walks into that night
    r("Math.random=(o=>()=>o()*.5+.1)(Math.random)")
    sit(20)
    page.wait_for_function("(()=>{for(let k=0;k<30&&!F.company().length;k++)sim(6);return F.company().length})()",timeout=40000)
    menu=offers()
    assert menu[0]=='조상들의 길 걸어 보기' and '이야기 나누기' in menu and len(menu)<=4,menu
    pick('이야기 나누기')
    for _ in range(4):
        if any('옛이야기' in q for q in offers()): break
        pick('그만'); pick('이야기 나누기')
    pick('옛이야기'); pick('하늘의 별')
    assert offers()==['걸어 보기','다음에']
    pick('걸어 보기')
    run("[d.cur(),state().ch,state().ph||0,state().done,!!goal()]",['abraham',2,0,1,True])
    run("d.tale('stars')",None)
    leave()
    run("[d.tale('stars'),d.tale('ladder')]",[{'key':'abraham','n':2},None])

    # the altar, and the stone without a name
    r("g.teleport(d.ALTAR.x,d.ALTAR.z+6,3.14);sim(10)")
    run("walk(d.ALTAR.x,d.ALTAR.z+2.2)",'dlcAltar')
    r("g.pressAction();sim(4)")
    assert offers()==['이어서 걷기','처음부터 다시 걷기','조용히 기도하고 돌아서기']
    pick('조용히')
    stone=r("""(()=>{const q=d.STONE,L=()=>{const a=[];g.EP().dyn(a,s(),g,0);return a};g.teleport(q.x-1.6,q.z,1.5);sim(30);
      const a=L(),b=L(),one=q.d&&a.includes(q.d)&&b.includes(q.d),k=g.ctx()?.key||null;g.teleport(q.x-30,q.z+90,0);sim(2);
      const m={x:q.x+.1,z:q.z};g.W().collide(m,.32);
      return [one,Math.hypot(m.x-q.x,m.z-q.z)>.6,k,L().includes(q.d)]})()""")
    assert stone==[True,True,None,False],stone
    # young Jacob does not limp, his body comes by a field of his story, and his years reload too
    r("d.enter('jacob');sim(6)")
    run("[d.cur(),!!P.limp,d.defs.jacob.hero3d&&d.defs.abraham.hero3d]",['jacob',False,True])
    bad=r("""(()=>{const bad=[],at=st=>{U.hush();s().flags.st=st;d.loaded('jacob',s());sim(8);if(!goal()&&!g.ctx()&&!U.busy())bad.push(JSON.stringify(st));};
      for(const ch of [0,1,2,4,5,6])at({ch,stoneOff:ch?1:0,done:ch>5?1:0});
      for(let y=1;y<8;y++)for(let k=0;k<(y===7?1:y===4||y===6||y===1?2:3);k++)at({ch:3,T:{v:2,y,k,n:60,pour:y===1&&k?2:0}});
      return bad})()""")
    assert not bad,bad
    assert not errors,errors
    print('PASS old Jacob, an evening tale, the altar, the stone')


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        try:
            page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
            check(page,server.server_port)
        finally: b.close()
