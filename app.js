"use strict";
const $=id=>document.getElementById(id);
const categories=["Accessibility","UX / CX","SEO","Web3"];
const storeKey="uxorbit-reviews-v1";
let current=null,history=[];
const validFinding=f=>f&&typeof f.name==="string"&&categories.includes(f.category)&&[true,false,null].includes(f.pass)&&typeof f.evidence==="string"&&typeof f.fix==="string"&&typeof f.severity==="string";
try{const saved=JSON.parse(localStorage.getItem(storeKey)||"[]");if(Array.isArray(saved))history=saved.filter(x=>x&&Array.isArray(x.findings)&&x.findings.every(validFinding)&&typeof x.label==="string"&&Number.isFinite(x.time)&&Math.abs(x.time)<8.64e15).slice(0,10)}catch{}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(history))}catch{}}
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function audit(source,selected){
 const t=document.createElement("template");t.innerHTML=source;const root=t.content;
 const all=s=>Array.from(root.querySelectorAll(s));const has=s=>!!root.querySelector(s);
 const result=[];const check=(category,name,pass,severity,evidence,fix)=>{if(selected.includes(category))result.push({category,name,pass,severity,evidence,fix})};
 const images=all("img");const missing=images.filter(x=>!x.hasAttribute("alt")).length;
 check("Accessibility","Image alt attributes",missing===0,"High",images.length+" images; "+missing+" missing alt attributes.","Add meaningful alternative text, or an empty alt for decorative images.");
 const inputs=all("input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),textarea,select");
 const labels=all("label");const idElements=all("[id]");
 const referencedName=x=>(x.getAttribute("aria-labelledby")||"").split(/\s+/).some(id=>id&&idElements.some(y=>y.id===id&&y.textContent.trim()));
 const hasName=x=>!!(x.getAttribute("aria-label")?.trim()||referencedName(x));
 const visibleLabel=x=>!!(x.closest("label")?.textContent.trim()||labels.some(l=>x.id&&l.htmlFor===x.id&&l.textContent.trim()));
 const unlabeled=inputs.filter(x=>!hasName(x)&&!visibleLabel(x)).length;
 check("Accessibility","Form control names",unlabeled===0,"High",inputs.length+" form controls; "+unlabeled+" without an apparent label.","Associate every input with a visible label. Validate accessible names with assistive technology.");
 const buttons=all("button,[role=button]");const unnamed=buttons.filter(x=>!x.textContent.trim()&&!hasName(x)&&!x.querySelector("img[alt]:not([alt=''])")).length;
 check("Accessibility","Button names",unnamed===0,"High",buttons.length+" buttons; "+unnamed+" without a detectable text alternative.","Give icon-only controls a descriptive accessible name.");
 check("Accessibility","Document language",/<html\b[^>]*\blang\s*=\s*["']?[^\s"'<>]+/i.test(source),"Medium","Language attribute checked in the submitted source.","Set the correct language on the html element.");
 const headings=all("h1,h2,h3,h4,h5,h6").map(x=>Number(x.tagName.slice(1)));const skips=headings.filter((x,i)=>i>0&&x>headings[i-1]+1).length;
 check("UX / CX","Heading hierarchy",headings.length>0&&headings[0]===1&&skips===0,"Medium",headings.length+" headings; "+skips+" upward level skips.","Start with a clear page heading and use logical heading levels.");
 check("UX / CX","Main content landmark",has("main,[role=main]"),"Medium","Main landmark "+(has("main,[role=main]")?"detected.":"not detected."),"Use a main landmark to make the primary content discoverable.");
 const links=all("a[href]");const vague=links.filter(x=>/^(click here|here|read more|learn more)$/i.test(x.textContent.trim())&&!hasName(x)).length;
 check("UX / CX","Descriptive link text",vague===0,"Medium",links.length+" links; "+vague+" generic link labels.","Use descriptive links with enough context to identify their destinations.");
 const forms=all("form");const required=all("input[required],select[required],textarea[required]");
 check("UX / CX","Required-field guidance",required.length===0||required.every(x=>x.getAttribute("aria-describedby")||x.closest("label")?.textContent.includes("*")||labels.some(l=>x.id&&l.htmlFor===x.id&&/\*|required/i.test(l.textContent))),"Medium",forms.length+" forms and "+required.length+" required fields.","Make required fields and expectations clear before submission.");
 const title=root.querySelector("title")?.textContent.trim()||"";
 check("SEO","Page title",title.length>0&&title.length<=70,"Medium",title?"Title length: "+title.length+" characters.":"No title detected.","Write a unique, descriptive page title; avoid treating length as a ranking rule.");
 const description=all("meta").find(x=>x.getAttribute("name")?.toLowerCase()==="description")?.getAttribute("content")?.trim()||"";
 check("SEO","Meta description",description.length>0,"Medium",description?"Description detected.":"No meta description detected.","Add a unique summary that accurately describes the page.");
 check("SEO","Mobile viewport",all("meta").some(x=>x.getAttribute("name")?.toLowerCase()==="viewport"&&/width\s*=\s*device-width/i.test(x.getAttribute("content")||"")),"Medium","Responsive viewport declaration inspected.","Add an appropriate viewport meta tag and test responsive behavior.");
 // Exclude scripts, styles and templates from wallet text heuristics.
 root.querySelectorAll("script,style,template,noscript").forEach(x=>x.remove());
 const words=root.textContent||"";
 const walletWords=/connect\s+wallet|sign\s+transaction|approve\s+transaction|wallet\s+connect/i.test(words);
 const walletLabels=buttons.filter(x=>/wallet|transaction/i.test(x.textContent+" "+(x.getAttribute("aria-label")||"")));
 if(walletWords||walletLabels.length){check("Web3","Wallet action guidance",/\b(network|chain|gas|fee|transaction preview|signature)\b/i.test(words),"High","Wallet-related wording detected. Guidance signals checked in static text.","Explain network, fees and signing intent before users approve actions.");check("Web3","Wallet disconnect wording",/\bdisconnect\b/i.test(words),"Medium","Wallet-related wording detected. Disconnect wording inspected.","Provide a clear disconnect action and explain the connected state.");}
 else if(selected.includes("Web3"))result.push({category:"Web3",name:"Wallet journey applicability",pass:null,severity:"Not assessed",evidence:"No wallet or transaction wording detected in supplied markup.",fix:"For dApps, review actual wallet states, signing, fees and errors manually."});
 return result;
}
function score(list){const applicable=list.filter(x=>x.pass!==null);return applicable.length?Math.round(applicable.filter(x=>x.pass).length/applicable.length*100):null}
function show(r){
 current=r;const node=$("results");node.replaceChildren();$("export").disabled=false;
 node.append(el("div",r.label+" · "+new Date(r.time).toLocaleString(),"result-meta"));
 const s=score(r.findings);const fail=r.findings.filter(x=>x.pass===false);
 const stats=el("div",undefined,"summary");[[s===null?"—":s+"%","Heuristic pass rate"],[fail.length,"Open findings"],[fail.filter(x=>x.severity==="High").length,"High priority"]].forEach(([a,b])=>{const c=el("div",undefined,"metric");c.append(el("strong",String(a)),el("span",b));stats.append(c)});node.append(stats);
 for(const cat of categories){const fs=r.findings.filter(x=>x.category===cat);if(!fs.length)continue;const v=score(fs);const row=el("div",undefined,"barrow");const bar=el("progress",undefined,"bar");bar.max=100;bar.value=v??0;bar.setAttribute("aria-label",cat+" heuristic pass rate "+(v===null?"not assessed":v+" percent"));row.append(el("span",cat),bar,el("span",v===null?"N/A":v+"%"));node.append(row)}
 node.append(el("p","Pass rate counts applicable rules only. This is not a WCAG conformance, security, SEO ranking or performance score.","micro"));
 const results=el("div",undefined,"findings");[...r.findings].sort((a,b)=>Number(a.pass!==false)-Number(b.pass!==false)||Number(b.severity==="High")-Number(a.severity==="High")).forEach(f=>{const card=el("article",undefined,"finding");const line=el("div",undefined,"line");line.append(el("span",f.pass===null?"N/A":f.pass?"PASS":f.severity.toUpperCase(),"pill "+(f.pass===true?"pass":f.pass===null?"medium":f.severity==="High"?"high":"medium")),el("strong",f.name));card.append(line,el("p",f.category+" · "+f.evidence));if(f.pass!==true)card.append(el("p",f.fix));results.append(card)});node.append(results);
}
function drawHistory(){const h=$("history");h.replaceChildren();if(!history.length){h.append(el("p","No saved reviews yet.","micro"));return}history.forEach(r=>{const b=el("button");b.type="button";b.append(el("span",r.label),el("span",(score(r.findings)??"N/A")+(score(r.findings)===null?"":"%")));b.addEventListener("click",()=>show(r));h.append(b)})}
$("sample").addEventListener("click",()=>{$("target").value="Example dApp onboarding";$("markup").value='<!doctype html>\n<html>\n<head><title>Orbit Exchange</title></head>\n<body><h1>Connect to Orbit</h1>\n<img src="logo.png">\n<h3>Get started</h3>\n<form><input type="email" required placeholder="Email"><button>Connect wallet</button></form>\n<a href="/info">Click here</a>\n</body></html>';$("status").textContent="Sample loaded. Run the audit to inspect it.";});
$("auditForm").addEventListener("submit",e=>{e.preventDefault();const src=$("markup").value.trim();const selected=Array.from(document.querySelectorAll("input[name=category]:checked")).map(x=>x.value);if(!selected.length){$("status").textContent="Select at least one review category.";return}if(!src||src.length>250000||!/<[a-z!]/i.test(src)){$("status").textContent="Paste valid HTML markup, up to 250,000 characters.";return}try{const r={label:$("target").value.trim()||"Untitled review",time:Date.now(),findings:audit(src,selected)};history=[r,...history].slice(0,10);persist();drawHistory();show(r);$("status").textContent="Local review complete. No network or AI calls made."}catch(err){$("status").textContent="Review failed. Try a smaller HTML sample."}});
$("clear").addEventListener("click",()=>{history=[];persist();drawHistory();current=null;$("export").disabled=true;$("results").replaceChildren(el("div","History cleared. Run a new review to get findings.","empty"));$("status").textContent="Local review history cleared."});
$("export").addEventListener("click",()=>{if(!current)return;const s=score(current.findings);const label=current.label.replace(/[\r\n]/g," ").replace(/[<>]/g,"");const lines=["# UXOrbit AI — Local experience review","","Project: "+label,"Date: "+new Date(current.time).toISOString(),"Heuristic pass rate: "+(s===null?"N/A":s+"%"),"","Scope: static HTML rules only. No AI, live crawling, security, WCAG certification or actual blockchain checks.",""];current.findings.forEach(f=>lines.push("## "+f.name,"Category: "+f.category,"Result: "+(f.pass===null?"Not assessed":f.pass?"Pass":f.severity),"Evidence: "+f.evidence,"Recommendation: "+f.fix,""));const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/markdown;charset=utf-8"}));const a=el("a");a.href=url;a.download="uxorbit-review.md";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
function budget(){const total=Math.min(1000000,Math.max(0,Math.round((Number($("total").value)||0)*100)));const a=Math.floor(total*.35),b=Math.floor(total*.4),c=total-a-b;const root=$("allocations");root.replaceChildren();[["Evidence review",a],["Recommendations",b],["Validation",c]].forEach(([label,value])=>{const n=el("div",undefined,"metric");n.append(el("strong",(value/100).toFixed(2)),el("span",label+" CREDIT"));root.append(n)})}
$("total").addEventListener("input",budget);drawHistory();budget();
