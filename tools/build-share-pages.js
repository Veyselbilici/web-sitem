/* Builds one shareable page per app: <id>/index.html + assets/og/<id>.jpg
   The page carries that app's own link preview (WhatsApp, iMessage, Telegram, X, LinkedIn)
   and sends the visitor straight on to the app's product page on the site, where the
   right store button for their phone is shown first.
   Run after adding or changing an app in index.html:  node tools/build-share-pages.js
   Needs Playwright (Chromium) for the preview images. */
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
const SITE='https://veyselbilici.github.io/web-sitem/';
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const src=html.match(/const APPS=(\[[\s\S]*?\n\]);/)[1];
const APPS=Function(`return ${src}`)();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const firstSentence=s=>(s.match(/^.*?[.!?](\s|$)/)||[s])[0].trim();
const APPLE='<svg viewBox="0 0 24 24"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></svg>';
const PLAY='<svg viewBox="0 0 24 24"><path d="M4.2 2.6c-.3.3-.4.7-.4 1.2v16.4c0 .5.1.9.4 1.2l9.2-9.4zm10.4 8.2 2.6-2.6-11-6.3c-.4-.2-.8-.3-1.1-.2zm0 2.4-9.5 9.1c.3.1.7 0 1.1-.2l11-6.3zm3.9-3.8-2.6 2.6 2.6 2.6 3-1.7c.9-.5.9-1.3 0-1.8z"/></svg>';

const avail=a=>a.ios&&a.play?'iPhone ve Android için ücretsiz':a.ios?'iPhone için ücretsiz · Android yakında':'Android için ücretsiz · iPhone yakında';
const availTag=a=>a.ios&&a.play?'Ücretsiz · iOS ve Android':a.ios?'Ücretsiz · iOS':'Ücretsiz · Android';

function page(a){
  const url=`${SITE}${a.id}/`, img=`${SITE}assets/og/${a.id}.jpg`;
  const title=`${a.n} · ${a.tag.tr}`;
  const desc=`${avail(a)}. ${firstSentence(a.d.tr)}`;
  return `<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#08090B">
<title>${esc(a.n)} · Veysel Bilici</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="../assets/brand/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="../assets/brand/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Veysel Bilici">
<meta property="og:locale" content="tr_TR">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:secure_url" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(a.n)} uygulama ikonu ve ekran görüntüleri">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
${a.ios?`<meta name="apple-itunes-app" content="app-id=${a.ios.match(/id(\d+)/)[1]}">\n`:''}<script>location.replace('../'+location.search+'#${a.id}')</script>
<style>
:root{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08090B;color:#EDEEF0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;padding:24px;box-sizing:border-box}
img{width:96px;height:96px;border-radius:22%}
h1{font-size:40px;letter-spacing:-.04em;margin:18px 0 6px}
p{color:#9EA3AB;margin:0 0 24px}
.s{display:flex;flex-direction:column;gap:10px;max-width:300px;margin:0 auto}
.s a{display:flex;align-items:center;justify-content:center;gap:10px;padding:14px;border-radius:14px;background:#EDEEF0;color:#08090B;text-decoration:none;font-weight:500}
.s svg{width:18px;height:18px;fill:currentColor}
.s a.l{background:transparent;color:#EDEEF0;box-shadow:inset 0 0 0 1px rgba(237,238,240,.16)}
</style>
<body>
<main>
  <img src="../assets/${a.icon}" alt="">
  <h1>${esc(a.n)}</h1>
  <p>${esc(a.tag.tr)}</p>
  <div class="s">
    ${a.ios?`<a href="${a.ios}">${APPLE}App Store’dan ücretsiz indir</a>`:''}
    ${a.play?`<a href="${a.play}">${PLAY}Google Play’den ücretsiz indir</a>`:''}
    <a class="l" href="../#${a.id}">Ürün sayfası</a>
  </div>
</main>
</body>
</html>
`;
}

function card(a){
  const shots=a.shots.slice(0,2).map(f=>`file://${path.join(ROOT,'assets',f)}`);
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@500&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#08090B;color:#EDEEF0;font-family:Geist,system-ui,sans-serif;position:relative}
.bg{position:absolute;inset:0;background:
  radial-gradient(60% 80% at 82% 30%, ${a.ac}55, transparent 62%),
  radial-gradient(50% 60% at 8% 100%, ${a.ac}22, transparent 70%),
  linear-gradient(180deg,#0B0C10,#07080A)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(237,238,240,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(237,238,240,.035) 1px,transparent 1px);background-size:40px 40px;mask:radial-gradient(70% 90% at 80% 40%,#000,transparent)}
.brand{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:14px;font-size:22px;font-weight:540;letter-spacing:-.02em}
.vb{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;font-weight:650;font-size:22px;letter-spacing:-.04em;background:linear-gradient(160deg,#1A1D24,#0D0F13);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.vb span{background:linear-gradient(120deg,#9AA8FF,#7FE0D8);-webkit-background-clip:text;color:transparent}
.ic{position:absolute;left:72px;top:168px;width:120px;height:120px;border-radius:27px;box-shadow:0 0 0 1px rgba(255,255,255,.1),0 30px 60px -20px ${a.ac}aa}
h1{position:absolute;left:72px;top:312px;font-size:${a.n.length>9?84:100}px;font-weight:600;letter-spacing:-.055em;line-height:.95;max-width:640px;background:linear-gradient(180deg,#EDEEF0 45%,color-mix(in srgb,${a.ac} 70%,#EDEEF0));-webkit-background-clip:text;color:transparent;padding-bottom:6px}
.tag{position:absolute;left:72px;top:${a.n.length>9?420:432}px;font-size:28px;color:#C9CCD2;letter-spacing:-.02em;max-width:560px;line-height:1.25}
.foot{position:absolute;left:72px;right:72px;bottom:52px;display:flex;justify-content:space-between;align-items:center;font-family:"Geist Mono",monospace;font-size:17px;letter-spacing:.06em;color:#7E838C}
.pill{display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);color:#EDEEF0;letter-spacing:.02em}
.pill i{width:9px;height:9px;border-radius:50%;background:#3DDC84;box-shadow:0 0 12px #3DDC84}
.shots{position:absolute;right:56px;top:40px;width:470px;height:470px}
.shots img{position:absolute;height:440px;width:auto;border-radius:22px;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 40px 80px -30px rgba(0,0,0,.8)}
.shots img:nth-child(1){right:180px;top:30px;transform:rotate(-6deg)}
.shots img:nth-child(2){right:0;top:10px;transform:rotate(4deg)}
</style></head><body>
<div class="bg"></div><div class="grid"></div>
<div class="brand"><div class="vb"><span>VB</span></div>Veysel Bilici</div>
<img class="ic" src="file://${path.join(ROOT,'assets',a.icon)}">
<h1>${esc(a.n)}</h1>
<p class="tag">${esc(a.tag.tr)}</p>
<div class="shots">${shots.map(s=>`<img src="${s}">`).join('')}</div>
<div class="foot"><span class="pill"><i></i>${availTag(a)}</span><span>veyselbilici.github.io/web-sitem/${a.id}</span></div>
</body></html>`;
}

(async()=>{
  for(const a of APPS){
    fs.mkdirSync(path.join(ROOT,a.id),{recursive:true});
    fs.writeFileSync(path.join(ROOT,a.id,'index.html'),page(a));
  }
  let chromium; try{({chromium}=require('playwright'))}catch(e){console.log('Playwright not found: pages written, preview images skipped.');return}
  fs.mkdirSync(path.join(ROOT,'assets','og'),{recursive:true});
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1200,height:630}});
  const tmp=path.join(require('os').tmpdir(),'og-card.html');
  for(const a of APPS){
    fs.writeFileSync(tmp,card(a));
    await p.goto('file://'+tmp,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:path.join(ROOT,'assets','og',`${a.id}.jpg`),type:'jpeg',quality:86});
    console.log('built',a.id);
  }
  await b.close();
})();
