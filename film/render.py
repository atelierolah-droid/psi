"""Generate the original 15-second Psi short with Pillow, NumPy and ffmpeg."""
import math, random, wave, subprocess
from pathlib import Path
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE=Path(__file__).parent
W,H,FPS=960,540,24
Q=1/1.324717957244746
C='#f5dfc0'
Y,X=np.mgrid[0:H,0:W].astype('float32')
mono='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
slant='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf'
@lru_cache(None)
def font(p,s):return ImageFont.truetype(p,s)
def text(d,xy,s,n=18,f=mono,fill=C,anchor='mm'):
    d.text(xy,s,font=font(f,n),fill=fill,anchor=anchor)
def clamp(x): return min(1,max(0,x))
def ease(x):
    x=clamp(x);return x*x*(3-2*x)
def mix(a,b,u):return a+(b-a)*u
def bg(center,spread,base,tint):
    x,y=center; f=np.exp(-(((X-x)/spread[0])**2+((Y-y)/spread[1])**2))*0.95
    rgb=np.array(base,dtype='float32')+f[:,:,None]*np.array(tint,dtype='float32')
    return Image.fromarray(np.uint8(rgb))
DAWN=bg((492,244),(390,285),(14,26,28),(100,70,53))
FALL=bg((480,241),(308,215),(14,9,13),(65,31,20))
TIME=bg((476,234),(467,279),(13,15,28),(45,27,42))
DUST=[(r.random()*W,r.random()*H,r.choice([.6,.8,1,1.3,1.8]),r.random()*28) for r in [random.Random(256)] for _ in range(90)]

def particles(d,t,c,scale=1):
    for x,y,b,v in DUST:
        x=(x+v*t*scale)%W; y=(y-.55*v*t*scale)%H
        if 28<y<467:d.ellipse((x-b,y-b,x+b,y+b),fill=c)

def person(d,x,y,s,g,side,reach=(35,6),age=False,fall=0,light=True):
    # Local frontal-facing profile. y is head centre, arms and limbs articulated.
    co=math.cos(fall);si=math.sin(fall)
    def p(v):
        a,b=v;a*=side
        return (x+s*(a*co-b*si),y+s*(a*si+b*co))
    def path(seq,col,width=1):d.line([p(v) for v in seq], fill=col,width=max(1,int(s*width)),joint='curve')
    def shape(seq,col):d.polygon([p(v) for v in seq],fill=col)
    def disc(a,b,r,col):
        u,v=p((a,b)); rr=r*s
        d.ellipse((u-rr,v-rr,u+rr,v+rr),fill=col)
    woman=g=='f'
    skin='#e3a57d' if woman else '#c48865'
    trim='#f7cd99' if light else '#b77f63'
    hair='#d4c3a9' if age else ('#3a1c24' if woman else '#221d24')
    cloth='#ac484d' if woman else '#385d61'
    seam='#f38b75' if woman else '#79a7a4'
    dark='#672c38' if woman else '#223b43'
    if woman: shape([(-11,-15),(-21,-3),(-22,13),(-17,29),(-25,38),(-8,37),(1,25),(6,-13)],hair)
    if fall:
        legs=[((-8,79),(-34,105),(-44,136)),((8,79),(25,105),(17,132))]
    else:legs=[((-7,81),(-11,113),(-13,142)),((7,81),(11,114),(14,142))]
    for j,L in enumerate(legs):
        path(L,dark if j==0 else cloth,8)
        path([L[-1],(L[-1][0]+9,L[-1][1]+1)],'#251c26',7)
    if woman:shape([(-9,18),(9,17),(14,31),(11,49),(11,62),(26,98),(4,102),(-17,100),(-25,95),(-12,63),(-9,44),(-15,33)],cloth)
    else:shape([(-9,17),(7,17),(16,25),(18,54),(13,85),(-16,86),(-19,75),(-17,35),(-16,25)],cloth)
    path([(-13,28),(-10,52),(-11,72),(-18,94 if woman else 82)],dark,2)
    path([(3,22),(11,32),(8,52),(8,70)],seam,1)
    if woman:path([(-20,94),(-4,99),(11,99),(22,96)],seam,1)
    else:path([(1,37),(3,81),(12,83)],seam,1)
    for a,b,width in [((6,12),(5,24),8)]:path([a,b],skin,width)
    shape([(-11,-15),(1,-18),(10,-12),(13,-5),(17,0),(13,3),(13,7),(9,12),(2,15),(-7,10),(-13,4)],skin)
    path([(11,-5),(13,-1),(16,0)],trim,1)
    path([(9,7),(12,6)],'#59332d',1)
    path([(7,-5),(10,-6)],'#402b2c',1)
    disc(9,-5,.9,'#171317')
    if woman:
        shape([(-16,-11),(-11,-17),(-6,-21),(4,-20),(13,-13),(10,-9),(4,-11),(-1,-5),(-6,7),(-8,19),(-14,21),(-20,13)],hair)
        path([(-14,-10),(-11,1),(-13,13),(-19,23)],'#a26455',1)
        disc(-3,6,1.8,'#ffca7e');path([(-3,6),(-3,10)],'#ffca7e')
    else:
        shape([(-14,2),(-17,-8),(-12,-19),(-6,-22),(4,-20),(12,-18),(14,-11),(10,-8),(4,-12),(-2,-9),(-5,2),(-6,8),(-11,9)],hair)
        path([(-13,-12),(-6,-19),(6,-17)],'#86615b',1)
        path([(12,5),(12,9),(8,12),(2,13)],'#92563f',1)
    ex,ey=reach
    elbow=(mix(12,ex,.53)-1,max(28,ey+8 if ey<45 else ey-9))
    path([(11,28),elbow,(ex,ey)],dark,9)
    path([(12,28),elbow,(ex-2,ey+1)],cloth,6)
    path([elbow,(ex-2,ey+1)],seam,1.5)
    disc(ex,ey,3.8,skin);path([(ex-1,ey-1),(ex+4,ey-1)],trim,1.4)

def lab(d,left,right,stage):
    text(d,(48,54),left,15,mono,'#f3bf89','lm')
    text(d,(912,54),right,14,mono,'#c4a790','rm')
    d.line((48,70,912,70),fill='#7c6159')
    text(d,(912,476),stage,13,mono,'#a89286','rm')

def story(d,line,sub=None):
    if sub:
        text(d,(480,446),sub,15,mono,'#ebad8a')
    d.rounded_rectangle((62,491,898,530),radius=6,fill='#151319')
    text(d,(480,509),line,25,serif)

def portal(d,cx,cy,phase,limit=1,opacity=1):
    colors=[(133,76,51),(180,116,76),(206,152,102),(115,56,48)]
    for i in range(16,-1,-1):
        n=i-phase; s=limit*Q**n
        z=4.8*(1-Q**n)+.65
        if z<.21:continue
        r=min(5100,520*s/z);a=n*.314
        rings=[]
        for m in (1,.81,.76):
            rings.append([(cx+r*m*math.cos(a+(k+.5)*math.pi/2),cy+r*m*math.sin(a+(k+.5)*math.pi/2)) for k in range(4)])
        for k,b in enumerate(colors):
            j=(k+1)%4;lg=opacity*min(1,.5+.48*s)
            d.polygon([rings[0][k],rings[0][j],rings[1][j],rings[1][k]],fill=tuple(int(17+(v-17)*lg) for v in b))
            d.polygon([rings[1][k],rings[1][j],rings[2][j],rings[2][k]],fill=tuple(int(14+(v-14)*lg*.45) for v in b))
        d.line(rings[1]+rings[1][:1],fill=(159,103,71),width=1)

def meet(t):
    im=DAWN.copy();d=ImageDraw.Draw(im)
    cv=math.cos(t*.56);shift=13*cv
    # Long arcade in perspective, over a glowing late-afternoon sky.
    for i in range(8,0,-1):
        rr=78+i*36; yy=344-i*9; cx=486+shift
        box=(cx-rr,yy-rr,cx+rr,yy+rr)
        d.arc(box,180,360,fill=(48+i*4,63+i*2,64+i),width=3+i//2)
        for u in (-1,1):d.line((cx+u*rr,yy,cx+u*rr,H),fill=(43+i*3,56+i*2,61+i),width=max(2,i))
    d.ellipse((444+shift,145,521+shift,222),fill='#d5a171',outline='#e4b98e',width=2)
    d.rectangle((0,388,W,540),fill='#283034')
    for j in range(-9,10):d.line((482,381,482+j*110,510),fill='#434043',width=1)
    for yy in (392,405,429,462):d.line((0,yy,W,yy),fill='#3a3b3e')
    particles(d,t,(149,119,102),.33)
    walk=ease((t-.25)/3.45); l=mix(348,387,walk);r=mix(613,573,walk)
    y=185+1.5*math.sin(5*t)*(1-walk)
    for x in (l,r):d.ellipse((x-47,411,x+56,429),fill='#26242a')
    touch=ease((t-1.0)/2.6)
    if t>3.1:
        portal(d,480,263,0.12,(.62+.23*ease((t-3.1)/2.1)),ease((t-3.1)/1.8)*.68)
    scale=1.62
    person(d,l,y,scale,'m',1,(mix(20,(480-l)/scale,touch),mix(56,44,touch)))
    person(d,r,y+11,scale*.947,'f',-1,(mix(20,(r-480)/(scale*.947),touch),mix(51,(y+44*scale-(y+11))/(scale*.947),touch)))
    if t>3.11:
        f=clamp((t-3.11)/.66);rr=3+30*f
        d.ellipse((480-rr,256-rr,480+rr,256+rr),outline='#ebaf78',width=1+(f<.45))
        d.ellipse((476,252,484,260),fill='#fff5cf')
    lab(d,'ATELIER OLAH / Ψ','SCURTMETRAJ · 15″','I / ÎNTÂLNIREA')
    story(d,'În seara aceea, s-au îndrăgostit.' if t<3.19 else 'Când i-a atins mâna, pământul a dispărut.')
    return im

def falling(t):
    im=FALL.copy();d=ImageDraw.Draw(im);u=ease(t/3.45)
    cx=480+13*math.sin(t*1.1);cy=234-17*u
    portal(d,cx,cy,(.44+t*.80)%1,1.04)
    particles(d,t,'#c98e69',1.0)
    # The falling figure tumbles bodily and recedes into the vanishing point.
    q=1.55*(Q**(t*2.7))+.065;x=cx+70*(1-u)*math.cos(t*1.2);y=cy+mix(47,-15,u)
    person(d,x,y,q,'m',1,(42,-2),fall=.38+t*1.32)
    lab(d,'ATELIER OLAH / Ψ','SCARĂ LINIARĂ · 1/ψ','II / CĂDEREA')
    story(d,'El a căzut prin portalul ψ.')
    return im

def moments(t):
    im=TIME.copy(); d=ImageDraw.Draw(im)
    particles(d,t,'#885e70',.28)
    z=ease((t-.12)/1.85)
    axis=341;d.line((72,axis,892,axis),fill='#ca9b99',width=2)
    d.polygon([(897,axis),(880,axis-6),(880,axis+6)],fill='#ca9b99')
    text(d,(899,axis+28),'t / TIMP',15,mono,'#efb4a1','rm')
    panels=[(170,('PRIMA ATINGERE','t₁'),('#403645','#aa796f','#cdaba0')),
            (480,('O SEARĂ ÎMPREUNĂ','t₂'),('#3e3042','#aa6e70','#e9a47e')),
            (790,('PESTE ANI','t₃'),('#333648','#7b6e88','#bbb2ba'))]
    for i,(cx,(label,tick),(a,b,c)) in enumerate(panels):
        cx=mix(480+(i-1)*63,cx,z);yc=220
        d.polygon([(cx-104,105),(cx+56,123),(cx+101,319),(cx-59,302)],fill=a,outline='#c29ba0',width=2)
        d.polygon([(cx-90,121),(cx+44,140),(cx+79,300),(cx-52,283)],fill=b)
        d.ellipse((cx-22,149,cx+16,187),fill=c)
        d.line((cx-60,266,cx+69,282),fill=c,width=2)
        if i==0:
            person(d,cx-31,187,.53,'m',1,(58,48));person(d,cx+28,192,.50,'f',-1,(53,42))
        elif i==1:
            person(d,cx-19,185,.56,'m',1,(42,18),fall=-.09);person(d,cx+20,191,.52,'f',-1,(38,10),fall=.12)
        else:
            person(d,cx-29,197,.50,'m',1,(50,47),age=True,fall=.11);person(d,cx+22,201,.48,'f',-1,(45,41),age=True,fall=.07)
        d.line((cx,315,cx,axis),fill='#ecc0a5')
        d.ellipse((cx-4,axis-4,cx+4,axis+4),fill='#f7bd98')
        if z>.53:
            text(d,(cx,368),tick,17,mono,'#eeb4a3')
            text(d,(cx,394),label,13,mono,'#dac5d0')
    lab(d,'ATELIER OLAH / Ψ','SPAȚIU 3D + TIMP','III / A PATRA DIMENSIUNE')
    story(d,'Timpul se desprinsese de spațiu.' if t<2.8 else 'O vedea în toate zilele vieții lor, deodată.')
    return im

def frame(t):
    if t<4.96:return meet(t)
    if t<5.38:
        u=ease((t-4.96)/.42)
        im=Image.blend(meet(t),falling(t-4.96),u)
        return Image.blend(im,Image.new('RGB',(W,H),'#e2af7e'),.23*math.sin(u*math.pi))
    if t<8.72:return falling(t-4.96)
    if t<9.36:
        u=ease((t-8.72)/.64)
        return Image.blend(falling(t-4.96),moments(t-8.72),u)
    return moments(t-8.72)

def score(file):
    rate=48000; time=np.arange(rate*15,dtype=np.float64)/rate
    out=np.zeros((len(time),2))
    def note(at,key,amp,decay,pos):
        v=time-at; v=np.maximum(v,0);hz=440*2**((key-69)/12)
        env=(1-np.exp(-v/.012))*np.exp(-v/decay)
        o=amp*env*(np.sin(2*np.pi*hz*v)+.19*np.sin(2*np.pi*2.008*hz*v)*np.exp(-v/.43)+.055*np.sin(2*np.pi*3.017*hz*v)*np.exp(-v/.23))
        out[:,0]+=o*math.sqrt(1-pos);out[:,1]+=o*math.sqrt(pos)
        e=int(rate*.24);out[e:,0]+=o[:-e]*.18;out[e:,1]+=o[:-e]*.25
    for at,k,a,p in [(0.17,57,.10,.26),(.74,64,.10,.61),(1.54,69,.13,.47),(2.38,71,.09,.75),(3.36,72,.19,.54),(4.36,69,.10,.4),(5.16,52,.17,.48),(5.53,64,.09,.75),(6.37,60,.11,.25),(7.20,59,.11,.58),(8.44,57,.10,.38),(9.08,60,.12,.20),(9.58,64,.11,.80),(10.1,69,.13,.5),(11.25,71,.10,.64),(12.48,72,.12,.59),(13.36,76,.13,.57)]:
        note(at,k,a,1.38,p)
    for i,k in enumerate([45,52,57,60,64]):note(.35+i*.48,k,.029,3.3,.3+i*.10)
    for i,k in enumerate([48,55,60,64,69]):note(9+i*.3,k,.032,5,.25+i*.115)
    v=time-5.0
    sweep=np.sin(2*np.pi*(79*v+24*np.log(np.cosh(np.clip(v,0,9))))) *.076*np.exp(-((v-.9)/.90)**2)
    out+=sweep[:,None]
    out*=np.minimum(1,np.maximum(0,(15-time)/.7))[:,None]
    with wave.open(str(file),'wb') as f:
        f.setnchannels(2);f.setsampwidth(2);f.setframerate(rate)
        f.writeframes(np.int16(np.clip(out,-1,1)*32767).tobytes())

def main():
    wav=HERE/'score.wav';score(wav)
    for t,name in [(2.8,'poster'),(6.3,'fall'),(12.9,'time')]:
        frame(t).save(HERE/(name+'.jpg'),quality=83,optimize=True)
    args=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',str(wav),'-c:v','libx264','-preset','medium','-crf','25','-pix_fmt','yuv420p','-bf','0','-c:a','aac','-b:a','80k','-movflags','+faststart','-t','15',str(HERE/'toate-zilele-lor.mp4')]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as p:
        for i in range(15*FPS):p.stdin.write(frame(i/FPS).tobytes())
        p.stdin.close()
        if p.wait():raise RuntimeError('ffmpeg encoding failed')
if __name__=='__main__':main()
