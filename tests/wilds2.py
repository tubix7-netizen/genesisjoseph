"""The rock city from four chapters (there and back to the same spot and hour), its high road and hidden hall,
and the four discoveries off the road, each played from finding to end through the real button.
"""
from journey import QuietHandler, partial, ThreadingHTTPServer, Thread, Path, os, sync_playwright
from hidden import BOOT
MORE="""()=>{
 window.press=(n=60)=>{g.pressAction();sim(n);let k=0;while(g.cineOn&&k++<40){C.skipAll();sim(6)}return sim(12)};
 window.W2=G.Wilds2;window.A=G.Wilds2.AT;
 window.off=(k,dx,dz)=>[A[k][0]+dx,A[k][1]+dz];
 window.trip=(st,x,z)=>{s().step=st;s().time=13.37;
  if(st==='j_end')s().q.goshen=s().flags.freeIntro=1; // what every real save of the last step holds: without it the epilogue film plays on loading
  g.teleport(x,z,1.2);sim(6);g.CAM.yaw=2.2;
  const S0=s(),a=[P.x,P.y,P.z,P.face,S0.time,S0.day,S0.silver,JSON.stringify(S0.inv)];
  G.FarCity.dream();sim(3);const inside=d.cur();d.leave();const S1=s(),b=[P.x,P.y,P.z,P.face,S1.time,S1.day,S1.silver,JSON.stringify(S1.inv)];
  return [inside,d.cur(),S1.step,a.every((v,i)=>typeof v==='number'?Math.abs(v-b[i])<.06:v===b[i]),Math.abs(g.CAM.yaw-2.2)<.01,a.join()+' > '+b.join()]};
}"""
def check(page,port):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' and 'Failed to load' not in e.text else None)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
        sessionStorage.setItem('genesisRotOk','1')""")
    page.goto(f'http://127.0.0.1:{port}/?sw=0&post=0&mw=0')
    page.wait_for_selector('#eps:not(.wait) [data-start]')
    r=page.evaluate
    def run(code,expected):
        actual=r(code)
        assert actual==expected,(code,actual,expected,r("[d.cur(),g.ctx()?.key,P.x,P.y,P.z,g.cineOn,U.busy(),JSON.stringify(U._bf),s().step,s().flags.w2]"))
    r(BOOT);r(MORE)
    for st,x,z in (('p_wake',172,160),('c2_work',-42,60),('c5_farm',-64,-142),('j_end',-12,-204)):
        t=r(f"trip('{st}',{x},{z})");assert t[:5]==['petra',None,st,True,True],t
    print('PASS the far city and back from four chapters',flush=True)

    # not offered to a prisoner; open to a free man; found on the map by coming near
    run("s().step='c3_days';G.FarCity.open(s())",False)
    run("s().step='f_year1';s().flags.mapKnown={};G.FarCity.rumor(s(),'any').includes('고센 남쪽')",True)
    run("s().time=12;go(62,160);sim(30);[s().flags.mapKnown[G.FarCity.SITES[1].n],G.FarCity.rumor(s(),'any')]",['seen',None])
    run("go(60,164);step([[79,184.2],[80,187.04]])",'ptSeam')

    # the city: the crack in the gorge, the stairs, the boat on the rail and down the other side
    run("use();[d.cur(),!!state().seen]",['petra',False])
    run("step([[3,76],[-4,67],[-5,63.4]])",'pmIn')
    run("press();G.PetraMore.inHall()",True)
    run("step([[30,54]])",'pmBoat')
    run("press();state().boat",1)
    run("step([[28.5,54.5],[30,63.6]])",'pmOut')
    run("press();G.PetraMore.inHall()",False)
    run("step([[-4,59],[4,50],[5,43],[-2,33],[0,24],[0,18],[0,12]]);!!state().seen",True)
    run("step([[-6,3],[-6,-6.5],[-39,-6.5],[-41.5,11],[-45.9,13],[-45.9,-12],[-45.4,-15.4]]);[g.ctx()?.key,P.y>19.4]",['pmBell',True])
    run("press();state().bell",1)
    run("step([[-41.4,-17.6]])",'pmRide')
    run("press();[P.x>38,P.y>19.4,state().dock]",[True,True,1])
    run("step([[45,-16.2]])",'pmSeed')
    run("press();state().seeds",1)
    run("step([[45.9,-13],[45.9,13]]);P.y<4",True)
    run("d.leave();sim();d.cur()",None)
    print('PASS hidden hall, stairs up, bell, sky boat, seeds, stairs down',flush=True)

    # the four places
    run("s().step='j_end';s().time=12;s().flags.w2={};go(...off('star',12,14));step([off('star',3,4)]);[1,3,6].map((i,n)=>{const a=i*Math.PI*2/7+.3,x=A.star[0]+Math.sin(a)*4.8,z=A.star[1]+Math.cos(a)*4.8;let k=0;while(k++<7&&(s().flags.w2.st||[2,1,3])[n]){g.teleport(x,z,a);sim(4);press(58)}return k<8});!!s().flags.w2.star",True)
    run("go(...off('eagle',6.4,-7.9))",'w2chick')
    run("press(50);P.carry",'eaglet')
    run("step([off('eagle',3.2,-5.2),off('eagle',3.2,3.2),off('eagle',-3.2,3.2),off('eagle',-3.2,-3.2),off('eagle',1.3,-3.2),off('eagle',.9,-.9)])",'w2nest')
    run("press();[s().flags.w2.eagle,P.carry,Math.abs(P.y-W2.eagTop)<.2]",[1,None,True])
    run("step([off('eagle',1.3,-3.2),off('eagle',-3.2,-3.2),off('eagle',-3.2,3.2),off('eagle',3.2,3.2),off('eagle',3.2,-6)]);P.y<W2.eagTop-8",True)
    run("go(...off('boat',-12,-4));step([off('boat',-5.5,-.9)])",'w2rope')
    run("press(80);press(80);press(80);s().flags.w2.rope",3)
    run("step([off('boat',-4.6,1.2),off('boat',-3.4,.6)])",'w2hold')
    run("press();s().flags.w2.boat",1)
    run("s().day+=1;sim(40);g.npc('w2boatman').vis",True)
    run("go(...off('court',0,14));step([off('court',0,4.3)]);[[3.6,3.4,3],[-2.7,-1,3]].forEach(([x,z,n])=>{g.teleport(...off('court',x,z),0);sim(4);while(n--)press(40)});!!s().flags.w2.court",True)
    run("g.teleport(...off('court',-3.2,-3.9),Math.PI);sim(5)",'w2niche')
    run("press();s().flags.w2.niche",1)
    run("g.save(true);g.start('joseph',false);sim(20);const w=s().flags.w2;[w.star,w.eagle,w.boat,w.court,w.niche]",[1,1,1,1,1])
    assert not errors,errors
    print('PASS star stones, eagle rock, leaning boat, court of light; all stay after loading')


if __name__=='__main__':
    handler=partial(QuietHandler,directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--mute-audio'])
        page=b.new_page(viewport={'width':420,'height':751},has_touch=True,is_mobile=True,locale='ko-KR',service_workers='block')
        page.set_default_timeout(60000)
        check(page,server.server_port)
        b.close()
        server.shutdown()
