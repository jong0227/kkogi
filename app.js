{const $=i=>document.getElementById(i),{M,S,B,V,P,R,U,D,C,F,Q,FIND,K,G,W,TZ,TS,LZ,X,H,TP,N,NA,NT,E,store}=KK;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const chip=(k,n,on)=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${!!on}">${n}</button>`;
// 목록을 다시 그려도 키보드 위치를 잃지 않게 누른 버튼으로 돌아간다
const pickOn=(box,sel,f)=>box.addEventListener('click',e=>{const b=e.target.closest(sel);if(!b||!box.contains(b))return;const a=Object.entries(b.dataset)[0];f(a[1],b);if(a)box.querySelector(`[data-${a[0]}="${CSS.escape(a[1])}"]`)?.focus({preventScroll:true})});
const zone=n=>n<6?'윗등심':n<10?'꽃등심':'아래등심',zoneEn=n=>n<6?'Upper loin':n<10?'Ribeye':'Lower loin';
const cutOf=id=>P.find(p=>p.id===id),ls=(k,v)=>{try{return v===undefined?localStorage.getItem('kk-'+k):localStorage.setItem('kk-'+k,v)}catch{return null}};
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,yt=(v,t)=>`https://www.youtube.com/watch?v=${V[v][0]}${t?`&t=${t}s`:''}`;

/* ---------- 필요한 부분만 자르고 표시한 사진 ---------- */
const vd=k=>k==='pick'?['good','고르세요']:k==='avoid'?['bad','피하세요']:k==='ref'?['ref','참고하세요']:k==='diff'?['ref','헷갈리지 마세요']:K.find(x=>x[0]===k);
const shot=k=>{const{b:[a,b,c,d],m,i}=X[k],w=c-a,h=d-b,u=Math.sqrt(w*h),[cl,word]=vd(i[0]);return`<figure class="shot v-${cl}"><div><svg viewBox="${a} ${b} ${w} ${h}" role="img" aria-label="${esc(i[1])}. ${esc(i[2])}"><image href="img/x-${k}.jpg" x="${a}" y="${b}" width="${w}" height="${h}"/>${m.map(([,col,p])=>p?`<path d="M${p.join('L')}Z" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="${(u*.011).toFixed(1)}" stroke-linejoin="round"/>`:'').join('')}${m.map(([n,,,x,y])=>n?`<text x="${x}" y="${y}" font-size="${(u*.075).toFixed(1)}" stroke-width="${(u*.018).toFixed(1)}">${n}${KK.AN[n]?`<tspan class="an" x="${x}" dy="1em">${KK.AN[n]}</tspan>`:''}</text>`:'').join('')}</svg></div><figcaption><span class="tag ${cl}">${word}</span> ${X[k].u?'<span class="tag lump">덩어리</span> ':''}<b>${i[1]}</b><br>${i[2]}</figcaption></figure>`};
// 같은 영상에서 온 사진은 출처 한 줄에 시각만 나란히 적는다
const from=l=>{const g=new Map;for(const k of l){const i=X[k].i,q=i[3]||i[5];g.set(q,[...(g.get(q)||[]),i])}return`<p class="note">${[...g.values()].map(s=>{const v=V[s[0][3]];return v?`사진: ${v[1]}${v[3]?`, 「${v[3]}」${v[4]?` (${v[4]})`:''}`:''} ${[...new Set(s.map(i=>i[4]))].map(x=>`<a href="${yt(s[0][3],x)}" target="_blank" rel="noopener">영상 ${mmss(x)}</a>`).join(', ')} 화면에서 필요한 부분만 자르고 이름을 적었습니다.`:'사진: '+s[0][5]}).join('<br>')}</p>`};
const moreShots=id=>KK.HM[id]?`<details class="more"><summary>구분 사진 더 보기 (${KK.HM[id].length}장)</summary>${shots2(KK.HM[id])}</details>`:'';
const shots2=l=>(l.some(k=>X[k].u)?'<p class="note lumpn"><span class="tag lump">덩어리</span> 썰어 파는 팩이 아니라, 썰기 전 통고기 사진입니다.</p>':'')+`<div class="sh n${l.length}" style="--ar:${Math.min(1.6,Math.max(.72,Math.min(...l.map(k=>(X[k].b[2]-X[k].b[0])/(X[k].b[3]-X[k].b[1]))))).toFixed(2)}">${l.map(shot).join('')}</div>${from(l)}`;

/* ---------- 영상 장면: 캡처 사진을 먼저 보여 주고, 내 PC에서는 영상 재생도 된다 ---------- */
const local=!store.hosted,players=[];let api;
const loadApi=()=>api??=new Promise((ok,no)=>{window.onYouTubeIframeAPIReady=()=>ok(window.YT);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=no;document.head.append(s)});
const scene=el=>{let list=[],i=0,pl,ready=false,still=false,box,play=false;
 const draw=()=>{const c=list[i];if(!c)return;const v=V[c[0]],img=c[5]&&!play;
  const head=`<div class="row">${list.map((x,j)=>chip(j,x[4],j===i)).join('')}</div>`;
  const links=`<div class="row">${local?`<button class="btn" data-p="${play?0:1}">${play?'캡처 사진 보기':'영상으로 재생'}</button>`:''}<a class="btn" href="${yt(c[0],c[1])}" target="_blank" rel="noopener">풀 영상 보기</a><span class="en">${v[1]}, ${mmss(c[3])}</span></div>`;
  el.innerHTML=head+(img?shots2(c[5]):local&&play?'<div class="screen"><div></div></div>':`<div class="vids"><a href="${yt(c[0],c[1])}" target="_blank" rel="noopener"><b>${esc(c[4])}</b><span>${v[1]}, ${mmss(c[1])}부터 영상으로 확인</span></a></div>`)+links;
  if(local&&!img&&play)run(c)};
 const run=async c=>{box=el.querySelector('.screen>div');try{const YT=await loadApi();if(list[i]!==c||!box.isConnected)return;still=false;pl=new YT.Player(box,{width:'100%',height:'100%',videoId:V[c[0]][0],playerVars:{start:c[1],end:c[2],autoplay:1,mute:1,rel:0,playsinline:1},events:{onError:()=>{box.parentNode.innerHTML='<p>이 영상은 여기서 재생할 수 없습니다. 풀 영상 보기를 눌러 주세요.</p>'}}});players.push(()=>{try{pl?.pauseVideo()}catch{}})}catch{box.parentNode.innerHTML='<p>영상을 불러오지 못했습니다. 풀 영상 보기를 눌러 주세요.</p>'}};
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;if(b.dataset.p!==undefined)play=b.dataset.p==='1';else{i=+b.dataset.k;play=false}draw();const f=b.dataset.p!==undefined?'[data-p]':'[data-k="'+i+'"]';el.querySelector(f)?.focus({preventScroll:true})});
 return{set(l){list=l||[];i=0;el.hidden=!list.length;if(!list.length)return;play=false;draw()}}};
const loinScene=scene($('scene')),cutScene=scene($('cutscene'));

/* ---------- 내 기록에서 그 부위 사진 모아 보기 ---------- */
const shots=(f,add)=>{const rs=store.rows.filter(f),t=rs.filter(r=>r.star),av=t.length?(t.reduce((a,r)=>a+r.star,0)/t.length).toFixed(1):0;
 return`<h3>내 사진과 기록</h3>${t.length?`<p class="lead">${t.length}번 먹어 본 평균 별점 ${av}점</p>`:''}${rs.length?`<div class="shots">${rs.map(r=>`<button data-rec="${esc(r.id)}">${r.photos?.[0]?`<img src="${store.url(r.photos[0])}" alt="">`:''}${esc(r.type==='ref'?r.look||'참고 사진':[r.date,r.shop].filter(Boolean).join(' ')||'산 고기')}${r.star?` <span class="stars" style="font-size:14px">★${r.star}</span>`:''}</button>`).join('')}</div>`:'<p class="lead">아직 없습니다. 산 고기나 참고할 캡처를 올리면 여기에 함께 나옵니다.</p>'}<div class="row"><button class="btn" data-add="${add}">사진 올리기</button></div>`};

/* ---------- 부위 찾기 ---------- */
let use=null,reg=null,cid=null;
const cuts=()=>P.filter(p=>use?p.u.includes(use)&&(!reg||p.r===reg):p.r===reg);
const thumb=p=>{const g=p.id==='tender'?'tender-c':p.id==='loin'?'lower-c':p.id==='chuckroll'?'upper-c':G[p.id]?.at(-1)[0];return g?`<img src="img/g-${g}.jpg" alt="" loading="lazy">`:`<span class="th">${KK.cut(D[p.g][0][2],{})}</span>`};
const SRC='사진: 국립축산과학원, 한우고기 수출규격 안내서 (2022), 필요한 부분만 잘라 씀.';
const poly=(p,a='')=>`<path d="M${p.join('L')}Z" ${a}/>`;
// 안심: 전체 모양에서 자리를 누르면 그 자리 단면이 이어진다
let tz=0,tm=true;const tOrd=[2,0,1],tPos=[[630,215,'몸통'],[1010,200,'꼬리'],[240,215,'머리']],tV=[['best','가장 좋은 자리'],['good','작지만 부드러움'],['lean','담백함']];
const tender=()=>{const d=D.tender,[n,,,tx,bn]=d[tz];return`<p class="lead">안심은 머리, 몸통, 꼬리로 나뉩니다. 자리를 누르면 그곳을 자른 단면이 나옵니다.</p>
 <div class="tmap"><svg viewBox="0 0 1200 420" role="group" aria-label="안심 전체 모양"><image href="img/g-tender-w.jpg" width="1200" height="420"/>${tOrd.map(i=>`<g class="tz v-${tV[i][0]}${i===tz?' on':''}" data-z="${i}">${poly(TZ[i])}<text x="${tPos[i][0]}" y="${tPos[i][1]}">${tPos[i][2]}</text></g>`).join('')}</svg>
 <div class="ends"><span>← 엉덩이 쪽</span><span>갈비 쪽 →</span></div>
 <div class="tsec">${tOrd.map(i=>`<button data-z="${i}" class="v-${tV[i][0]}" aria-pressed="${i===tz}">${KK.cut(d[i][2],{name:d[i][0]+' 단면 그림'})}<b>${tPos[i][2]}</b><span class="tag ${tV[i][0]}">${tV[i][1]}</span></button>`).join('')}</div></div>
 <div class="info" aria-live="polite"><h3>${n}</h3><p class="en">${bn}</p><p>${tx}</p></div>
 <h4>${tPos[tz][2]} 실제 사진</h4>${shots2(TP[tz])}<h4>참고: 통안심 한 덩어리</h4>${shots2(['tw'])}`},tLook=()=>`<p class="lead">썰어 놓은 조각에서 안심살과 추리를 구분해 보세요.</p><div class="photo tphoto"><img src="img/g-tender-c.jpg" width="1000" height="586" alt="도마 위에 놓인 안심 다섯 조각"><svg viewBox="0 0 1000 586" aria-hidden="true"${tm?'':' hidden'}>${TS.ps.map(p=>poly(p,'fill="#ff5c93" fill-opacity=".16" stroke="#ff5c93"')).join('')}${TS.chu.map(p=>poly(p,'fill="#19c79b" fill-opacity=".38" stroke="#19c79b"')).join('')}${[[145,235],[360,255],[540,270],[690,250],[865,235]].map(([x,y])=>`<text x="${x}" y="${y}">안심살</text>`).join('')}${[[155,440],[350,435],[525,430],[675,430],[845,425]].map(([x,y])=>`<text x="${x}" y="${y}">추리</text>`).join('')}</svg></div>
 <div class="row"><button class="chip" data-m="1" aria-pressed="${tm}">표시 보기</button></div><p class="lead">아래에 붙은 작은 덩어리가 추리입니다. <b>추리가 작고 안심살이 넓을수록 몸통 쪽</b>이고, 추리가 안심살만큼 커지면 꼬리 쪽입니다.</p><p class="note">${SRC} 전체 사진은 수평으로 돌렸고, 구역과 안심살·추리 표시는 직접 그린 어림 표시입니다.</p>`;

/* ---------- 맛 점수: 측정값을 39개 부위의 양 끝 사이에서 1~10점으로 바꾼다 ---------- */
const score=(id,i)=>{const[,,,,lo,hi]=NT[i];return Math.round(1+9*(N[id][i]-lo)/(hi-lo))},ZN=[['lu','윗등심 (1~5번)'],['lm','꽃등심 (6~9번)'],['ll','아래등심 (10~13번)']];
let vs='',sortBy=0,big=false;
const bar=(id,i,c,nm)=>`<div class="bar ${c}">${nm?`<span class="bn">${nm}</span>`:''}<span class="tr"><i style="width:${score(id,i)*10}%"></i></span><b>${score(id,i)}<small>점</small></b></div>`;
// 맛 점수는 평소에 한 줄로 작게, 누르면 자세히
const taste=p=>{const q=vs&&vs!==p.id?cutOf(vs):null;if(!big&&!q)return`<button class="tmini" data-big aria-expanded="false">${NT.map(([n],i)=>`<span><span class="tn">${n} <b>${score(p.id,i)}</b></span><span class="tr"><i style="width:${score(p.id,i)*10}%"></i></span></span>`).join('')}<span class="tmore">자세히 보기 ▾</span></button>`;
 return`${q?'':'<button class="tless" data-big aria-expanded="true">작게 보기 ▴</button>'}<p class="lead">10점이 가장 높습니다.${NA[p.id]?' '+NA[p.id][1]:''}</p>
 <div class="score">${NT.map(([n,t,m,u],i)=>`<div class="sc" title="${m} ${N[p.id][i].toFixed(1)}${u}"><div class="sn"><b>${n}</b><span>${t}</span></div><div>${bar(p.id,i,'me',q?p.n:'')}${q?bar(q.id,i,'vs',q.n):''}</div></div>`).join('')}</div>
 <label class="vsl">다른 부위와 비교 <select id="vs"><option value="">부위 고르기</option>${R.map(([r])=>`<optgroup label="${r}">${P.filter(x=>x.r===r&&x.id!==p.id).map(x=>`<option value="${x.id}"${q===x?' selected':''}>${x.n}</option>`).join('')}</optgroup>`).join('')}</select></label>
 <p class="more"><a href="#rank">전체 부위 점수표 보기 →</a></p>
 <details><summary>점수는 어떻게 매겼나요?</summary><p class="lead">한우 25마리(등급마다 5마리)를 39개 부위로 나눠 잰 평균값을 1~10점으로 바꿨습니다. 가장 낮은 부위가 1점, 가장 높은 부위가 10점입니다.</p><dl>${NT.map(([n,,m,u],i)=>`<dt>${n}</dt><dd>${m} ${N[p.id][i].toFixed(1)}${u}</dd>`).join('')}</dl><p class="lead">육향은 직접 잰 값이 없어, 붉은 고기 맛과 관련 있는 철분으로 어림했습니다. 실제 맛은 등급, 숙성, 굽는 정도에 따라 달라집니다. 수입육은 다를 수 있습니다.</p><p class="note">자료: 한우자조금관리위원회, 「한우의 육질등급별 39개 소분할육의 영양성분 및 품질 조사」 (2015)</p></details>`};
const cook=p=>`<ol class="cook">${E[p.id].map(([n,t],i)=>`<li><b>${n}</b>${i?'':' <span class="tag mid">추천</span>'}<br>${t}</li>`).join('')}</ol>`;
const pick=p=>{const d=D[p.g],t=p.id==='tender';return`<dl><dt class="g">고를 것</dt><dd>${p.p}</dd><dt class="b">피할 것</dt><dd>${p.x}</dd></dl>`
 +(H[p.id]?`<h4>${H[p.id].some(k=>['pick','avoid','good','best','bad'].includes(X[k].i[0]))?'실제 사진으로 비교':'실제 사진'}</h4>${RLEAD[p.id]?`<p class="lead">${RLEAD[p.id]}</p>`:''}${p.id==='neck'?'<p class="lead">목심만 따로 파는 팩 사진은 아직 없습니다. 아래는 목심이 섞인 척아이롤 팩입니다.</p>':''}${t?'<p class="lead">100g당 가격이 같은 안심 팩 두 개입니다. 샤토브리앙(몸통)이 많은 쪽을 고르세요.</p>':p.id==='chuckroll'?'<p class="lead">척아이롤은 윗등심과 목심이 이어진 덩어리입니다. 앞의 두 장은 같은 자리의 한우 팩이고, 마지막이 마트의 척아이롤 팩입니다.</p>':p.id==='loin'?'<p class="lead">구역마다 잘 고른 단면입니다.</p>':''}${shots2(H[p.id])}${moreShots(p.id)}`:'')
 +(d&&!t?`<h4>그림으로 비교</h4><div class="cmp">${d.map(([n,k,s,t,w])=>`<figure>${KK.cut(s,{label:p.g!=='la'&&p.g!=='brisk',name:n+' 단면 그림'})}<figcaption><span class="tag ${k}">${k==='good'?'고르세요':k==='bad'?'피하세요':'용도에 맞게'}</span> <b>${n}</b>${w?`<br><span class="where">${w}</span>`:''}<br>${t}</figcaption></figure>`).join('')}</div>`:'')};
// 갈비 13대를 뼈 번호 구역으로 나눈 사진. 왼쪽이 1번(목 쪽)
const RG=[[1,5,'본갈비',90,420],[6,8,'꽃갈비',425,650],[9,13,'참갈비',655,1090]],RV=[['ok','찜갈비로 많이'],['best','가장 비쌈'],['good','구이·찜']],RID=['ribb','flower','ribc'],RLEAD={ribb:'본갈비는 얇게 썬 구이용 팩보다 찜갈비용으로 큼직하게 자른 덩어리로 많이 팝니다. 그래서 덩어리 사진으로 보여 드립니다. 덩어리를 고를 때는 자른 면을 보세요. 붉은 살 사이에 하얀 지방이 가늘게 퍼진 것이 좋고, 겉에 막과 지방만 두껍고 살 속에 하얀 선이 없으면 피하세요.'},RTERM=`<div class="terms"><h4>헷갈리는 이름 정리</h4><dl><dt>본갈비</dt><dd>한우 1~5번 뼈입니다. 미국 이름 <b>척갈비</b>(Chuck short rib, 2~5번)가 이 앞쪽 갈비입니다. 수입 LA갈비에 '척갈비'라고 적혀 있으면 이 자리입니다.</dd><dt>꽃갈비</dt><dd>6~8번 뼈입니다. 진갈비라고도 하고, 갈비 중 값이 가장 높습니다.</dd><dt>참갈비</dt><dd>9~13번 뼈입니다.</dd><dt>LA갈비</dt><dd>부위 이름이 아니라 <b>써는 방법</b>입니다. 갈비를 뼈와 직각으로 얇게 가로 썰어, 한 장에 뼈 단면이 여러 개 보입니다. 어느 뼈로 썰었는지에 따라 꽃갈비 LA갈비, 척갈비 LA갈비가 됩니다.</dd></dl></div>`,RON={ribb:[0],flower:[1],la:[1],ribc:[2],finger:[0,1,2]},RTX={ribb:'본갈비는 1~5번 뼈입니다. 목 쪽이라 뼈가 짧고 둥근 편입니다.',flower:'꽃갈비(진갈비)는 가운데 6~8번 뼈입니다. 뼈가 길고 납작합니다.',la:'꽃갈비(6~8번)로 썬 LA갈비를 고르세요. 앞쪽 1~5번 뼈로 썬 것은 뼈가 둥글고 값이 절반쯤입니다.',ribc:'참갈비는 뒤쪽 9~13번 뼈입니다.',finger:'갈비살은 1~13번 모든 갈비뼈 사이에서 발라낸 살입니다.'};
const ribMap=id=>`<p class="lead">${RTX[id]}</p>`+ribSvg(RON[id])+(['la','ribb','flower'].includes(id)?RTERM:''),ribSvg=(on,tap)=>{return`<div class="tmap rmap"><svg viewBox="0 130 1100 441" role="${tap?'group':'img'}" aria-label="한우 갈비 13대를 왼쪽 1번부터 늘어놓은 사진. 1~5번 본갈비, 6~8번 꽃갈비, 9~13번 참갈비"><image href="img/g-ribs-w.jpg" y="130" width="1100" height="441"/>${RG.map(([a,b,n,x0,x1],i)=>`<g class="tz v-${RV[i][0]}${on.includes(i)?' on':''}" data-r="${i}"><path d="M${x0},140H${x1}V562H${x0}Z"/><text x="${(x0+x1)/2}" y="470">${n}</text><text x="${(x0+x1)/2}" y="530" class="s">${a}~${b}번</text></g>`).join('')}</svg></div><div class="ends"><span>← 목 쪽</span><span>허리 쪽 →</span></div><p class="note">사진: ${V.ribk[1]}, 「${V.ribk[3]}」 <a href="${yt('ribk',556)}" target="_blank" rel="noopener">영상 ${mmss(556)}</a> 화면 두 장을 이어 붙였습니다. 뼈 번호 구분은 같은 영상 <a href="${yt('ribk',421)}" target="_blank" rel="noopener">7:01</a>부터의 설명을 따랐습니다. 갈비는 비스듬히 겹쳐 있어 구역은 위쪽 끝 기준입니다.</p>`};
const spot=p=>`<p class="lead"><b>${W[p.id]}</b></p>`+(RON[p.id]?ribMap(p.id):p.id==='tender'?tender():p.id==='loin'?`<p class="lead">목 쪽부터 윗등심, 꽃등심, 아래등심입니다. 사진에서 번호 자리를 누르면 등심 Master에서 그 단면을 보여 줍니다.</p>${loinMap()}<div class="row"><a class="btn main" href="#loin">등심 Master에서 번호별 단면 보기</a></div><h4>구역별 맛 점수</h4><table><thead><tr><th scope="col">구역</th>${NT.map(([n])=>`<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${ZN.map(([k,n])=>`<tr><th scope="row">${n}</th>${NT.map((_,i)=>`<td>${score(k,i)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'');
const look=p=>p.id==='tender'?tLook():G[p.id]?`<div class="gp n${G[p.id].length}">${G[p.id].map(([f,n])=>`<figure><img src="img/g-${f}.jpg" alt="${p.n} ${n}"><figcaption>${n}</figcaption></figure>`).join('')}</div><p class="note">${SRC}</p>`:'';
// 모든 부위가 같은 순서와 같은 소제목을 쓴다. 내용이 없는 칸만 빠진다
const parts=p=>[['taste','맛 점수',taste(p)],['cook','어울리는 요리',cook(p)],['pick','고르는 법',pick(p)],['spot',p.id==='loin'?'위치 · 등심 뼈 번호별 구분':p.id==='tender'?'위치 · 안심 머리, 몸통, 꼬리':'위치',spot(p)],['look','생김새 · 덩어리와 썬 모습',look(p)]].filter(x=>x[2]);
// 등심 한 덩어리에서 번호 자리. n이 없으면 구역만 보인다
const cutLine=n=>{let i=LZ.findIndex(z=>z[0]>=n);if(!i)return LZ[0][1];const[a,p]=LZ[i-1],[b,q]=LZ[i],t=(n-a)/(b-a);return p.map((v,j)=>[v[0]+(q[j][0]-v[0])*t,v[1]+(q[j][1]-v[1])*t])},band=(a,b)=>[...cutLine(a),...cutLine(b).slice().reverse()];
const loinMap=n=>`<div class="lmap"><svg viewBox="0 0 1100 542" role="img" aria-label="등심 한 덩어리 사진. 왼쪽부터 윗등심 1~5번, 꽃등심 6~9번, 아래등심 10~13번${n?`, 지금 ${n}번 자리`:''}"><image href="img/g-loin-w.jpg" width="1100" height="542"/>${B.slice(1).map((b,i)=>poly(band(i,i+1),`class="sl v-${b.k}${n===i+1?' on':''}" data-n="${i+1}"`)).join('')}${[5,9].map(x=>`<path d="M${cutLine(x).join('L')}" class="cutl"/>`).join('')}${n?poly(band(n-1,n),'class="cur"'):''}${[['윗등심','1~5번',225],['꽃등심','6~9번',555],['아래등심','10~13번',890]].map(([a,b,x])=>`<text x="${x}" y="270">${a}</text><text x="${x}" y="312" class="s">${b}</text>`).join('')}</svg><div class="ends"><span>← 목심 (목뼈 1~7번)</span><span>채끝 (허리뼈) →</span></div></div>`;
const drawCow=()=>{const lit=use?new Set(P.filter(p=>p.u.includes(use)).map(p=>p.r)):null,l=cuts();
 $('uses').innerHTML=chip('','전체',!use)+U.map(u=>chip(u,u,u===use)).join('');KK.cowSet($('cow'),lit,l.length&&cid?cutOf(cid).r:reg,reg);
 const r=R.find(x=>x[0]===reg);$('lname').textContent=(reg?`${reg} (${r[1]})`:'')+(use?`${reg?', ':''}${use}용`:'')||'소 그림에서 부위를 눌러 보세요';
 $('list').innerHTML=l.map(p=>`<button class="item" data-c="${p.id}" aria-pressed="${p.id===cid}">${thumb(p)}<b>${p.n}</b></button>`).join('')||(reg?`<p>${reg}에는 ${use}용으로 권할 부위가 없습니다.</p>`:'')};
const cutMine=()=>{$('cutmine').hidden=!cid;$('cutmine').innerHTML=cid?shots(r=>r.cut===cid,cid):''};
// 아무 부위도 고르지 않았을 때의 첫 화면
const HOME=['tender','loin','strip','blade','finger','brisk','yang','arong'];
const home=()=>{$('cut').innerHTML=`<h2>어떤 고기를 찾으세요?</h2><p class="lead">부위를 고르면 맛 점수, 어울리는 요리, 마트에서 고르는 법이 나옵니다.</p><ol class="howto"><li><b>소 그림에서 고르기</b><span>그림에서 부위를 누르면 그 안의 고기가 나옵니다.</span></li><li><b>요리로 고르기</b><span>위의 구이, 국·탕 같은 버튼을 누르면 어울리는 부위만 밝게 보입니다.</span></li><li><b>점수로 비교하기</b><span><a href="#rank">점수표</a>에서 부드러움, 고소함 순으로 줄 세워 볼 수 있습니다.</span></li><li><b>Master로 깊게 보기</b><span><a href="#master">Master</a>에서 등심, 안심, 갈비가 소의 어느 자리인지 단면과 뼈 번호로 맞혀 봅니다.</span></li></ol><h3 class="hq">자주 찾는 부위</h3><div class="list homel">${HOME.map(id=>{const p=cutOf(id);return`<button class="item" data-cut="${id}">${thumb(p)}<b>${p.n}</b></button>`}).join('')}</div>`;$('cutvid').hidden=true;cutMine();if(view==='cuts')cutScene.set([])};
const fixJump=()=>$('cut').querySelectorAll('.jump').forEach(j=>{const a=j.querySelector('[aria-current]');if(a)j.scrollLeft=a.offsetLeft-j.offsetLeft-j.clientWidth/2+a.offsetWidth/2});addEventListener('resize',fixJump);
const drawCut=same=>{if(!cid)return home();const p=cutOf(cid);
 const l=parts(p),T=[...l,...(p.c.length?[['cutvid','영상']]:[]),['cutmine','내 기록']].map(([k,n])=>[k,k==='spot'?'위치':k==='look'?'생김새':n]);
 const jump=c=>`<span class="jump" role="group" aria-label="다른 소제목으로 이동">${T.map(([k,n])=>`<button data-to="${k}"${k===c?' aria-current="true"':''}>${n}</button>`).join('')}</span>`;
 $('cut').innerHTML=`<h2>${p.n}</h2><p class="en">${p.en}</p><p class="lead">${p.d}</p><div class="row toc" role="group" aria-label="이 부위 내용 바로 가기">${T.map(([k,n])=>`<button class="chip" data-to="${k}">${n}</button>`).join('')}</div>`+l.map(([k,n,h])=>`<section class="part" id="p-${k}"><h3><span class="ht">${n}</span>${jump(k)}</h3>${h}</section>`).join('');
 fixJump();$('cutvid').hidden=!p.c.length;
 if(same===true)return;cutMine();if(view==='cuts')cutScene.set(p.c)};
$('cut').addEventListener('change',e=>{if(e.target.id==='vs'){vs=e.target.value;drawCut(true);$('vs').focus({preventScroll:true})}});
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
$('cut').addEventListener('click',e=>{const bg=e.target.closest('[data-big]');if(bg){big=!big;drawCut(true);$('cut').querySelector('[data-big]').focus({preventScroll:true});return}
 const to=e.target.closest('[data-to]'),so=e.target.closest('[data-s]'),go=e.target.closest('[data-cut]');
 if(to){($('p-'+to.dataset.to)||$(to.dataset.to)).scrollIntoView({behavior:calm(),block:'start'});return}
 if(so){sortBy=+so.dataset.s;drawCut(true);$('cut').querySelector(`[data-s="${sortBy}"]`).focus({preventScroll:true});return}
 if(go){use=null;cid=go.dataset.cut;reg=cutOf(cid).r;drawCow();drawCut();$('detail').scrollIntoView({block:'start'});return}
 const z=e.target.closest('[data-z]'),m=e.target.closest('[data-m]'),n=e.target.closest('.sl');if(n){setBone(+n.dataset.n);location.hash='loin';return}if(!z&&!m)return;if(z)tz=+z.dataset.z;else tm=!tm;drawCut(true);$('cut').querySelector(z?`button[data-z="${tz}"]`:'[data-m]').focus({preventScroll:true})});

/* ---------- 전체 부위 점수표 ---------- */
const drawRank=()=>{const p=cutOf(cid);$('rankbox').innerHTML=`<p class="lead">10점이 가장 높습니다. 항목을 누르면 점수가 높은 순서로, 부위를 누르면 그 부위로 갑니다.</p><table><thead><tr><th scope="col">부위</th>${NT.map(([n],i)=>`<th scope="col"${i===sortBy?' aria-sort="descending"':''}><button data-s="${i}">${n}</button></th>`).join('')}</tr></thead><tbody>${[...P].sort((x,y)=>score(y.id,sortBy)-score(x.id,sortBy)).map(x=>`<tr${x===p?' class="on"':''}><th scope="row"><button data-cut="${x.id}">${x.n}${NA[x.id]?'*':''}</button></th>${NT.map((_,i)=>`<td${i===sortBy?' class="by"':''}>${score(x.id,i)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="note">* 여러 부위의 평균</p>`};
$('rankbox').addEventListener('click',e=>{const so=e.target.closest('[data-s]'),go=e.target.closest('[data-cut]');if(so){sortBy=+so.dataset.s;drawRank();$('rankbox').querySelector(`[data-s="${sortBy}"]`).focus({preventScroll:true})}else if(go){use=null;cid=go.dataset.cut;reg=cutOf(cid).r;drawCow();drawCut();location.hash='cuts'}});
const toCut=()=>{const l=cuts();if(l.length&&!l.some(p=>p.id===cid)){cid=use&&!reg?null:l[0].id;drawCut()}drawCow()};
pickOn($('uses'),'button',k=>{if(!k){use=null;reg=null;cid=null;drawCow();drawCut();return}use=k;reg=null;toCut()});
const tapReg=e=>{const g=e.target.closest('.reg');if(!g)return;const r=g.dataset.r;reg=use&&reg===r?null:r;toCut()};
$('cow').onclick=tapReg;$('cow').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tapReg(e)}};
const wide=matchMedia('(min-width:1080px)');
pickOn($('list'),'.item',k=>{cid=k;drawCow();drawCut();if(wide.matches){scrollTo({top:0});return}$('detail').scrollIntoView({behavior:calm(),block:'start'})});

/* ---------- 등심 Master ---------- */
let bone=Math.min(13,Math.max(1,+ls('bone')||8)),sel=B[bone].f,o={tint:false,flip:false,mir:false},mine=null,want={};
const match=n=>Object.entries(want).every(([k,v])=>!v||B[n][k].includes(v)),any=()=>Object.values(want).some(Boolean);
const drawBones=()=>{$('bones').innerHTML=B.slice(1).map((b,i)=>`<button data-n="${i+1}" class="${b.k}${match(i+1)?'':' out'}" aria-pressed="${i+1===bone}" aria-label="${i+1}번 뼈, ${b.q}">${i+1}${store.rows.some(r=>r.cut==='loin'&&+r.bone===i+1)?'<i></i>':''}</button>`).join('')};
const drawFind=()=>{const ok=B.map((_,i)=>i).filter(i=>i&&match(i));$('find').innerHTML=FIND.map(([k,t,os])=>`<p>${t}</p><div class="row">${os.map(([v,n])=>chip(k+':'+v,n,want[k]===v)).join('')}</div>`).join('')+`<p aria-live="polite">${!any()?'보이는 것만 고르세요. 떡심을 떼고 파는 팩도 있으니 헷갈리면 비워 두세요.':ok.length?`${ok.join(', ')}번 뼈 쪽입니다.`:'모두 맞는 번호가 없습니다. 자신 없는 항목을 다시 눌러 빼 보세요.'}</p>`};
const drawBig=()=>{const b=B[bone],s=S[b.s],svg=KK.cut(s,{...o,sel,label:true,tap:true,name:`${bone}번 뼈 단면 그림`});
 const ref=C[bone].find(c=>c[5]),refHtml=ref?`<div class="ref">${shots2(ref[5])}${ref[6]?`<details class="more"><summary>참고: 덧살이 많이 붙은 팩은 피하세요</summary>${shots2(ref[6])}</details>`:''}</div>`:'';
 $('big').innerHTML=refHtml+(mine?`<div class="mine"><img src="${mine.url}" alt="내 고기 사진">${svg}</div><div class="row"><button class="btn main" data-x="rec">이 고기 기록하기</button><button class="btn" data-x="off">내 사진 치우기</button></div>`:svg);
 for(const k in o)$(k).setAttribute('aria-pressed',o[k]);
 const e=s.m.find(x=>x[0]===sel);if(!e){$('info').innerHTML='<p>그림에서 궁금한 살을 눌러 보세요.</p>';return}
 const m={...M[sel],...e[3]};$('info').innerHTML=`<h3>${m.n}</h3><p class="en">${m.en}</p><span class="tag ${m.k}">${m.t}</span><p>${m.d}</p><p class="pick">${m.p}</p>`};
const boneMine=()=>{$('bonemine').innerHTML=shots(r=>r.cut==='loin'&&+r.bone===bone,'loin:'+bone)};
const drawLoin=()=>{const b=B[bone];drawBones();drawBig();$('bname').textContent=`${bone}번 뼈, ${zone(bone)}`;$('bv').className='tag '+b.k;$('bv').textContent=b.q;$('bd').textContent=b.d;$('lmap').innerHTML=loinMap(bone);$('bn').textContent=zoneEn(bone)+(b.s===bone?'':`. 그림은 가장 가까운 ${b.s}번 단면입니다.`);$('sct').textContent=`${bone}번 뼈 쪽 실제 단면`;boneMine();drawStrip();if(view==='loin')loinScene.set(C[bone])};
const setBone=n=>{bone=n;ls('bone',n);sel=B[n].f;drawLoin()};
pickOn($('bones'),'button',n=>setBone(+n));
// 뼈 번호 위를 누른 채 좌우로 끌면 번호가 따라 바뀐다
let drag=null;const bAt=(x,y)=>document.elementFromPoint(x,y)?.closest('#bones button');
$('bones').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;drag={x:e.clientX,n:+b.dataset.n,moved:false}});
addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-drag.x)>6)drag.moved=true;if(!drag.moved)return;const r=$('bones').getBoundingClientRect(),b=bAt(e.clientX,Math.min(Math.max(e.clientY,r.top+4),r.bottom-4));if(b&&+b.dataset.n!==bone){setBone(+b.dataset.n);navigator.vibrate?.(8)}});
addEventListener('pointerup',()=>{if(drag&&drag.moved){const st=e=>{e.stopPropagation();e.preventDefault()};$('bones').addEventListener('click',st,{capture:true,once:true});setTimeout(()=>$('bones').removeEventListener('click',st,{capture:true}),50)}drag=null});
addEventListener('pointercancel',()=>drag=null);$('lmap').onclick=e=>{const s=e.target.closest('.sl');if(s)setBone(+s.dataset.n)};
document.querySelectorAll('[data-go]').forEach(a=>a.onclick=()=>{use=null;cid=a.dataset.go;reg=cutOf(cid).r;drawCut();drawCow()});
$('bones').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key],n=bone+d;if(d&&n>0&&n<14){e.preventDefault();setBone(n);$('bones').children[n-1].focus()}};
pickOn($('find'),'.chip',k=>{const[a,v]=k.split(':');want[a]=want[a]===v?null:v;const ok=B.map((_,i)=>i).filter(i=>i&&match(i));drawFind();if(ok.length&&!ok.includes(bone))setBone(ok[0]);else drawBones()});
$('fbtn').onclick=()=>{const h=$('find').hidden;$('find').hidden=!h;$('fbtn').setAttribute('aria-expanded',h);if(!h)want={};drawFind();drawBones()};
const tap=e=>{const g=e.target.closest('.m');if(!g)return;sel=g.dataset.k!==sel?g.dataset.k:null;drawBig();$('big').querySelector(`[data-k="${g.dataset.k}"][tabindex]`)?.focus({preventScroll:true})};
$('big').onclick=e=>{const x=e.target.closest('[data-x]')?.dataset.x;if(x==='off'){URL.revokeObjectURL(mine.url);mine=null;drawBig()}else if(x==='rec')openForm({cut:'loin',bone,photos:[mine.blob]});else tap(e)};
$('big').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.m')){e.preventDefault();tap(e)}};
for(const k in o)$(k).onclick=()=>{o[k]=!o[k];drawBig()};
const useMine=async f=>{try{const blob=await store.shrink(f);if(mine)URL.revokeObjectURL(mine.url);mine={blob,url:URL.createObjectURL(blob)};drawBig();$('big').scrollIntoView({block:'nearest'})}catch{$('info').innerHTML='<p class="err">이 사진은 열 수 없습니다. JPG나 PNG 사진으로 다시 골라 주세요.</p>'}};
$('shoot').onclick=()=>$('cmpfile').click();$('cmpfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)useMine(f)};

let fk='sp';const keys=[1,2,3,4,5,6,8,10,12];
const drawStrip=()=>{const x=$('strip').scrollLeft;$('ftext').textContent=F[fk];$('follow').innerHTML=['sp','ld','cx','spl','lig','sv','rh','tz'].filter(k=>F[k]).map(k=>chip(k,M[k].n,k===fk)).join('');$('strip').innerHTML=keys.map(n=>`<button data-n="${n}" aria-pressed="${B[bone].s===n}" aria-label="${n}번 단면 크게 보기">${KK.cut(S[n],{sel:fk})}<b>${n}번</b></button>`).join('');$('strip').scrollLeft=x};
pickOn($('follow'),'button',k=>{fk=k;drawStrip()});pickOn($('strip'),'button',n=>{setBone(+n);$('bones').scrollIntoView({block:'center'})});

let qi=0,got=null;
const quiz=()=>{const q=Q[qi];$('qs').innerHTML=Q.map((x,i)=>chip(i,x[4],i===qi)).join('');$('packs').innerHTML=[0,1].map(i=>`<button class="pack ${got===null?'':i===q[2]?'ok':'no'}" data-i="${i}">${KK.cut(S[q[i]],got===null?{}:{sel:q[3],label:true})}<b>${got===null?'이 팩 고르기':`${q[i]}번 뼈, ${i===q[2]?'이쪽이 좋아요':'아쉬워요'}`}</b></button>`).join('');$('ans').innerHTML=got===null?'':`<h3>${got===q[2]?'잘 골랐어요':'반대쪽이 더 좋아요'}</h3><p>${q[5]}</p>`};
pickOn($('qs'),'button',k=>{qi=+k;got=null;quiz()});pickOn($('packs'),'.pack',k=>{got=+k;quiz()});

const O=[['알등심','#ff5c93',[[300,62],[400,82],[455,122],[455,145],[520,185],[590,235],[630,290],[740,275],[800,350],[830,430],[810,505],[700,520],[580,518],[470,450],[350,385],[200,300],[155,235],[190,140],[240,90]],470,330],['새우살','#ff8a3c',[[625,184],[710,192],[810,228],[905,275],[945,335],[948,430],[900,495],[820,525],[868,450],[835,370],[790,300],[745,240],[690,222]],880,370],['지방','#ffe9a8',[[440,92],[530,130],[625,172],[660,215],[740,240],[745,268],[640,280],[590,225],[520,180],[458,140]],600,205]];
$('ov').innerHTML=O.map(([n,c,p,x,y])=>`<path d="${KK.path(p)}" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="7"/><text x="${x}" y="${y}">${n}</text>`).join('');
$('ovb').onclick=()=>{const on=$('ovb').getAttribute('aria-pressed')!=='true';$('ovb').setAttribute('aria-pressed',on);$('ov').style.display=on?'':'none'};

/* ---------- 내 기록 ---------- */
const T=[['soft','부드러움',['질겼다','보통','부드러웠다']],['rich','고소함',['담백했다','적당했다','진했다']],['beef','육향',['약했다','적당했다','진했다']],['again','또 살까요',['아니요','글쎄요','네']]];
const name=r=>(cutOf(r.cut)?.n||'소고기')+(r.cut==='loin'&&r.bone?` ${+r.bone}번 뼈쯤`:''),won=n=>(+n).toLocaleString('ko-KR');
let lf='all';
const drawLog=()=>{const buys=store.rows.filter(r=>r.type!=='ref'),wait=buys.filter(r=>!r.star).length,ids=[...new Set(buys.map(r=>r.cut))];
 const fs=[['all','전체'],...(wait?[['wait',`맛 평가 전 ${wait}`]]:[]),['best','별점 높은 순'],...ids.filter(cutOf).map(i=>['c:'+i,cutOf(i).n]),...(store.rows.some(r=>r.type==='ref')?[['ref','참고 사진']]:[])];if(!fs.some(f=>f[0]===lf))lf='all';
 $('lf').innerHTML=store.rows.length?fs.map(([k,n])=>chip(k,n,k===lf)).join(''):'';
 $('where').textContent=store.hosted?'이 페이지에 저장되어 폰과 PC에서 같은 기록을 봅니다.':/KkogiApp/.test(navigator.userAgent)?'이 폰의 꼬기꼬기 앱 안에 저장됩니다. 앱을 지우면 기록도 사라집니다.':'지금은 이 PC의 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 기록도 사라집니다.';
 let l=lf==='ref'?store.rows.filter(r=>r.type==='ref'):lf==='wait'?buys.filter(r=>!r.star):lf.startsWith('c:')?buys.filter(r=>r.cut===lf.slice(2)):buys;if(lf==='best')l=l.filter(r=>r.star).sort((a,b)=>b.star-a.star);
 $('logs').innerHTML=(store.state==='loading'?'<p class="empty">기록을 불러오는 중입니다.</p>':store.state==='fail'?'<p class="empty err">기록을 불러오지 못했습니다. 로그인했는지 확인하고 페이지를 새로 여세요.</p>':'')
 +(l.length?`<div class="logs">${l.map(r=>`<article class="rec"><div class="pics">${r.photos?.length?r.photos.map(p=>`<img src="${store.url(p)}" loading="lazy" alt="${esc(name(r))} 사진">`).join(''):'<span class="none">사진 없음</span>'}</div><h3>${esc(name(r))}</h3>${r.type==='ref'?'<span class="en">참고 사진</span>':`<span class="en">${esc([r.date,r.shop,r.grade].filter(Boolean).join(', '))}</span>${+r.price?`<span class="en">${won(r.price)}원${+r.gram?`, ${won(r.gram)}g (100g당 ${won(Math.round(r.price/r.gram*100))}원)`:''}</span>`:''}${r.star?`<span class="stars" role="img" aria-label="별점 ${+r.star}점">${'★'.repeat(+r.star)}${'☆'.repeat(5-r.star)}</span>`:'<span class="wait">아직 맛을 적지 않았어요</span>'}<span>${T.filter(t=>r[t[0]]).map(t=>`${t[1]}: ${t[2][r[t[0]]-1]}`).join(', ')}</span>`}${r.look?`<p class="rv">${esc(r.look)}</p>`:''}${r.review?`<p class="rv">${esc(r.review)}</p>`:''}<div class="row"><button class="btn" data-rec="${esc(r.id)}">${r.type==='ref'||r.star?'고치기':'맛 적기'}</button></div></article>`).join('')}</div>`:store.state==='ready'&&lf==='all'?'<p class="empty">마트에서 고른 고기를 찍어 올리고, 먹은 뒤에 맛을 적어 두세요. 다음에 같은 단면을 만났을 때 바로 떠올릴 수 있습니다.</p>':'')};
pickOn($('lf'),'button',k=>{lf=k;drawLog()});
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
let cur,gone,arm,busy;const tx=['date','shop','price','gram','grade','look','review'];
$('i-cut').innerHTML=R.map(([r])=>`<optgroup label="${r}">${P.filter(p=>p.r===r).map(p=>`<option value="${p.id}">${p.n}</option>`).join('')}</optgroup>`).join('');
$('i-bone').innerHTML='<option value="">모르겠어요</option>'+B.slice(1).map((b,i)=>`<option value="${i+1}">${i+1}번 (${zone(i+1)})</option>`).join('');
const fail=m=>{$('err').hidden=!m;$('err').textContent=m||'';if(m)$('err').scrollIntoView({block:'nearest'})};
const drawForm=()=>{const ref=cur.type==='ref';$('ftype').innerHTML=chip('buy','산 고기',!ref)+chip('ref','참고 사진',ref);$('buy').hidden=$('taste').hidden=ref;$('l-bone').hidden=$('i-cut').value!=='loin';$('l-look').firstChild.data=ref?'메모':'어떻게 생겼나요';
 $('ups').innerHTML=cur.photos.map((p,i)=>`<div><img src="${store.url(p)}" alt="올린 사진 ${i+1}"><button type="button" data-d="${i}" aria-label="사진 ${i+1} 빼기">빼기</button></div>`).join('')+'<button type="button" class="add" data-a="1">사진 추가</button>';
 $('rate').innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-k="${n}" class="${n<=cur.star?'y':''}" aria-label="별점 ${n}점" aria-pressed="${n===cur.star}">★</button>`).join('');
 $('tri').innerHTML=T.map(([k,t,os])=>`<fieldset><legend>${t}</legend><div class="row" style="margin-top:4px;font-weight:400">${os.map((x,i)=>chip(k+':'+(i+1),x,cur[k]===i+1)).join('')}</div></fieldset>`).join('')};
const openForm=r=>{const old=!!r.id;cur={type:'buy',star:0,...r,photos:[...(r.photos||[])]};gone=[];arm=false;busy=false;fail();$('dt').textContent=old?'기록 고치기':'고기 기록하기';$('del').hidden=!old;$('del').textContent='삭제';$('save').disabled=false;$('save').textContent='저장';
 for(const k of tx)$('i-'+k).value=r[k]||(k==='date'&&!old?today():'');$('i-cut').value=r.cut||'loin';$('i-bone').value=r.bone||'';$('shops').innerHTML=[...new Set(store.rows.map(x=>x.shop).filter(Boolean))].map(s=>`<option value="${esc(s)}">`).join('');drawForm();$('dlg').showModal();$('dlg').scrollTop=0};
const addPhotos=async fs=>{fail();for(const f of fs){if(cur.photos.length>=6){fail('사진은 한 기록에 6장까지 올릴 수 있습니다.');break}try{cur.photos.push(await store.shrink(f))}catch{fail('열 수 없는 사진이 있습니다. JPG나 PNG로 다시 골라 주세요.')}}drawForm()};
pickOn($('ftype'),'button',k=>{cur.type=k;drawForm()});$('i-cut').onchange=drawForm;
pickOn($('rate'),'button',k=>{cur.star=cur.star===+k?0:+k;drawForm()});pickOn($('tri'),'.chip',k=>{const[a,v]=k.split(':');cur[a]=cur[a]===+v?0:+v;drawForm()});
$('ups').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a)$('file').click();else{gone.push(...cur.photos.splice(+b.dataset.d,1));drawForm()}};
$('file').onchange=e=>{const f=[...e.target.files];e.target.value='';addPhotos(f)};
document.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].filter(x=>x.type.startsWith('image/'));if(!f.length)return;e.preventDefault();if($('dlg').open)addPhotos(f);else if(view==='loin')useMine(f[0]);else if(view==='cuts'){openForm({type:'ref',...(cid?{cut:cid}:{})});addPhotos(f)}});
$('cancel').onclick=()=>$('dlg').close();$('dlg').addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('form').onsubmit=async e=>{e.preventDefault();if(busy)return;const r={...cur};for(const k of tx)r[k]=$('i-'+k).value.trim();for(const k of['price','gram'])r[k]=+r[k].replace(/[^\d.]/g,'')||0;r.cut=$('i-cut').value;r.bone=r.cut==='loin'?+$('i-bone').value||0:0;
 if(r.type==='ref'&&!r.photos.length)return fail('참고 사진을 한 장 이상 올려 주세요.');if(r.type==='ref')for(const k of['date','shop','price','gram','grade','review','star',...T.map(t=>t[0])])r[k]=typeof r[k]==='number'?0:'';
 r.id||=crypto.randomUUID();r.at||=Date.now();for(const k in r)if(r[k]===undefined)delete r[k];busy=true;fail();$('save').disabled=$('cancel').disabled=$('del').disabled=true;$('save').textContent='저장하는 중';
 try{await store.save(r,gone);$('dlg').close()}catch(x){console.error(x);fail('저장하지 못했습니다. 쓴 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.')}
 busy=false;$('save').disabled=$('cancel').disabled=$('del').disabled=false;$('save').textContent='저장'};
$('del').onclick=async()=>{if(!arm){arm=true;$('del').textContent='사진까지 지울까요? 한 번 더 누르기';return}$('del').disabled=true;try{await store.remove(cur);$('dlg').close()}catch(x){console.error(x);fail('삭제하지 못했습니다. 잠시 뒤 다시 눌러 주세요.')}$('del').disabled=false};
$('new').onclick=()=>openForm({});
document.addEventListener('click',e=>{const a=e.target.closest('[data-rec]'),b=e.target.closest('[data-add]');if(a){const r=store.rows.find(x=>x.id===a.dataset.rec);if(r)openForm(r)}else if(b){const[c,n]=b.dataset.add.split(':');openForm({cut:c,bone:n||''})}});

/* ---------- 화면 전환 ---------- */
/* ---------- 안심·갈비 Master ---------- */
const go2=id=>{use=null;cid=id;reg=cutOf(id).r;drawCow();drawCut();location.hash='cuts'};
const more=id=>`<p class="more"><a href="#cuts" data-cut="${id}">${cutOf(id).n} 부위 전체 보기 →</a></p>`;
const drawTM=()=>{$('tmbox').innerHTML=tender()+`<section class="mpart"><h3>썬 조각으로 구분하기</h3>${tLook()}</section><section class="mpart"><h3>같은 값이면 어느 팩?</h3><p class="lead">100g당 가격이 같은 안심 팩 두 개입니다. 샤토브리앙(몸통)이 많은 쪽을 고르세요.</p>${shots2(H.tender)}</section>`+more('tender')};
$('tmbox').addEventListener('click',e=>{const c=e.target.closest('[data-cut]');if(c){e.preventDefault();go2(c.dataset.cut);return}const z=e.target.closest('[data-z]'),m=e.target.closest('[data-m]');if(!z&&!m)return;if(z)tz=+z.dataset.z;else tm=!tm;drawTM();$('tmbox').querySelector(z?`button[data-z="${tz}"]`:'[data-m]').focus({preventScroll:true})});
const RM=[['ribb',0],['flower',1],['la',1],['ribc',2],['finger',null]];
let rz=Math.min(2,Math.max(0,+ls('rz')||1));
const drawRM=()=>{const id=RID[rz],p=cutOf(id),[a1,b1,nm]=RG[rz];$('rmbox').innerHTML=`<p class="lead">한우 갈비 13대를 목 쪽 1번부터 늘어놓았습니다. 갈비뼈 번호는 등심의 등뼈 번호와 같습니다. 자리를 누르면 그 갈비의 실제 사진이 나옵니다.</p>${ribSvg([rz],1)}<div class="tsec rsec">${RG.map(([a,b,n],i)=>`<button data-r="${i}" class="v-${RV[i][0]}" aria-pressed="${i===rz}"><b>${n}</b><span class="rn">${a}~${b}번</span><span class="tag ${RV[i][0]}">${RV[i][1]}</span></button>`).join('')}</div><div class="info" aria-live="polite"><h3>${nm} <small>${a1}~${b1}번 뼈</small></h3><p>${RTX[id]}</p></div><h4>${nm} 실제 사진</h4>${RLEAD[id]?`<p class="lead">${RLEAD[id]}</p>`:''}${H[id]?shots2(H[id]):''}${more(id)}${RTERM}`+[['la',1],['finger',null]].map(([id,g])=>{const p=cutOf(id);return`<section class="mpart"><h3>${p.n}<small>${g===null?'1~13번 전체':RG[g][0]+'~'+RG[g][1]+'번'}</small></h3><p class="lead">${RTX[id]}</p>${H[id]?shots2(H[id]):''}${moreShots(id)}${more(id)}</section>`}).join('')};
$('rmbox').addEventListener('click',e=>{const c=e.target.closest('[data-cut]');if(c){e.preventDefault();go2(c.dataset.cut);return}const r=e.target.closest('[data-r]');if(r){rz=+r.dataset.r;ls('rz',rz);const y=scrollY;drawRM();scrollTo({top:y})}});
let view;const VS=['cuts','rank','master','loin','tm','rm','log','set'];
// 부위 찾기 화면에서 메뉴를 다시 누르면 첫 화면으로
document.querySelector('nav a[href="#cuts"]').addEventListener('click',()=>{if(view!=='cuts')return;use=null;reg=null;cid=null;drawCow();drawCut();scrollTo({top:0})});
const route=first=>{const h=location.hash.slice(1),v=VS.includes(h)?h:'cuts';if(v===view)return;view=v;players.forEach(f=>f());for(const x of VS)$('v-'+x).hidden=x!==v;const top=['loin','tm','rm'].includes(v)?'master':v;document.querySelectorAll('header nav a,.hic a').forEach(a=>a.hash==='#'+top?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.querySelectorAll('.mtabs a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(v==='tm')drawTM();if(v==='rm')drawRM();if(v==='cuts')cutScene.set(cid?cutOf(cid).c:[]);if(v==='rank')drawRank();if(v==='loin')loinScene.set(C[bone]);if(!first)scrollTo(0,0)};
$('refs').innerHTML=Object.keys(V).map(k=>`<a href="${yt(k)}" target="_blank" rel="noopener"><b>${V[k][2]}</b><span>${V[k][1]}</span></a>`).join('');
store.on(()=>{drawLog();drawBones();cutMine();boneMine()});
$('cow').innerHTML=KK.cow();$('legend').innerHTML=K.map(([k,n])=>`<span><i class="${k}"></i>${n}</span>`).join('');drawCow();drawCut();drawLoin();drawFind();quiz();drawLog();route(true);addEventListener('hashchange',()=>route());store.start();
}