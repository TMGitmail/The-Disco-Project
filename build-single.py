"""Build one self-contained heartbreak-project.html (CSS, JS, images and audio inlined) for hosting."""
import re,base64,glob,os,json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b64=lambda f,m:f'data:{m};base64,'+base64.b64encode(open(f,'rb').read()).decode()
h=open('index.html',encoding='utf-8').read()
links=re.findall(r'<link rel="stylesheet" href="(css/[^"]+)">',h)
css=''.join(open(f,encoding='utf-8').read()+'\n' for f in links)
h=re.sub(r'<link rel="stylesheet" href="css/[^"]+">\s*',lambda m:'',h)
h=h.replace('</head>','<style>\n'+css+'</style>\n</head>',1)
srcs=re.findall(r'<script src="(js/[^"]+)"></script>',h)
qa={f.replace(os.sep,'/'):b64(f,'audio/mpeg') for f in glob.glob('audio/*.mp3')}
img={f.replace(os.sep,'/'):b64(f,'image/jpeg') for f in glob.glob('img/**/*.jpg',recursive=True)}
js='window.IMG='+json.dumps(img)+';window.VOLIMG='+json.dumps(b64('img/volition.jpg','image/jpeg'))+';window.QA='+json.dumps(qa)+';\n'+'\n'.join(open(s,encoding='utf-8').read() for s in srcs)
h=re.sub(r'<!-- Scripts are classic.*?-->\s*(<script src="js/[^"]+"></script>\s*)+',lambda m:'<script>\n'+js+'\n</script>\n',h,flags=re.S)
for f in glob.glob('img/**/*.jpg',recursive=True): h=h.replace(f'src="{f}"',f'src="{b64(f,"image/jpeg")}"')
open('../heartbreak-project.html','w',encoding='utf-8').write(h);print('built',round(len(h)/1e6,1),'MB')

# keep the offline file list in sw.js current (everything except the big optional ffmpeg files)
files=['./','index.html','manifest.webmanifest']+sorted(f.replace(os.sep,'/') for pat in ['css/*','js/*','img/**/*.jpg','audio/*.mp3','icons/*.png'] for f in glob.glob(pat,recursive=True))
sw=open('sw.js',encoding='utf-8').read()
sw=re.sub(r"const VER='[^']*',SHELL=\[.*?\];",lambda m:"const VER='hp-"+__import__('hashlib').md5(''.join(open(f,'rb').read().hex()[:64] for f in files if f!='./').encode()).hexdigest()[:8]+"',SHELL="+json.dumps(files)+";",sw,count=1,flags=re.S)
open('sw.js','w',encoding='utf-8').write(sw);print('sw files',len(files))
