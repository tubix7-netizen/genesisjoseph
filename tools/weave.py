# 천의 결: Poly Haven(CC0) 높이 그림 → 이음매 없는 256칸 넉 장(아마포, 양털, 가죽, 삼베)을 한 장에
# 쓰는 법: 원본 <이름>_Displacement.jpg(1k) 넉 장이 있는 폴더에서 python3 weave.py <weave.webp 자리>
import numpy as np,sys
from PIL import Image,ImageFilter
S=512;B=96
def tile(f,hp,x0=200,y0=200,con=.2,inv=1):
    a=np.asarray(Image.open(f).convert('L'),float)/255
    a=np.tile(a,(2,2))
    lo=np.asarray(Image.fromarray((np.clip(a,0,1)*65535/65535*255).astype('uint8')).filter(ImageFilter.GaussianBlur(hp)),float)/255
    a=a-lo
    c=a[y0:y0+S+B,x0:x0+S+B].copy()
    w=np.linspace(0,1,B)
    w=w*w*(3-2*w)
    o=c[:S,:S].copy()
    o[:,:B]=c[:S,S:S+B]*(1-w)+c[:S,:B]*w
    c2=a[y0+S:y0+S+B,x0:x0+S+B]; r=c2[:,:S].copy(); r[:,:B]=c2[:,S:S+B]*(1-w)+c2[:,:B]*w
    o[:B]=r*(1-w[:,None])+o[:B]*w[:,None]
    im=np.asarray(Image.fromarray(o.astype("float32")).resize((256,256),Image.BOX),float)
    im=(im-im.mean())/im.std()
    im=np.tanh(im*.8)   # 물감처럼: 튀는 점을 누르고 결만 남긴다
    return np.clip(.5+im*.36,0,1)
t=[tile('rough_linen_Displacement.jpg',40),tile('knitted_fleece_Displacement.jpg',26),tile('brown_leather_Displacement.jpg',16),tile('hessian_230_Displacement.jpg',40)]
o=np.vstack([np.hstack(t[:2]),np.hstack(t[2:])])
im=Image.fromarray((o*255).astype('uint8'))
im.save(sys.argv[1],quality=62,method=6)
