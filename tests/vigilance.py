"""In a browser, compare a herd on a bare test patch at fixed distances.

The camera, animals and senses are the game's. This temporarily replaces the
ground under the patch, keeps the wind across it, and supplies a movable wall.
"""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

def check(p,port):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);""")
    p.goto(f'http://127.0.0.1:{port}/?sw=0&post=0')
    p.wait_for_selector('#eps:not(.wait) [data-start]')
    run=p.evaluate
    run(BOOT)
    observations=run("""()=>{
      const g=G.Game,H=G.Habitat,C=G.Combat,V=G.Vitals,P=g.P,W=g.W(),s=g.S();
      g.S().flags.dlcCanaan=1;gotoPoint(205,108);
      const save={near:W.near,heightAt:W.heightAt},old=V.noise;
      const wall=W.addCol({w:7,d:.55,x:0,z:5,a:.27,y0:-1,y1:7});
      let mound=0;
      W.near=()=>[wall];W.heightAt=(x,z)=>Math.max(0,1-Math.abs(5-z))*mound;
      Object.assign(P,{x:0,y:0,z:10,spd:0,crouch:false});
      C.wild().length=0;
      const a=C.spawn('gazelle',0,0),b=C.spawn('gazelle',1,.6),c=C.spawn('gazelle',9,-4);
      const outside=C.spawn('gazelle',18,0),other=C.spawn('deer',2,0);
      const actors=[a,b,c,outside,other];
      const results={};
      for(const e of actors)Object.assign(e,{face:0,st:'idle',alert:0,near:true});
      const probe=(key,n,noise,spd,low=false,block=false,bank=0)=>{
        P.crouch=low;P.spd=spd;V.noise=noise;wall.on=block;mound=bank;
        Object.assign(a,{alert:0,st:'idle',look:0,callT:0,listenT:0,sample:0});
        for(let i=0;i<n;i++)C.sense(a,10,1/60,false);
        results[key]=+a.alert.toFixed(4);
      };
      probe('sidle',100,1.6,.68,true);
      probe('open',100,1.6,1.1);
      probe('wall',100,1.6,1.1,false,true);
      probe('crest',100,1.6,1.1,false,false,3);
      probe('hear',100,31,6,false,true);
      probe('run',100,31,6);
      for(const q of actors)Object.assign(q,{signal:null,alert:0,frightT:0,listenT:0});
      C.panic(a);
      const relay=results.relay=[];
      let nearAt,farAt;
      for(let j=0;j<61;j++){
        for(const e of [b,c,outside,other])H.listen(e,20,1/60,20);
        if(!nearAt&&b.alert>1)nearAt=j;
        if(!farAt&&c.alert>1)farAt=j;
        if(j===0||j===60)relay.push(actors.map(x=>x.alert));
      }
      results.frames=[nearAt,farAt];
      Object.assign(a,{st:'alert',listenT:1,lx:2,lz:0,face:0});
      results.look=[H.look(a,0,1/60),H.look(a,.02,1/60)];
      Object.assign(a,{st:'wander',avoidT:0});
      wall.on=true;wall.x=0;wall.w=1;wall.hw=.5;wall.z=.915;wall.a=0;wall.ca=1;wall.sa=0;
      results.turn=H.steer(a,1/60,1.85,0,[a]);
      results.start=H.stride(a,4.3,0,1/60);
      for(let j=0;j<90;j++)results.pace=H.stride(a,4.3,0,1/60);
      wall.on=false;V.noise=old;Object.assign(W,save);
      return results;
    }""")
    print('herd',observations,flush=True)
    r=observations
    assert r['run']>r['open']>r['sidle']
    assert r['open']>r['wall'] and r['open']>r['crest']
    assert r['wall']<r['hear']<r['run']
    assert r['relay'][0]==[0]*5 and r['relay'][1][3:]==[0,0]
    assert 0<r['frames'][0]<r['frames'][1]<60
    assert 0<r['look'][0]<r['look'][1]<.45
    assert abs(r['turn'])>.3 and 0<r['start']<.6 and r['pace']>4
    assert not errors,errors[:3]

if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport={'width':864,'height':550},locale='ko-KR',service_workers='block')
        check(p,server.server_port)
        browser.close()
        server.shutdown()
