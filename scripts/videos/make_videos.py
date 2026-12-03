"""Génère les shorts verticaux CyberAid (MP4 + poster), à la charte du projet.
Silencieux : le texte à l'écran sert de sous-titres. Usage : python3 make_videos.py <dossier_sortie> [id ...]
Charte : encre #172A46, corail #FF6B61 (Jeune) ou bleu #3D73C9 (Parent), Bricolage Grotesque + Inter.
ffmpeg (avec libx264) doit être dans le PATH, ou indiqué par la variable d'environnement FFMPEG."""
import sys, os, subprocess, math, functools
from PIL import Image, ImageDraw, ImageFont, ImageChops

W, H, FPS = 720, 1280, 24
PAPER=(246,248,252); INK=(23,42,70); TEXT=(23,32,51); MUTED=(91,104,125); CREAM=(255,255,255); LINE=(225,231,240); GREY=(198,208,223)
# Accent selon l'espace : corail (Jeune) ou bleu (Parent). Mis à jour par set_theme() avant chaque vidéo.
THEMES={'young':dict(ACCENT=(255,107,97),SOFT=(255,238,236),KICK=(255,198,193)),
        'parent':dict(ACCENT=(61,115,201),SOFT=(234,241,252),KICK=(195,213,242))}
ACCENT=SOFT=KICK=None
def set_theme(name):
    global ACCENT,SOFT,KICK
    t=THEMES[name]; ACCENT,SOFT,KICK=t['ACCENT'],t['SOFT'],t['KICK']
    rrect.cache_clear()
FFMPEG=os.environ.get('FFMPEG','ffmpeg')
HERE=os.path.dirname(os.path.abspath(__file__))
F=lambda n,s: ImageFont.truetype(f'{HERE}/fonts/{n}.ttf', s)
DISPLAY=lambda s:F('Bricolage',s); SANS=lambda s:F('Inter',s); BOLD=lambda s:F('InterBold',s)

def fit(fn, text, width, size, smallest=40):
    """Plus grande taille (≤ size) pour laquelle aucun mot ne dépasse la largeur."""
    d=ImageDraw.Draw(Image.new('RGBA',(1,1)))
    while size>smallest and max(d.textlength(w,font=fn(size)) for w in nbsp(text).split(' '))>width: size-=4
    return fn(size)

def ease(p): p=max(0,min(1,p)); return 1-(1-p)**3

def nbsp(text):
    """Typographie française : pas de retour à la ligne avant « ? ! : ; » ni après « ."""
    return text.replace(' ?',' ?').replace(' !',' !').replace(' :',' :').replace(' ;',' ;').replace(' »',' »').replace('« ','« ')

def wrap(draw, text, font, width):
    text=nbsp(text); out=[]; line=''
    for w in text.split(' '):
        t=(line+' '+w).strip()
        if draw.textlength(t,font=font)<=width: line=t
        else: out.append(line); line=w
    out.append(line); return out

def text_sprite(text, font, color, width, lh=1.25, align='left'):
    d=ImageDraw.Draw(Image.new('RGBA',(1,1)))
    lines=wrap(d,text,font,width); h=int(font.size*lh)
    img=Image.new('RGBA',(width,h*len(lines)+10),(0,0,0,0)); dd=ImageDraw.Draw(img)
    for i,l in enumerate(lines):
        x=0 if align=='left' else (width-dd.textlength(l,font=font))/2
        dd.text((x,i*h),l,font=font,fill=color)
    return img

@functools.lru_cache(maxsize=None)
def rrect(w,h,r,fill,outline=None,ow=0):
    k=4; img=Image.new('RGBA',(w*k,h*k),(0,0,0,0)); d=ImageDraw.Draw(img)
    d.rounded_rectangle((0,0,w*k-1,h*k-1),r*k,fill=fill,outline=outline,width=ow*k)
    return img.resize((w,h),Image.LANCZOS)

def circle(d_,fill):
    return rrect(d_,d_,d_//2,fill)

def icon(name,size,light=False):
    """Pictogramme recoloré : accent de l'espace (fond clair) ou blanc (fond encre)."""
    im=Image.open(f'{HERE}/icons/{name}{"-light" if light else ""}.png').convert('RGBA')
    out=Image.new('RGBA',im.size,(CREAM if light else ACCENT)+(0,)); out.putalpha(im.getchannel('A'))
    return out.resize((size,size),Image.LANCZOS)

def paste(base, sprite, xy, alpha=1.0):
    if alpha<=0: return
    x,y=int(xy[0]),int(xy[1])
    if alpha<1:
        a=sprite.getchannel('A').point(lambda v:int(v*alpha)); sprite=sprite.copy(); sprite.putalpha(a)
    base.alpha_composite(sprite,(x,y)) if x>=0 and y>=0 and x+sprite.width<=base.width and y+sprite.height<=base.height else base.paste(sprite,(x,y),sprite)

# ---------- cartes illustrées (zone 560x400) ----------
CW,CH=560,400
def card_base():
    return rrect(CW,CH,28,SOFT)

def mock_layers(scene):
    """Retourne [(sprite, (x,y), delay)] dans le repère de la carte."""
    m=scene.get('mock'); L=[]
    if m is None:
        L.append((circle(220,CREAM),((CW-220)//2,(CH-220)//2),0.0))
        L.append((icon(scene['icon'],130),((CW-130)//2,(CH-130)//2),0.15))
    elif m=='profile':
        L.append((circle(120,GREY),(60,50),0.0))
        L.append((rrect(240,24,12,GREY),(210,70),0.1)); L.append((rrect(160,18,9,LINE),(210,110),0.15))
        L.append((rrect(440,24,12,LINE),(60,210),0.2)); L.append((rrect(380,24,12,LINE),(60,255),0.25)); L.append((rrect(300,24,12,LINE),(60,300),0.3))
        L.append((rrect(88,88,44,CREAM,ACCENT,5),(430,48),0.7)); L.append((icon('ellipsis',60),(444,62),0.7))
    elif m in('menu','toggle'):
        rows=scene['rows']; hl=scene['hl']; rh=74; y0=(CH-rh*len(rows))//2
        for i,r in enumerate(rows):
            y=y0+i*rh; on=i in (hl if isinstance(hl,list) else [hl])
            L.append((rrect(480,rh-12,16,CREAM),(40,y),0.0+i*0.06))
            L.append((text_sprite(r,SANS(32),TEXT,380),(70,y+14),0.0+i*0.06))
            if m=='toggle':
                L.append((rrect(70,38,19,ACCENT if on else GREY),(430,y+13),0.5+i*0.1))
                L.append((circle(30,CREAM),(430+(36 if on else 4),y+17),0.5+i*0.1))
            elif on:
                L.append((rrect(480,rh-12,16,(0,0,0,0),ACCENT,5),(40,y),0.8))
    elif m=='chat':
        L.append((rrect(380,96,24,CREAM),(50,60),0.0)); L.append((rrect(280,18,9,LINE),(78,90),0.1)); L.append((rrect(200,18,9,LINE),(78,122),0.15))
        L.append((rrect(330,96,24,ACCENT),(180,190),0.25)); L.append((rrect(230,18,9,SOFT),(210,220),0.3)); L.append((rrect(160,18,9,SOFT),(210,252),0.35))
        if scene.get('capture'):
            for (x,y,dx,dy) in [(20,24,1,1),(CW-20,24,-1,1),(20,CH-24,1,-1),(CW-20,CH-24,-1,-1)]:
                L.append((rrect(70,8,4,INK),((x if dx>0 else x-70),y if dy>0 else y-8),0.8)); L.append((rrect(8,70,4,INK),((x if dx>0 else x-8),(y if dy>0 else y-70)),0.8))
    return L

def build_scene(scene, idx, total_steps):
    """Prépare les éléments : liste de dicts {sprite, xy, delay} + couleur de fond."""
    E=[]; kind=scene['type']
    if kind=='intro':
        bg=INK
        E.append(dict(s=text_sprite(scene.get('kicker','CyberAid'),BOLD(30),KICK,620),xy=(50,420),d=0.0))
        E.append(dict(s=text_sprite(scene['q'],fit(DISPLAY,scene['q'],620,76),CREAM,620,lh=1.12),xy=(50,490),d=0.2))
        E.append(dict(s=rrect(90,6,3,ACCENT),xy=(50,390),d=0.1))
    elif kind=='outro':
        bg=INK
        E.append(dict(s=icon('check' if not scene.get('icon') else scene['icon'],110,True),xy=(50,380),d=0.0))
        E.append(dict(s=text_sprite(scene['text'],fit(DISPLAY,scene['text'],620,66),CREAM,620,lh=1.12),xy=(50,540),d=0.2))
        if scene.get('note'): E.append(dict(s=text_sprite(scene['note'],SANS(36),KICK,620),xy=(50,860),d=0.6))
    else:
        bg=PAPER
        E.append(dict(s=text_sprite(str(scene['n']),DISPLAY(120),ACCENT,200),xy=(50,130),d=0.0))
        E.append(dict(s=text_sprite(f'sur {total_steps}',SANS(30),MUTED,200),xy=(130,185),d=0.05))
        E.append(dict(s=card_base(),xy=(80,370),d=0.1))
        for sp,(x,y),dl in mock_layers(scene): E.append(dict(s=sp,xy=(80+x,370+y),d=0.2+dl))
        ts=text_sprite(scene['title'],fit(DISPLAY,scene['title'],590,58),INK,590,lh=1.12)
        E.append(dict(s=ts,xy=(65,820),d=0.35))
        E.append(dict(s=text_sprite(scene['sub'],SANS(38),MUTED,590,lh=1.3),xy=(65,820+ts.height+12),d=0.6))
    return dict(E=E,bg=bg,dur=scene['dur'])

def make_video(vid, out_dir):
    scenes=vid['scenes']; steps=[s for s in scenes if s['type']=='step']
    built=[build_scene(s,i,len(steps)) for i,s in enumerate(scenes)]
    total=sum(b['dur'] for b in built); n=int(total*FPS)
    brand=text_sprite('CyberAid',BOLD(30),MUTED,300)
    cmd=[FFMPEG,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart',f'{out_dir}/{vid["id"]}.mp4']
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    starts=[];t0=0
    for b in built: starts.append(t0); t0+=b['dur']
    poster_t=vid.get('poster_t',1.4); poster=None
    for f in range(n):
        t=f/FPS
        si=max(i for i,s0 in enumerate(starts) if s0<=t); b=built[si]; lt=t-starts[si]
        # fond avec fondu court entre scènes
        bg=b['bg']
        if si>0 and lt<0.2:
            pb=built[si-1]['bg']; k=ease(lt/0.2); bg=tuple(int(pb[i]+(bg[i]-pb[i])*k) for i in range(3))
        frame=Image.new('RGBA',(W,H),bg+(255,))
        fade_out=1.0 if (b['dur']-lt)>0.2 else max(0.0,(b['dur']-lt)/0.2)
        if si==len(built)-1: fade_out=1.0
        for e in b['E']:
            p_=ease((lt-e['d'])/0.45)
            y=e['xy'][1]+(1-p_)*36
            paste(frame,e['s'],(e['xy'][0],y),p_*fade_out)
        # marque + progression
        dark=bg==INK
        d=ImageDraw.Draw(frame); d.rectangle((0,0,W,10),fill=(255,255,255,40) if dark else LINE+(255,)); d.rectangle((0,0,int(W*t/total),10),fill=ACCENT)
        bs=text_sprite('CyberAid',BOLD(30),KICK if dark else MUTED,300); paste(frame,bs,(50,1190),0.9)
        rgb=frame.convert('RGB')
        if poster is None and t>=poster_t and si==0: poster=rgb.copy()
        p.stdin.write(rgb.tobytes())
    p.stdin.close(); p.wait()
    (poster or rgb).save(f'{out_dir}/{vid["id"]}.jpg',quality=82)
    return total

I=lambda q,k=None: dict(type='intro',q=q,dur=3.4,kicker=k or 'CyberAid')
S=lambda n,title,sub,icon=None,dur=5.0,**kw: dict(type='step',n=n,title=title,sub=sub,icon=icon,dur=dur,**kw)
O=lambda text,note=None,icon=None: dict(type='outro',text=text,note=note,dur=4.2,icon=icon)

VIDEOS=[
 dict(id='lien-bizarre',poster_t=1.6,scenes=[I('Tu viens de recevoir un lien bizarre. Tu fais quoi ?'),
   S(1,'Ne clique pas','Même si ça vient d’un ami : son compte a peut-être été piraté.','ban'),
   S(2,'Repère le piège','Un message qui presse, une promesse trop belle, une adresse étrange.','eye'),
   S(3,'Déjà cliqué ?','Ne tape aucun mot de passe. Change le tien et préviens un adulte.','key-round'),
   O('Pas cliqué : supprime. Cliqué : dis-le à un adulte.','Ça arrive à tout le monde.')]),
 dict(id='bloquer',scenes=[I('Comment bloquer quelqu’un ?'),
   S(1,'Ouvre son profil','Puis cherche le menu avec les trois points.',mock='profile'),
   S(2,'Appuie sur Bloquer','Le nom exact change un peu selon l’appli.',mock='menu',rows=['Partager le profil','Copier le lien','Signaler','Bloquer'],hl=3),
   S(3,'C’est fait','En général, la personne n’est pas prévenue.','shield-check'),
   O('Fais une capture avant de bloquer.')]),
 dict(id='signaler',scenes=[I('Comment signaler un contenu ?'),
   S(1,'Reste appuyé sur le message','Ou ouvre le menu du post.',mock='chat'),
   S(2,'Choisis Signaler','Il est souvent à côté de Copier et de Supprimer.',mock='menu',rows=['Répondre','Copier','Signaler','Supprimer pour moi'],hl=2),
   S(3,'Dis pourquoi','Harcèlement, faux compte, contenu choquant.','flag'),
   O('Signale aussi quand ce n’est pas toi qui es visé·e.','La personne signalée ne voit pas ton nom.','flag')]),
 dict(id='preuve',scenes=[I('Comment garder une preuve ?'),
   S(1,'Fais une capture d’écran','Avant de supprimer ou de bloquer.',mock='chat',capture=True),
   S(2,'Vérifie ce qu’on voit','Le nom du compte, la date et le message.','search-check'),
   S(3,'Garde-la à part','Dans un dossier. Ne la montre qu’à un adulte de confiance.','folder-lock'),
   O('Capture d’abord, bloque ensuite.')]),
 dict(id='compte',scenes=[I('Protéger ton compte en 30 secondes'),
   S(1,'Passe ton profil en privé','Seuls tes abonnés acceptés te voient.',mock='toggle',rows=['Compte privé','Messages de inconnus'.replace('de inconnus','d’inconnus')],hl=[0]),
   S(2,'Un mot de passe à toi','Long, différent pour chaque appli, jamais donné, même à un ami.','key-round'),
   S(3,'Active la double vérification','Un code en plus pour se connecter.','smartphone'),
   O('Privé, mot de passe, double vérification.','Trois réglages qui comptent.')]),
 dict(id='cyberharcelement',scenes=[I('C’est du cyberharcèlement ?'),
   S(1,'Ça se répète','Plusieurs messages, plusieurs jours ou plusieurs personnes.','message-circle-warning'),
   S(2,'Ça fait mal','Peu importe que l’autre dise que c’est pour rire.','eye-off'),
   S(3,'Le groupe s’en mêle','Partages, moqueries, faux comptes, exclusion.','users'),
   O('Dans le doute, parles-en à un adulte.','Tu peux aussi appeler le 3018.')]),
 dict(id='temoin',scenes=[I('Quelqu’un se fait harceler en ligne. Tu fais quoi ?'),
   S(1,'Ne like pas, ne partage pas','Même un emoji donne de l’audience.','ban'),
   S(2,'Écris-lui en privé','Un message simple suffit : « Je suis là. »','message-circle-heart'),
   S(3,'Signale le contenu','Avec le menu de l’appli.','flag'),
   O('Et parles-en à un adulte.','Tu n’as pas à gérer ça tout·e seul·e.'.replace('tout·e seul·e','seul·e'))]),
 dict(id='parent-signaler',scenes=[I('Comment aider votre enfant à signaler un contenu ?'),
   S(1,'Faites une capture d’abord','Le nom du compte, la date et le message doivent se voir.','camera'),
   S(2,'Ouvrez le menu avec lui','Les trois points, ou un appui long sur le message.',mock='profile'),
   S(3,'Choisissez Signaler','Puis le motif : harcèlement, faux compte, contenu choquant.',mock='menu',rows=['Copier','Partager','Signaler','Bloquer'],hl=2),
   O('Si le contenu reste en ligne, le 3018 peut aider à le faire retirer.','Gratuit · anonyme · 7j/7, 9h à 23h')]),
 dict(id='parent-parole',scenes=[I('Votre enfant vient de vous parler. Que faire ?'),
   S(1,'Écoutez sans interrompre','Remerciez-le de s’être confié.','ear'),
   S(2,'Ne le culpabilisez pas','Dites-lui : « Tu n’as rien fait de mal. »','heart-handshake'),
   S(3,'Gardez les preuves','Captures datées, sans répondre à l’auteur.','camera'),
   S(4,'Demandez conseil','À l’établissement ou au 3018.','phone'),
   O('Appelez le 3018 si vous hésitez.','Gratuit · anonyme · 7j/7, 9h à 23h')]),
]

if __name__=='__main__':
    out=sys.argv[1]; only=sys.argv[2:]; os.makedirs(out,exist_ok=True)
    for v in VIDEOS:
        if only and v['id'] not in only: continue
        set_theme('parent' if v['id'].startswith('parent') else 'young')
        d=make_video(v,out); print(v['id'],round(d,1),'s',os.path.getsize(f'{out}/{v["id"]}.mp4')//1024,'Ko',flush=True)
