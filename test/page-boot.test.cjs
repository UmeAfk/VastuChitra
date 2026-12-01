const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('the first-paint gate waits for fonts, logo and restored layout before revealing once',async()=>{
 let fontReady,logoReady;const fonts=new Promise(resolve=>fontReady=resolve),logo=new Promise(resolve=>logoReady=resolve),frames=[],removed=[],stored=[];
 const context={document:{documentElement:{style:{setProperty(){}},classList:{remove:name=>removed.push(name)}},body:{},fonts:{ready:fonts},querySelector:()=>({decode:()=>logo})},window:{addEventListener(){}},location:{pathname:'/'},sessionStorage:{getItem:()=> '#0c1524',setItem:(...args)=>stored.push(args)},requestAnimationFrame:fn=>frames.push(fn),getComputedStyle:()=>({backgroundColor:'rgb(12, 21, 36)'}),setTimeout,clearTimeout};
 vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../js/page-boot.js'),'utf8'),context);
 const first=context.window.VASTU_BOOT.finish();assert.equal(first,context.window.VASTU_BOOT.finish());
 fontReady();await Promise.resolve();assert.equal(removed.length,0);logoReady();
 for(let i=0;i<10&&!frames.length;i++)await Promise.resolve();assert.equal(removed.length,0);assert.equal(frames.length,1);
 frames.shift()();await Promise.resolve();assert.equal(removed.length,0);frames.shift()();await first;
 assert.deepEqual(removed,['page-booting']);assert.equal(stored[0][0],'vastuchitra-first-paint-launcher');
});
test('main and Admin start covered before stylesheet or application scripts can paint defaults',()=>{
 for(const file of ['index.html','admin.html']){const html=fs.readFileSync(require('path').join(__dirname,'..',file),'utf8');assert.match(html,/<html[^>]+class="page-booting"/);assert.ok(html.indexOf('js/page-boot.js')<html.indexOf('rel="stylesheet"'));}
});
