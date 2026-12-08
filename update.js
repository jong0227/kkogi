// 앱 업데이트. 안드로이드 앱 안에서만 나온다 (kkogiApp은 앱이 넣어 주는 통로, Updater.java)
{const app=window.kkogiApp,box=document.getElementById('upd'),bar=document.getElementById('upbar');
if(app){let ver='',st='idle',nw=null,p=0,msg='',quiet=true,last=0;
const say=t=>app.postMessage(JSON.stringify({t})),e=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const busy=()=>['check','progress','installing'].includes(st);
const check=q=>{if(busy())return;quiet=q;st='check';msg='';last=Date.now();say('check');draw()};
const step=()=>st==='progress'?`<p>받는 중입니다. ${p}%</p><progress max="100" value="${p}"></progress>`:st==='allow'?'<p>열린 설정 화면에서 꼬기꼬기의 설치를 허용한 뒤 돌아와 주세요.</p><button class="btn main" data-u="install">다시 받기</button>':st==='installing'?'<p>설치하고 있습니다. 확인 창이 나오면 업데이트를 눌러 주세요. 설치가 끝나면 앱이 닫히니 다시 열면 됩니다.</p><button class="btn" data-u="install">다시 받기</button>':'<button class="btn main" data-u="install">다운로드</button>';
const draw=()=>{const size=nw?` (${(nw.size/1048576).toFixed(1)}MB)`:'';
 bar.hidden=!nw;bar.innerHTML=nw?`<div class="w"><b>새 버전 ${e(nw.version)}${size}</b>${msg?`<p>${e(msg)}</p>`:''}${step()}</div>`:'';
 box.hidden=false;box.innerHTML=`<h3>앱 업데이트</h3><p>지금 버전 ${e(ver)}</p>`
 +(nw?`<p><b>새 버전 ${e(nw.version)}이 나왔습니다.</b></p>${nw.notes?`<p class="notes">${e(nw.notes)}</p>`:''}`:st==='none'?'<p>최신 버전입니다.</p>':'')
 +(msg&&!nw?`<p role="alert">${e(msg)}</p>`:'')
 +`<div class="row"><button class="btn" data-u="check"${busy()?' disabled':''}>${st==='check'?'확인하는 중':'업데이트 확인'}</button>${nw&&!busy()?'<button class="btn main" data-u="install">다운로드</button>':''}</div>${st==='progress'?`<p>받는 중입니다. ${p}%</p>`:''}<p class="note">앱을 열 때 새 버전이 있는지 자동으로 확인합니다.</p>`};
app.onmessage=ev=>{const m=JSON.parse(ev.data);
 if(m.t==='state'){const first=!ver;ver=m.version;if(first)check(true);else draw()}
 else if(m.t==='new'){nw=m;st='new'}else if(m.t==='none'){nw=null;st='none'}
 else if(m.t==='progress'){st='progress';p=m.p;msg=''}
 else if(m.t==='allow'||m.t==='installing')st=m.t
 else if(m.t==='error'){const hide=st==='check'&&quiet;st=nw?'new':'idle';msg=hide?'':m.m}
 draw()};
const click=ev=>{const u=ev.target.closest('[data-u]')?.dataset.u;if(u==='check')check(false);else if(u==='install'){msg='';say('install')}};
box.addEventListener('click',click);bar.addEventListener('click',click);
// 앱을 켜 둔 채 오랜만에 돌아와도 다시 확인한다
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>216e5)check(true)});
say('hello')}}
