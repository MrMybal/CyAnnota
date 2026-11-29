const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { EventEmitter } = require('node:events');
const { createBrowserHost, openBrowser, storagePaths } = require('../browser-host.cjs');
const { namespaceSandboxAvailable } = require('../linux-launch.cjs');

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'cyannota-browser-'));
  const renderer = path.join(root, 'renderer'); await fs.mkdir(renderer);
  await fs.writeFile(path.join(renderer, 'index.html'), '<html><head></head><body>Local editor</body></html>');
  const storage = { config: path.join(root, 'config'), data: path.join(root, 'data'), cache: path.join(root, 'cache') };
  let confirmed = 0;
  const updater = { startup: async () => ({code:0}), confirm: async () => {confirmed++;}, check: async () => ({mode:'managed',status:'up_to_date'}), getState: () => ({mode:'managed',status:'idle',busy:false}), openWindow: async () => ({opened:true}) };
  const host = await createBrowserHost({ root, rendererRoot:renderer, storage, updater });
  t.after(async () => { await host.stop(); assert.ok(path.basename(root).startsWith('cyannota-browser-')); await fs.rm(root,{recursive:true,force:true}); });
  const base = new URL('./', host.url);
  const post = (name, input = {}, headers = {}) => fetch(new URL('api/'+name,base), {method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(input)});
  const request = async (name,input) => {const response=await post(name,input);const result=await response.json();assert.equal(response.status,200,JSON.stringify(result));return result;};
  return {root,renderer,storage,host,base,post,request,confirmed:()=>confirmed};
}

test('local browser host requires its unpredictable session path and rejects foreign origins and traversal', async t => {
  const f=await fixture(t);
  const entry=await fetch(f.host.url);assert.equal(entry.status,200);assert.match(await entry.text(),/host-bridge\.js/);
  assert.equal((await fetch(new URL('/index.html',f.host.url))).status,403);
  assert.equal((await f.post('state',{}, {Origin:'https://foreign.example'})).status,403);
  assert.equal((await fetch(new URL('api/state',f.base))).status,405);
  assert.equal((await fetch(new URL('%2e%2e%2foutside.txt',f.base))).status,403);
  const bridge=await fetch(new URL('host-bridge.js',f.base));assert.equal(bridge.status,200);assert.match(bridge.headers.get('content-type'),/javascript/);
});

test('source blobs and complete workspace checkpoints survive a fresh host and changed session URL', async t => {
  const f=await fixture(t);const bytes=Buffer.from('original video bytes');const hash=createHash('sha256').update(bytes).digest('hex');
  assert.equal((await fetch(new URL('api/blob/'+hash,f.base),{method:'PUT',body:bytes})).status,200);
  assert.equal((await fetch(new URL('api/blob/'+hash,f.base),{method:'PUT',body:bytes})).status,200);
  assert.equal((await fetch(new URL('api/blob/'+hash,f.base),{method:'PUT',body:Buffer.from('wrong')})).status,400);
  const snapshot={version:1,locale:'fr',workspaceInstructions:'All tabs',tabs:[{kind:'video',file:{__cyannotaHostBlob:1,id:hash,name:'clip.mp4',type:'video/mp4'}}]};
  await f.request('workspace-write',snapshot);assert.deepEqual(await f.request('workspace-read'),snapshot);
  const body=await fetch(new URL('api/blob/'+hash,f.base));assert.deepEqual(Buffer.from(await body.arrayBuffer()),bytes);
  await f.host.stop();
  const second=await createBrowserHost({root:f.root,rendererRoot:f.renderer,storage:f.storage,updater:{startup:async()=>({code:0}),getState:()=>({mode:'managed'}),confirm:async()=>{}}});
  t.after(()=>second.stop());assert.notEqual(second.url,f.host.url);
  const response=await fetch(new URL('api/workspace-read',new URL('./',second.url)),{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  assert.deepEqual(await response.json(),snapshot);
});

test('save streams are atomic, do not overwrite an existing name and cannot choose an arbitrary path', async t => {
  const f=await fixture(t);
  for(let run=0;run<2;run++){
    const chosen=await f.request('save-choose',{name:'../result.cyannota'});
    await f.request('save-begin',{token:chosen.token});
    for(const text of ['first ','second'])await f.request('save-chunk',{token:chosen.token,base64:Buffer.from(text).toString('base64')});
    const result=await f.request('save-finish',{token:chosen.token});assert.equal(result.bytesWritten,12);assert.equal(result.renamed,run>0);
    assert.equal(await fs.readFile(path.join(f.storage.data,result.fileName),'utf8'),'first second');
  }
  assert.equal(await fs.stat(path.join(f.root,'result.cyannota')).then(()=>true).catch(()=>false),false);
  const chosen=await f.request('save-choose',{name:'abort.zip'});await f.request('save-begin',{token:chosen.token});await f.request('save-abort',{token:chosen.token});
  assert.equal(await fs.stat(path.join(f.storage.data,'abort.zip')).then(()=>true).catch(()=>false),false);
});

test('close requires the editor checkpoint acknowledgement and a failure keeps the host running', async t => {
  const f=await fixture(t);await f.request('ready');assert.equal(f.confirmed(),1);
  const failed=f.host.requestClose();const rejection=assert.rejects(failed,/paint session/);
  const first=await f.request('heartbeat');assert.ok(first.close);
  await f.request('close-result',{token:first.close,success:false,error:'Active paint session'});await rejection;
  assert.equal((await f.post('state')).status,200);
  const done=f.host.requestClose();const next=await f.request('heartbeat');
  await f.request('workspace-write',{version:1,tabs:[]});await f.request('close-result',{token:next.close,success:true});await done;
});

test('namespace probe uses no privilege elevation or shell and browser opener passes one literal URL', () => {
  let call;
  assert.equal(namespaceSandboxAvailable((...args)=>{call=args;return {status:0};}),true);
  assert.equal(call[0],'unshare');assert.ok(call[1].includes('--user'));assert.equal(call[2].shell,false);
  assert.equal(namespaceSandboxAvailable(()=>({status:1})),false);
  const child=new EventEmitter();child.unref=()=>{};
  openBrowser('http://127.0.0.1:1234/session/test/index.html',(...args)=>{call=args;return child;});
  assert.equal(call[2].shell,false);assert.deepEqual(call[1],['http://127.0.0.1:1234/session/test/index.html']);
});


test('machine installs use the current Linux user profile; user and portable copies retain their own paths', () => {
  const home=path.resolve('/users/current'), env={XDG_CONFIG_HOME:path.join(home,'settings'),XDG_CACHE_HOME:path.join(home,'cache')};
  const registered={config:path.resolve('/users/installer/config'),cache:path.resolve('/users/installer/cache')};
  const machine=storagePaths({platform:'linux',home,env,installation:{scope:'machine',paths:registered}});
  assert.equal(machine.config,path.join(env.XDG_CONFIG_HOME,'cyannota-desktop'));
  assert.equal(machine.cache,path.join(env.XDG_CACHE_HOME,'cyannota-desktop'));
  assert.equal(machine.data,path.join(home,'Downloads'));
  const user=storagePaths({platform:'linux',home,env,installation:{scope:'user',paths:registered}});
  assert.equal(user.config,registered.config);assert.equal(user.cache,path.join(env.XDG_CACHE_HOME,'cyannota-desktop'));
  assert.equal(storagePaths({platform:'win32',home,env,installation:{scope:'user',paths:registered}}).cache,registered.cache);
  const portable={paths:{config:path.resolve('/portable/config'),cache:path.resolve('/portable/cache'),data:path.resolve('/portable/data')}};
  assert.deepEqual(storagePaths({platform:'linux',home,env,portable,installation:{scope:'machine',paths:registered}}),portable.paths);
});


test('closing an idle host flushes its HTTP acknowledgement before process shutdown', async t => {
  const f=await fixture(t);let exited=false;f.host.onExit=()=>{exited=true;};
  assert.deepEqual(await f.request('close-request'),{requested:true});
  for(let n=0;n<50&&!exited;n++)await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(exited,true);
});


test('a second host cannot overwrite the workspace already owned by an open editor', async t => {
  const f=await fixture(t);
  await f.request('workspace-write',{version:1,workspaceInstructions:'Keep the open editor',tabs:[]});
  await assert.rejects(createBrowserHost({root:f.root,rendererRoot:f.renderer,storage:f.storage,updater:{startup:async()=>({code:0}),getState:()=>({})}}),/already using this profile/);
  assert.equal((await f.request('workspace-read')).workspaceInstructions,'Keep the open editor');
});


test('startup code 103 delegates recovery to the local updater and closes without confirming the failed launch', async t => {
  const f=await fixture(t);await f.host.stop();let opened,confirmed=false;
  const host=await createBrowserHost({root:f.root,rendererRoot:f.renderer,storage:f.storage,pid:12345,updater:{startup:async()=>({code:103}),openWindow:async args=>{opened=args;},confirm:async()=>{confirmed=true;},getState:()=>({status:'rollback-suggested'})}});
  t.after(()=>host.stop());
  const response=await fetch(new URL('api/ready',new URL('./',host.url)),{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  assert.equal((await response.json()).recovery,true);assert.deepEqual(opened,{rollback:true,pid:12345});assert.equal(confirmed,false);
});


test('a reloaded editor does not queue another confirmation behind a pending network update check', async t => {
  const f=await fixture(t);await f.host.stop();let confirmed=0;
  const host=await createBrowserHost({root:f.root,rendererRoot:f.renderer,storage:f.storage,updater:{startup:async()=>({code:0}),confirm:async()=>{confirmed++;if(confirmed>1)await new Promise(()=>{});},check:()=>new Promise(()=>{}),getState:()=>({mode:'managed',busy:true})}});
  t.after(()=>host.stop());
  const ready=()=>fetch(new URL('api/ready',new URL('./',host.url)),{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(2000)});
  assert.equal((await ready()).status,200);assert.equal((await ready()).status,200);assert.equal(confirmed,1);
});
