"""Compare the actual transferable geometry and fallback paths in Chrome."""
from streets import BOOT, QuietHandler, ThreadingHTTPServer, Thread, Path, os, sync_playwright, partial

COMPARE = """async mode=>{
  const D=G.Details, F=G.Fleece, H=G.HeroAsset, A=G.Folk;
  const expect=(val,message)=>{ if(!val)throw Error(mode+' '+message); };
  const wait=async ok=>{
    for(let i=0;i<1000;i++){
      if(ok())return;
      await new Promise(r=>setTimeout(r,10));
    }
    throw Error('preparation timed out');
  };
  let bytes=0;
  const equal=(lhs,rhs,keys)=>{
    for(const k of keys){
      const a=lhs[k],b=rhs[k];
      expect(a.byteLength && a.byteLength===b.byteLength && a.constructor===b.constructor,k+' length');
      const x=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
      const y=new Uint8Array(b.buffer,b.byteOffset,b.byteLength);
      for(let j=0;j<x.length;j++)if(x[j]!==y[j])throw Error(k+' byte '+j);
      bytes+=x.length;
    }
  };
  const ask=(kind,input)=>new Promise((res,rej)=>{
    if(!D.ask(kind,input,res))rej(Error('worker unavailable'));
  });
  await A.load();
  await wait(()=>D.pending===0);
  const threaded=mode==='on';
  expect(D.enabled===threaded,'worker status');
  const levels=[A.hi,A.lo,A.lo2];
  for(const a of levels){
    if(threaded){
      const canvas=document.createElement('canvas');
      canvas.width=256;canvas.height=768;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(a.src.img,0,0,256,768);
      const mask={w:256,h:256,d:ctx.getImageData(0,0,256,768).data};
      const ref=H.crownGeometry(a.src,mask);
      const {d,uv,idx}=a.src;
      const prepared=a.crown||(a.bald && await ask('crown',{d,uv,idx,mask}));
      expect(prepared && ref,'missing head '+a.name);
      equal(prepared,ref,['d','uv','idx']);
    }
    const m=H.shaven(a);
    expect(!!m?.vao && m===H.shaven(a) && !a.preparing && !a.crown,'townsfolk cache');
  }
  if(threaded){
    const people=['jacob','judah','cupbearer','pharaoh','potiphar','levi'];
    for(const id of people){
      const n=G.Game.npc(id);
      expect(n?.d?.look,'missing subject '+id);
      const look=A.lookOf(n),g=A.fit(look);
      const w=await ask('gear',{look,profiles:A.profiles()});
      expect(w.count===g.count,'changed garment density '+id+' '+w.count+' '+g.count);
      if(g.count){
        equal(w,G.weld(g),['verts','ind']);
        expect(w.bs.join()===g.bounds().join(),'garment size');
      }
    }
    for(const far of [false,true]){
      const bed=G.FieldPlants.flowerBed(far);
      const result=await ask('flowers',{far});
      equal(result,G.weld(bed),['verts','ind']);
    }
  }
  const meshes=['sheep','sheep','sheep','goat','wolf','lion','camel','horse'].map((s,i)=>
    G.Game.animalMesh(s,'plain',i===1||i===2?{clip:i}:undefined));
  await wait(()=>!G.Beast.busy());
  if(threaded){
    F.prepare(meshes[0]);F.free(meshes[0]);
    await wait(()=>!D.pending);
    expect(!F.ready(meshes[0]),'disposed mesh reappeared');
  }
  const requests=D.completed.coat;
  for(const m of meshes){
    expect(m.coat,'missing animal coat');
    if(threaded){
      const {sp,d,type,H,f,tack,clip}=m.coat;
      const w=await ask('coat',{sp,d,type,H,clip,tack,nose:G.BEAST_DEF[sp].n,f:{n:f.n,W:f.W,near:f.near}});
      const ref=F.build(m.coat);
      equal(w,ref,['verts','ind']);
      expect(w.uniq===ref.uniq&&w.count===ref.count&&w.cuts.join()===ref.cuts.join(),'detail levels');
    }
    F.prepare(m);F.prepare(m);
    await wait(()=>F.ready(m));
    F.free(m);
    expect(!F.ready(m),'cleanup');
  }
  expect(D.completed.coat-requests===(threaded?meshes.length*2:0),'duplicate request');
  expect(!G.R.gl.getError(),'GL state');
  return {mode,bytes,completed:D.completed};
}"""


def check(page, port, mode):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""const raf0=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>f.name==='loop'?0:raf0(f);""")
    if mode=='unsupported':
        page.add_init_script("""const worker0=window.Worker;
            window.Worker=class extends worker0 {
              constructor(url,...rest) {
                if(String(url).includes('details.js')) throw Error('worker blocked');
                super(url,...rest);
              }
            };""")
    page.route("https://fonts.**",lambda r:r.abort())
    opt='&mw=0' if mode=='off' else ''
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0{opt}')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    page.evaluate(BOOT)
    print(page.evaluate(COMPARE,mode),flush=True)
    assert not errors,errors[:4]


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        for mode in ['on','off','unsupported']:
            page=browser.new_page(service_workers='block')
            check(page,server.server_port,mode)
            page.close()
        browser.close()
        server.shutdown()
