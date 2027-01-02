"""People mind their own business: nobody turns or looks at Joseph who merely walks by. One who sits keeps his
seat whatever happens, and only his head answers a bump or a word; one who stands turns round when spoken to.
The belt is bound to the hips and its loose end hangs in one piece, whatever the legs do."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial


def check(page, port):
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type=="error" and "Failed to load" not in m.text else None)
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf0(fn);
      let seed=871;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);""")
    page.route("https://fonts.**", lambda r:r.abort())
    page.goto(f"http://127.0.0.1:{port}/?sw=0&post=0")
    page.wait_for_selector("#eps:not(.wait) [data-start]")
    run=page.evaluate
    run(BOOT)
    out=run("""()=>{
      const g=G.Game,P=g.P,N=g.ENT.npcs,x=139,z=93,B=G.HBI,res={};
      G.UI.help=()=>{};
      const look=Object.values(N).find(n=>n.d.folk&&!n.d.animal&&n.d.look&&!n.d.look.kid).d.look;
      const put=(id,act,dx)=>{const n=g.spawnNPC({id,name:'시험 '+id,x:x+dx,z,face:0,look,act});n.act=act;return N[id];};
      const who={sits:put('mnSit','sitg',0),stands:put('mnStand',null,9),kneads:put('mnWork','kneelRest',18)};
      const base={};for(const k in who)base[k]=who[k].face;
      const eyes=n=>{const m=n.rig.gz;return !!m&&m.on&&Math.hypot(m.x-P.x,m.z-P.z)<.05;};
      const head=n=>{const m=n.rig.world[B.head];return Math.abs(G.angDiff(Math.atan2(m[8],m[10]),Math.atan2(P.x-n.x,P.z-n.z)));};
      const turned=(n,f)=>Math.abs(G.angDiff(f,n.face));
      for(const k in who){
        const n=who[k],r=res[k]={turn:0,looks:0};
        gotoPoint(n.x+2.3,n.z);stepFrames(40);base[k]=n.face;
        // all the way round, two steps off
        for(let i=0;i<60;i++){
          const a=Math.PI/2+i/60*Math.PI*2;P.x=n.x+Math.sin(a)*2.3;P.z=n.z+Math.cos(a)*2.3;stepFrames(3);
          r.turn=Math.max(r.turn,turned(n,base[k]));r.looks+=eyes(n);
        }
        // straight into the back of them
        const at=[n.x,n.z],a=n.face+2.5;g.teleport(n.x+Math.sin(a)*1.9,n.z+Math.cos(a)*1.9,a+Math.PI);g.CAM.yaw=a;g.snapCam();stepFrames(4);
        for(let i=0;i<30&&!r.bump;i++){stepFrames(2,-.9);r.bump=eyes(n);}
        stepFrames(8);r.bumpTurn=turned(n,base[k]);r.aside=Math.hypot(n.x-at[0],n.z-at[1])>.15;
        stepFrames(150);r.after=eyes(n);
        // a word, from the side
        const c=base[k]+1.1;g.teleport(n.x+Math.sin(c)*1.7,n.z+Math.cos(c)*1.7,c+Math.PI);stepFrames(4);
        const f=n.face;g.talkTo(n.d.id);r.low=0;for(let i=0;i<25;i++){stepFrames(2);if(n.rig.world[0][13]-n.y<.7)r.low=Math.max(r.low,turned(n,f));}
        r.talkTurn=turned(n,f);r.head=head(n);r.talking=n.talking;
        G.UI.hush();n.talking=false;stepFrames(40);
      }
      return res;
    }""")
    print("manners", {k:{a:round(b,2) if isinstance(b,float) else b for a,b in v.items()} for k,v in out.items()}, flush=True)
    for k,r in out.items():
        assert r["turn"]<.05 and r["looks"]==0, (k,"stared at a passer-by",r)
        # (whoever stands idle makes half a step of room before it comes to a bump)
        assert (r["bump"] or k=="stands" and r["aside"]) and not r["after"], (k,"a bump",r)
        assert r["talking"] and r["head"]<.6, (k,"did not look at who spoke",r)
    # (one who works on her knees may get up to speak, and turn then)
    for k in ("sits","kneads"):
        assert not out[k]["aside"] and out[k]["bumpTurn"]<.03 and out[k]["low"]<.03, (k,"span round on the seat",out[k])
    assert out["stands"]["talkTurn"]>.5, out["stands"]

    belt=run("""()=>{
      const out=[];
      for(const name of ['joseph','joseph_lo','joseph_lo2']){
        const a=G.HeroAsset.get(name);if(!a||!a.src)continue;
        const {d,uv,img}=a.src,c=document.createElement('canvas');c.width=256;c.height=768;
        const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,256,768);const M=x.getImageData(0,0,256,768).data;
        let band=0,loose=0,legs=0,end=0;
        for(let i=0;i<d.length/11;i++){
          const q=i*11,y=d[q+1],u=Math.min(255,Math.max(0,Math.floor(uv[i*2]*256))),v=Math.min(255,Math.max(0,Math.floor(uv[i*2+1]*256)));
          if(M[((256+v)*256+u)*4+1]<=110||d[q+2]<.05||Math.abs(d[q])>.2)continue;
          const code=d[q+10]<0?-d[q+10]-1:d[q+10],b0=code%32,b1=Math.floor(code/32)%32,w=Math.floor(code/1024)%256/255;
          const leg=([7,9].includes(b0)?1-w:0)+([7,9].includes(b1)?w:0);
          if(y>1.03&&y<1.12){band++;legs=Math.max(legs,leg);}
          if(y>.81&&y<1&&d[q]>-.02&&d[q]<.05){loose++;end=Math.max(end,leg);}
        }
        out.push([name,band,+legs.toFixed(2),loose,+end.toFixed(2)]);
      }
      return out;
    }""")
    print("belt", belt, flush=True)
    assert belt and all(b[1]>40 and b[2]<=.11 and b[4]==0 for b in belt), belt
    assert not errs, errs[:3]


def main():
    root=Path(__file__).resolve().parent.parent
    srv=ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=str(root)))
    Thread(target=srv.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"])
        page=b.new_page(viewport={"width":390,"height":844})
        check(page,srv.server_port)
        b.close()
    srv.shutdown()


if __name__=="__main__":
    main()
    print("Manners: passers-by, bumps, words, seats and the belt passed.")
