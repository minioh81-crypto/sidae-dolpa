// 대화 목소리 만들기.
//   node tools/make_talk.cjs list            모든 대사를 [번호, 말하는 이, 글]로 보여 준다(글을 고친 뒤 새로 만들 줄은 '없음'으로 나온다)
//   node tools/make_talk.cjs pack <폴더>     <폴더>/<번호>.mp3(ElevenLabs 원본)의 앞뒤 빈 곳을 자르고 크기를 맞춰 snd/에 넣고, story.js의 VOX를 다시 적는다
const fs=require('fs'),path=require('path'),{execFileSync:run}=require('child_process'),R=path.join(__dirname,'..');
const src=f=>fs.readFileSync(path.join(R,f),'utf8');
const grab=(s,at)=>{let i=s.indexOf('{',at),d=0,j=i;for(;;j++){if(s[j]=='{')d++;if(s[j]=='}'&&!--d)break}return eval('('+s.slice(i,j+1)+')')};
const L=[,...['game.js','ch2.js','ch3.js','ch4.js'].map(f=>{const s=src(f);return grab(s,s.search(/LINES=\{/))})];
{const h=src('heroes.js'),S=eval(h.slice(h.indexOf('const SAY=')+10,h.indexOf('function say(')).trim().replace(/;$/,''));for(const n of[1,2,3,4])for(const w in S[n])for(const k in S[n][w])L[n][k][w]=S[n][w][k]}
const story=src('story.js'),{STORY,vid}=eval(`(()=>{${story};return{STORY,vid}})()`),all=new Map,add=(at,l)=>{const id=vid(l);if(!all.has(id))all.set(id,{id,at,who:l[0],text:l[1]});else if(all.get(id).text!=l[1]||all.get(id).who!=l[0])throw Error('번호가 겹침 '+l)};
for(const c of[1,2,3,4]){for(const w in L[c].intro)L[c].intro[w].forEach(l=>add(c+'-1',l));for(const n in STORY[c])STORY[c][n].forEach(l=>add(c+'-'+n,l));for(const k of['boss','end'])for(const w in L[c][k]||{})L[c][k][w].forEach(l=>add(c+'-10 '+k,l))}
const out=id=>path.join(R,'snd',id+'.mp3');
if(process.argv[2]=='list')for(const l of all.values())console.log([l.id,l.at,l.who,l.text,fs.existsSync(out(l.id))?'':'없음'].join('\t'));
else if(process.argv[2]=='pack'){const D=process.argv[3];
 // 보스는 낮고 울리게 한다(원본은 사람 목소리 그대로)
 const cut='silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse',big='asetrate=44100*0.86,aresample=44100,atempo=1.08,aecho=0.8:0.7:70|140:0.28|0.16,apad=pad_dur=0.3';
 for(const l of all.values()){const f=path.join(D,l.id+'.mp3');if(!fs.existsSync(f))continue;
  run('ffmpeg',['-v','error','-y','-i',f,'-af','aresample=44100,'+cut+(l.who=='boss'?','+big:'')+',loudnorm=I=-17:TP=-2:LRA=7','-ac','1','-ar','44100','-b:a','64k','-map_metadata','-1',out(l.id)])}
 for(const f of fs.readdirSync(path.join(R,'snd')))if(/^t_/.test(f)&&!all.has(f.slice(0,-4)))fs.unlinkSync(path.join(R,'snd',f));   // 글이 바뀌어 안 쓰는 것
 const have=[...all.keys()].filter(id=>fs.existsSync(out(id)));
 fs.writeFileSync(path.join(R,'story.js'),story.replace(/const VOX=new Set\(.*\);/,`const VOX=new Set('${have.join(' ')}'.split(' ').filter(Boolean));`));
 console.log(`${have.length}/${all.size}줄, ${(have.reduce((a,id)=>a+fs.statSync(out(id)).size,0)/1e6).toFixed(2)}MB`)}
