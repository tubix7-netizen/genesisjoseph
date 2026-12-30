"""The ring, materials, actual impacts, gesture cancellation and save compatibility."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(p,port):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e.stack or e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
        let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        window.hz=30;""")
    p.route('https://fonts.**',lambda r:r.abort())
    p.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0&post=1&q=mid')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT.replace('1000/30','1000/hz'))
    keys=run("""()=>{
        const g=G.Game,P=g.P,s=g.S(),h=s.hero,L=G.Lock,C=G.Combat,st=G.Stones,sl=G.Sling,U=G.UI;
        s.q.goshen=1;s.q.c8={five:1,walk:1};s.time=14.2;
        gotoPoint(140,92);stepFrames(22);
        C.giveGear('sling',true);C.giveGear('bow',true);
        h.mode='ranged';h.ranged='sling';
        const refuel=()=>Object.assign(s.inv,{stone:12,flint:4,smooth:5,basalt:3,arrow:11});
        const sim=t=>stepFrames(Math.round(hz*t));
        refuel();g.hold('weapon');
        const moving={mind:C.mind,sense:C.sense};
        C.mind=()=>null;C.sense=()=>0;
        const setup=(sp,sk='auto',distance=8,weapon='sling')=>{
          sl.cancel();P.atk=null;P.atkQ=null;P.stam=100;C.calmT=100;G.Focus.pref=false;G.Focus.off();
          P.dodgeT=0;P.act=null;P.downed=null;P.emote=null;P.knock=null;
          g.critSlow=0;g.worldScale=1;C.hitStop=0;
          h.ranged=weapon;h.mode='ranged';h.stoneSel=sk;refuel();
          g.ENT.wild.length=0;
          const a=window.a=C.spawn(sp,140,92-distance);
          a.face=1.31;a.st='idle';a.t=90;L.target=a;
          U.hud();sim(.412);
          return [a.st,C.armedK(),st.pick(a),st.total(),h.stoneSel];
        };
        const snap=()=>{
          const bytes=photo().length;sl.draw();
          if(bytes<6500||G.R.gl.getError())throw Error("unrenderable");
          const box=slingSight.querySelector('.slScale').getBoundingClientRect();
          const rect=sel=>document.querySelector(sel).getBoundingClientRect();
          const d=rect('.slMoving').width-rect('.slScale').width;
          return [slingSight.dataset.state,slingSight.textContent,+d.toFixed(2),box.x>=0&&box.y>=0&&box.right<=innerWidth&&box.bottom<=innerHeight];
        };
        const wait=()=>{
          for(let j=0;j<hz*4;j++){
            if(!sl.on||sl.on.ready)break;
            stepFrames(1);
          }
          if(!sl.on?.ready)throw Error("no beat "+[a.sp,sl.on?.blocked,sl.on?.t,st.pick(a)]);
          return sl.on.t;
        };
        const strike=()=>{
          const chosen=st.pick(a),was=st.total();sl.start();const start=wait();sl.release();
          const attack=P.atk;
          if(!attack?.head||attack.tg!==a||attack.stone!==chosen||!attack.timed)throw Error('target changed '+a.sp);
          sim(1.54);
          return {sp:a.sp,paid:was-st.total(),stones:chosen,time:start,st:a.st,hp:a.hp,hurt:a.hpMax-a.hp,
            clean:a.cleanHit||false,bad:a.bruise||0};
        };
        const inv=keys=>keys.map(k=>g.inv(k));
        Object.assign(window,{g,s,h,P,st,C,L,sl,U,refuel,setup,sim,wait,strike,moving,snap,inv});
        const names=Object.keys(C.WILD).filter(k=>k!=='sheep'&&k!=='jackalP');
        for(const sp of names){
          const a={sp,d:C.WILD[sp]},k=st.preferred(a);
          if(!k||st.pick(a)!==k||st.fit(a,k).delta!==0)throw Error('no matching stone '+sp);
        }
        return names;
    }""")
    print('profiles',len(keys),flush=True)
    assert len(keys)==37
    assert run("""()=>{
      const a={sp:'boar',d:C.WILD.boar};
      const ok=st.pick(a)==='flint';delete s.inv.flint;
      const backup=st.pick(a)==='smooth';delete s.inv.smooth;
      const weak=st.pick(a)==='stone';delete s.inv.stone;
      const heavy=st.pick(a)==='basalt'&&st.fit(a,'basalt').heavy;
      refuel();
      return ok&&backup&&weak&&heavy;
    }""")
    # A real held pointer, then pull down to cancel. No inventory changes.
    assert run("setup('gazelle').slice(0,3)")==['idle','sling','smooth']
    p.wait_for_function('!a.mesh.wait')
    run("photo()&&true")
    btn=p.locator('#btnAtk').bounding_box()
    x=btn['x']+btn['width']/2
    y=btn['y']+btn['height']/2
    p.mouse.move(x,y)
    p.mouse.down()
    assert run("!slingLesson.hidden&&slingLesson.textContent.includes('가죽과 뼈')")
    wide=run('sim(.38);snap()')
    hit=run('wait();snap()')
    back=run('sim(.82);snap()')
    repeat=run('wait();snap()')
    print('sight',wide,hit,back,repeat,flush=True)
    assert [v[0] for v in [wide,hit,back,repeat]]==['spin','hit','spin','hit']
    assert all(v[3] for v in [wide,hit,back,repeat]) and wide[2]>hit[2]+25 and all(not v[1] for v in [wide,hit,back,repeat])
    p.mouse.move(x,y+60,steps=3)
    assert run("stepFrames(1);snap()[0]")== 'cancel'
    p.mouse.up()
    assert run("sim(.8);!P.atk&&!sl.on&&st.total()===24&&slingSight.hidden")
    p.keyboard.down('f')
    run("sim(.35)")
    p.keyboard.press('Escape')
    p.keyboard.up('f')
    assert run("!sl.on&&!P.atk&&st.total()===24&&!U.busy()")
    for rate in (24,30,60,120):
        data=run("""rate=>{
          hz=rate;
          const out=[];
          for(const sp of ['hare','gazelle','boar','bear']){
            setup(sp);
            out.push(strike());
          }
          return out;
        }""",rate)
        print(rate,[(a['sp'],a['paid'],a['st'],a['hurt'],a['clean']) for a in data],flush=True)
        assert all(a['paid']==1 and a['clean'] and not a['bad'] and a['hurt']>0 and .82<a['time']<.92 for a in data),data
        assert data[0]['st']==data[1]['st']==data[2]['st']=='dead'
    assert run("""()=>{
        hz=30;setup('hare','basalt');sl.start();wait();
        const notice=snap()[1],quiet=slingLesson.hidden;
        sl.cancel();return !notice&&quiet;
    }""")
    loot=run("""()=>{
        const out=[];
        for(const stone of ['stone','basalt','smooth']){
          setup('hare',stone);const hit=strike();
          if(hit.st!=='dead')throw Error('missed');
          const what=['hide','bone','meat','hideScrap'];
          const old=inv(what);
          C.butcher(a);C.butcher(a);
          out.push(inv(what).map((x,i)=>x-old[i]));
        }
        return out;
    }""")
    print('net hides, bones, meat, scraps',loot,flush=True)
    assert loot==[[1,1,1,0],[0,0,1,1],[1,1,1,-1]],loot
    assert run("""()=>{
      setup('gazelle','flint');sl.start();sim(.071);sl.release();
      h.stoneSel='basalt';
      const winding=!P.atk&&!!sl.on?.let;
      sim(.59);
      const tap=!P.atk?.head&&P.atk?.stone==='flint';
      sim(1.5);
      return winding&&tap&&g.inv('flint')===3&&g.inv('basalt')===3;
    }""")
    assert run("""()=>{
      setup('boar','auto',23);
      sl.start();sim(1);const far=sl.on?.blocked;sl.release();
      sim(.45);return !!far&&!P.atk&&st.total()===24;
    }""")
    assert run("""()=>{
      setup('gazelle');sl.start();sim(.38);L.target=null;sim(.4);
      return !P.atk&&!sl.on&&st.total()===24;
    }""")
    # A wall, a submerged target, or a lost lock should not cost a round.
    assert run("""()=>{
      setup('gazelle');
      const col=g.W().addCol({x:P.x,z:P.z-3.95,w:4,d:.57,h:5});
      sl.start();sim(.94);
      const hidden=sl.on?.blocked&&!sl.on.ready;
      sl.release();sim(.48);
      col.on=false;
      if(!hidden||P.atk||st.total()!==24)return false;
      sl.start();a.river={hidden:.75};sl.update(.01);
      const submerged=!!sl.on?.blocked;
      sl.cancel();delete a.river;
      return submerged&&!P.atk&&st.total()===24;
    }""")
    moving=run("""()=>{
      const out=[];
      for (const rate of [24,60]) {
        hz=rate;
        for (const sp of ['hare','gazelle','boar']) {
          setup(sp,'auto',6);a.st='wander';a.tx=P.x+14;a.tz=a.z+.6;
          const before=[a.x,a.z];const hit=strike();
          out.push([sp,Math.hypot(a.x-before[0],a.z-before[1]),hit.hurt,hit.clean]);
        }
      }
      hz=30;return out;
    }""")
    print('moving',moving,flush=True)
    assert all(m[1]>.52 and m[2]>0 and m[3] for m in moving),moving
    bow=run("""()=>{
      gotoPoint(140,92);
      setup('gazelle','auto',7,'bow');sl.start();sim(1.31);snap();
      const aim=!!sl.on?.bow&&slingSight.hidden&&!aimRing.hidden;
      sl.release();sim(1.3);
      return [aim,st.total(),g.inv('arrow'),!a.bruise,G.Journey.scene()];
    }""")
    assert bow==[True,24,10,True,None],bow
    # Touch shortcut is still usable after the first lesson. No help when
    # the selected stone is too heavy, on a hit or when collecting the hide.
    run("setup('hare','basalt');window.callouts=[];const note=U.toast;U.toast=(msg,...t)=>{callouts.push(msg);return note(msg,...t)}")
    p.locator('#btnAtk').tap()
    assert run("sim(.1);!!sl.on?.let&&slingLesson.hidden")
    assert run("sim(1.2);g.inv('basalt')===2&&!sl.on")
    assert run("""()=>{
      setup('hare','basalt');
      const a0=strike();
      C.butcher(a);
      st.cycle();st.cycle();
      s.inv.hideScrap=2;h.stoneSel='flint';
      if(!s.flags.tips.slingRelease || callouts.some(t=>/손상|가죽 조각|어울리|가벼워|고르면|뼈 없음/.test(t)))throw Error(callouts);
      g.save(true);
      const sv=JSON.parse(localStorage.getItem('genesisSave_joseph'));
      return sv.flags.tips.slingRelease===1&&sv.inv.hideScrap===2&&sv.hero.stoneSel==='flint';
    }""")
    run("G.Game.start('joseph',false);stepFrames(4)")
    assert run("""()=>{
      const s=G.Game.S();return !G.UI.firstLesson('slingRelease')&&s.inv.hideScrap===2&&s.hero.stoneSel==='flint';
    }""")
    # Import a legacy slot from before the shared lesson book.
    run("""localStorage.setItem('genesisSave_joseph#3',JSON.stringify({
      step:'p_road',flags:{tips:{climb:1},gd:{jump:1},gest:{hold:2},tipUrn:1}
    }))""")
    # Reopening, even on a new slot, must never bring a dismissed lesson back.
    p.reload()
    p.wait_for_selector('#eps:not(.wait) button')
    run(BOOT)
    assert run("""()=>{
      const U=G.UI;const s=G.Game.S();
      delete s.flags.tips?.slingRelease;
      if(U.firstLesson('slingRelease'))throw Error("sling reminder");
      if(!U.hint('한 번','testGeneric'))throw Error("no hint");
      U.hint(null);
      if(U.hint('같은 조작','testGeneric')||U.help('testGeneric','또','나옴'))return false;
      if(!U.firstLesson('gdrun')||U.firstLesson('run'))return false;
      for(const k of ['jump','gdjump','climb','work/hold','throwPot']){
        if(U.firstLesson(k)||U.help(k,'다시','또')||U.hint('다시',k))throw Error('old slot '+k);
      }
      const before=U.toast,text=[];
      try{
        U.toast=x=>text.push(x);
        U.status('cookBag','빵 ×1','가방에서 먹을 수 있어요');
        U.status('cookBag','죽 ×2','가방에서 먹을 수 있어요');
        if(text[1]!=='죽 ×2'||!text[0]?.includes('가방'))throw Error('repeated lesson '+text);
      }finally{ U.toast=before; }
      G.Game.SET.help='off';
      return !(U.firstLesson('newOff')||U.help('underOff','한 번','읽기')||U.hint('보이지 않음','helpOff'));
    }""")
    pots=run("""()=>{
      const g=G.Game,P=g.P,s=g.S(),L=G.Lock,C=G.Combat,sl=G.Sling;
      G.Cine.play=()=>{};g.SET.help='brief';
      delete s.flags.tips.slingRelease;
      g.SET.prDone=0;
      s.done=false;s.step='p_road';s.q.pr={rescue:'learn'};s.flags.slingOK=1;
      C.giveGear('sling',true);
      s.hero.mode='ranged';s.hero.ranged='sling';
      s.inv.stone=12;g.hold('weapon');gotoPoint(149.2,133.8);
      const out=[];
      for(let i=0;i<3;i++) {
        L.target=null;stepFrames(3);
        if(!slingLesson.hidden||s.flags.tips?.slgHold||s.flags.tips?.weapon)throw Error('extra help while aiming');
        sl.start();
        const a=sl.on?.animal;
        if(!a?.mark || !slingLesson.hidden)throw Error('pot '+[i,a?.sp,s.q.pr.rescue,G.UI.busy(),P.act]);
        stepFrames(30);const timed=sl.on?.ready;sl.release();stepFrames(47);
        out.push([a.id,a.st,timed,s.q.pr.rescue]);
      }
      return out;
    }""")
    print('pottery',pots,flush=True)
    assert len(set(z[0] for z in pots))==3 and all(z[1]=='gone' and z[2] for z in pots) and pots[-1][3]=='search'
    print('PASS touch, loot, restore, one lesson across saves and reload',flush=True)
    assert not errors,errors[:3]

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        browser.new_page()
        p=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        p.set_default_timeout(35000)
        check(p,server.server_port)
        browser.close()
        server.shutdown()
