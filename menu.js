// 메뉴(강화, 상점, 뽑기, 기록, 기체 고르기, 설정)가 함께 쓰는 조각. 모양은 menu.css, 가게 안 그림은 img/room<장>f.webp(강화), room<장>s.webp(상점)이고 tools/make_room.py로 만든다.
// 메뉴 그림 글자: 24x24
const MP={a:'M20.5 2.5 21.5 3.5 20 9 11 17.2 6.8 13 15 4ZM5.6 12.6 11.4 18.4 9.9 19.9 8 18.6 5 21.6Q3.7 22.2 2.6 21.4 1.8 20.3 2.4 19L5.4 16 4.1 14.1Z',
h:'M12 1 14.2 7.4 19.8 4.2 16.6 9.8 23 12 16.6 14.2 19.8 19.8 14.2 16.6 12 23 9.8 16.6 4.2 19.8 7.4 14.2 1 12 7.4 9.8 4.2 4.2 9.8 7.4Z',
w:'M2 19Q1 8 10 5 16 3 23 2.5 21.5 6 18 7.2 20 7.4 21 7.2 19 11 14.5 11.4 16.5 11.9 17.5 11.7 15.5 15 11 15.2 7 15.5 5.5 18L3.5 21.5Z',
t:'M12 2A10 10 0 1 0 12 22 10 10 0 1 0 12 2ZM12 6.2 13.7 10 17.8 10.4 14.7 13.1 15.6 17.2 12 15 8.4 17.2 9.3 13.1 6.2 10.4 10.3 10Z',
b:'M12 21.5Q1.5 14.5 1.8 8.4 2.4 3 7.2 2.8 10.4 2.9 12 6 13.6 2.9 16.8 2.8 21.6 3 22.2 8.4 22.5 14.5 12 21.5Z',
m:'M12 1.5 20 8 18.5 17 12 22.5 5.5 17 4 8ZM12 5.5 7.6 9.2 12 12 16.4 9.2Z',back:'M14.5 3.5 17.5 6.5 12 12 17.5 17.5 14.5 20.5 6 12Z',
c:'M2.2 6Q7 7.6 9 10.8 9.4 5.6 12 2.2 14.6 5.6 15 10.8 17 7.6 21.8 6 20.8 13.8 15 15.4 14 19 12 22 10 19 9 15.4 3.2 13.8 2.2 6Z',
p:'M12 2A5 5 0 1 0 12 12 5 5 0 1 0 12 2ZM2.5 22Q3 14 12 13.5 21 14 21.5 22Z',s:'M8 7A5 5 0 1 0 8 17 5 5 0 0 0 12 15.2 5 5 0 1 0 16 7 5 5 0 0 0 12 8.8 5 5 0 0 0 8 7ZM8 10A2 2 0 1 1 8 14 2 2 0 1 1 8 10ZM16 10A2 2 0 1 1 16 14 2 2 0 1 1 16 10Z',
e:'M12 1.8Q19.5 7 19.5 14.5 19 22 12 22.2 5 22 4.5 14.5 4.5 7 12 1.8ZM8 11 10.3 13.4 12 11 13.7 13.4 16 11 16 13.6 13.7 16 12 13.6 10.3 16 8 13.6Z',
helm:'M3 14Q3 3 12 3 21 3 21 14L21 20 15.5 21 14 14 10 14 8.5 21 3 20Z',arm:'M12 1.8 21 4.6Q21.5 16.5 12 22.4 2.5 16.5 3 4.6Z',cape:'M8 2 16 2 17 5Q18 14 21.5 21 16.5 19.5 12 22 7.5 19.5 2.5 21 6 14 7 5Z',suit:'M8 2 10 4 14 4 16 2 21.5 5.5 19.5 11 17.5 10.2 17.5 22 6.5 22 6.5 10.2 4.5 11 2.5 5.5Z',
sad:'M2 7Q6 5 8 8 12 11 16 8 18 4 22 5 22 11 18 13 17.5 17 14.5 21L12.5 20Q14 16.5 13 14 8 14.5 5 12 2.5 10 2 7Z',tail:'M3 2Q12 3 13 11 13.5 15 17 16L15.5 12.5 22 18 16 22.5 16.6 19.4Q9.5 19 9 12 8.5 6.5 3 2Z'};
Object.assign(MP,{q:'M5 2H19V22H5ZM8 6V8.4H16V6ZM8 11V13.4H16V11ZM8 16V18.4H13V16Z',cup:'M6 2H18V4H22Q22 11 17 11.6 16 14.4 13.4 15V18.4H17V22H7V18.4H10.6V15Q8 14.4 7 11.6 2 11 2 4H6ZM4.2 6Q4.6 8.8 6.3 9.4L6 6ZM19.8 6H18L17.7 9.4Q19.4 8.8 19.8 6Z',book:'M2 4Q7.5 2.6 11 5V21Q7.5 18.8 2 20ZM22 4Q16.5 2.6 13 5V21Q16.5 18.8 22 20Z',gift:'M2 8H8Q4.5 6.5 6 3.6 8.6 1 12 6.4 15.4 1 18 3.6 19.5 6.5 16 8H22V12H13.2V8H10.8V12H2ZM3.4 13.6H10.8V22H3.4ZM13.2 13.6H20.6V22H13.2Z'});MP.wing=MP.w;Object.assign(MP,{moon:'M20.6 15.4A9.6 9.6 0 1 1 9.4 2.4 7.6 7.6 0 0 0 20.6 15.4Z',peak:'M1 21 8.6 5 12.6 12.4 15.4 8.4 23 21Z'});Object.assign(MP,{jet:'M12 1Q13.6 3 13.6 6V8.4L22.6 13V15.6L13.6 13.8V18.4L16.8 20.8V22.6L12 21.6 7.2 22.6V20.8L10.4 18.4V13.8L1.4 15.6V13L10.4 8.4V6Q10.4 3 12 1Z',ship:'M12 1Q16.6 5 16.6 11V13L20.6 17V21.4L16 18.6H8L3.4 21.4V17L7.4 13V11Q7.4 5 12 1ZM12 7.4A2.2 2.2 0 1 0 12 11.8 2.2 2.2 0 0 0 12 7.4ZM9.6 20H14.4L12 23.4Z',jp:'M3 2.5H18V9H3ZM19.6 4.6H22V12H13.2V14.4H10.8V9.8H19.6ZM9.6 15.4H14.4V22.4H9.6Z',sm:'M6.5 20A5 5 0 0 1 5.6 10.1 6 6 0 0 1 16.9 8.2 5.6 5.6 0 0 1 17.4 20Z',fl:'M12.6 1.6Q19.6 8.4 18.8 15 17.8 21.8 12 22.4 6.2 21.8 5.2 15.6 5 11.6 8 8.6 8.2 11.4 10 12.4 9.6 6.6 12.6 1.6Z'});MP.sp=MP.jp;MP.head=MP.helm;

// 전투기와 우주선 부품 그림(tools/make_jetgear.py). 그림을 바꾸면 번호를 올린다
const JETGEAR='img/jetgear.webp?v=1';
// MI(이름) 그림 글자, CO 금화, HEX 부위 색, BAR(제목, 금화) 뒤로 버튼이 있는 맨 윗줄
const UIX='a h w t b m bars jet ship suit sad set luck pick forge e fist job duo q cup book gift arm cape helm wing tail jp sm fl kill clear boss graze combo neat perf star peak moon wave save rune lvl four c fleet coin cog'.split(' '),
// 그림 아이콘(img/ui.webp, 한 줄 열 칸, tools/make_icons.py). UIX에 있는 이름은 그림으로, 나머지(뒤로, 화살표 등)는 한 색 그림 글자로 나온다. 크기는 icons.css
 MI=(k,c='')=>{const n=UIX.indexOf(k=='sp'?'jp':k=='head'?'helm':k);return n<0?`<svg class="mi ${c}" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${MP[k]}"/></svg>`:`<i class="mi pi ${c}" style="--x:${n%10};--y:${n/10|0}" aria-hidden="true"></i>`},CO='<i class="co"></i>',
 HEX={a:'#d98a4a',h:'#c9a45e',w:'#8fa9c4',t:'#d8b458',b:'#c2604e'},
 BAR=(t,gold,id='')=>`<div class="gh"><button class="bk" data-back="1" ${id?`id="${id}"`:''} aria-label="뒤로 가기">${MI('back')}<span>뒤로</span></button><h2>${t}</h2><span class="au" aria-label="금화 ${gold}">${CO}${gold}</span></div>`,
 // 마을과 지도의 금화 칸. 메뉴 맨 윗줄(BAR)과 같은 모습으로 보인다(icons.css)
 COIN=(id,gold)=>{const n=gold.toLocaleString('en-US'),o=document.getElementById(id);o.innerHTML=CO+n;o.setAttribute('aria-label','금화 '+n)},
 // 결과 화면의 한 줄: 왼쪽 이름, 오른쪽 값. c는 on(새로 얻음) 또는 no(흐리게). 모양은 plus.css의 .enr
 RW=(l,v,c='')=>`<span class="enr ${c}"><em>${l}</em><span>${v}</span></span>`,
 TURNER=(n,l,r)=>`<div class="nm"><button data-mv="-1" id="${l}" aria-label="이전">${MI('back')}</button><b>${n}</b><button data-mv="1" id="${r}" class="rv" aria-label="다음">${MI('back')}</button></div>`;

// 위에서 본 기체 밑에 떨어지는 흐린 그림자(메뉴의 큰 미리 보기). 작게 그려 늘리므로 가볍다
const CAST=(()=>{let o,x;return(c,im,X,Y,s)=>{if(!o){o=document.createElement('canvas');o.width=o.height=72;x=o.getContext('2d')}x.globalCompositeOperation='copy';x.drawImage(im,0,0,72,72);x.globalCompositeOperation='source-in';x.fillStyle='#04060c';x.fillRect(0,0,72,72);c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.1;for(let i=0;i<9;i++)c.drawImage(o,X+s*(-.42+.012*(i%3)),Y+s*(-.35+.012*(i/3|0)),s*.92,s*.92);c.restore()}})();
