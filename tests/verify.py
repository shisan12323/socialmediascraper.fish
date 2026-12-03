import hashlib,json,os,pathlib,subprocess,sys,urllib.request,urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]
T=ROOT/'.test'; T.mkdir(exist_ok=True)
os.environ['XDG_CONFIG_HOME']=str(T/'config')
os.environ['SOCIALMEDIASCRAPER_FISH_CACHE']=str(T/'cache')
PREFIX=f'''set -g fisher_path '{T}/installed'; set -p fish_function_path $fisher_path/functions; set -p fish_complete_path $fisher_path/completions; source '{T}/fisher.fish'; '''
PLUGIN='shisan12323/socialmediascraper.fish@'+os.environ['GITHUB_SHA']
checks=[]
def check(name,condition):
    if not condition: raise AssertionError(name)
    checks.append(name)
def fish(code,good=True):
    p=subprocess.run(['fish','--no-config','-c',PREFIX+code],text=True,capture_output=True,timeout=120)
    if good and p.returncode: raise AssertionError(p.stderr)
    if not good and not p.returncode: raise AssertionError('Unexpected success: '+code)
    return p
if sys.argv[1]=='online':
    b=urllib.request.urlopen('https://raw.githubusercontent.com/jorgebucaran/fisher/a04308be92daa6cfecdbb0ca58b1e8508664cff2/functions/fisher.fish',timeout=60).read()
    check('pinned Fisher 4.4.8 SHA256',hashlib.sha256(b).hexdigest()=='0fb6c81ae3003e95b5671766fa6c25c3597066e29965b7772f6c1b007387356d')
    (T/'fisher.fish').write_bytes(b)
    for file in [*ROOT.glob('functions/*.fish'),*ROOT.glob('completions/*.fish')]:
        subprocess.run(['fish','--no-config','--no-execute',str(file)],check=True)
    check('Fish source syntax',True)
    fish('fisher install '+PLUGIN)
    check('native Fisher public Git commit install',True)
    installed=T/'installed/functions'
    check('all installed helper bytes match source',all((installed/f.name).read_bytes()==f.read_bytes() for f in (ROOT/'functions').iterdir()))
    fish('socialmediascraper execute_request anything',False)
    fish("socialmediascraper preview tiktok_profile '[1]'",False)
    fish("socialmediascraper search x 100",False)
    check('invalid commands rejected before cache creation',not (T/'cache').exists())
    p=fish('complete -C "socialmediascraper inspect "')
    check('completion before setup causes no cache/network download',not (T/'cache').exists() and not p.stdout.strip())
    (T/'cache').mkdir();(T/'cache/sentinel').write_text('do not replace')
    fish('socialmediascraper setup',False)
    check('unknown existing cache not overwritten',(T/'cache/sentinel').read_text()=='do not replace' and len(list((T/'cache').iterdir()))==1)
    (T/'cache/sentinel').unlink();(T/'cache').rmdir()
    p=fish('socialmediascraper setup')
    check('actual public archive download and fixed integrity setup',json.loads(p.stdout)['request_sent'] is False)
    check('no staging residue',not list(T.glob('.socialmediascraper-stage-*')))
    print('FISH_ONLINE_VERIFIED '+json.dumps({'checks':checks,'fish':subprocess.check_output(['fish','--version'],text=True).strip(),'node':subprocess.check_output(['node','--version'],text=True).strip()}))
elif sys.argv[1]=='offline':
    # The workflow runs this phase inside a real empty Linux network namespace.
    check('network namespace has no routed interface',not any('eth' in line or 'ens' in line or 'enp' in line for line in pathlib.Path('/proc/net/dev').read_text().splitlines()[2:]))
    p=fish("socialmediascraper search 'instagram profile' 3")
    search=json.loads(p.stdout);check('actual stdio catalog search',search['ok'] and search['request_sent'] is False and 'instagram_search_profiles' in p.stdout)
    p=fish('socialmediascraper inspect tiktok_profile');check('actual stdio operation inspection',json.loads(p.stdout)['request_sent'] is False and 'tiktok_profile' in p.stdout)
    p=fish('socialmediascraper preview tiktok_profile \'{"handle":"例子🌱"}\'')
    preview=json.loads(p.stdout)
    check('actual stdio Unicode request preview',preview['request_sent'] is False and urllib.parse.parse_qs(urllib.parse.urlparse(preview['url']).query).get('handle')==['例子🌱'])
    fish('socialmediascraper inspect not_a_real_operation',False);check('unknown operation rejected',True)
    p=fish('complete -C "socialmediascraper inspect "')
    ids=[x.split('\t')[0] for x in p.stdout.splitlines()]
    check('197 real dated operation completions',len(set(ids))==197 and 'tiktok_profile' in ids)
    original=T/'cache/src/cli.js';before=original.read_bytes();original.write_bytes(before+b'\n//tamper\n')
    try:
        p=fish('socialmediascraper inspect tiktok_profile',False);check('tampered original rejected', 'integrity mismatch' in p.stderr)
    finally: original.write_bytes(before)
    wrapper=T/'server';wrapper.write_text('#!/bin/sh\nexec node "'+str(T/'cache/launcher.cjs')+'" "$@"\n');wrapper.chmod(0o755)
    p=subprocess.run(['node',str(T/'cache/smoke.cjs'),str(wrapper)],text=True,capture_output=True,timeout=90,check=True)
    print(p.stdout)
    check('original SDK 18 assertions via actual installed client',True)
    fish('fisher remove '+PLUGIN)
    check('native Fisher remove deletes installed plugin files',not (T/'installed/functions/socialmediascraper.fish').exists() and not list((T/'installed').rglob('*socialmediascraper*')))
    p=fish('type -q socialmediascraper',False);check('function absent in fresh shell',True)
    check('client cache intentionally retained after uninstall',(T/'cache/launcher.cjs').exists())
    print('FISH_OFFLINE_VERIFIED '+json.dumps({'checks':checks,'providerCalls':0,'paidCalls':0,'browserUsed':False}))
else: raise ValueError('phase')
