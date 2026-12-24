import glob,os
d=os.path.dirname(os.path.abspath(__file__));js='\n'.join(open(f).read() for f in sorted(glob.glob(d+'/[0-9]_*.js')))
open(d+'/../index.html','w').write(open(d+'/shell.html').read().replace('/*SRC*/',js))
