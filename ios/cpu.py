"""Fetch the float32-activation variant required by the iOS CPU backend."""
import json, hashlib, subprocess, pathlib, concurrent.futures
m=json.loads(pathlib.Path('src/brain/files.json').read_text())['models']['small']
repo,ref=m['name'],m['rev']
root=pathlib.Path('ios/Runtime/files/makers/brain')/repo.split('/')[-1]
files=json.loads(subprocess.check_output(['curl','-fsSL',f'https://huggingface.co/api/models/{repo}/tree/{ref}/onnx']))
def fetch(item):
 f=item['path']
 if not (f.startswith('onnx/embed_tokens.') or ('_q4.' in f and 'embed_tokens' not in f)): return
 p=root/f
 if not p.exists() or p.stat().st_size!=item['size']:
  subprocess.run(['curl','--retry','3','-fsSL',f'https://huggingface.co/{repo}/resolve/{ref}/{f}','-o',str(p)],check=True)
 assert p.stat().st_size==item['size']
 if 'lfs' in item: assert hashlib.sha256(p.read_bytes()).hexdigest()==item['lfs']['oid']
 print('Checked',f)
with concurrent.futures.ThreadPoolExecutor(3) as pool: list(pool.map(fetch,files))
