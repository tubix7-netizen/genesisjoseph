"""Walk the dream islands and verify the old save, album and outdoor reward."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(page,port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    page.route('https://fonts.**',lambda r:r.abort())
    page.goto(f'http://127.0.0.1:{port}/?sw=0&mw=0&post=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    run=page.evaluate
    run(BOOT)
    ready=run("""()=>{
      const g=G.Game,s=g.S(),U=G.UI,N=G.NightGarden,T=G.Trail,D=G.DW;
      Object.assign(window,{g,s,U,N,T,D});
      gotoPoint(140,92);stepFrames(25);
      s.flags.dreamsTold=Object.fromEntries(G.Dreams.list.map(d=>[d.id,1]));
      const group=T.GROUPS.findIndex(q=>q.t==='꿈');
      window.stamp='_g'+group;
      s.flags.trail={album:1,verse:1,shard:1};
      for(const q of T.GROUPS)for(const d of q.list)if(q.t!=='꿈')s.flags.trail[d.id]=1;
      s.flags.dVerse={};s.flags.dShards=[1,1,1,1,1,1,1];
      const progress=()=>T.GROUPS[group].list.map(k=>k.v(s));
      window.progress=progress;
      const why=N.why();
      if(why)throw Error(why);
      window.startIP=s.hero.ip;
      window.ground=[g.P.x,g.P.z];
      N.enter();return progress();
    }""")
    assert ready==[7,0,0],ready
    page.wait_for_function("D.on()&&!D.changing()")
    results=run("""()=>{
      stepFrames(18);N.ensure();
      const get=id=>N.active.find(o=>o.id===id);
      function at(o,z=0){
        gotoPoint(o.x,o.z+z);stepFrames(12);
      }
      function act(id,o=get(id)){
        at(o,id==='lyre'?1.18:1.45);
        if(!g.ctx()?.key?.startsWith('garden:'+id))throw Error(id+' '+g.ctx()?.key);
        g.pressAction();stepFrames(117);
      }
      act('dawn');
      if(N.seen('dawn'))throw Error('premature sunrise');
      act('olive');act('spring');
      for(const q of get('lyre').steps)act('lyre',q);
      at(get('moon'));
      for(const q of get('stars').steps)at(q);
      act('rain');
      const mid=progress();
      act('dawn');
      T.check();
      const raw=g.readSlot('joseph');
      return [mid,progress(),raw.player.x,raw.player.z,N.count(raw),N.seen('dawn',raw),
        !!raw.flags.dream,!!s.flags.trail[stamp],s.hero.ip-startIP,ground];
    }""")
    print('Dream and safe outdoor slot',results,flush=True)
    assert results[:2]==[[7,6,0],[7,6,1]],results
    assert results[4:9]==[6,True,False,False,0],results
    assert all(abs(q-r)<.01 for q,r in zip(results[2:4],results[-1])),results
    run("D.exit(null,true)")
    page.wait_for_function("!D.on()&&!D.changing()")
    run("stepFrames(24)")
    page.wait_for_function("!U.busy()&&!U.cardUp()")
    earned=run("""()=>{
      const s=g.S();
      T.check();T.check();
      const book=document.createElement('div');
      U.extraTabs.find(x=>x.k==='trail').render(book);
      const shown=[...book.querySelectorAll('.trRow.ok b')].filter(el=>/꿈터의|새벽의 섬|꿈 앨범/.test(el.textContent));
      g.save(true);
      const raw=g.readSlot('joseph');
      return [shown.length,!!raw.flags.trail[stamp],raw.hero.ip-startIP,!!raw.flags.dream];
    }""")
    print('One group reward and three rows',earned,flush=True)
    assert earned==[3,True,1,False],earned
    assert not errors,errors[:4]


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        page.set_default_timeout(22000)
        check(page,server.server_port)
        page.close()
        browser.close()
        server.shutdown()
