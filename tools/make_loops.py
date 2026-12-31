"""음악 아홉 곡을 끊긴 데 없이 되풀이되게 자른다(크레딧 안 씀). numpy와 ffmpeg가 있어야 한다.
  python3 -I tools/make_loops.py <원본 폴더(/mnt/project-files)> [곡 이름...]
네 마디의 배수로만 잘라 되풀이되는 곳에서 박자가 어긋나지 않고, 끝의 여운을 처음에 겹친다.
파일에는 앞뒤로 PAD초만큼 이어지는 소리를 더 넣는다. mp3는 휴대폰에 따라 앞에 짧은 빈틈이 생기는데,
게임(game.js의 LP)이 PAD부터 정확히 한 바퀴 길이만 되풀이하므로 빈틈이 있어도 들리지 않는다.
곡을 바꾸면 여기의 표와 game.js의 LP를 함께 고치고, getS의 ?v= 번호를 올린다. bgm과 bossbgm은 원본이 없어 예전 파일(git fe48537)에서 자른다."""
import subprocess,sys,os,numpy as np
R=44100;PAD=.1;X=dict(home=1.6);OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','snd')
# 이름: 원본, 빠르기, 마디 수, 시작 마디
SONG=dict(home=('improve-review/source/village-theme.mp3',144,16,0),
 bgm=('music-check/source/bgm.mp3',152,24,0),bossbgm=('music-check/source/bossbgm.mp3',150,24,0),
 bgm2=('ch3/source/bgm2.mp3',150,24,0),boss2=('ch3/source/boss2.mp3',140,20,4),
 bgm3=('ch3/source/bgm3.mp3',145,20,1),boss3=('ch3/source/boss3.mp3',150,24,0),
 bgm4=('chapter-4/source/bgm4.mp3',138,20,0),boss4=('chapter-4/source/boss4.mp3',160,28,0))
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2)
def loud(p):
    t=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(t[t.rindex('I:'):].split()[1])
def cut(a,bpm,bars,st,xs):
    n=round(bars*240/bpm*R);s=round(st*240/bpm*R);x=int(xs*R);o=a[s:s+n].copy();q=a[s+n:s+n+x]
    assert len(q)==x,'뒤에 겹칠 소리가 모자람'
    t=np.linspace(0,1,x)[:,None];w=np.sin(np.minimum(1,t*(1 if xs>1 else 12))*np.pi/2)  # 짧게 겹칠 때는 새 바퀴의 첫 박을 바로 내고, 앞 바퀴의 여운은 천천히 사라진다
    o[:x]=o[:x]*w+q*(np.cos(t*np.pi/2) if xs>1 else np.maximum(np.cos(np.minimum(1,t*12)*np.pi/2),.5*(1-t)))
    return o
if __name__=='__main__':
    src=sys.argv[1]
    for k in sys.argv[2:] or SONG:
        f,bpm,bars,st=SONG[k];o=cut(load(os.path.join(src,f)),bpm,bars,st,X.get(k,.25));p=int(PAD*R);out=os.path.join(OUT,k+'.mp3')
        soft=lambda z:np.where(np.abs(z)>.75,np.sign(z)*(.75+.2*np.tanh((np.abs(z)-.75)/.2)),z)   # 튀는 봉우리만 둥글게 눌러 찢어지지 않게
        def put(g):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','112k','-map_metadata','-1',out],input=(soft(np.concatenate([o[-p:],o,o[:p]])*g)).astype('<f4').tobytes(),check=True)
        put(.5);g=.5*10**((-14.8-loud(out))/20);put(g)   # 아홉 곡의 크기를 같게
        print(k,'길이',round(len(o)/R,5),'크기',loud(out))
