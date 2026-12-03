// MIT. Offline Fish interface to the unchanged MIT SocialMediaScraper stdio client.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const config=require('./__socialmediascraper_package.json');
const {call}=require('./__socialmediascraper_rpc.cjs');
const cache=path.resolve(process.env.SOCIALMEDIASCRAPER_FISH_CACHE || path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(),'.cache'),'socialmediascraper-fish','0.1.1-linux-x64'));
function sha(bytes){return crypto.createHash('sha256').update(bytes).digest('hex');}
function checkRuntime(){if(process.platform!=='linux'||process.arch!=='x64'||Number(process.versions.node.split('.')[0])<20)throw Error('Requires Linux x64 and Node >=20; no other platform is supported by this version');}
function verify(dir){
  for(const [name,hash] of Object.entries({...config.original13Hashes,...config.extraHashes})){
    if(sha(fs.readFileSync(path.join(dir,name)))!==hash)throw Error('Cached client integrity mismatch: '+name);
  }
  for(const [name,[version,license]] of Object.entries(config.dependencies)){
    const base=path.join(dir,'node_modules',name),p=JSON.parse(fs.readFileSync(path.join(base,'package.json'),'utf8'));
    if(p.version!==version||p.license!==license)throw Error('Dependency metadata mismatch: '+name);
    if(!fs.readdirSync(base).some(x=>/^licen[cs]e(?:\.|$)/i.test(x)&&fs.statSync(path.join(base,x)).size>0))throw Error('Missing dependency license: '+name);
  }
}
async function setup(){
  checkRuntime();
  if(fs.existsSync(cache)){verify(cache);return cache;}
  const parent=path.dirname(cache);fs.mkdirSync(parent,{recursive:true});
  const stage=fs.mkdtempSync(path.join(parent,'.socialmediascraper-stage-'));
  try{
    const response=await fetch(config.bundleURL,{signal:AbortSignal.timeout(60000)});
    if(!response.ok)throw Error('Public package download failed with HTTP '+response.status);
    let size=0;const chunks=[];
    for await(const chunk of response.body){size+=chunk.length;if(size>config.bundleBytes)throw Error('Package download exceeded its fixed size');chunks.push(chunk);}
    const bytes=Buffer.concat(chunks);
    if(size!==config.bundleBytes||sha(bytes)!==config.bundleSHA256)throw Error('Public package size/SHA256 mismatch');
    const archive=path.join(stage,'bundle.tar.gz');fs.writeFileSync(archive,bytes);
    const opts={encoding:'utf8',timeout:15000,killSignal:'SIGKILL',maxBuffer:4*1024*1024};
    const entries=execFileSync('tar',['-tzf',archive],opts).split('\n').filter(Boolean);
    if(!entries.length||entries.some(x=>x.startsWith('/')||x.split('/').includes('..')||!(x==='socialmediascraper-mcp'||x.startsWith('socialmediascraper-mcp/'))))throw Error('Unsafe archive path');
    const modes=execFileSync('tar',['-tvzf',archive],opts).split('\n').filter(Boolean);
    if(modes.some(x=>!['-','d'].includes(x[0])))throw Error('Archive links or special files are not supported');
    const dir=path.join(stage,'client');fs.mkdirSync(dir);
    execFileSync('tar',['-xzf',archive,'--strip-components=1','--no-same-owner','--no-same-permissions','-C',dir],opts);
    verify(dir);
    // Never replace an existing directory, including one created concurrently.
    if(fs.existsSync(cache))throw Error('Cache appeared during setup; refusing to replace it');
    fs.renameSync(dir,cache);return cache;
  }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
function input(argv){
  const [command,...args]=argv;
  if(command==='setup'&&args.length===0)return {command};
  if(command==='search'&&(args.length===1||args.length===2)){
    const limit=args[1]===undefined?5:Number(args[1]);
    if(!args[0].trim()||!Number.isInteger(limit)||limit<1||limit>20)throw Error('search requires a nonempty query and integer limit 1..20');
    return {tool:'search_operations',args:{query:args[0],limit}};
  }
  if(command==='inspect'&&args.length===1&&args[0])return {tool:'inspect_operation',args:{operation_id:args[0]}};
  if(command==='preview'&&args.length===2&&args[0]){
    let parameters;try{parameters=JSON.parse(args[1]);}catch{throw Error('preview parameters must be valid JSON');}
    if(!parameters||Array.isArray(parameters)||typeof parameters!=='object')throw Error('preview parameters must be a JSON object');
    return {tool:'preview_request',args:{operation_id:args[0],parameters,idempotency_key:'fish-preview',request_count:1,max_total_usd:0}};
  }
  throw Error('Usage: socialmediascraper setup | search QUERY [1..20] | inspect OPERATION | preview OPERATION JSON_OBJECT. Execution is not available.');
}
function complete(){
  // Completion never downloads, creates directories, starts an MCP child or calls fetch.
  if(!fs.existsSync(cache))return;
  verify(cache);const schema=JSON.parse(fs.readFileSync(path.join(cache,'catalog/openapi.json'),'utf8'));
  for(const item of Object.values(schema.paths||{}))for(const op of Object.values(item))if(op&&typeof op==='object'&&typeof op.operationId==='string')console.log(op.operationId);
}
async function main(){
  const argv=process.argv.slice(2);
  if(argv.length===1&&argv[0]==='__complete'){complete();return;}
  const parsed=input(argv); // Reject execute/malformed arguments before setup or network.
  const dir=await setup();
  if(parsed.command==='setup'){console.log(JSON.stringify({ok:true,cache:dir,archive_version:'0.1.1',server_info_version:'0.1.0',request_sent:false}));return;}
  console.log(JSON.stringify(await call(path.join(dir,'launcher.cjs'),parsed.tool,parsed.args)));
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={input,verify};
