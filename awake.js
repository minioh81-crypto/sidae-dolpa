// 절전 모드 늦추기(설정의 '화면 켜 두기'): 화면을 만지지 않아도 설정한 시간(opt.awk) 동안은 휴대폰이 화면을 끄지 않게 한다(Screen Wake Lock). 그 뒤로는 휴대폰의 화면 꺼짐 시간을 따른다.
// 창을 내리면 브라우저가 저절로 풀기 때문에 돌아오면 다시 건다. 처음에는 손을 댄 뒤에만 허락하는 브라우저가 있어, 손을 뗄 때마다 걸려 있는지 본다.
// 배터리가 적거나 휴대폰이 절전 상태면 휴대폰이 거절할 수 있다. 그때는 설정 화면에 까닭을 적는다(note)
const AWAKE=g=>{
const MIN=[0,3,10,1/0],ok=!!navigator.wakeLock,down=new Set;let lock=null,busy=0,no=0,last=performance.now(),id=0;
const left=()=>down.size?1/0:last+MIN[g.opt.awk]*6e4-performance.now(),say=()=>{const e=document.getElementById('awn');if(e)e.textContent=note()};
const note=()=>!ok?'이 기기는 지원하지 않아요':no&&g.opt.awk?'배터리 절약을 꺼 주세요':'절전 모드 늦추기';
const drop=()=>{const l=lock;lock=null;l?.release().catch(()=>{})};
async function look(){if(!ok)return;clearTimeout(id);const m=MIN[g.opt.awk]?left():0;if(m<=0||document.hidden)return drop();
 if(m<1/0)id=setTimeout(look,m+50);if(lock||busy)return;busy=1;
 try{const l=await navigator.wakeLock.request('screen');no=0;lock=l;l.addEventListener('release',()=>{if(lock==l)lock=null})}catch{no=1}
 busy=0;say();if(lock&&(document.hidden||!MIN[g.opt.awk]||left()<=0))drop()}
const hit=()=>{last=performance.now();look()};
addEventListener('pointerdown',e=>{down.add(e.pointerId);last=performance.now()},true);
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{down.delete(e.pointerId);hit()},true);
addEventListener('keydown',hit,true);document.addEventListener('visibilitychange',()=>{down.clear();hit()});look();
return{note,set:hit,get on(){return !!lock}}};
