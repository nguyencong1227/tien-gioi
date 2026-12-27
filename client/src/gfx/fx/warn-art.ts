/**
 * Hình báo trước đòn BD-01..04 (#2942; người dùng duyệt 27/12, mục 116): tròn (đất nứt), vành khuyên (lửa cuốn), quạt (vết cào), đường (mũi tên).
 * Vùng của mỗi đòn một cỡ (r 55-290, đường tới 540 px) nên KHÔNG nạp tờ: shader vẽ thẳng theo số đo máy chủ gửi, từng điểm một theo lưới 1 px thế giới.
 * Công thức là bản GLSL của `veVung` (`client/scripts/vat-the/bao-truoc.mjs`, hình trên trang duyệt): sửa một bên phải sửa bên kia, `check-warn-bolt-fx.mjs` so hai bản.
 * `bao-truoc/nut.png` = khe nứt của vùng tròn: R khoảng cách tới khe gần nhất (0,06 r = 255), G nửa bề rộng khe (4 px = 255). Sinh bằng `npm run cong -w client`.
 */
import Phaser from "phaser";
import { loadStrip } from "../strip-sheet";
import type { WarnImage } from "./telegraph-layer";

const KEY = "bd-nut";
const NAME = "BaoTruoc";

// v = r, r0 | arc | w, góc, dáng (0 tròn, 1 vành, 2 quạt, 3 đường); t = tiến độ, khung, khung đáp (0 = chưa), đang đứng trong; o = góc + cỡ khung vẽ
const FRAG = `precision highp float;
uniform sampler2D uMainSampler;
uniform vec4 v,t,o;
varying vec2 outTexCoord;
const float P=3.14159265;
void main(){
gl_FragColor=vec4(0.);
float c=cos(v.z),s=sin(v.z),R,g,d,m,e,n=0.,z=0.,f,h=v.y*.5,a,q=t.y/8.;
vec2 l=(floor(mat2(c,s,-s,c)*(o.xy+outTexCoord*o.zw))+.5)*mat2(c,s,-s,c);
R=length(l);
g=R<.5?0.:atan(l.y,l.x);
d=v.x-R;m=R/v.x;e=g*v.x;
if(v.w>2.5){
f=l.x-clamp(l.x,0.,v.x);
d=h-length(vec2(f,l.y));m=(l.x+h)/(v.x+v.y);e=f==0.?l.x:atan(l.y,abs(f))*h;
f=fract((l.x+abs(l.y)*.8)/32.-q);
if(d>9.&&f<.3)n=1.-f*1.6;
}else if(v.w>1.5){
f=h-abs(g);
f=f<P*.5?R*sin(f):R;
if(d>=f)e=R;
d=min(d,f);
f=(g/v.y+.5)*5.;a=floor(f);
if(m>=.14)n=max(0.,1.-abs(f-a-.5+.1*sin(R*.17+a*2.4))*v.y*.2*R/max(.6,5.*pow(max(0.,sin(P*min(1.,(m-.14)/.8))),.8)));
}else if(v.w>.5){
f=R-v.y;m=f/(v.x-v.y);
if(f<d){d=f;z=1.;e=g*v.y;}
f=fract(g/P*5.-m*1.5+q);
if(f<.4)n=sin(f*2.5*P)*.95;
}else{
vec4 x=texture2D(uMainSampler,l/v.x*.5+.5);
n=max(0.,1.-x.r*.06*v.x/(x.g*4.));
}
if(d<0.)return;
vec3 S=vec3(1.,.914,.722),V=vec3(1.,.69,.251),C=vec3(1.,.416,.188),D=vec3(.847,.165,.125),k;
bool i=m<=t.x,u=t.x>.8;
f=(t.x-m)*(v.x-(z>0.||v.w==1.?v.y:0.));
h=z>0.?0.:(3.+6.*t.x)*(.35+.65*abs(sin(e*.21+sin(e*.047)*2.)))*(.8+.2*sin(q*2.*P+e*.13));
a=1.;
c=t.z>0.?1.-(t.z-1.)/3.:1.;
if(t.w>0.&&z<.5&&d<3.)k=vec3(1.);
else if(d<(z>0.?2.6:1.6)){k=z>0.?vec3(.561,.941,.816):t.z>0.||u?S:V;a=c;}
else if(d<(z>0.?4.:2.8)){k=vec3(.29,.047,.071);a=.843*c;}
else if(d<2.8+h){k=d<2.8+h*.45?V:C;a=.882*c;}
else if(t.z>0.){k=n>.35?S:t.z<1.5?V:C;a=n>.35?c:.745*c*c;}
else if(i&&f<2.2){k=S;a=.92;}
else if(i&&f<5.){k=C;a=.745;}
else if(n>.55){k=i?u?S:V:D;a=i?.92:.47;}
else if(n>.2){k=i?C:D;a=i?.745:.314;}
else{k=D;a=i?.36+.227*t.x:.157;}
gl_FragColor=vec4(k*a,a);
}`;

class BaoTruocPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  /** Mỗi vùng một bộ số đo: vẽ xong vùng trước rồi mới đổi số. */
  onBind(img?: WarnImage): void {
    if (!img?.so) return;
    this.flush();
    const s = img.so;
    this.set4f("v", s[0]!, s[1]!, s[2]!, s[3]!);
    this.set4f("t", s[4]!, s[5]!, s[6]!, s[7]!);
    this.set4f("o", s[8]!, s[9]!, s[10]!, s[11]!);
  }
}

/** Xin ảnh khe nứt; hỏng mạng thì giữ hình cũ. */
export function loadWarnArt(scene: Phaser.Scene): void {
  if (scene.renderer.type !== Phaser.WEBGL) return;
  const alive = () => scene.sys.isActive();
  loadStrip(scene, { key: KEY, url: "/assets/bao-truoc/nut.png", w: 256, h: 256, count: 1 }, alive)
    // khoảng cách phải nội suy: khe mảnh hơn một ô của ảnh
    .then((ok) => ok && scene.textures.get(KEY).setFilter(Phaser.Textures.FilterMode.LINEAR))
    .catch(() => false);
}

/** Một hình mới; `null` khi chưa sẵn sàng (Canvas 2D, ảnh chưa về): giữ hình cũ. */
export function makeWarnImage(scene: Phaser.Scene): WarnImage | null {
  if (!scene.textures.exists(KEY)) return null;
  const { pipelines } = scene.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
  if (!pipelines.has(NAME))
    pipelines.add(NAME, new BaoTruocPipeline({ game: scene.game, fragShader: FRAG }));
  return scene.add.image(0, 0, KEY).setPipeline(NAME) as WarnImage;
}
