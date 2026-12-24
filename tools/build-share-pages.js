/* Builds two shareable links per app, each with its own link preview (WhatsApp, iMessage, Telegram, X, LinkedIn):
   <id>/index.html        page link: opens the app's product page on the site, the visitor's store shown first.
   <id>/indir/index.html  download link: on iPhone/iPad goes straight to the App Store, on Android straight
                          to Google Play, without showing the site. Desktop and other devices get a small
                          download card (both stores + QR).
   Preview images: assets/og/<id>.jpg and assets/og/<id>-indir.jpg
   Run after adding or changing an app in index.html:  node tools/build-share-pages.js [id …]
   (with ids only those apps are rebuilt; CHROME=<path> uses an installed Chrome for the images)
   An app that is in no store yet but has a playable build (web) gets "play in browser" links instead.
   Needs Playwright (Chromium) for the preview images. */
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
const SITE='https://veyselbilici.github.io/web-sitem/';
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const src=html.match(/const APPS=(\[[\s\S]*?\n\]);/)[1];
const ONLY=process.argv.slice(2);
const APPS=Function(`return ${src}`)().filter(a=>!ONLY.length||ONLY.includes(a.id));
const live=a=>!!(a.ios||a.play);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const firstSentence=s=>(s.match(/^.*?[.!?](\s|$)/)||[s])[0].trim();
const APPLE='<svg viewBox="0 0 24 24"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></svg>';
const WEB='<svg viewBox="0 0 24 24"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6z"/></svg>';
const PLAY='<svg viewBox="0 0 24 24"><path d="M4.2 2.6c-.3.3-.4.7-.4 1.2v16.4c0 .5.1.9.4 1.2l9.2-9.4zm10.4 8.2 2.6-2.6-11-6.3c-.4-.2-.8-.3-1.1-.2zm0 2.4-9.5 9.1c.3.1.7 0 1.1-.2l11-6.3zm3.9-3.8-2.6 2.6 2.6 2.6 3-1.7c.9-.5.9-1.3 0-1.8z"/></svg>';

/* Link-preview title = the app's exact store name, description = the store's promo text.
   Both come from the SHARE map in index.html, which the site's share buttons use as well. */
const SHARE=Function(`return ${html.match(/const SHARE=(\{[\s\S]*?\}\});/)[1]}`)();
const STORE_NAME=Object.fromEntries(Object.entries(SHARE).map(([k,v])=>[k,v.n]));
const STORE_PROMO=Object.fromEntries(Object.entries(SHARE).map(([k,v])=>[k,v.p]));

const avail=a=>!live(a)?'Tarayıcıda ücretsiz oyna · iPhone ve Android yakında':a.ios&&a.play?'iPhone ve Android için ücretsiz':a.ios?'iPhone için ücretsiz · Android yakında':a.androidOnly?'Android için ücretsiz':'Android için ücretsiz · iPhone yakında';
const availTag=a=>!live(a)?'Tarayıcıda oyna · Mağazalarda yakında':a.ios&&a.play?'Ücretsiz · iOS ve Android':a.ios?'Ücretsiz · iOS':'Ücretsiz · Android';

function page(a){
  const url=`${SITE}${a.id}/`, img=`${SITE}assets/og/${a.id}.jpg`;
  const title=STORE_NAME[a.id]||`${a.n} · ${a.tag.tr}`;
  const desc=`${avail(a)}. ${STORE_PROMO[a.id]||firstSentence(a.d.tr)}`;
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
    ${a.web&&!(a.ios&&a.play)?`<a href="${a.web}?l=tr">${WEB}Tarayıcıda oyna</a>`:''}
    <a class="l" href="../#${a.id}">Ürün sayfası</a>
  </div>
</main>
</body>
</html>
`;
}

function dlPage(a){
  const url=`${SITE}${a.id}/indir/`, img=`${SITE}assets/og/${a.id}-indir.jpg`;
  const title=`${STORE_NAME[a.id]||a.n} · ${live(a)?'Ücretsiz indir':'Tarayıcıda oyna'}`;
  const desc=`${avail(a)}. ${STORE_PROMO[a.id]||firstSentence(a.d.tr)}${live(a)?' Dokununca telefonuna uygun mağaza açılır.':''}`;
  const appId=a.ios?a.ios.match(/id(\d+)/)[1]:null;
  return `<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#08090B">
<meta name="robots" content="noindex">
<title>${esc(a.n)} · ${live(a)?'Ücretsiz indir':'Tarayıcıda oyna'}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${a.id}/">
<link rel="icon" href="../../assets/brand/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="../../assets/brand/apple-touch-icon.png">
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
<meta property="og:image:alt" content="${esc(a.n)}: ${live(a)?'ücretsiz indir':'tarayıcıda oyna'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<script>
/* Phones go straight to their store; nothing of the site is shown. */
(function(){var u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),and=/Android/.test(u);
var d=ios?${JSON.stringify(a.ios)}:and?${JSON.stringify(a.play)}:null;
if(d){document.documentElement.className='go';location.replace(d)}})();
</script>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..650&family=Geist+Mono:wght@500&display=swap">
<style>
:root{--bg:#08090B;--fg:#EDEEF0;--fg2:#9EA3AB;--fg3:#7F848D;--line:rgba(237,238,240,.1);--line2:rgba(237,238,240,.16);--ac:${a.ac};color-scheme:dark}
@media (prefers-color-scheme:light){:root{--bg:#F6F6F4;--fg:#0C0D10;--fg2:#5A5E66;--fg3:#666A72;--line:rgba(12,13,16,.09);--line2:rgba(12,13,16,.16);color-scheme:light}}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px 16px;background:radial-gradient(70% 60% at 50% 0%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 70%),var(--bg);color:var(--fg);font:400 16px/1.5 Geist,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
html.go body>*{display:none}
html.go body::after{content:"";width:28px;height:28px;border-radius:50%;border:2px solid var(--line2);border-top-color:var(--ac);animation:sp .8s linear infinite}
@keyframes sp{to{transform:rotate(360deg)}}
.card{width:min(440px,100%);padding:32px;border-radius:28px;background:color-mix(in oklab,var(--fg) 4%,transparent);box-shadow:inset 0 0 0 1px var(--line),0 40px 80px -40px rgba(0,0,0,.45);text-align:center;animation:in .8s cubic-bezier(.22,1,.36,1) both}
@keyframes in{from{opacity:0;transform:translateY(14px)}}
.ic{width:96px;height:96px;border-radius:22%;margin:0 auto;display:block;box-shadow:0 0 0 1px var(--line),0 24px 50px -18px color-mix(in srgb,var(--ac) 75%,transparent)}
.free{display:inline-flex;align-items:center;gap:8px;margin-top:22px;font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.02em;color:var(--fg2);padding:8px 12px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line2)}
.free i{width:7px;height:7px;border-radius:50%;background:#3DDC84;box-shadow:0 0 10px #3DDC84}
h1{font-size:44px;font-weight:600;letter-spacing:-.05em;line-height:1;margin:14px 0 0}
p{margin:10px 0 0;color:var(--fg2);font-size:17px;letter-spacing:-.01em}
.st{display:grid;gap:10px;margin-top:28px}
.st a,.st span{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:14px;text-decoration:none;font-weight:500;font-size:15.5px;transition:transform .25s cubic-bezier(.22,1,.36,1),opacity .2s}
.st a{background:var(--fg);color:var(--bg)}
.st a:hover{transform:translateY(-2px)}
.st span{color:var(--fg3);box-shadow:inset 0 0 0 1px var(--line2)}
.st svg{width:18px;height:18px;fill:currentColor}
.qr{display:flex;align-items:center;gap:16px;margin-top:22px;padding-top:22px;border-top:1px solid var(--line);text-align:left}
.qr .box{flex:none;width:96px;height:96px;padding:7px;border-radius:14px;background:#fff}
.qr .box svg{width:100%;height:100%;display:block}
.qr b{display:block;font-size:15px;font-weight:550;letter-spacing:-.02em}
.qr small{display:block;font-size:13px;line-height:1.45;color:var(--fg2);margin-top:3px}
.more{display:inline-block;margin-top:22px;font-size:14px;color:var(--fg2);text-decoration:none}
.more:hover{color:var(--fg)}
.by{margin-top:18px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--fg3)}
@media (hover:none){.qr{display:none}}
</style>
<body>
<main class="card">
  <img class="ic" src="../../assets/${a.icon}" alt="" width="96" height="96">
  <span class="free"><i></i>${esc(availTag(a))}</span>
  <h1>${esc(a.n)}</h1>
  <p>${esc(a.tag.tr)}</p>
  <div class="st">
    ${a.web&&!(a.ios&&a.play)?`<a href="${a.web}?l=tr">${WEB}Tarayıcıda oyna</a>`:''}
    ${a.ios?`<a href="${a.ios}">${APPLE}App Store’dan ücretsiz indir</a>`:a.androidOnly?'':`<span>${APPLE}iPhone sürümü yakında</span>`}
    ${a.play?`<a href="${a.play}">${PLAY}Google Play’den ücretsiz indir</a>`:`<span>${PLAY}Android sürümü yakında</span>`}
  </div>
  <div class="qr" id="qr" hidden><div class="box" id="qrBox"></div><div><b>Telefonunla okut</b><small>${a.ios&&a.play?'iPhone’da App Store, Android’de Google Play doğrudan açılır.':live(a)?'Android telefonda Google Play doğrudan açılır.':'Oyun, telefonunun tarayıcısında açılır.'}</small></div></div>
  <a class="more" href="../">Uygulama hakkında daha fazla →</a>
  <div class="by">Veysel Bilici</div>
</main>
<script src="../../assets/vendor/qrcode-1.4.4.js"></script>
<script>
(function(){if(typeof qrcode!=='function')return;var q=qrcode(0,'M');q.addData(${JSON.stringify(url)});q.make();var n=q.getModuleCount(),d='';
for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))d+='M'+c+' '+r+'h1v1h-1z';
document.getElementById('qrBox').innerHTML='<svg viewBox="-1 -1 '+(n+2)+' '+(n+2)+'" shape-rendering="crispEdges" aria-hidden="true"><path d="'+d+'" fill="#0B0B0C"/></svg>';
document.getElementById('qr').hidden=false})();
</script>
</body>
</html>
`;
}

const fileUrl=f=>require('url').pathToFileURL(path.join(ROOT,'assets',f)).href;
function card(a,dl){
  const shots=a.shots.slice(0,2).map(f=>fileUrl(f));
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
.pill svg{width:19px;height:19px;fill:none;stroke:#EDEEF0;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.chips{display:flex;gap:10px}.chips span{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:#EDEEF0;color:#08090B;font-family:Geist,sans-serif;font-weight:550;letter-spacing:-.01em;font-size:17px}
.chips svg{width:18px;height:18px;fill:currentColor}
.pill i{width:9px;height:9px;border-radius:50%;background:#3DDC84;box-shadow:0 0 12px #3DDC84}
.shots{position:absolute;right:56px;top:40px;width:470px;height:470px}
.shots img{position:absolute;height:440px;width:auto;border-radius:22px;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 40px 80px -30px rgba(0,0,0,.8)}
.shots img:nth-child(1){right:180px;top:30px;transform:rotate(-6deg)}
.shots img:nth-child(2){right:0;top:10px;transform:rotate(4deg)}
</style></head><body>
<div class="bg"></div><div class="grid"></div>
<div class="brand"><div class="vb"><span>VB</span></div>Veysel Bilici</div>
<img class="ic" src="${fileUrl(a.icon)}">
<h1>${esc(a.n)}</h1>
<p class="tag">${esc(a.tag.tr)}</p>
<div class="shots">${shots.map(s=>`<img src="${s}">`).join('')}</div>
<div class="foot">${dl?`<span class="pill"><svg viewBox="0 0 24 24"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>${live(a)?'Ücretsiz indir':'Tarayıcıda oyna'}</span><span class="chips">${a.ios?`<span>${APPLE}App Store</span>`:''}${a.play?`<span>${PLAY}Google Play</span>`:''}</span>`:`<span class="pill"><i></i>${availTag(a)}</span><span>veyselbilici.github.io/web-sitem/${a.id}</span>`}</div>
</body></html>`;
}

/* The site's own link preview (assets/brand/og-image.jpg): headline + every app icon. */
const ALL=Function(`return ${src}`)();
function homeCard(){
  const per=Math.ceil(ALL.length/2);
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@500&family=Instrument+Serif:ital@1&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#07080A;color:#EDEEF0;font-family:Geist,system-ui,sans-serif;position:relative}
.bg{position:absolute;inset:0;background:radial-gradient(55% 80% at 88% 14%,rgba(120,124,210,.42),transparent 68%),radial-gradient(45% 50% at 72% 105%,rgba(60,140,150,.2),transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(237,238,240,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(237,238,240,.035) 1px,transparent 1px);background-size:60px 60px;mask:radial-gradient(60% 90% at 80% 40%,#000,transparent)}
.brand{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:16px;font-size:24px;font-weight:540;letter-spacing:-.02em}
.brand img{width:52px;height:52px}
.role{position:absolute;right:72px;top:75px;display:flex;align-items:center;gap:12px;font:500 17px/1.3 "Geist Mono",monospace;letter-spacing:.06em;color:#A3A8B0}
.role i{width:10px;height:10px;border-radius:50%;background:#3DDC84;box-shadow:0 0 12px #3DDC84}
h1{position:absolute;left:72px;top:164px;font-size:94px;font-weight:600;letter-spacing:-.055em;line-height:1}
h1 em{font-family:"Instrument Serif",serif;font-weight:400;letter-spacing:-.03em;color:#868B95}
p{position:absolute;left:74px;top:472px;font-size:23px;line-height:1.4;color:#B4B8C0;letter-spacing:-.01em}
.foot{position:absolute;left:72px;right:72px;bottom:38px;padding-top:24px;border-top:1px solid rgba(154,168,255,.28);display:flex;justify-content:space-between;font:500 17px/1.3 "Geist Mono",monospace;letter-spacing:.03em;color:#868B95}
.icons{position:absolute;right:66px;top:182px;width:${per*108}px;display:flex;flex-wrap:wrap;gap:22px 12px;justify-content:center}
.icons img{width:96px;height:96px;border-radius:22px;box-shadow:0 0 0 1px rgba(255,255,255,.1),0 26px 50px -18px rgba(0,0,0,.9)}
</style></head><body><div class="bg"></div><div class="grid"></div>
<div class="brand"><img src="${fileUrl('brand/icon-192.png')}">Veysel Bilici</div><div class="role"><i></i>BİLGİSAYAR MÜHENDİSİ · İZMİR</div>
<h1>Tasarımdan<br>sunucuya,<br><em>tek elden.</em></h1>
<div class="icons">${ALL.map((a,i)=>`<img src="${fileUrl(a.icon)}" style="transform:rotate(${((i%per)-(per-1)/2)*3.4}deg) translateY(${Math.pow((i%per)-(per-1)/2,2)*5}px)">`).join('')}</div>
<p>Kullanıcı deneyimini sağlam bir mimariyle buluşturan<br>mobil ve web ürünleri geliştiriyorum.</p>
<div class="foot"><span>${ALL.filter(live).length} uygulama · App Store & Google Play</span><span>veyselbilici.github.io/web-sitem</span></div>
</body></html>`;
}

(async()=>{
  for(const a of APPS){
    fs.mkdirSync(path.join(ROOT,a.id),{recursive:true});
    fs.writeFileSync(path.join(ROOT,a.id,'index.html'),page(a));
    fs.mkdirSync(path.join(ROOT,a.id,'indir'),{recursive:true});
    fs.writeFileSync(path.join(ROOT,a.id,'indir','index.html'),dlPage(a));
  }
  let chromium; try{({chromium}=require('playwright'))}catch(e){console.log('Playwright not found: pages written, preview images skipped.');return}
  fs.mkdirSync(path.join(ROOT,'assets','og'),{recursive:true});
  const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}), p=await b.newPage({viewport:{width:1200,height:630}});
  const tmp=path.join(require('os').tmpdir(),'og-card.html');
  for(const a of APPS){
    for(const dl of [false,true]){
      fs.writeFileSync(tmp,card(a,dl));
      await p.goto(require('url').pathToFileURL(tmp).href,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
      await p.screenshot({path:path.join(ROOT,'assets','og',`${a.id}${dl?'-indir':''}.jpg`),type:'jpeg',quality:86});
    }
    console.log('built',a.id);
  }
  fs.writeFileSync(tmp,homeCard());
  await p.goto(require('url').pathToFileURL(tmp).href,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path.join(ROOT,'assets','brand','og-image.jpg'),type:'jpeg',quality:88});
  await b.close();
})();
