const {routeKind,isBlocked}=require("../extension/rules.js");
const assert=require("node:assert/strict");
const base="https://m.youtube.com/";
const cases=[
 ["/shorts", "shorts"],["/shorts/abc?feature=share","shorts"],["/shorts/","shorts"],
 ["https://www.youtube.com/shorts/abc","shorts"],["/@channel/shorts","shorts"],
 ["/channel/UCabc/shorts", "shorts"],["/post/Ugxx","post"],["/@channel/posts","post"],
 ["/@channel/community","post"],["/channel/UCabc/community/","post"],
 ["/c/Channel/posts","post"],["/user/Name/community","post"],
 ["/watch?v=short-regular","regular"],["/watch?v=Abcd&x=/shorts/other","regular"],
 ["/live/abc","regular"],["/feed/subscriptions",null],["/results?search_query=shorts",null],
 ["/@shortslover/videos",null],["https://example.org/shorts/abc",null],
 ["https://youtube.com.evil.example/shorts/abc",null],["http://m.youtube.com/shorts/abc",null],
 ["mailto:example@example.org",null],["/playlist?list=community",null]
];
for (const [href,expected] of cases) {
  assert.equal(routeKind(href,base),expected,href);
  assert.equal(isBlocked(expected),expected==="shorts"||expected==="post");
}
console.log("PASS",cases.length,"URL classifier cases (including short regular videos, other domains, query strings and channel routes)");
