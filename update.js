// 앱 업데이트. 안드로이드 앱 안에서만 나온다 (kkogiApp은 앱이 넣어 주는 통로, Updater.java)
{const app=window.kkogiApp,box=document.getElementById('upd'),bar=document.getElementById('upbar');
if(app){const URL_KEY='https://github.com/settings/personal-access-tokens/new?name=kkogi-update&description=kkogi%20app%20update&target_name=jong0227&contents=read';
let s={version:'',key:false},st='idle',nw=null,p=0,msg='',edit=false,quiet=true,last=0;
const say=(t,o)=>app.postMessage(JSON.stringify({t,...o})),e=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const check=q=>{if(!s.key||['check','progress','installing'].includes(st))return;quiet=q;st='check';msg='';last=Date.now();say('check');draw()};
const step=()=>st==='progress'?`<p>받는 중입니다. ${p}%</p><progress max="100" value="${p}"></progress>`:st==='allow'?'<p>열린 설정 화면에서 꼬기꼬기의 설치를 허용한 뒤 돌아와 주세요.</p><button class="btn main" data-u="install">다시 받기</button>':st==='installing'?'<p>설치하고 있습니다. 확인 창이 나오면 업데이트를 눌러 주세요. 설치가 끝나면 앱이 닫히니 다시 열면 됩니다.</p><button class="btn" data-u="install">다시 받기</button>':'<button class="btn main" data-u="install">다운로드</button>';
const draw=()=>{const size=nw?` (${(nw.size/1048576).toFixed(1)}MB)`:'';
 bar.hidden=!nw;bar.innerHTML=nw?`<div class="w"><b>새 버전 ${e(nw.version)}${size}</b>${msg?`<p>${e(msg)}</p>`:''}${step()}</div>`:'';
 const form=`<form class="row"><label>업데이트 열쇠<input type="password" id="ukey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_..."></label><button class="btn main">저장하고 확인</button></form>`;
 box.hidden=false;box.innerHTML=`<h3>앱 업데이트</h3><p>지금 버전 ${e(s.version)}</p>`
 +(nw?`<p><b>새 버전 ${e(nw.version)}이 나왔습니다.</b></p>${nw.notes?`<p class="notes">${e(nw.notes)}</p>`:''}`:st==='none'?'<p>최신 버전입니다.</p>':'')
 +(msg&&!nw?`<p role="alert">${e(msg)}</p>`:'')
 +(!s.key||edit?`<ol><li><a href="${URL_KEY}" target="_blank" rel="noopener">깃허브에서 열쇠 만들기</a>를 누르고 로그인합니다.</li><li>Expiration(기한)을 고릅니다. 기한이 지나면 새로 만들어야 합니다.</li><li>Repository access에서 Only select repositories를 고르고 kkogi만 선택합니다.</li><li>Permissions의 Contents가 Read-only인지 보고 Generate token을 누릅니다.</li><li>나온 글자를 복사해 아래에 붙여 넣습니다.</li></ol>${form}<p class="note">열쇠는 이 폰의 앱 안에만 저장되고 깃허브에만 보냅니다. 한 번만 넣으면 됩니다.</p>`
 :`<div class="row"><button class="btn" data-u="check"${['check','progress'].includes(st)?' disabled':''}>${st==='check'?'확인하는 중':'업데이트 확인'}</button>${nw&&!['progress','installing'].includes(st)?'<button class="btn main" data-u="install">다운로드</button>':''}<button class="btn" data-u="edit">열쇠 바꾸기</button></div>${st==='progress'?`<p>받는 중입니다. ${p}%</p>`:''}<p class="note">앱을 열 때 새 버전이 있는지 자동으로 확인합니다.</p>`)};
app.onmessage=ev=>{const m=JSON.parse(ev.data);
 if(m.t==='state'){const first=!s.version;s=m;if(first||m.key)check(first)}
 else if(m.t==='new'){nw=m;st='new'}else if(m.t==='none'){nw=null;st='none'}
 else if(m.t==='progress'){st='progress';p=m.p;msg=''}
 else if(m.t==='allow'||m.t==='installing')st=m.t
 else if(m.t==='error'){const hide=st==='check'&&quiet&&!m.badKey;st=nw?'new':'idle';msg=hide?'':m.m;if(m.badKey)edit=true}
 // 열쇠를 입력하는 중에는 쓰던 글자를 지우지 않는다
 const k=document.getElementById('ukey')?.value;draw();const i=document.getElementById('ukey');if(i&&k)i.value=k};
const click=ev=>{const u=ev.target.closest('[data-u]')?.dataset.u;if(u==='check')check(false);else if(u==='install'){msg='';say('install')}else if(u==='edit'){edit=!edit;draw()}};
box.addEventListener('click',click);bar.addEventListener('click',click);
box.addEventListener('submit',ev=>{ev.preventDefault();const i=document.getElementById('ukey'),v=i.value.trim();if(!v)return;i.value='';edit=false;st='idle';msg='';say('key',{v})});
// 앱을 켜 둔 채 오랜만에 돌아와도 다시 확인한다
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>216e5)check(true)});
say('hello')}}
