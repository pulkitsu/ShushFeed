const {JSDOM}=require("jsdom");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ext=path.join(__dirname,"../extension");
(async()=>{
 const dom=new JSDOM('<!doctype html><html><body><ytd-rich-item-renderer id="short"><a href="/shorts/x">Shorts</a></ytd-rich-item-renderer></body></html>',{url:"https://www.youtube.com/",runScripts:"outside-only"});
 const w=dom.window,d=w.document;let listener;
 try{
  w.chrome={storage:{local:{get:()=>new Promise(resolve=>setTimeout(()=>resolve({enabled:false,hideComments:true}),250))},onChanged:{addListener:fn=>{listener=fn}}}};
  const style=d.createElement("style");style.textContent=fs.readFileSync(path.join(ext,"filter.css"),"utf8");d.head.append(style);
  for(const file of ["rules.js","filter.js"])w.eval(fs.readFileSync(path.join(ext,file),"utf8"));
  await new Promise(r=>setTimeout(r,160));
  assert.equal(d.documentElement.dataset.qfActive,"false");
  assert.notEqual(w.getComputedStyle(d.querySelector("#short")).display,"none");
  await new Promise(r=>setTimeout(r,150));
  assert.equal(d.documentElement.dataset.qfActive,"false");
  listener({enabled:{newValue:true}},"local");
  await new Promise(r=>setTimeout(r,180));
  assert.equal(d.documentElement.dataset.qfActive,"true");
  assert.equal(w.getComputedStyle(d.querySelector("#short")).display,"none");
  console.log("PASS stored disabled state respected before and after async settings load");
 } finally {w.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
