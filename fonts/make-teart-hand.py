# Writes a thin font again with a broad pen: every outline is swept along the pen's edge, then slanted.
import sys,math,pathops
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools import subset
src,out,w,ang,slant,name=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),sys.argv[6]
f=TTFont(src)
s=subset.Subsetter(subset.Options(layout_features=['kern'],notdef_outline=True,hinting=False,name_IDs=['*']));s.populate(unicodes=[*range(0x10D0,0x10F7),32,44,45,46,0x2013]+[*range(48,58)]);s.subset(f)
u=f['head'].unitsPerEm;w*=u/1000;dx,dy=w*math.cos(math.radians(ang)),w*math.sin(math.radians(ang))
gs=f.getGlyphSet();new={}
def flat(rec,n=10):
    cs=[];c=[]
    for op,a in rec:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo': c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a)
            if pts[-1] is None:
                o=pts[:-1];st=((o[-1][0]+o[0][0])/2,(o[-1][1]+o[0][1])/2);c=[st];pts=o+[st]
            p0=c[-1]
            for i,q in enumerate(pts[:-1]):
                e=pts[-1] if i==len(pts)-2 else ((q[0]+pts[i+1][0])/2,(q[1]+pts[i+1][1])/2)
                for k in range(1,n+1):
                    t=k/n;c.append(((1-t)**2*p0[0]+2*t*(1-t)*q[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*q[1]+t*t*e[1]))
                p0=e
        elif op in('closePath','endPath'):
            if len(c)>2: cs.append(c)
            c=[]
    return cs
for g in f.getGlyphOrder():
    p=DecomposingRecordingPen(gs);gs[g].draw(p)
    P=pathops.Path()
    gs[g].draw(P.getPen(glyphSet=gs))
    if w and p.value:
        base=pathops.Path();gs[g].draw(TransformPen(base.getPen(glyphSet=gs),(1,0,0,1,-dx/2,-dy/2)))
        end=pathops.Path();gs[g].draw(TransformPen(end.getPen(glyphSet=gs),(1,0,0,1,dx/2,dy/2)))
        paths=[base,end]
        for c in flat(p.value):
            for a,b in zip(c,c[1:]+c[:1]):
                q=[(a[0]-dx/2,a[1]-dy/2),(b[0]-dx/2,b[1]-dy/2),(b[0]+dx/2,b[1]+dy/2),(a[0]+dx/2,a[1]+dy/2)]
                ar=sum(q[i][0]*q[(i+1)%4][1]-q[(i+1)%4][0]*q[i][1] for i in range(4))
                if abs(ar)<2: continue
                if ar>0:q=q[::-1]
                k=pathops.Path();kp=k.getPen();kp.moveTo(q[0]);[kp.lineTo(z) for z in q[1:]];kp.closePath();paths.append(k)
        P=pathops.Path()
        b=pathops.OpBuilder(fix_winding=True)
        for q in paths:b.add(q,pathops.PathOp.UNION)
        P=b.resolve()
    tp=TTGlyphPen(None);P.draw(TransformPen(Cu2QuPen(tp,1.0,reverse_direction=False),(1,0,math.tan(math.radians(slant)),1,0,0)))
    new[g]=tp.glyph()
for g,x in new.items():
    f['glyf'][g]=x
    adv,_=f['hmtx'][g]
    x.recalcBounds(f['glyf']);f['hmtx'][g]=(int(adv+w*.55*(adv>0)),getattr(x,'xMin',0) or 0)
for t in('fpgm','prep','cvt ','hdmx','VDMX','LTSH','gasp','DSIG'):
    if t in f:del f[t]
for r in f['name'].names:
    if r.nameID in(1,3,4,6,16):r.string=name.replace(' ','') if r.nameID==6 else name
f.flavor='woff2';f.save(out)
