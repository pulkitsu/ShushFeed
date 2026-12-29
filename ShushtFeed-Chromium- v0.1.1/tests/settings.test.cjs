const {JSDOM}=require("jsdom");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ext=path.join(__dirname,"../extension");
(async()=>{
 const html=fs.readFileSync(path.join(ext,"settings.html"),"utf8");
 const dom=new JSDOM(html,{runScripts:"outside-only",url:"https://test.invalid/"});
 const w=dom.window,d=w.document, saved={enabled:false,hideComments:true};
 w.chrome={storage:{local:{get:async defaults=>({...defaults,...saved}),set:async values=>Object.assign(saved,values)}}};
 try{
   w.eval(fs.readFileSync(path.join(ext,"settings.js"),"utf8"));
   await new Promise(r=>setTimeout(r,0));
   assert.equal(d.querySelector("#enabled").checked,false);
   assert.equal(d.querySelector("#hideComments").checked,true);
   for(const [key,value] of [["enabled",true],["hideComments",false]]){
     const el=d.querySelector("#"+key);el.checked=value;el.dispatchEvent(new w.Event("change"));
     await new Promise(r=>setTimeout(r,0));
     assert.equal(saved[key],value);
     assert.equal(d.querySelector("#status").textContent,"Saved");
   }
   assert.equal(d.querySelector("a").href,"https://www.youtube.com/");
   console.log("PASS Chromium storage popup initialization, settings persistence and desktop home link");
 }finally{w.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
