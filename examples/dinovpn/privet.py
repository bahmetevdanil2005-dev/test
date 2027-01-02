"""Привет. Короткий фильм для DinoVPN, 1080 × 1920, 60 кадров/с, 18,6 с.

Рендер использует Python, OpenGL 3.3 и четырёхкратное сглаживание.
Зависимости устанавливаются командой python -m pip install moderngl numpy pillow imageio-ffmpeg
Файлы art/Montserrat.ttf (вариативный шрифт) и art/logoflat.png (исходный
знак на прозрачном поле 640 × 640) поставляются отдельно. На машине автора
также поддерживается локальная папка проекта dinovpn_video в загрузках.

python privet.py создаёт немой мастер DinoVPN-Master.mp4.
Для сведения с оригинальной стереодорожкой Sound положите один WAV
music-18.6s-*.wav (PCM16, 48 кГц, стерео) рядом со скриптом и вызовите
python privet.py --mix после рендера. Моменты звуков рассчитаны на этот дубль.

Редактор и его библиотека работают независимо от этого скрипта.
"""
# Point to point. A small offscreen OpenGL motion-graphics compositor.
import os,sys,time,math,random,subprocess
from pathlib import Path
from functools import lru_cache
from math import pi,tau,sin,cos,sqrt,exp,floor,atan2
os.chdir(Path(__file__).parent)
sys.path.insert(0,'vendor')
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import moderngl as gl
import imageio_ffmpeg
ASSET=Path('art') if Path('art/Montserrat.ttf').exists() else Path.home()/'Downloads'/'dinovpn_video_code'/'dinovpn_video'
def clamp(t):return max(0,min(1,t))
def mix(a,b,x):return a+(b-a)*x
def u(t,a,b):return clamp((t-a)/(b-a))
def sm(t,a=0,b=1):
 t=u(t,a,b);return t*t*(3-2*t)
def fast(t,a,b):return 1-(1-u(t,a,b))**3
def ease(t,a,b):
 t=u(t,a,b);return t**3*(10+t*(-15+6*t))
def kick(t,a,b,k=1.35):
 t=u(t,a,b)-1;return 1+(k+1)*t**3+k*t*t
def bell(t,m,w):return exp(-((t-m)/w)**2)
def ramp(t,lo,hi):return (t-lo)/(hi-lo)
def rot(d):return d*pi/180
def rgb(c):
 if isinstance(c,str):return tuple(bytes.fromhex(c.removeprefix('#'))[i]/255 for i in range(3))
 return c
def tint(a,b,t):return tuple(mix(x,y,t) for x,y in zip(rgb(a),rgb(b)))
def cubic(pts,t):
 a,b,c,d=np.array(pts);s=1-t;return s**3*a+3*s*s*t*b+3*s*t*t*c+t**3*d
ctx=gl.create_standalone_context(require=330)
print(ctx.info['GL_RENDERER'],flush=True)
ctx.enable(gl.BLEND);ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA
quad=ctx.buffer(np.float32([[-1,-1],[1,-1],[-1,1],[1,1]]))
vs="""#version 330
in vec2 a;
out vec2 uv;
uniform vec4 rect;
uniform vec4 pose;
uniform vec4 cam;
uniform vec2 pivot;
void main(){
 uv=a*.5+.5;
 vec2 p=a*rect.zw*.5;
 p=rect.xy+mat2(pose.x,pose.y,-pose.y,pose.x)*p;
 vec2 q=mat2(cam.z,cam.w,-cam.w,cam.z)*(p-pivot);
 float w=1.+pose.z*q.x+pose.w*q.y;
 vec2 pt=(cam.xy-vec2(540,960))*w+q;
 gl_Position=vec4(pt/vec2(540,960),0,w);
}"""
def make(f):
 p=ctx.program(vertex_shader=vs,fragment_shader='#version 330\nin vec2 uv;out vec4 frag;\n'+f)
 return p,ctx.vertex_array(p,[(quad,'2f','a')])
def camera(x=540,y=960,z=1,a=0,px=540,py=960,rx=0,ry=0):
 global C;C=((x,y,z*cos(a),z*sin(a)),(px,py),rx,ry)
camera()
identity=C
def draw(program,x=540,y=960,w=1080,h=1920,angle=0,flat=False,**kw):
 p,v=program
 cam,piv,s,t=identity if flat else C
 p['cam'].value=cam;p['pivot'].value=piv
 p['pose'].value=(cos(angle),sin(angle),s,t);p['rect'].value=(x,y,w,h)
 for k,q in kw.items():p[k].value=q
 v.render(gl.TRIANGLE_STRIP)
def target(w,h,depth=False):
 tex=ctx.texture((w,h),4);tex.repeat_x=tex.repeat_y=False
 return tex,ctx.framebuffer([tex],ctx.depth_renderbuffer((w,h)) if depth else None)
def fromim(im):
 t=ctx.texture(im.size,4,im.convert('RGBA').tobytes());t.repeat_x=t.repeat_y=False;t.build_mipmaps();t.filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);return t
texProg=make("""uniform sampler2D img;uniform vec4 color;
void main(){frag=texture(img,uv)*color;}""")
white='ffffff';navy='151c2d';gold='ffab13';amber='ff5013';lime='96f92b'
def image(im,x,y,w=None,h=None,col=white,al=1,a=0,flat=False):
 if al<=.001:return
 w=im.width if w is None else w; h=w*im.height/im.width if h is None else h
 if w<=.01 or h<=.01:return
 im.use(0);draw(texProg,x,y,w,h,a,flat=flat,color=(*rgb(col),al))
@lru_cache(None)
def font(size,weight):
 f=ImageFont.truetype(str(ASSET/'Montserrat.ttf'),size);f.set_variation_by_axes([weight]);return f
@lru_cache(384)
def lettering(s,b,outline=0):
 f=font(256,b);sw=round(outline*256)
 l,t,r,d=f.getbbox(s,stroke_width=sw);im=Image.new('RGBA',(r-l+20,d-t+20),(255,255,255,0))
 mask=Image.new('L',im.size,0);canvas=ImageDraw.Draw(mask);canvas.text((10-l,10-t),s,font=f,stroke_width=sw,stroke_fill=255,fill=1 if sw else 255)
 im.putalpha(mask)
 return fromim(im),f.getlength(s),r-l,d-t
def txt(s,x,y,size,weight=650,col=white,al=1,align=0,angle=0,outline=0):
 if al<.001 or size<=0:return
 tt,adv,w,h=lettering(s,weight,outline);q=size/256
 image(tt,x-align*w*q*.5,y,tt.width*q,tt.height*q,col,al,angle)
def tw(s,size,b=650):return lettering(s,b)[1]*size/256
shapeProg=make("""uniform vec4 c1,c2;uniform vec2 res;uniform vec4 pars;uniform float pad;
void main(){
 vec2 q=(uv-.5)*(res+pad);
 float r=pars.x,soft=pars.y;
 vec2 box=abs(q)-res*.5+r;
 float d=length(max(box,0.))+min(0.,max(box.x,box.y))-r;
 float aa=max(.12,.59*fwidth(d));
 float a;
 if(soft>0.){
   float k=max(0.,(d+soft*.4)/soft);
   a=exp(-k*k*1.52);
 }else{
   if(pars.z>0.)d=abs(d+pars.z*.5)-pars.z*.5;
   a=1.-smoothstep(-aa,aa,d);
 }
 vec4 c=mix(c1,c2,clamp(.5+q.y/res.y+pars.w*q.x/res.x,0.,1.));
 frag=vec4(c.rgb,c.a*a);
}""")
def box(x,y,w,h,r=0,c=white,al=1,c2=None,blur=0,line=0,a=0,slope=0):
 if al<.001 or w<=0 or h<=0:return
 pad=blur*4+5
 draw(shapeProg,x,y,w+pad,h+pad,a,c1=(*rgb(c),al),c2=(*rgb(c2 or c),al),res=(w,h),pars=(min(r,h*.5,w*.5),blur,line,slope),pad=pad)
def dot(x,y,r,c=white,al=1,**kw):box(x,y,r*2,r*2,r,c,al,**kw)
def seg(x,y,X,Y,r,c=white,al=1):
 box((x+X)/2,(y+Y)/2,math.hypot(X-x,Y-y)+r,r,r/2,c,al,a=atan2(Y-y,X-x))
def shadow(x,y,w,h,r,al=1,b=1):
 box(x,y+34*b,w-12,h-8,r,'41281e',.115*al,blur=58*b);box(x,y+10*b,w-4,h-4,r,'6c4622',.08*al,blur=16*b)
bgProg=make("""uniform float t,light,intens,green;uniform vec2 loc;
float spot(vec2 v){return exp(-dot(v,v));}
void main(){
 vec2 p=uv*vec2(1080.,1920.);
 float m=spot((p-loc)/vec2(535.,590.));
 float l=spot((p-vec2(100.+240.*sin(.75*t),380.+155.*cos(t*.53)))/800.);
 vec3 night=vec3(.033,.050,.088)+vec3(.18,.235,.326)*l+vec3(.03,.04,.05)*spot((p-vec2(1100,1500))/640.);
 vec3 hot=mix(vec3(.74,.158,.018),vec3(.16,.44,.155),green);
 night+=intens*(hot*.70*m*m*m+hot*.20*m);
 vec3 paper=mix(vec3(.923,.909,.896),vec3(1.,.999,.993),spot((p-vec2(770,780))/1250.));
 paper+=vec3(.027,.013,-.012)*m;
 vec3 col=mix(night,paper,light);
 frag=vec4(col,1.);
}""")
def bg(t,x=600,y=870,l=0,i=.7,g=0):draw(bgProg,flat=True,t=t,light=l,loc=(x,y),intens=i,green=g)
orbProg=make("""uniform vec4 vals;
void main(){
 vec2 p=(uv*2.-1.)*1.045;float d=length(p);
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
 float facing=dot(n,normalize(vec3(-.29,-.45,.67)));
 float aa=fwidth(d);
 float f=smoothstep(-.5,1.08,facing);
 vec3 base=mix(vec3(.75,.075,.006),vec3(1.,.43,.004),f);
 base=mix(base,vec3(1.,.923,.236),pow(f,4.7));
 vec3 secondary=mix(vec3(.04,.31,.053),vec3(.84,1.,.18),pow(f,1.5));
 vec3 col=mix(base,secondary,vals.y);
 float rim=pow(1.-n.z,2.);
 col=mix(col,vec3(1.,.94,.76),rim*.52);
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float stripe=length((r.xy-vec2(-.44,-.66))*vec2(.65,1.78));
 float spec=exp(-16.*stripe*stripe)*smoothstep(.0,.35,r.z);
 col+=spec*vec3(.36,.29,.26)*vals.z+.10*exp(-70.*pow(d-.91,2.))*max(p.y,0.);
 frag=vec4(col,vals.x*(1.-smoothstep(1.-aa*.6,1.+aa*.6,d)));
}""")
def orb(x,y,r,al=1,g=0,sx=1,sy=1,halo=.5,spec=.9,a=0):
 if al<.001 or r<.1:return
 if halo:dot(x,y,r*1.25,tint('ff5d08','93ff29',g),al*halo,blur=r*1.75)
 draw(orbProg,x,y,2.09*r*sx,2.09*r*sy,a,vals=(al,g,spec,0))
def trail(path,t,tail=.21,n=34,width=17,al=1,g=0):
 for j in range(n):
  b=(j+1)/n;x,y=path(t-tail*(1-b));r=width*b**1.25
  if j:seg(X,Y,x,y,max(.5,2*r),tint('ff7b08','a0fc2b',g),al*b*.53)
  X,Y=x,y
def burst(x,y,t,r=140,c=amber,al=1):
 k=fast(t,0,.49);opa=al*(1-sm(t,.03,.48))*sm(t,-.01,.04)
 if opa>.01:
  dot(x,y,r*k,c,opa*.7,line=3.5*(1-k)+.8)
  for j in range(8):
   a=tau*j/8+.22;rr=r*(1.32 if j%2 else 1.15);f=rr*k;h=f+r*.25*sin(pi*k)
   seg(x+f*cos(a),y+f*sin(a),x+h*cos(a),y+h*sin(a),3,c,opa)
def pointer(x,y,k=1,al=1,a=0):
 image(cursor,x+24*k,y+37*k,85*k,103*k,al=al,a=a)
def init_icons():
 global cursor,logo,heart
 arr=Image.new('RGBA',(340,412));d=ImageDraw.Draw(arr)
 pts=[(55,40),(67,341),(138,279),(189,389),(251,357),(197,249),(292,243),(55,40)]
 d.polygon(pts,fill='#121724');d.line(pts,fill='white',width=13,joint='curve');cursor=fromim(arr)
 im=Image.open(ASSET/'logoflat.png');logo=fromim(im.crop((114,115,525,525)))
 pts=[]
 for j in range(256):
  a=tau*j/256;pts.append((190+11*sin(a)**3*16,169-11*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))))
 h=Image.new('RGBA',(380,380));ImageDraw.Draw(h).polygon(pts,fill='white');heart=fromim(h)
init_icons()

# Porcelain switch bed. Indexed bevels with per-instance height, velocity & enamel.
def switches():
 vertices=[];idx=[];R=.126
 g=np.array([-.47,-.453,-.424,-.385,-.344,.344,.385,.424,.453,.47])
 for side in range(3):
  for sign in (-1,1):
   base=len(vertices)
   for i,x in enumerate(g):
    for j,y in enumerate(g):
     p=np.roll([x,y,.47*sign],side);q=np.clip(p,-.47+R,.47-R);n=p-q;n/=np.linalg.norm(n)
     vertices.append([*(q+n*R),*n])
     z=base+i*len(g)+j
     if i and j:idx.extend([z,z-1,z-11,z,z-11,z-10])
 prog=ctx.program(vertex_shader="""#version 330
 uniform mat4 vp;uniform vec3 eye;uniform vec3 ball;
 in vec3 p,n;in vec4 item,adj;
 out vec3 pos,N;out vec4 prop;
 void main(){
 vec3 a=p;
 float h=item.z;
 a.z+=min(0.,sign(a.z))*2.9;
 pos=a+vec3(item.xy,h-.47);N=n;
 vec4 v=vec4(.47-a.x,.47+a.x,.47-a.y,.47+a.y);
 vec4 delta=adj-pos.z;
 vec4 occ=exp(-v*5.)*(.09+.56*smoothstep(-.1,.68,delta));
 float shadow=dot(occ,vec4(1.));
 float b=length(pos.xy-ball.xy);
 float dist=ball.z-pos.z;
 shadow+=.43*exp(-2.2*b*b/(.5+dist*.45))*clamp(1.53-dist*.72,0.,1.);
 prop=vec4(item.w,shadow,a.z,h);
 gl_Position=vp*vec4(pos,1.);
 }""",fragment_shader="""#version 330
 in vec3 N,pos;in vec4 prop;uniform vec3 eye,ball;
 out vec4 frag;
 void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(eye-pos);
 vec3 r=reflect(-v,n);
 float l=max(.0,dot(n,normalize(vec3(-.5,-.4,1.))));
 float f=pow(1.-max(0.,dot(n,v)),3.);
 float ao=clamp(1.-prop.y*.92,.17,1.);
 vec3 col=vec3(.69,.658,.644)+l*.39+n.z*.021;
 col+=max(n.x,0.)*vec3(.045,.044,.047)*.75;
 vec3 hot=mix(vec3(.89,.134,.004),vec3(1.09,.361,.081),.86*l+.17*n.z);
 col=mix(col,hot,prop.x);
 col=col*(.96-.19*clamp(.37-prop.z,0.,1.))*ao;
 float dist=length(pos-ball);float glow=exp(-.76*dist*dist);
 col+=vec3(.43,.066,.005)*(1.-prop.x)*glow;
 col+=vec3(.32,.08,.008)*smoothstep(.0,.56,.47-prop.z)*(.95-.62*prop.x)*ao;
 col+=vec3(.18,.19,.207)*pow(max(0.,dot(r,normalize(vec3(-.65,.5,.75)))),16.)+.2*f*ao;
 col+=vec3(.4,.14,.02)*pow(max(0.,dot(r,normalize(ball-pos))),8.)*glow;
 frag=vec4(col,1.);
 }""")
 data=ctx.buffer(reserve=32*50**2)
 vao=ctx.vertex_array(prog,[(ctx.buffer(np.float32(vertices)),'3f 3f','p','n'),(data,'4f 4f /i','item','adj')],ctx.buffer(np.int32(idx)))
 return prog,data,vao
cube_prog,instances,cube_vao=switches()
def norm(v):return v/np.linalg.norm(v)
def view(eye,to,lens,roll):
 forward=norm(to-eye);right=norm(np.cross(forward,[0,0,1]));up=np.cross(right,forward)
 M=np.eye(4);M[:3,:3]=np.array([cos(roll)*right+sin(roll)*up,sin(roll)*right-cos(roll)*up,-forward]);M[:3,3]=-M[:3,:3]@eye
 return np.array([[lens/540,0,0,0],[0,lens/960,0,0],[0,0,-1.002,-.2],[0,0,-1,0]])@M
def proj(m,p):
 v=m@np.array([*p,1.]);return 540*(1+v[0]/v[3]),960*(1+v[1]/v[3]),v[3]
def lane(y):return 1.94*np.sin(y*.62+.4)+.43*np.sin(y*1.25)
def fieldinfo(t):
 y=6.9*t-2.5
 x=lane(y)
 z=.60+1.57*(1-((t*1.935%1)*2-1)**2)
 return np.array([x,y,z])
def keyboard(t):
 global C
 camera()
 ball=fieldinfo(t)
 x,y,z=ball
 q=sm(t,0,2.38)
 face=.43-.16*q+.112*sin(2*t);d=10.72+3*sin(pi*clamp(t/2.5))-4*sm(t,2.18,2.86)
 yaw=-.62+.95*q
 to=np.array([x*.83,y+1.24-.87*q,.26+.36*sin(t*3)])
 eye=to+d*np.array([sin(face)*sin(yaw),-sin(face)*cos(yaw),cos(face)])
 lens=1300+300*sm(t,2.32,2.88)
 m=view(eye,to,lens,.15-.36*q)
 I,J=np.meshgrid(np.arange(-21,22),np.arange(floor(y)-13,floor(y)+39))
 D=I-lane(J);r=np.hypot(D,J-y)
 hit=(J-y)
 edge=sm(t,2.15,2.74)
 H=(.12*np.cos(.79*J+.41*I)+.06*np.sin(1.12*I-.68*J))*.56
 H+=np.sin(2.5*r-1.6)*np.exp(-.32*r)*.73
 H+=(.76+.4*np.sin(J*1.23+.82*I))*(np.clip(1.66-np.abs(D),0,1))*np.clip(-hit-.2,0,1)
 H+=np.exp(-.14*(r-5.8)**2)*.75*np.cos(1.08*I+J*.37)
 H+=edge*np.clip(3.8-r,0,1)*-1.78
 hot=np.clip((1.28-np.abs(D))*5,0,1)*np.clip((-hit+.85)*2.1,0,1)
 hot=np.maximum(hot,np.clip((.3-np.abs(D))*4,0,1)*np.clip((5-hit)*.3,0,1)*.86)
 pick=(np.abs(I-x)<20)&(J>y-12)
 raw=np.stack([I,J,H,hot,np.roll(H,-1,1),np.roll(H,1,1),np.roll(H,-1,0),np.roll(H,1,0)],axis=-1)[pick]
 instances.write(np.float32(raw))
 cube_prog['vp'].write(np.ascontiguousarray(m.T,dtype="f4"));cube_prog['eye'].value=tuple(eye);cube_prog['ball'].value=tuple(ball)
 ctx.enable(gl.DEPTH_TEST);ctx.disable(gl.BLEND)
 cube_vao.render(gl.TRIANGLES,instances=len(raw))
 ctx.disable(gl.DEPTH_TEST);ctx.enable(gl.BLEND)
 X,Y,depth=proj(m,ball);R=lens*.485/depth
 bx,by,_=proj(m,(x,y,-.04))
 box(bx,by,R*2.4,R*1.37,R,'520d00',.37/(.4+z),blur=R*(.45+z*.37))
 def path(st):return proj(m,fieldinfo(st))[:2]
 trail(path,t,.112,20,R*.75,.67)
 squash=bell((t*1.935+.5)%1,.5,.105)
 orb(X,Y,R*(1+15*ease(t,2.49,2.79))+1320*(1-fast(t,0,.235)),1,0,1+.17*squash,1-.13*squash,.43,1.45)
 return X,Y
# Physically shaded liquid drop, evaluated in the space of the moving optical axis.
liquidProg=make("""uniform float t,k;
uniform vec3 drops[6];
float merge(float a,float b,float s){float h=max(s-abs(a-b),0.)/s;return min(a,b)-h*h*s*.25;}
float map(vec3 p){
 float d=9.;
 for(int i=0;i<6;i++) {
   vec3 q=p-vec3(drops[i].xy,.17*sin(2.*float(i)+t*5.));
   d=merge(d,length(q)-drops[i].z,.21);
 }
 return d+.012*sin(6.*p.x+t*4.)*sin(5.*p.y+t*9.)*sin(8.*p.z+t*3.);
}
vec3 normal(vec3 p){
 vec2 e=vec2(.002,0.);
 return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
}
void main(){
 vec2 uvv=(uv-.5)*vec2(2.88,5.12);
 vec3 p=vec3(uvv,1.8);
 float td=.0;
 for(int i=0;i<36;i++){float d=map(p);p.z-=d*.86;td=d;if(d<.00075||p.z< -1.6)break;}
 if(td>.003||p.z< -1.6)discard;
 vec3 n=normal(p);vec3 r=reflect(vec3(0,0,-1),n);
 float f=pow(1.-max(0.,n.z),2.);
 float l=clamp(.52-.54*n.y-.19*n.x+.24*p.x,0.,1.);
 vec3 c=mix(vec3(.86,.111,.008),vec3(1.,.624,.013),pow(l,1.75));
 c+=.17*vec3(1.,.37,.028)*n.z;
 c+=.33*vec3(1.,.45,.07)*pow(max(0.,dot(r,normalize(vec3(-.47,-.63,.66)))),5.);
 vec3 h=normalize(vec3(-.59,-.76,.42));
 float a=length((r-h)*vec3(.78,1.3,1.7));
 c+=mix(vec3(.30,.27,.15),vec3(1.),.76)*(.55*(1.-smoothstep(.23,.275,a))+.27*exp(-10.*a*a));
 c+=vec3(1.,.75,.48)*(.55*pow(max(0.,dot(r,normalize(vec3(.64,.53,-.42)))),23.)+.17*f);
 c+=vec3(.66,.38,.24)*(1.-smoothstep(.03,.13,abs(r.x-.88)))*smoothstep(.03,.27,-r.y)*smoothstep(-.04,.24,r.z);
 c*=.98-.19*pow(max(n.y,0.),2.);
 frag=vec4(c,1.);
}""".replace('uniform float t,k;','uniform float t;'))
def liquid(t,alone=False):
 bg(t,522,920,1)
 v=sin(pi*clamp(t/1.76))**1.3
 arr=[(0.,-.06*sin(6*t),.59-.15*v)]
 for j in range(5):
  a=t*3.1+tau*j/5;R=v*(.64+.43*sin(6*t+j*1.83))
  arr.append((R*cos(a),1.08*R*sin(a),.25+.14*sin(5*t+j*1.7)))
 box(555,1325+55*v,420+142*v,48,38,'bc521b',.18,blur=77)
 dot(547,960,205+74*v,'ff6507',.23,blur=206)
 draw(liquidProg,t=t,drops=arr)

def interpolate(knots,t):
 if t<=knots[0][0]:return knots[0][1:]
 for (a,x,y),(b,X,Y) in zip(knots,knots[1:]):
  if t<=b:
   k=u(t,a,b);return mix(x,X,k),mix(y,Y,k)
 return knots[-1][1:]
def openingTrack(t):
 if t<.62:
  q=u(t,-.12,.62);return cubic([(-160,1250),(360,95),(640,500),(937,1003)],q)
 if t<1.01:
  q=u(t,.62,1.01);return 937+22*sin(q*pi),1003-173*4*q*(1-q)
 if t<1.27:
  q=u(t,1.01,1.27);return 937,1003-47*4*q*(1-q)
 return cubic([(937,1003),(939,778),(649,709),(540,960)],sm(t,1.47,1.95))
def intro(t,small=False):
 x,y=openingTrack(t)
 close=ease(t,1.49,1.96)
 bg(t,x-158,y-152,0,1.04)
 s=.94+.055*sm(t,.1,1.37)
 camera(540,951,s+close*.14)
 # Large contour of the same word, optically spaced behind the lettering.
 outlines=sm(t,.03,.45)*(1-close)
 for i in [-1,0,1]:
  yy=956+i*(206+105*sm(t,.08,.91))
  txt('ПРИВЕТ',530+i*54+90*sin(t*1.35+i),yy,340,800,white,(.31 if not i else .15)*outlines,outline=.004)
 word='ПРИВЕТ';size=177
 L=tw(word,size,820);x0=497-L/2
 for j,let in enumerate(word):
  q=kick(t,.015+.052*j,.51+.052*j,.86);s0=sm(t,.02+.05*j,.25+.05*j)
  xx=x0+tw(word[:j],size,820)+tw(let,size,820)*.5
  txt(let,xx,968+126*(1-q)+close*154, size*(.91+.09*q),820,white,s0*(1-close),angle=-.12*(1-q))
 trail(openingTrack,t,.16 if t<.73 else .094,32,28,1-sm(t,1.18,1.29))
 r=mix(44,34,sm(t,.12,.65))+81*close
 squash=bell(t,.63,.038)+.6*bell(t,1.02,.038)
 orb(x,y,r,1,0,1+squash*.36,1-squash*.26,.81,1)
 burst(937,1003,t-.62,92,'ffb142',.85)
 camera()
 # Iris is the dot arriving on the white desk.
 reveal=sm(t,1.74,1.95)
 if reveal:dot(x,y,1260*reveal,'f9f8f6',1,blur=32*(1-reveal))
def sendArrow(x,y,r,col,al=1):
 a=r/60
 seg(x,y+21*a,x,y-20*a,6.5*a,col,al)
 for m in (-1,1):seg(x,y-20*a,x+18*a*m,y-1*a,6.5*a,col,al)
def tick(x,y,q,s=1,c=white,al=1):
 q1=u(q,0,.37);q2=u(q,.37,1)
 if q1:seg(x-14*s,y,x+(-14+9*q1)*s,y+9*s*q1,s*4,c,al)
 if q2:seg(x-5*s,y+9*s,x+(-5+20*q2)*s,y+(9-20*q2)*s,s*4,c,al)
def chatHead(x,y,al):
 dot(x,y,50,'ff9267',al,c2='f74515')
 txt('А',x,y,53,700,al=al)
 dot(x+36,y+36,13,'fffdfa',al);dot(x+36,y+36,10,'40d284',al)
 txt('Алиса',x+74,y-20,45,710,navy,al,-1);txt('в сети',x+75,y+25,31,525,'718095',al,-1)
def chat(t):
 expand=kick(t,0,.50,.92);go=sm(t,1.34,1.8);press=bell(t,1.34,.073)
 out=ease(t,1.86,2.4)
 bg(t,445,958,1)
 camera(540,959-92*go, .93+.089*sm(t,.13,1.4)+out*1.24, -.040+.046*sm(t,0,1.7)+.09*out,540+out*95,960,rx=.000066*cos(t*2.7),ry=.000025*sin(t*3))
 w=186+666*expand-268*go;h=187-25*go;xc=540+130*go;yc=960-58*go
 typ=sm(t,.23,.49)
 # Compose in a single expanding tangible orange field.
 shadow(xc,yc,w,h,h/2,.83)
 box(xc,yc+20,w-48,h-18,h/2,amber,.27,blur=42)
 box(xc,yc,w,h,h/2,'ff8c2f',1,'fa370c',slope=.64)
 box(xc,yc,w-2,h-2,h/2,'fff2d6',.4,line=2.8)
 box(xc,yc-h*.5+19,w*.68,9,4,white,.16,blur=16)
 r=(65-8*press)*sm(t,.06,.47)*(1-sm(t,1.41,1.72))
 X=xc+w/2-94
 if r>.1:
  dot(X,yc+6,r,'941600',.16,blur=14)
  dot(X,yc,r,white)
  sendArrow(X,yc,r,navy)
 word='Привет.'
 left=xc-w*.5+79
 end=left
 for j,char in enumerate(word):
  start=.34+j*.084
  ht=kick(t,start,start+.25)
  amount=sm(t,start,start+.12)
  n=tw(char,85,635)
  if j==6:
   end=left+12
   dot(end,yc+18,8.4,white,amount*(1-sm(t,1.65,1.79)))
  else:txt(char,left+n/2,yc+3+(1-ht)*36+(8 if char=='р' else 0)-(7 if char=='П' else 0),85,635,white,amount,angle=(1-ht)*.16)
  left+=n*amount
 box(left+8,yc,4,86,2,white,typ*(1-sm(t,.97,1.14)))
 for j in [0,1]:tick(xc+w/2-84+j*16,yc+19,sm(t,1.53+j*.05,1.79+j*.05),1.25,white,go)
 if go>.001:
  p=sm(t,1.5,1.88)
  box(540,1165,829,137,68,white,p*.9)
  box(540,1165,830,137,68,'d8d5d4',p*.81,line=2)
  txt('Сообщение',193,1164,43,525,'999a9f',p,-1)
  dot(871,1165,49,amber,p);sendArrow(871,1165,45,white,p)
  chatHead(237,633,p)
 cursorT=fast(t,.76,1.28);ca=sm(t,.71,.88)*(1-sm(t,1.41,1.65))
 pointer(1203-331*cursorT,1413-458*cursorT+16*press,1.2-.22*press,ca,a=-.18*(1-cursorT))
 burst(868,960,t-1.34,112,white,.9)
 if t>1.65:
  q=sm(t,1.65,2.33)
  x0,y0=cubic([(end,yc+18),(end+125,572),(636,554),(603,998)],q)
  orb(x0,y0,(9+54*fast(t,1.65,2.08)+590*ease(t,2.04,2.33)),sm(t,1.65,1.72),halo=.44)
 camera()
def finalChat(t):
 bg(t,526,1030,1)
 k=kick(t,-.2,.53,.78);nu=sm(t,.15,.65)
 reveal=sm(t,.88,1.37);k2=kick(t,.83,1.47,.85)
 camera(540,964-22*nu-45*reveal,.91+.087*nu+.041*reveal+.021*t,-.04+.04*nu,rx=.000047*cos(t*2.25),ry=.000026*sin(t*3))
 # Message received, small separate delivery ticks.
 chatHead(220,637,nu)
 lead=ease(t,-.85,-.22)
 x,y=540+137*lead,960+18*lead-95*nu
 w=172+322*k+310*(1-lead)
 if t<-.22:
  # Carry the orange dot across the last camera move.
  orb(x,y,w*.5,1,halo=.28)
  camera()
  return
 shadow(x,y,w,161,78,.8)
 box(x,y,w,161,80,'ff8731',1,'fc3c0e',slope=.62)
 txt('Привет.',x-48,y,71,632,white,sm(t,-.06,.31))
 for j in range(2):tick(x+155+j*16,y+18,sm(t,.22+j*.065,.45+j*.065),1.15)
 amount=sm(t,.23,.58);W=225+534*k2
 X=145+W*.5;Y=1116+58*(1-amount)
 shadow(X,Y,W,177,88,amount,.88)
 box(X,Y,W,177,88,white,amount,'f8f8fb',slope=.24)
 box(X,Y,W-2,175,87,white,amount,line=3)
 for i in range(3):
  b=.5+.5*sin(t*16-i*1.15)
  dot(213+i*44,Y-b*17+10,13,'818b98',amount*(1-sm(t,.87,1.03))*(.44+.56*b))
 txt('Я тоже скучаю',206,Y,66,640,navy,sm(t,1.08,1.36),-1)
 q=kick(t,1.23,1.63,1.54)
 if q>0:
  X=817;Y-=sin(t*3.5)*5;S=q*(1+.11*bell(t,1.99,.065)+.08*bell(t,2.17,.063))
  dot(X,Y,47*q,'ff5a28',.16,blur=38)
  image(heart,X,Y,92*S,col='ff4825',a=-.19*(1-q))
  for j in range(6):
   z=sm(t,1.41,2.03);v=(-1.44+j*.62);rr=42+84*z*(1+j%2*.12)
   image(heart,X+cos(v)*rr,Y+sin(v)*rr-31*z,(22+j%3*9)*sin(z*pi),col=amber,al=sin(pi*z),a=v*.21)
 camera()

def earth_map():
 im=Image.new('L',(2880,1440));d=ImageDraw.Draw(im)
 # A hand-drawn low-detail atlas, sampled on the moving point grid.
 for p in [
 [(-17,15),(-14,28),(-8,35),(6,37),(12,33),(21,32),(25,31),(33,31),(44,11),(51,11),(49,5),(42,-2),(39,-13),(34,-20),(35,-25),(26,-34),(18,-34),(11,-18),(13,-7),(9,2),(4,6),(-3,4),(-10,6)],
 [(-9,37),(-10,43),(-2,44),(-5,48),(3,51),(7,54),(12,54),(11,58),(14,59),(18,56),(26,60),(30,62),(19,67),(29,71),(41,66),(45,69),(52,68),(61,69),(67,65),(69,73),(74,72),(79,69),(83,74),(107,76),(114,73),(128,74),(132,71),(144,72),(153,69),(164,70),(178,66),(173,61),(161,57),(157,51),(157,60),(145,60),(135,55),(141,49),(137,43),(129,41),(129,34),(125,36),(125,40),(121,39),(119,35),(122,30),(118,25),(110,21),(105,21),(110,13),(104,10),(101,15),(104,3),(100,7),(97,16),(91,22),(88,21),(81,16),(77,8),(73,17),(66,25),(58,25),(49,30),(51,25),(55,23),(59,23),(57,17),(44,13),(35,29),(32,31),(35,37),(28,36),(26,40),(34,42),(39,41),(36,46),(29,45),(26,41),(23,37),(21,38),(20,41),(14,45),(14,42),(18,40),(15,38),(9,44),(4,43),(2,40),(-3,36)],
 [(-8,50),(-4,53),(-6,58),(-3,59),(2,52)], [(-11,51),(-10,55),(-6,56),(-6,52)],
 [(5,58),(7,62),(17,69),(25,71),(28,69),(23,66),(18,62),(16,57),(11,56),(10,60)],
 [(49,-12),(50,-17),(45,-26),(44,-19)],[(95,6),(106,-5),(104,-6),(96,1)],[(109,1),(117,7),(119,1),(115,-4),(110,-3)],[(109,-7),(123,-8),(113,-10)],[(131,32),(139,37),(141,45),(145,43),(138,33)],
 [(114,-23),(123,-15),(137,-17),(143,-11),(153,-28),(145,-39),(131,-32),(115,-35)],
 [(-80,10),(-61,9),(-49,2),(-35,-6),(-42,-20),(-53,-31),(-70,-55),(-77,-9)],
 [(-166,65),(-144,71),(-112,70),(-93,70),(-82,60),(-64,59),(-57,50),(-76,41),(-83,30),(-96,29),(-82,10),(-105,19),(-128,50),(-135,57)],
 [(-55,83),(-19,80),(-28,69),(-47,60),(-60,72)]]:
  d.polygon([((x+180)*8,(90-y)*8) for x,y in p],fill=255)
 return fromim(im)
atlas=earth_map()
planetProg=make("""uniform sampler2D img;uniform float t,on;uniform vec3 globe;
const float pi=3.14159265359;
float grid(float g) {float w=fwidth(g);return (1.-smoothstep(.0,.014+w,abs(fract(g+.5)-.5)))*smoothstep(.3,.015,w);}
void main(){
 vec2 q=(uv*vec2(1080.,1920.)-globe.xy)/globe.z;
 q=mat2(.973,.231,-.231,.973)*q;
 float r=length(q);
 float z=sqrt(max(0.,1.-r*r));
 float g=.48;
 vec3 n=vec3(q.x,-q.y*cos(g)+z*sin(g),z*cos(g)+q.y*sin(g));
 float lat=asin(n.y)/pi;
 float lon=atan(n.x,n.z)/pi+.15+t*.065;
 vec2 m=vec2(lon,-lat)*138.;
 vec2 li=(floor(m)+.5)/138.;
 float land=textureLod(img,vec2(.5+li.x*.5,.5+li.y),2.).x;
 vec2 b=fract(m)-.5;b.x*=max(.34,cos(lat*pi));
 float size=.072+.143*land;
 float diff=length(b);
 float aa=max(.02,fwidth(diff)*.51);
 float ds=(1.-smoothstep(size-aa,size+aa,diff))*smoothstep(.06,.68,z)*smoothstep(.34,.66,cos(lat*pi));
 float lines=(grid(lon*12.)+grid(lat*12.))*.081;
 float edge=pow(1.-z,2.7);
 float near=exp(-abs(r-1.)*30.);
 vec3 c=mix(vec3(.32,.54,1.),vec3(.39,1.,.51),on);
 vec3 base=vec3(.051,.082,.14)+.13*vec3(.23,.36,.63)*(1.-q.x)*(.75-.39*q.y);
 vec3 p=base+c*(edge*.51+lines+.04)+ds*mix(vec3(.15,.23,.35),vec3(.43,.64,.85),land)*.8;
 p+=near*c*.34+vec3(.92,.31,.06)*smoothstep(.4,.96,q.x)*(.17+edge*.69);
 float a=.97*(1.-smoothstep(.999,1.001,r));
 frag=vec4(mix(c*.63,p,a),max(.44*exp(-abs(r-1.)*12.),a*.94));
}""".replace('smoothstep(.3,.015,w)','(1.-smoothstep(.015,.3,w))'))
def planet(t,g):
 atlas.use(0)
 R=1050-438*fast(t,0,.92)+30*sin(2*t)+780*ease(t,2.91,3.55)
 draw(planetProg,flat=True,globe=(540+64*sin(t*1.6),945+28*cos(t*2.15),R),t=t,on=g)
def pathline(path,q=1,c=gold,width=4,al=1,n=60):
 if al<=.001:return
 x,y=path(0)
 for j in range(1,n+1):
  X,Y=path(q*j/n);seg(x,y,X,Y,width,c,al);x,y=X,Y
def route(t):
 g=sm(t,1.26,1.65)
 bg(t,747,900,0,.61,g)
 planet(t,g*.6)
 def trace(p):
  if p<.55:return cubic([(156,1264),(340,1662),(1143,1351),(758,965)],sm(p,0,.55))
  return cubic([(858,964),(1309,421),(119,296),(236,691)],fast(p,.55,1))
 def mark(x,y,phase,c):
  p=phase%1
  dot(x,y,15+74*p,c,(1-p)**1.5,line=2.8)
  dot(x,y,15,c,.23,blur=22);dot(x,y,10,c);dot(x,y,4.7,white)
 p=.55*sm(t,.25,1.16)+.45*sm(t,1.74,2.92)
 a=sm(t,.05,.38)
 pathline(lambda j:trace(.55*j),min(1,p/.55),gold,3.8,.89*a,66)
 if p>.55:pathline(lambda j:trace(.55+.45*j),(p-.55)/.45,'d4ff7d',4,.94,69)
 mark(156,1264,t,gold)
 if t>2.42:mark(236,691,t-.51,lime)
 for j,(x,y) in enumerate([(339,760),(848,647),(605,1334),(311,1186),(485,524),(819,1434),(132,873)]):
  dot(x,y,10,'daebff',.34,line=2)
  dot(x,y,4.2,white,.6+.32*sin(t*3+j))
 k=kick(t,.03,.69,.66)
 end=sm(t,2.75,3.43)
 camera(540-102*end,960+92*end,.61+.39*k+.022*sin(2*t)+end*.08,-.125*(1-k)+.023*sin(2.6*t)-.19*end,rx=.000082*(1-sm(t,.06,1.4)),ry=.000042*sin(t*3))
 w=922;h=254;ax=sm(t,.01,.46)*(1-end)
 if ax>.001:
  box(540,999,w-17,h,90,'010719',.76*ax,blur=73)
  box(540,963,w,h,85,'273247',ax,'0b101e',slope=.24)
  box(540,962,w-4,h-4,83,'a7bcd6',ax*.45,'435168',line=2.7,slope=.6)
  box(540,961,w-11,h-11,81,'405272',ax*.14,line=2)
  dot(826,960,78,'84f03f',ax*g*.25,blur=88)
  box(224,963,171,171,53,'19222b',ax,'060b12',slope=.56)
  box(224,963,171,171,53,'617080',.55*ax,line=2)
  image(logo,224,962,133,al=ax)
  txt('DinoVPN',340,929,67,773,white,ax,-1)
  txt('Подключить',342,1015-12*g,38,575,'dce3f2',ax*(1-sm(t,1.24,1.43)),-1)
  txt('Подключено',342,1015+12*(1-g),38,595,'c2ff76',ax*sm(t,1.43,1.6),-1)
  box(811,962,227,132,66,'7788a0',ax,'53637b')
  box(811,963,222,126,63,'121b2c',ax,'3a4558')
  box(811,962,227,132,66,'61c325',g*ax,'aaef36')
  X=761+100*kick(t,1.26,1.71,.71)
  dot(X,968,57,'0e1725',ax*.73,blur=13)
  dot(X,962,55,white,ax,c2='e8ebf3')
  tick(X,962,sm(t,1.59,1.86),1.46,'386c11',ax)
  if t<1.63:burst(762,963,t-1.19,125,'ffc576',.83)
 camera()
 # Routing point is travelling in screen space; the switch swallows it on contact.
 def line(st):
  if st<.25:return cubic([(581,1098),(110,601),(-196,758),(156,1264)],fast(st,0,.25))
  return trace(.55*sm(st,.25,1.16)+.45*sm(st,1.74,2.92))
 x,y=line(t)
 op=(1-sm(t,1.13,1.29))+sm(t,1.79,1.98)*(1-sm(t,2.83,2.88))
 trail(line,t,.138,22,17,op,g)
 orb(x,y,27+1340*(1-fast(t,0,.21)),op,g,halo=.92)
 if t>2.83:
  r=ease(t,2.83,3.43)
  x,y=cubic([(236,691),(189,1119),(-82,930),(124,1235)],r)
  if r>0:
   box(540,960,1084,1924,0,'101620',.93*sm(r,.31,1.))
   dot(x,y,155,'ff410d',.61*sm(r,.4,1),blur=317)
  orb(x,y,28,sm(t,2.83,2.88),1-r,halo=.78)
def data(t,readout=None):
 k=fast(t,.04,2.01)
 # Continuous, monotonic readout.
 p=sm(t,-.12,1.97)
 X=133+p*814
 def rise(v):return (.024+.91*v*v+.09*sin(v*4.32)**2)
 def graph(v):return 133+814*v,1245-493*rise(v)
 x,y=graph(p)
 bg(t,x-12,y-56,0,.84)
 push=ease(t,2.056,2.38)
 camera(540,960,.862+.14*fast(t,-.06,.7)+1.2*push,-.052*(1-k)+.014*sin(t*2),540+352*push,960-179*push,rx=.00007*(1-k),ry=-.000047*(1-k))
 for i in range(5):box(540,1248-i*119,869,2,1,'bdcfeb',.21*sm(t,0,.47))
 for j in range(10):
  r=j/9
  v=kick(t,r*1.27-.18,r*1.27+.54,.47)
  h=max(3,495*rise(r)*v)
  q=sm(t,.93+r*.77,1.36+r*.59) if j==9 else 0
  clr=tint('f2f4ff','ffbf11',q);end=tint('8195ad','ff650c',q)
  box(133+814*r,1248-h/2,52,h,9,clr,.87*v,end,slope=.12)
  box(133+814*r,1248-h/2,52,h,9,white,.38*v,line=1.5)
  if q>.01:box(947,1248-h/2,58,h,14,'ff8501',q*.51,blur=50)
 txt('Отправка',105,614,52,610,white,sm(t,.04,.45),-1)
 count=str(min(100,int(100*(p if readout is None else sm(readout,-.12,1.97))+.04)))
 a=sm(t,-.11,.25)
 txt(count,94,784,249,740,white,a,-1)
 txt('%',99+tw(count,249,740)+17,795,187,715,'ffb122',a,-1)
 for j in range(10):dot(133+814*j/9,1291,4.5,'ffb105' if j/9<=p else 'acb3bc',.92)
 pathline(graph,p,'ffa819',5,1,70)
 for j in [0,.333,.666,1]:
  if p>=j:
   xx,yy=graph(j);dot(xx,yy,10,navy);dot(xx,yy,9,'ffb42c',1,line=2.6)
 trail(lambda st:graph(sm(st,-.12,1.97)),t,.238,31,16,1)
 if push<=.00001:orb(x,y,24,halo=1.)
 camera()
 if push>.00001:
  x1,y1=cubic([(x,y),(925,487),(399,599),(540,960)],push)
  bgR=1310*sm(push,.03,.91)
  if bgR:dot(x1,y1,bgR,'faf8f6',1,blur=46*(1-push))
  orb(x1,y1,24+193*push,halo=.87-.64*push)

def shutter(t):
 bg(t,l=1)
 dot(537,1001,395,'444567',.22,blur=76)
 dot(540,960,407,'1f2938')
 n=7
 q=.5+.5*cos(t*5)
 # Real mechanical aperture assembled from seven blades.
 R=62+173*q
 orb(540,960,R*1.01,halo=.61)
 for j in range(n):
  a=t*1.9+tau*j/n
  def v(r,k):return (540+r*cos(k),960+r*sin(k))
  seg(*v(R,a),*v(396,a+.23+q*.58),5,'98a6bb',.86)
  seg(*v(R,a),*v(R,a+tau/n),5,'c6d1de',.57)
 dot(540,960,389,'718195',.68,line=3)
def heartBeat(t):
 bg(t,l=1)
 a=1+.205*bell(t%1,.26,.066)+.109*bell(t%1,.46,.085)
 q=(t+.4)%1
 dot(540,958,263,'ff5a0e',.17,blur=168)
 dot(540,958,218+221*q,'fa7a3a',1-q,line=7)
 image(heart,540,960,540*a,col='ff5419',a=sin(5*t)*.06)
def frequency(t):
 box(540,960,1200,2200,0,'ffbc16',1,'f8310e',slope=.46)
 for j in range(45):
  a=(.51+.46*cos(j*.48+t*8))*(.33+.67*sin(j*6.67+t*6)**2)
  r=18+(sin(j/44*pi))**.45*358*a
  box(56+22*j,961,12,r,6,white,.84)
def world(t):
 bg(t,385,889,i=.47);planet(t+1.,.32+.25*cos(t*3))
 path=lambda a:cubic([(64,1215),(130,781),(710,494),(952,1008)],a)
 a=(.4+t*.58)%1
 pathline(path,1,'98bddd',3,.5);pathline(path,a,'ffc81a',9)
 orb(*path(a),56,halo=1)
tileProg=make("""uniform sampler2D img;uniform float crop;uniform float roundness;
void main(){
 vec2 p=uv-.5;
 vec2 dl=abs(p)*vec2(1.,1.7778)-.5*vec2(1.,1.7778)+roundness;
 float f=length(max(dl,0.))+min(0.,max(dl.x,dl.y))-roundness;
 vec4 c=texture(img,.5+p*crop);
 frag=vec4(c.rgb,1.-smoothstep(-.003,.003,f));
}""")
@lru_cache(1)
def mini():
 return target(342,608,True)
def tilewall(t,center):
 # Staggered travel in Z. Each tile is a live render of its own animation.
 global C
 saved=ctx.fbo
 bg(t,805,899,i=.43)
 k=ease(t,.02,.71);q=ease(t,1.51,2.22)
 z=1+2.52942*(1-k)+2.52942*q-.045*sin(pi*u(t,.71,1.51))
 a=-.143*(1-k)*sm(t,.0,.55)+.039*sin(3*t)*k*(1-q)
 fn=[(intro,.22+.61*t),(chat,.09+.73*t),(keyboard,.16+.83*t),(shutter,t),(liquid,.81+t),(data,.025+.92*t),(frequency,t),(world,t),(heartBeat,t)]
 tex,fb=mini()
 for i,(render,st) in enumerate(fn):
  x,y=(i%3-1),(i//3-1)
  if i!=4 and z>3.32:continue
  if i==4:
   tex,fb=fullTile
  else:tex,fb=mini()
  fb.use();fb.clear(.08,.098,.142,1.)
  camera()
  if i==4 and t>1.245:finalChat(t-2.22)
  elif render==data:data(st,.025+.92*center)
  else:render(st)
  saved.use()
  K=sm(t,.01,.98)*(1-sm(t,1.33,2.22))
  camera(540,960,z,a,rx=K*.000126*cos(t*3.1),ry=K*.000049*sin(t*2.7))
  X=540+x*(328+7*sin(2*t))+x*(1-k+q)*44
  Y=960+y*575+(1-k)*cos(3*i)*92*(i!=4)
  ww=306*(1+.024*sin(t*4.5+i)*K);hh=ww*16/9
  tex.use(0)
  draw(tileProg,X,Y,ww,hh,angle=K*.018*sin(i*3.5+t*4.),crop=1.-.031*K,roundness=.048)
 camera()
# Soft optical finishing pass. Pixel space is top-down through all framebuffers.
resolve=make("""uniform sampler2D src;uniform float amount;uniform vec2 focus;uniform float defocus,warp;
vec3 around(vec2 m,vec2 v){
 return (texture(src,m+v).rgb+texture(src,m-v).rgb+texture(src,m+vec2(-v.y,v.x)).rgb+texture(src,m-vec2(-v.y,v.x)).rgb)*.25;
}
void main(){
 vec2 q=uv-focus;
 float f=defocus*pow(smoothstep(.04,.53,abs(q.y)),1.6);
 vec3 a=texture(src,uv).rgb;
 if(f>.03){
  vec3 b=around(uv,vec2(.00085*f,.00041*f))*.42+around(uv,vec2(.00008*f,.00112*f))*.31+around(uv,vec2(.00171*f,-.00127*f))*.27;
  a=mix(a,b,.82);
 }
 if(warp>.0001){
  vec3 b=vec3(0.);
  for(int i=0;i<9;i++){
   vec2 st=q*warp*(float(i)-4.)/4.;
   b+=texture(src,uv+st).rgb;
  }
  a=mix(a,b/9.,.83);
 }
 frag=vec4(a,amount);
}""")
grade=make("""uniform sampler2D src;uniform float tm;
float hash(vec2 p) {
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
void main(){
 vec3 col=texture(src,uv).rgb;
 float grain=hash(gl_FragCoord.xy+fract(tm*.43)*1024.)+hash(gl_FragCoord.yx+tm*517.)-1.;
 col=clamp((col-.5)*1.028+.495,0.,1.);
 col+=grain*(.008+.012*col.b*(1.-col.b));
 frag=vec4(col,1.);
}""")
W=1080;H=1920;FPS=30;DURATION=18.6
def setup(w):
 global W,H,raw,accum,result,fullTile,aaTarget
 W=w;H=round(w*16/9)
 aaTarget=ctx.framebuffer([ctx.renderbuffer((W,H),4,samples=4)],ctx.depth_renderbuffer((W,H),samples=4))
 raw=target(W,H,True);accum=target(W,H);result=target(W,H);fullTile=target(W,H,True)
def direct(t,center):
 if t<1.95:intro(t)
 elif t<4.26:chat(t-1.95)
 elif t<7.02:keyboard(t-4.26)
 elif t<10.45:route(t-7.02)
 elif t<12.83:data(t-10.45,center-10.45)
 elif t<13.64:liquid(t-12.83)
 elif t<15.86:tilewall(t-13.64,center-13.64)
 else:finalChat(t-15.86)
def frame(t,samples=1):
 a,b=raw;z,fb=accum;tex,out=result
 for j in range(samples):
  st=t+((j+.5)/samples-.5)*.51/FPS
  useAA=4.26<=st<7.02 or 12.83<=st<13.64
  screen=aaTarget if useAA else b
  screen.use();screen.clear(.9,.868,.84,1.)
  camera();direct(st,t)
  if useAA:ctx.copy_framebuffer(b,aaTarget)
  camera()
  focus=(.52,.5)
  warp=0
  for at in [1.87,4.23,6.99,10.43,12.79,13.97,15.48]:warp+=.056*bell(st,at,.119)
  f=0.
  if 4.26<=st<7.02:f=2.61+.56*sin(st*4)
  fb.use();a.use(0)
  draw(resolve,flat=True,amount=1./(1+j),focus=focus,defocus=f,warp=warp)
 out.use();z.use(0);draw(grade,flat=True,tm=t)
 return out.read(components=3,alignment=1)
def sheet(points,cols,w,filename='overview.jpg',samples=1):
 setup(w)
 out=Image.new("RGB",(W*cols,H*math.ceil(len(points)/cols)))
 for i,p in enumerate(points):
  im=Image.frombytes("RGB",(W,H),frame(p,samples))
  out.paste(im,(i%cols*W,i//cols*H))
 out.save(filename,quality=95)
def render(w=1080,s=2,name='picture',fps=30,start=0,stop=DURATION):
 global FPS
 FPS=fps
 setup(w)
 ff=imageio_ffmpeg.get_ffmpeg_exe()
 cmd=[ff,'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','4','-preset','veryfast','-crf','15','-movflags','+faststart',name+'.mp4']
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 t0=time.time()
 try:
  for i in range(round(start*fps),round(stop*fps)):
   k=i/fps
   smp=1 if s==1 else (s if 4.17<=k<=7.24 or 13.64<=k<=15.86 else min(s+1,4))
   p.stdin.write(frame(k,smp))
   if i%30==0:print(i,round(time.time()-t0,1),ctx.error,flush=True)
 finally:
  p.stdin.close();code=p.wait()
 assert code==0
 print('done',time.time()-t0)



def mix_film():
 """Mix the original 18.6 second stereo Sound take and align its UI transients."""
 from pathlib import Path
 import subprocess as sp
 import sys,wave,os
 os.chdir(Path(__file__).parent)
 sys.path.insert(0,"vendor")
 import numpy as np
 import imageio_ffmpeg as ff
 file=next(Path('.').glob('music-18.6s-*.wav'))
 with wave.open(str(file),'rb') as r:
  rate=r.getframerate()
  assert (rate,r.getnchannels(),r.getsampwidth())==(48000,2,2)
  signal=np.frombuffer(r.readframes(r.getnframes()),dtype='<i2').astype('float64').reshape(-1,2)/32768.
  assert len(signal)==int(rate*18.6)
 mix=signal.copy()
 def isolate(t,end,cut):
  x=signal[round(t*rate):round(end*rate)].copy()
  m=np.linspace(0,1,len(x))
  mask=np.minimum(np.clip(m/.12,0,1),np.clip((1-m)/.25,0,1))**2
  fr=np.fft.rfftfreq(len(x),1/rate)
  roll=1./(1.+(cut/(fr+.01))**8)
  freq=np.fft.rfft(x,axis=0)
  return np.fft.irfft(freq*roll[:,None],axis=0,n=len(x))*mask[:,None]
 def at(t,clip,amp=1.):
  i=round(rate*t);mix[i:i+len(clip)]+=amp*clip
 # Send, enable the switch and answer with the tiny high notification already in this mix.
 click=isolate(4.741,4.817,1300)
 at(3.267,click,.57)
 at(8.44,click,.72)
 notify=isolate(16.37,16.672,610)
 at(16.37,notify,-.76)
 at(17.00,notify,1.20)
 mix*=1.53
 mix[-4800:]*=np.linspace(1.,0.,4800)[:,None]
 print('peak / rms dB',20*np.log10(abs(mix).max()),20*np.log10(np.sqrt(np.mean(mix**2))))
 assert abs(mix).max()<.97
 with wave.open('mix.wav','wb') as w:
  w.setparams((2,2,rate,len(mix),'NONE','not compressed'));w.writeframes(np.int16(mix*32767.).tobytes())
 if '--sound' not in sys.argv:
  sp.run([ff.get_ffmpeg_exe(),'-hide_banner','-v','error','-y','-i','DinoVPN-Master.mp4','-i','mix.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','-metadata','title=DinoVPN | Привет.','DinoVPN-Privet.mp4'],check=True)
 

if __name__=='__main__':
 if '--mix' in sys.argv:
  mix_film()
 else:
  render(1080,3,'DinoVPN-Master',60)
