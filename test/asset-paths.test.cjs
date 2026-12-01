const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const root=path.resolve(__dirname,'..'),{migrate}=require('../js/asset-paths');
test('saved asset URLs migrate without losing card edits or encoded upload paths',()=>{
 const old={title:'My edited card',hidden:true,tile:{color:'#123456',logoSrc:'/public/dlogo.png'},slides:[{src:'/public/shreesadhna/8.webp',pos:'17% 68%'}],upload:'/api/admin?action=media&path=public%2Fuploads%2F1795780534895-4e12bf-057.webp'};
 const next=migrate(old);assert.equal(next.title,old.title);assert.equal(next.hidden,true);assert.equal(next.tile.color,'#123456');assert.equal(next.tile.logoSrc,'/public/Logo/ipds-white.webp');assert.equal(next.slides[0].src,'/public/Client/8.webp');assert.equal(next.slides[0].pos,'17% 68%');assert.match(next.upload,/public%2FClient%2Fuploads/);assert.deepEqual(migrate(next),next);
});
test('all shipped catalogues and thumbnail mappings resolve to existing organized media',()=>{
 const box={window:{},URLSearchParams,location:{hostname:'example.com',protocol:'https:',search:'',pathname:'/'},document:{documentElement:{dataset:{}},body:{classList:{add(){}}}},localStorage:{getItem(){return null;}}};
 for(const file of ['asset-paths','projects','portable-media','client','meeting','heritage'])vm.runInNewContext(fs.readFileSync(path.join(root,'js',file+'.js'),'utf8'),box);
 function check(value){if(typeof value==='string'){let file=value;if(file.startsWith('/api/admin?'))file=new URL(file,'http://local').searchParams.get('path')||'';if(file.startsWith('/public/'))file=file.slice(1);if(file.startsWith('public/')){file=decodeURIComponent(file.split('?')[0]);assert.ok(fs.existsSync(path.join(root,file)),'Missing asset: '+file);assert.match(file,/^public\/(Client|Logo|Heritage|VastuChitra)\//);}}else if(Array.isArray(value))value.forEach(check);else if(value&&typeof value==='object')Object.values(value).forEach(check);}
 for(const value of [JSON.parse(fs.readFileSync(path.join(root,'data/site-config.json'))),box.window.VASTUCHITRA,box.window.VASTUCHITRA_CLIENT,box.window.VASTUCHITRA_HERITAGE,box.window.VASTUCHITRA_PREVIEWS])check(value);
 assert.deepEqual(fs.readdirSync(path.join(root,'public')).sort(),['Client','Heritage','Logo','VastuChitra']);
});

test('the hosted library includes Heritage filenames with Devanagari vowel marks',()=>{const {allowedMedia}=require('../api/admin')._test;for(const file of fs.readdirSync(path.join(root,'public/Heritage'))){if(/\.jpg$/i.test(file))assert.equal(allowedMedia('public/Heritage/'+file),true,file);}});
