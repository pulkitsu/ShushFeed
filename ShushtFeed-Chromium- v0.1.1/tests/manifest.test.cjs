const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const base=path.join(__dirname,"../extension");
const manifest=JSON.parse(fs.readFileSync(path.join(base,"manifest.json"),"utf8"));
assert.equal(manifest.manifest_version,3);
assert.deepEqual(manifest.permissions,["storage"]);
assert.ok(!manifest.browser_specific_settings && !manifest.browser_action);
assert.deepEqual(manifest.content_scripts[0].matches,["https://www.youtube.com/*","https://m.youtube.com/*","https://youtube.com/*"]);
for(const file of [...manifest.content_scripts[0].js,...manifest.content_scripts[0].css,manifest.action.default_popup]) assert.ok(fs.existsSync(path.join(base,file)),file);
for(const [n,file] of Object.entries(manifest.icons)) {
 const b=fs.readFileSync(path.join(base,file)); assert.equal(b.subarray(1,4).toString(),"PNG");assert.equal(b.readUInt32BE(16),+n);assert.equal(b.readUInt32BE(20),+n);
}
for(const file of Object.values(manifest.action.default_icon)) assert.ok(fs.existsSync(path.join(base,file)));
console.log("PASS Manifest V3 structure, limited site scope and real PNG icon assets");
