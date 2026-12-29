const {JSDOM}=require("jsdom");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const ext=path.join(__dirname,"../extension");
const fixture=`<!doctype html><html><body>
<ytm-pivot-bar-item-renderer id="home"><a href="/">Home</a></ytm-pivot-bar-item-renderer>
<ytm-pivot-bar-item-renderer id="shortNav"><a href="/shorts">Shorts</a></ytm-pivot-bar-item-renderer>
<ytm-pivot-bar-item-renderer id="subNav"><a href="/feed/subscriptions">Subscriptions</a></ytm-pivot-bar-item-renderer>
<ytm-rich-item-renderer id="regular"><a href="/watch?v=normal">Regular 0:45</a></ytm-rich-item-renderer>
<ytm-rich-item-renderer id="short"><a href="/shorts/abc">Shorts</a></ytm-rich-item-renderer>
<ytm-reel-shelf-renderer id="shelf">Shorts shelf</ytm-reel-shelf-renderer>
<ytm-rich-item-renderer id="postWrap"><ytm-post-renderer id="post">Poll</ytm-post-renderer></ytm-rich-item-renderer>
<ytm-video-with-context-renderer id="mixed"><a href="/watch?v=keep">Keep</a><a id="mixedShort" href="/shorts/promo">Short</a></ytm-video-with-context-renderer>
<yt-tab-shape id="community"><a href="/@demo/community">Community</a></yt-tab-shape>
<yt-tab-shape id="posts"><a href="/channel/abc/posts">Posts</a></yt-tab-shape>
<a id="external" href="https://example.com/shorts/other">External link</a>
<ytm-comment-section-renderer id="comments">Comments</ytm-comment-section-renderer>
<ytd-rich-item-renderer id="desktopRegular"><a href="/watch?v=desktop">Regular</a></ytd-rich-item-renderer>
<ytd-rich-item-renderer id="desktopShort"><yt-shorts-lockup-view-model><a href="/shorts/desktop">Short</a></yt-shorts-lockup-view-model></ytd-rich-item-renderer>
<ytd-guide-entry-renderer id="desktopNav"><a href="/shorts">Shorts</a></ytd-guide-entry-renderer>
<ytd-backstage-post-thread-renderer id="desktopPost">Poll</ytd-backstage-post-thread-renderer>
<ytd-comments id="desktopComments">Comments</ytd-comments>
<div id="dynamic"></div>
</body></html>`;
(async()=>{
 const dom=new JSDOM(fixture,{url:"https://www.youtube.com/",runScripts:"outside-only"});
 const w=dom.window, d=w.document, listeners=[];
 w.chrome={storage:{local:{get:async defaults=>defaults},onChanged:{addListener:fn=>listeners.push(fn)}}};
 const settings=values=>listeners.forEach(fn=>fn(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,{newValue:v}])),"local"));
 let style=d.createElement("style");style.textContent=fs.readFileSync(path.join(ext,"filter.css"),"utf8");d.head.append(style);
 for(const file of ["rules.js","filter.js"])w.eval(fs.readFileSync(path.join(ext,file),"utf8"));
 const tick=()=>new Promise(resolve=>setTimeout(resolve,180));
 function visible(id,want=true){
  let el=d.getElementById(id), actual=true;
  for(let cur=el;cur;cur=cur.parentElement) if(w.getComputedStyle(cur).display==="none"){actual=false;break}
  assert.equal(actual,want,id);console.log("PASS",id,want?"visible":"hidden")
 }
 try {
  await tick();
  for(const id of ["regular","home","subNav","mixed","external","desktopRegular"])visible(id);
  for(const id of ["shortNav","short","shelf","postWrap","community","posts","mixedShort","comments","desktopShort","desktopNav","desktopPost","desktopComments"])visible(id,false);
  d.getElementById("dynamic").innerHTML='<ytm-video-with-context-renderer id="late"><a href="/shorts/new">Late</a></ytm-video-with-context-renderer>';
  await tick();visible("late",false);
  d.querySelector("#late a").setAttribute("href","/watch?v=normal2");await tick();visible("late");
  settings({hideComments:false});await tick();visible("comments");visible("short",false);
  const click=new w.MouseEvent("click",{bubbles:true,cancelable:true});
  assert.equal(d.querySelector("#short a").dispatchEvent(click),false);console.log("PASS blocked link click canceled");
  settings({enabled:false});await tick();visible("short");visible("postWrap");visible("shortNav");
  settings({enabled:true});await tick();visible("short",false);
  console.log("PASS fixture DOM mutation and setting tests");
 } finally {w.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
