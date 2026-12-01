const picks={
 BV1V6Vm6tEUt:['100,000 followers in three months: Getting started as a creator','Getting started','A creator shares lessons from starting and growing an account. The growth figure is the creator’s own claim.','Try “Three questions that helped me choose what to create.” Show your experience, the help you can offer, and the time you can commit.'],
 BV17kDVBfEUR:['How I use three AI tools to build a one-person content team','AI workflows','The creator gives AI three jobs: brainstorming topics, drafting scripts, and checking for problems.','Run one idea through those three steps. Show the before and after, and compare the time and errors you saved.'],
 BV1fk9eBFE6t:['A college creator’s guide to starting from scratch','Creating at college','The description covers choosing a niche, writing titles and scripts, tracking results, and saving ideas.','Show how you turn ten loose ideas into three topics. Explain who each topic helps and why you ruled out the others.'],
 BV1zhNceuEXY:['Five million followers: How do I make money?','Business analysis','The creator’s own income sources are the starting point for a look at a creator business model.','Use a project you have worked on. Show who pays, what you deliver, and where the costs go.'],
 BV1Q3fJBXEsQ:['Degrees, careers, and personal brands in the AI era','Careers and growth','The title and public chapters explore trade-offs between education, career paths, and building a personal brand.','Compare three paths using your interests, evidence of your skills, and opportunity cost. Include a real example for each.'],
 BV15w416XErE:['Meiyijia: A closer look at its business model and expansion','Business models','The public description explains how Meiyijia uses its brand, supply chain, and franchise rules to expand, and discusses oversight risks.','Pick one store and ask what the local owner handles versus headquarters. Check your observations against public information.'],
 BV1fJKRzSEHM:['A practical guide to professional brand design: Logo, identity, and visual cues','Design and business','The public title focuses on logos, visual identity systems, and recognizable brand elements.','Show two rough concepts for a real project. Explain who the brand serves and what made one option easier to recognize.'],
};
const digests={
 related:{
  screenAdvice:'Use a real project to explain a cost or design trade-off. See what viewers ask next.',
  summary:'These picks cover business analysis, career choices, and design as a business skill. They ground broad questions in specific experiences or decisions.',
  advice:'Try a cost breakdown, a side-by-side comparison of career choices, and a brand design decision. Give each the same production time, then compare viewer questions and your interest in making more.',
 },
 all:{
  screenAdvice:'Pick a real problem, show your process, and use viewer questions to test the topic.',
  summary:'These Bilibili picks show three approaches: answering a specific audience question, explaining a repeatable process, and reviewing a real experience.',
  advice:'Borrow the structure and use your own evidence. Show one problem, one practical process, and one result viewers can check. Compare useful questions and production effort.',
 },
};
const platforms={'哔哩哔哩':'Bilibili','抖音':'Douyin','小红书':'Xiaohongshu','快手':'Kuaishou','微博':'Weibo','西瓜视频':'Xigua Video','智谱':'Zhipu'};
export function englishPlatform(name){return platforms[name]||name;}
function localizeVideo(video){
 const translation=picks[video.url?.match(/\/video\/(BV[\w]+)/)?.[1]];
 const local={...video,platform:englishPlatform(video.platform)};
 if(!translation)return local;
 const [title,topic,summary,advice]=translation;
 if(video.curated||video.analysis?.mode==='curated'){
  Object.assign(local,{title,topic,summary,description:summary,reason:advice});
 }
 if(video.analysis?.mode==='curated')local.analysis={...video.analysis,summary,howToApply:advice,
  limitations:'Based on public titles and descriptions. Video and audio were not reviewed.',
  recommendations:video.analysis.recommendations.map(localizeVideo)};
 return local;
}
export function englishContent(response){
 const data={...response};
 if(data.scope&&data.digest?.mode==='curated')data.digest={...data.digest,...digests[data.scope]};
 if(data.items)data.items=data.items.map(localizeVideo);
 if(data.item)data.item=localizeVideo(data.item);
 if(data.state?.studioTrendDigests){
  data.state={...data.state,studioTrendDigests:Object.fromEntries(Object.entries(data.state.studioTrendDigests).map(([name,result])=>[name,englishContent({...result,scope:name})]))};
 }
 if(data.status?.providerLabel)data.status={...data.status,providerLabel:englishPlatform(data.status.providerLabel)};
 return data;
}
export function englishError(message){
 const value=String(message||'');
 if(/密钥/.test(value))return 'The API key could not be verified. Check your key and try again.';
 if(/超时|网络/.test(value))return 'The service could not be reached. Try again in a moment.';
 if(/额度|过于频繁/.test(value))return 'The AI provider is limiting requests. Try again shortly or check your account.';
 if(/^[^\p{Script=Han}]+$/u.test(value))return value;
 return 'The request could not finish. Please check the input and try again.';
}
