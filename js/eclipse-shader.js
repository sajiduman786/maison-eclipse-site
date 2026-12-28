// Shader de l'éclipse, repris de film.html (Maison Éclipse).
// Changement principal : tout est calculé par rapport au centre et à la taille
// du logo, au lieu d'une image 3840 x 2160 fixe. L'animation s'adapte donc
// à n'importe quel écran (ordinateur, téléphone en hauteur).
//
// Uniforms ajoutés :
//   L : centre du logo à l'écran (pixels, origine en bas à gauche)
//   K : pixels du film d'origine par pixel d'écran, au moment du logo
//   Z : pixels d'écran par pixel du film d'origine, au début (pour les étoiles)
//   sd : décalage des étoiles (elles glissent quand on fait défiler)
//   sh : position du reflet qui passe sur le logo doré
//   t  : sert seulement au mouvement de la couronne, du grain et des étincelles

export const fragmentShader = /* glsl */ `
uniform vec2 S,C,L,sd;uniform float R,K,Z,t,sh,off,tot,fl,cg,dim,rev,sunA,fade,wb,bb,aw;uniform sampler2D A,B;
vec3 tm(vec3 o){o*=1.12;o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);return pow(clamp(o,0.,1.),vec3(.80));}
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}return s/.94;}
#define ss smoothstep
void main(){
vec2 f=gl_FragCoord.xy,u=(f-C)/R;float r=length(u),aa=1.1/R;vec2 d=u/max(r,1e-3);
float gm=0.,tx=0.,eg=0.;vec3 gcol=vec3(0.); // forme dorée, texte, arêtes et couleur de l'or (pour le passage au fond clair)
// position dans le film d'origine (3840 x 2160), pour lire les textures du logo
vec2 p=vec2(1920.,1429.)+(f-L)*K,tc=p/vec2(3840.,2160.);
vec2 ed=ss(vec2(0.),vec2(.03),tc)*ss(vec2(1.),vec2(.97),tc);float inb=ed.x*ed.y;
vec4 tb=texture2D(B,tc,-.7)*inb; // -.7 : lecture plus nette de la texture quand elle est réduite
vec2 md=normalize(vec2(1.,.36)),mu=u-md*off;float mr=length(mu);vec2 dd=mu/max(mr,1e-3);
vec3 col=vec3(0.);float g=max(r-.96,0.),e=max(r-1.,0.);
float lim=1.003+.005*(fb(dd*11.+3.)-.5)+.0025*(fb(dd*70.)-.5);
float moon=1.-ss(lim-aa,lim+aa,mr);
if(sunA>.001&&r<1.02){
 float s=1.-ss(.985-aa,.985+aa,r),mu0=sqrt(max(0.,1.-r*r*1.02));
 float gr=fb(u*42.+t*.05)*.5+fb(u*95.-t*.08)*.5,sp=ss(.76,.84,fb(u*7.3+vec2(8.4,2.7)))*mu0;
 vec3 sc=mix(vec3(1.,.55,.20),vec3(1.,.90,.70),pow(mu0,.55))*(.42+.75*mu0);
 sc*=.66+.68*gr;sc*=1.-.65*sp;
 // Perles de Baily : juste avant le diamant, le dernier croissant de Soleil passe entre les montagnes du bord
 // de la Lune et se casse en un chapelet de points. Ils s'éteignent depuis les bouts (aw rétrécit) jusqu'au dernier.
 float bead=1.;
 if(bb>.001){float a0=atan(-md.y,-md.x),da=mod(atan(u.y,u.x)-a0+3.14159,6.28318)-3.14159;
  float cl=floor(da*42.),cf=fract(da*42.)-.5,hb=h(vec2(cl,7.));
  float pk=ss(.42,.04,abs(cf))*step(.42,hb)*(.55+.9*h(vec2(cl,3.)))*exp(-pow(da/aw,2.));
  float gap=mr-lim; // distance au bord de la Lune : les perles sont tout contre lui
  bead=mix(1.,pk*ss(.016,.004,gap),bb);
  col+=vec3(1.,.95,.84)*pk*bb*exp(-pow((gap-.004)/.0055,2.))*(1.-ss(.975,.99,r))*2.2;}
 col+=sc*s*.82*sunA*bead;}
if(tot>.001){
 float an=atan(u.y,u.x),sw=.07*e*sin(2.*an+.6)+.025*e*sin(5.*an+1.);
 vec2 w=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*d;
 float eq=pow(abs(dot(w,normalize(vec2(1.,.28)))),1.7);
 float n1=fb(w*2.3+vec2(4.,1.+t*.012)),n2=fb(w*8.+vec2(e*.22-t*.02,9.)),n3=fb(w*32.+vec2(e*.6,e*.35-t*.03)),n4=fb(w*95.+vec2(e*1.1-t*.03,3.));
 float th=.30+1.5*pow(n3*.68+n4*.32,1.8)*(.5+n2);
 float lg=mix(2.3,.95,clamp(eq*.8+n1*.6-.22,0.,1.));
 float co=1.7*exp(-e*15.)+.70*exp(-e*4.4)*(.5+.9*n2)*mix(1.,th,.35)+.62*exp(-e*lg)*mix(1.,th,ss(0.,.3,e))*(.30+1.15*n1)+.028*exp(-e*.42);
 co*=mix(1.,.25+1.15*tb.g,dim);
 col+=mix(vec3(1.,.985,.96),vec3(1.,.87,.66),dim*.9)*co*cg*1.2*ss(.985,1.003,r);
 float pr=ss(.60,.82,fb(d*5.3+vec2(2.1,7.7)))*ss(.055,.0,e-.035*fb(d*30.+t*.05))+.55*exp(-e*70.);
 col+=vec3(1.,.50,.22)*pr*tot*(1.-dim)*.55*ss(.995,1.004,r);
 vec2 q0=(f+sd)/(54.*Z),sc=floor(q0),sf=fract(q0)-.5;float sr=h(sc+2.);
 if(sr>.88){vec2 so=(vec2(h(sc+5.),h(sc+8.))-.5)*.7;float sz=mix(1700.,420.,pow((sr-.88)/.12,4.));
 col+=mix(vec3(1.,.9,.75),vec3(.9,.95,1.),h(sc+1.))*exp(-dot(sf-so,sf-so)*sz)*(.12+pow((sr-.88)/.12,5.)*.9)*(.85+.15*sin(t*3.+sr*900.))*tot*(1.-.5*dim)*ss(1.4,3.2,r);}
}
if(moon>0.){float ma=fb(mu*2.4+11.),c1=fb(mu*9.+2.),c2=fb(mu*26.);
 vec3 mc=vec3(.030,.029,.028)*(.5+.35*ss(.25,.75,ma)+.45*c1+.5*c2)*sqrt(max(0.,1.-min(1.,mr*mr*.92)))*tot*(1.-dim);
 col=mix(col,mc,moon);}
float gc=max(0.,length(u+md*(.95-.55*off))-.25);col+=vec3(1.,.72,.38)*(.20*exp(-gc*2.6)+.05*exp(-gc*.8))*sunA*ss(-.1,1.5,off);
if(fl>.001){vec2 q=u+md*.985;float ql=length(q),a2=atan(q.y,q.x);
 float sp=(pow(abs(cos(a2*3.+.5)),140.)*exp(-ql*1.7)*.55+pow(abs(cos(a2*3.+1.05)),260.)*exp(-ql*3.)*.3);
 col+=vec3(1.,.97,.91)*fl*(.026/(ql*ql+.0035)+.42*exp(-ql*2.4)+sp+.07*exp(-ql*.7));
 // traînée horizontale d'objectif de cinéma (anamorphique)
 col+=vec3(1.,.94,.84)*fl*(exp(-abs(q.y)*45.)*exp(-abs(q.x)*.9)*.38+exp(-abs(q.y)*170.)*exp(-abs(q.x)*.3)*.3);}
// étincelles dorées portées par la vague de lumière qui révèle le logo
if(rev>0.&&rev<1.){vec2 qs=u*11.+vec2(0.,-t*.25),ci=floor(qs),cf=fract(qs)-.5;float rr=h(ci+31.);
 if(rr>.86){float wv2=mix(.2,9.4,rev*rev*(3.-2.*rev)),near=exp(-pow((r-wv2+1.1)/1.1,2.));
  vec2 so=(vec2(h(ci+3.),h(ci+7.))-.5)*.6;float spk=exp(-dot(cf-so,cf-so)*(700.+900.*h(ci+9.)));
  col+=vec3(1.,.80,.46)*spk*near*(.55+.45*sin(t*7.+rr*300.))*1.8*(1.-ss(.8,1.,rev));}}
vec3 k=texture2D(A,tc,-.7).rgb;k.b*=inb;float wt=tb.r;
if(rev>0.&&(k.b>.002||wt>.002)){
 float di=r<1.02?1.15+dot(u,normalize(vec2(.8,.6)))*.55:r;
 float wv=mix(.2,9.4,rev*rev*(3.-2.*rev)),on=1.-ss(wv-1.6,wv,di),hot=exp(-pow((di-wv+.9)/.8,2.))*(1.-ss(.86,1.,rev));
 vec2 fo=vec2(fb(p*.011+20.),fb(p*.011+50.))-.5,mi=vec2(n(p*.55),n(p*.55+9.))-.5;
 vec3 N=normalize(vec3((k.rg*2.-1.)*1.25+fo*.22+mi*.030,1.));
 vec3 V=normalize(vec3(-u*.045,1.)),Rv=reflect(-V,N);
 float a=sh;
 float b1=ss(.34,.0,abs(Rv.x*.8+Rv.y*.55-a-u.x*.10+u.y*.03)),b2=ss(.22,.0,abs(Rv.y-.62)),b3=ss(.5,.95,-Rv.x)*.5;
 float en=.17+.20*(Rv.y*.5+.5)+.62*b1+.75*b2+.28*b3+.12*fb(Rv.xy*3.+4.);
 vec3 Lc=normalize(vec3(-u,.55)),H=normalize(Lc+V);
 float bk=(max(dot(N,Lc),0.)*.55+pow(max(dot(N,H),0.),40.)*1.6)/(1.+r*r*.16);
 vec3 F=vec3(1.,.70,.33);
 vec3 go=F*en*.58+F*F*.03+vec3(1.,.80,.48)*bk*.36+vec3(1.,.90,.68)*(b2*b1*.45+hot*.5*(.3+en));
 vec3 wh=vec3(.90,.885,.86)*(.78+.25*b1)+hot*.5;
 go=pow(go,vec3(1.2))*1.15; // plus de contraste dans l'or : ombres plus profondes, reflets plus vifs
 eg=ss(.35,.95,length(k.rg*2.-1.)); // arêtes du relief
 gcol=go*mix(1.05,1.45,ss(2.7,3.1,r));gm=k.b*on;tx=wt*on;
 col=mix(col,gcol,gm);col=mix(col,wh,tx);}
vec3 o=col*1.12;o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);
o=pow(clamp(o,0.,1.),vec3(.80));
// Le site s'illumine : une vague de lumière part du logo et passe l'écran en ivoire (#F7F2E8). Le logo reste doré.
if(wb>0.){
 vec3 iv=vec3(.969,.949,.910);
 vec3 gw=tm(gcol)*vec3(.86,.73,.50)*(1.-.28*eg); // or plus profond et arêtes plus sombres, pour ressortir net sur le clair
 vec3 tw=vec3(.66,.51,.25); // « EXTRAIT DE PARFUM » passe du blanc au doré foncé
 float wv3=wb*wb*(3.-2.*wb),fr=mix(-.6,14.,wv3),fw=1.-ss(fr-1.4,fr,r);
 vec3 lumi=mix(iv,vec3(1.,.99,.965),.7*exp(-max(r-1.,0.)*.9)*(1.-wv3*.6)); // plus lumineux près du logo
 vec3 wsc=mix(lumi,gw,gm);wsc=mix(wsc,tw,tx);
 o=mix(o,wsc,fw);
 o+=vec3(1.,.80,.45)*exp(-pow((r-fr+.6)/.7,2.))*.6*(1.-ss(.8,1.,wb)); // bord doré de la vague
}
vec2 vg=(f/S-.5);o*=1.-.35*dot(vg,vg)*2.*(1.-wb);
o*=fade;o+=(h(f*.7+fract(t*7.13)*61.)-.5)*.013;
gl_FragColor=vec4(clamp(o,0.,1.),1.);}
`;

export const vertexShader = /* glsl */ `void main(){gl_Position=vec4(position.xy,0.,1.);}`;
