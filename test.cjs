const {test} = require('node:test')
const assert = require('node:assert/strict')
const {render,settings} = require('./index')
const make = opts => render(JSON.stringify({type:'BuyButton',slug:'course',...opts}),settings({mode:'test'}),'demo.md')
test('validate on output',()=>{
 for(const host of ['example.com','plandalf.dev','a.plandalf.dev/','a.plandalf.dev"']) assert.throws(()=>settings({host}))
 for(const bad of [{slug:''},{slug:'a b'},{timer:'"bad'},{align:'x'},{mode:'fake'},{size:'huge'},{frame:'invalid'},{type:'DeadlineTimer',slug:'<x>'}]) assert.throws(()=>make(bad),/demo.md/)
 assert.match(make({label:'<img>',className:'"bad',slug:'https://example.com/path/go/?q=1'}),/class="&quot;bad".*present="go".*mode="test".*&lt;img&gt;/)
 assert.match(make({type:'Checkout'}),/mount="course"/)
 assert.match(make({type:'DeadlineTimer',frame:'bar'}),/promo="course" data-plandalf-frame="bar"><\/div>/)
})
test('navigation loads one asynchronous SDK even across repeat visits',()=>{
 const scripts = []
 const window = {}
 const document = {
   querySelectorAll:()=>[],
   querySelector:()=>scripts[0],
   createElement:()=>({setAttribute(key,value){this[key]=value}}),
   head:{append:script=>scripts.push(script)}
 }
 require('node:vm').runInNewContext(require('node:fs').readFileSync('index.js','utf8'),{window,document})
 let visit
 const vm = {route:{path:'/course'},config:{plandalf:{}}}
 window.$docsify.plugins[0]({doneEach(fn){visit=fn}},vm)
 visit()
 assert.equal(scripts.length,0)
 vm.config.plandalf.loadOnEveryPage=true
 visit()
 visit()
 assert.equal(scripts.length,1)
 assert.equal(scripts[0].async,'')
 assert.equal(scripts[0].src,'https://admin.plandalf.dev/js/plandalf-sdk.js')
})
