// 단면과 소 그림을 그리는 함수
{let uid=0;
const path=p=>{const n=p.length,f=v=>v.toFixed(1);let s=`M${p[0].map(f)}`;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];s+=`C${f(b[0]+(c[0]-a[0])/6)},${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(d[0]-b[0])/6)},${f(c[1]-(d[1]-b[1])/6)} ${f(c[0])},${f(c[1])}`}return s+'Z'};
const box=p=>{const X=p.map(q=>q[0]),Y=p.map(q=>q[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
// 도형 안에서 가장 넓은 자리(이름표를 놓을 곳)
const spot=p=>{const[a,b,c,d]=box(p);let best=[0,0,0];for(let i=1;i<24;i++)for(let j=1;j<16;j++){const x=a+(c-a)*i/24,y=b+(d-b)*j/16;let inn=false,m=1e9;for(let k=0,l=p.length-1;k<p.length;l=k++){const[x1,y1]=p[k],[x2,y2]=p[l];if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inn=!inn;const t=Math.max(0,Math.min(1,((x-x1)*(x2-x1)+(y-y1)*(y2-y1))/((x2-x1)**2+(y2-y1)**2)));m=Math.min(m,Math.hypot((x-x1-t*(x2-x1))*.6,y-y1-t*(y2-y1)))}if(inn&&m>best[2])best=[x,y,m]}return best};
const fat=(p,kind,seed)=>{if(kind==='plain')return'';let s=seed*7919+17;const R=()=>(s=s*16807%2147483647)/2147483647,f=v=>v.toFixed(1),[x0,y0,x1,y1]=box(p),h=y1-y0,A=(x1-x0)*h;let o='';
 if(kind==='half')return hatch(16)+net(34,44);if(kind==='hatch')return hatch(10);if(kind==='net')return net(19,25);
 function hatch(g){let o='';for(let x=x0-h;x<x1+20;x+=g)o+=`<path d="M${f(x)},${f(y1)}q${f(h*.4+R()*8)},${f(-h*.45)} ${f(h*.9+R()*8)},${f(-h)}" stroke-width="${f(1.6+R()*2.4)}"/>`;return o}
 function net(a,b){let o='';for(let y=y0;y<y1+a;y+=a)for(let x=x0;x<x1+b;x+=b){const j=()=>f(R()*9-4.5);o+=`<path d="M${f(x+R()*8-4)},${f(y+R()*8-4)}l${f(b/2+R()*8-4)},${f(-a/2+R()*8-4)}l${f(b/2+R()*8-4)},${f(a/2+R()*8-4)}l${j()},${f(a*.6+R()*6)}" stroke-width="${f(2+R()*2)}"/>`}return o}
 if(kind==='bolt'){for(let i=0;i<6;i++){let x=x0+(x1-x0)*(.1+i*.15),y=y0+R()*h*.2,d=`M${f(x)},${f(y)}`,b='';while(y<y1){const nx=x+(R()-.5)*52,ny=y+20+R()*22;d+=`L${f(nx)},${f(ny)}`;if(R()>.35){const q=R()>.5?1:-1;b+=`<path d="M${f(nx)},${f(ny)}l${f(q*(12+R()*14))},${f(8+R()*8)}l${f(q*(4+R()*12))},${f(-4+R()*18)}" stroke-width="1.8"/>`}x=nx;y=ny}o+=`<path d="${d}" stroke-width="${f(2.4+R()*1.8)}"/>${b}`}return o}
 const[den,len,w,base]={fine:[95,17,2,-.5],mid:[200,17,2.1,.4],few:[1000,24,2,.3],tough:[800,32,1.5,-.15]}[kind];
 for(let i=0;i<A/den;i++){const x=x0+R()*(x1-x0),y=y0+R()*h,a=base+(R()-.5)*(kind==='tough'?.4:2),l=len*(.4+R()),c=Math.cos(a)*l,d=Math.sin(a)*l;o+=`<path d="M${f(x)},${f(y)}q${f(c*.5+(R()-.5)*9)},${f(d*.5+(R()-.5)*9)} ${f(c)},${f(d)}" stroke-width="${f(w*(.5+R()*.9))}"/>`}
 return o};
// o: sel 강조할 근육, tint 색칠, label 이름표, flip 위아래, mir 좌우, tap 누르기, name 설명
KK.cut=(st,o={})=>{const id='c'+(uid++),[a,b,c,d]=box(st.o),k=Math.min(570/(c-a),345/(d-b))*(st.z||1),ox=300-(a+c)/2*k,oy=235-(b+d)/2*k;
 const P=p=>p.map(([x,y])=>{x=x*k+ox;y=y*k+oy;return[o.mir?600-x:x,o.flip?470-y:y]});let defs='',g='',tx='',done={};
 const hit=k=>o.sel===k||(KK.SAME[o.sel]||[]).includes(k);st.m.forEach(([key,p0,kind,ex],i)=>{const p=P(p0),pd=path(p),m={...KK.M[key],...ex},on=!o.sel||hit(key);
  defs+=`<clipPath id="${id}-${i}"><path d="${pd}"/></clipPath>`;
  const fill=key==='lig'?'#ecc443':key==='sin'?'#f1dfb4':key==='bo'?'#e9dcc6':kind==='tough'?'#8f1a22':kind==='fine'?'#bf3a42':'#ae252e';
  g+=`<g class="m${on?'':' dim'}" data-k="${key}"${o.tap&&!done[key]?` tabindex="0" role="button" aria-label="${m.n}"`:''}><path d="${pd}" fill="${fill}"/>`
   +(kind&&kind!=='plain'?`<g clip-path="url(#${id}-${i})" fill="none" stroke="${kind==='tough'?'#c9777a':'#fbe3da'}" stroke-linecap="round" stroke-linejoin="round">${fat(p,kind,i+3)}</g>`:'')
   +`<path d="${pd}" fill="none" stroke="${key==='lig'||key==='sin'||key==='bo'?'#b3914a':'#7a1219'}" stroke-opacity=".6" stroke-width="2"/>`
   +(o.tint?`<path d="${pd}" fill="${m.c}" fill-opacity=".72"/>`:'')+(hit(key)?`<path d="${pd}" fill="none" stroke="${m.c}" stroke-width="7"/>`:'')+'</g>';
  if(o.label&&!done[key]){if(key==='lig'){const q=spot(p),lx=o.mir?548:52,ly=o.flip?428:32;tx+=`<path d="M${lx},${ly+(o.flip?-22:10)}L${q[0]},${q[1]}" stroke="var(--ink)" stroke-width="2.5"/><text x="${lx}" y="${ly}">떡심</text>`}
   else{const same=st.m.filter(q=>q[0]===key).map(q=>spot(P(q[1]))).sort((x,y)=>y[2]-x[2])[0];if(same[2]>14||hit(key)){const an=(KK.AN||{})[m.n];tx+=`<text x="${same[0].toFixed(0)}" y="${(same[1]+(an?-2:8)).toFixed(0)}">${m.n}${an?`<tspan class="an" x="${same[0].toFixed(0)}" dy="1.05em">${an}</tspan>`:''}</text>`}}}
  done[key]=1});
 const od=path(P(st.o));
 return`<svg class="cut" viewBox="-8 0 616 435" role="${o.tap?'group':'img'}" aria-label="${o.name||'고기 단면 그림'}"><defs>${defs}</defs><path d="${od}" transform="translate(4 12)" fill="#5c1116" opacity=".35"/><path d="${od}" fill="#f8e6dc" stroke="#dcb9ac" stroke-width="3"/>${g}${tx}</svg>`};
KK.path=path;

const body=[[188,140],[215,116],[280,96],[335,88],[450,102],[600,102],[700,92],[765,104],[803,140],[818,205],[806,275],[780,325],[772,370],[783,420],[778,474],[738,474],[736,420],[722,378],[694,338],[640,322],[540,348],[430,356],[356,342],[345,372],[340,420],[343,474],[303,474],[301,420],[291,372],[268,338],[222,304],[194,255],[178,200]];
const far=[[[640,310],[690,330],[700,380],[694,420],[696,468],[660,468],[661,420],[652,380]],[[350,320],[400,330],[388,380],[384,420],[386,468],[350,468],[352,420],[346,380]]];
// 구역 경계를 살짝 휘게 그린다. 이웃한 구역이 같은 선을 쓰도록 휘는 방향은 두 점의 순서로 정한다
const bent=p=>'M'+p[0]+p.map((a,i)=>{const b=p[(i+1)%p.length],s=a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1])?1:-1,k=.09*s;return`Q${((a[0]+b[0])/2-(b[1]-a[1])*k).toFixed(1)},${((a[1]+b[1])/2+(b[0]-a[0])*k).toFixed(1)} ${b}`}).join('')+'Z';
const shape=r=>r[2].map(p=>`<path d="${bent(p)}"/>`).join('');
KK.cow=()=>`<svg class="cow" viewBox="30 40 830 450" role="group" aria-label="소 부위 지도"><defs><clipPath id="cowb"><path d="${path(body)}"/></clipPath></defs>
<ellipse cx="500" cy="474" rx="330" ry="12" fill="#5c1116" opacity=".18"/>${far.map(p=>`<path d="${path(p)}" fill="#8b4a36"/>`).join('')}
<path d="M806,140C850,170 846,250 838,318" fill="none" stroke="#a85c42" stroke-width="11" stroke-linecap="round"/><path d="M838,305c-13,24-11,48 0,66c12-18 14-42 0-66" fill="#5d2b20"/>
<path d="${path([[214,128],[178,92],[142,90],[112,118],[84,168],[60,204],[66,232],[98,240],[134,222],[168,214],[200,200]])}" fill="#b96c4d"/><path d="${path([[62,200],[80,186],[106,210],[102,238],[72,236]])}" fill="#e7b39b"/><circle cx="76" cy="212" r="4" fill="#5d2b20"/><circle cx="130" cy="138" r="6.5" fill="#2a0f10"/><circle cx="128" cy="136" r="2" fill="#fff"/><path d="M142,92c-12-14-14-30-4-42c4,16 12,24 24,36z" fill="#ecdcc2"/><path d="${path([[166,104],[196,84],[222,88],[206,114],[178,122]])}" fill="#96503a"/>
<path d="${path(body)}" fill="#b96c4d"/><g clip-path="url(#cowb)">${KK.R.map(r=>`<g class="reg" data-r="${r[0]}" role="button" tabindex="0" aria-label="${r[0]}, ${r[1]}">${shape(r)}</g>`).join('')}<path d="M290,458h66v30h-66zM725,458h66v30h-66z" fill="#4a2219"/></g>
<g class="lift" aria-hidden="true"></g>
${KK.R.map(([n,,,x,y])=>`<text data-t="${n}" x="${x}" y="${y}">${n}</text>`).join('')}</svg>`;
// lit: 켤 구역 이름, sel: 띄울 구역, on: 눌린 구역. 다시 그리지 않고 바뀐 것만 고쳐서 움직임이 이어진다
KK.cowSet=(el,lit,sel,on)=>{el.querySelectorAll('.reg').forEach(g=>{const n=g.dataset.r;g.classList.toggle('off',!!lit&&!lit.has(n));g.setAttribute('aria-pressed',n===on)});el.querySelectorAll('[data-t]').forEach(x=>{x.classList.toggle('off',!!lit&&!lit.has(x.dataset.t));x.classList.toggle('on',x.dataset.t===sel)});
 const l=el.querySelector('.lift');if(l.dataset.s===sel)return;l.dataset.s=sel;const r=KK.R.find(x=>x[0]===sel);// 떨어진 조각(양지, 사태)이 제자리에서 커지도록 조각마다 자기 가운데를 기준으로 키운다
 l.innerHTML=r?r[2].map(p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return`<g class="pop" style="transform-origin:${(Math.min(...xs)+Math.max(...xs))/2}px ${(Math.min(...ys)+Math.max(...ys))/2}px"><g clip-path="url(#cowb)"><path d="${bent(p)}"/></g></g>`}).join(''):''};}
// 글꼴은 화면을 먼저 그린 뒤 받는다. 인터넷이 느리거나 없어도 화면이 바로 뜬다
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Noto+Sans+KR:wght@400;700&display=swap';document.head.append(l)}
