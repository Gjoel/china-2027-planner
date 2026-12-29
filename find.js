// Turns pasted text into a place. No page or map code in here, so it can be tested on its own.
{const R=Math.PI/180,km=(a,b)=>{const x=(a.lng-b.lng)*Math.cos((a.lat+b.lat)/2*R)*111.32,y=(a.lat-b.lat)*110.9;return Math.hypot(x,y)};
const PI=Math.PI;function gcj(lng,lat){const x=lng-105,y=lat-35,s=Math.sin,a=-100+2*x+3*y+.2*y*y+.1*x*y+.2*Math.sqrt(Math.abs(x))+(20*s(6*x*PI)+20*s(2*x*PI))*2/3+(20*s(y*PI)+40*s(y/3*PI))*2/3+(160*s(y/12*PI)+320*s(y*PI/30))*2/3,b=300+x+2*y+.1*x*x+.1*x*y+.1*Math.sqrt(Math.abs(x))+(20*s(6*x*PI)+20*s(2*x*PI))*2/3+(20*s(x*PI)+40*s(x/3*PI))*2/3+(150*s(x/12*PI)+300*s(x/30*PI))*2/3,r=lat/180*PI,E=.00669342162296594323,A=6378245,m=1-E*s(r)**2,q=Math.sqrt(m);return{lng:+(lng-b*180/(A/q*Math.cos(r)*PI)).toFixed(5),lat:+(lat-a*180/(A*(1-E)/(m*q)*PI)).toFixed(5)}}
// Google Maps is not shifted in Hong Kong and Macau, only on the mainland
const HK=[[113.5,22.1],[113.53,22.2],[113.55,22.215],[113.8,22.25],[113.85,22.42],[113.95,22.45],[113.99,22.49],[114.03,22.503],[114.06,22.512],[114.09,22.53],[114.12,22.536],[114.16,22.556],[114.22,22.55],[114.3,22.54],[114.45,22.5],[114.45,22.1]];
const hk=(x,y)=>{let c=0;for(let i=0,j=HK.length-1;i<HK.length;j=i++){const[a,b]=HK[i],[d,e]=HK[j];if(b>y!=e>y&&x<(d-a)*(y-b)/(e-b)+a)c^=1}return!!c};
const goog=(la,lo)=>la<18||la>54||lo<73||lo>135||hk(lo,la)?{lat:la,lng:lo}:gcj(lo,la);

const CEN={beijing:[116.4,39.92],xian:[108.945,34.262],chengdu:[104.07,30.66],shanghai:[121.475,31.232],keqiao:[120.56,30.03],yangshuo:[110.48,24.77],shenzhen:[114.05,22.54]};
const cen=c=>({lng:CEN[c][0],lat:CEN[c][1]});
function cityAt(p,c){const o=Object.keys(CEN).map(x=>[km(p,cen(x)),x]).sort((a,b)=>a[0]-b[0]),[d,n]=o[0],m=c?km(p,cen(c)):1e9;return n!=c&&(d<40?m>60:d<.65*m)&&d<=200?n:m<=200?c:d<=200?n:null}
// towns that belong to a city page, as written in links and in text
const TOWN={beijing:'beijing|北京|langfang|廊坊',xian:"xian|西安|xianyang|咸阳|lintong|临潼|huayin|华阴",chengdu:'chengdu|成都|leshan|乐山|emeishan|峨眉山市|dujiangyan|guanghan|广汉|deyang|德阳',shanghai:'shanghai|上海|suzhou|苏州|kunshan|昆山|zhujiajiao',keqiao:'keqiao|柯桥|shaoxing|绍兴|hangzhou|杭州|tongxiang|桐乡|jiaxing|嘉兴|ningbo|宁波|haining|海宁|yiwu|义乌',yangshuo:'yangshuo|阳朔|guilin|桂林|longsheng|龙胜|lingui|xingan|兴安',shenzhen:'shenzhen|深圳|hong kong|hongkong|香港|guangzhou|广州|dongguan|东莞|huizhou|惠州|foshan|佛山|macau|macao|澳门'};
const T2C={},WORDS=[];for(const c in TOWN)for(const w of TOWN[c].split('|')){T2C[w]=c;WORDS.push(w)}
const TID={1:'beijing',10:'xian',28:'chengdu',345:'chengdu',2:'shanghai',14:'shanghai',22:'keqiao',17:'keqiao',871:'yangshuo',33:'yangshuo',7521:'yangshuo',30:'shenzhen',58:'shenzhen',32:'shenzhen',223:'shenzhen'};
const flat=s=>String(s||'').normalize('NFKC').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f’'`´]/g,'').normalize('NFC').replace(/&/g,' and ').replace(/®|™/g,'').replace(/\bxi an\b/g,'xian').replace(/\bxi-an\b/g,'xian').replace(/hong-kong/g,'hong kong');
const slugCity=s=>{if(!s)return;const f=flat(s).replace(/-/g,' ').replace(/ (city|county|ancient town|hotels?)\b.*$/,'').trim();return T2C[f]||(/^[a-z ]+$/.test(f)?T2C[f.replace(/ /g,'')]:undefined)};
function cityIn(s){const f=' '+flat(s).replace(/[^a-z0-9\u3400-\u9fff]+/g,' ')+' ';let best;for(const w of WORDS){let i=/[a-z]/.test(w)?f.indexOf(' '+w+' '):f.indexOf(w);if(i<0)continue;const after=f.slice(i+w.length+(/[a-z]/.test(w)?1:0)).trim();if(/^(east |west |south |north |middle )?(road|rd|street|lu)\b|^[东西南北中]?路/.test(after))continue;const pri=(CEN[T2C[w]]&&w==T2C[w]?0:1);if(!best||pri<best.pri)best={c:T2C[w],pri,w}}return best?.c}

const DROP=new Set('the of at in on by and a scenic area spot tourist attraction ticket tickets china branch store ihg free'.split(' ')),SYN={mt:'mount',mountain:'mount',centre:'center',centres:'center',towers:'tower',alleys:'alley',railway:'',train:'',rail:'',subway:'metro',rd:'road',st:'saint',shangrila:'shangri',la:'',intl:'international',rafting:'raft',gardens:'garden'};
const TOWNWORD=new Set(WORDS.filter(w=>/^[a-z]+$/.test(w)&&!['emeishan','dujiangyan','zhujiajiao'].includes(w)));
const HOTEL=/\b(hotels?|inn|hostel|suites?|homestay|guest ?house|residences?|apartments?|villas?|b b|motel|lodge|boutique)\b|酒店|宾馆|民宿|客栈|饭店|公寓|青旅|旅舍/,BRAND=/\b(hilton|hyatt|marriott|westin|sheraton|shangri|st regis|saint regis|ritz|four seasons|four points|peninsula|mandarin|rosewood|aman|bulgari|capella|w|waldorf|conrad|intercontinental|crowne|holiday|novotel|sofitel|mercure|pullman|fairmont|raffles|swissotel|kempinski|banyan|six senses|alila|andaz|park hyatt|radisson|wyndham|ramada|atour|hanting|ji|orange|jinjiang|citigo|campanile|ibis|vienna|yitel|wanda vista|niccolo|langham|regent|jw|le meridien|doubletree|hampton|courtyard|citadines|ascott|somerset|joya|club med|sukhothai|pod)\b|希尔顿|万豪|凯悦|喜来登|香格里拉|威斯汀|亚朵|全季|汉庭|如家|桔子|洲际|皇冠假日|诺富特|索菲特|悦榕庄|丽思卡尔顿/;
const isHotel=s=>{const f=flat(s).replace(/-/g,' ');return HOTEL.test(f)||BRAND.test(f)};
const cjk=s=>{let z=flat(s).replace(/[^\u3400-\u9fff0-9a-z]/g,'');if(!/[\u3400-\u9fff]/.test(z))return'';for(const w of WORDS)if(/[\u3400-\u9fff]/.test(w)&&z.startsWith(w)&&z.length>w.length+1)z=z.slice(w.length).replace(/^市/,'');return z.replace(/(旅游景区|风景名胜区|风景区|旅游区|景区)$/,'')};
function toks(s,hotel){const a=flat(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(t=>SYN[t]??t).filter(t=>t&&!DROP.has(t)&&!TOWNWORD.has(t));return[...new Set(hotel?a.filter(t=>!/^hotels?$/.test(t)):a)]}
const key=t=>[...t].sort().join(' ');

let known={},sights={},hotels={},lm=[];
const add=(o,c,k,e)=>{if(!k)return;const m=o[c]??=new Map;m.has(k)?m.get(k).push(e):m.set(k,[e])};
function entry(o,list,c,e,names,hotel){e.t=[];for(const n of names){const z=cjk(n);if(z)add(o,c,z,e);const t=toks(n,hotel),k=key(t);if(t.length){e.t.push(t);add(o,c,k,e)}const p=n.replace(/\(.*?\)|（.*?）/g,'').trim();if(p!=n){const u=toks(p,hotel);if(u.length&&!hotel){e.t.push(u);add(o,c,key(u),e)}const y=cjk(p);if(y&&!hotel)add(o,c,y,e);if(hotel&&u.length&&!BUDGET.test(u.join(' ')))e.t.push(u)}}(list[c]??=[]).push(e)}
const SL={},HL={};
// tier 0 landmarks, 1 Trip.com sights and guide places, 2 map places, 3 metro stations
function load(d){known=d.known;for(const[c,n,z,x,y,al,ap]of d.landmarks){entry(sights,SL,c,{name:n,zh:z,lat:y,lng:x,c,kind:'activity',tier:0,approx:!!ap},[n,z,...al])}
  for(const k in known){const v=known[k];if(!v.x)continue;const e={name:v.n,zh:v.zh||'',lat:v.y,lng:v.x,c:v.c,kind:v.k,p:v.p,tier:1};v.k=='hotel'?entry(hotels,HL,v.c,e,[v.n,v.zh].filter(Boolean),1):entry(sights,SL,v.c,e,[v.n,v.zh].filter(Boolean))}
  for(const[c,en,z,x,y]of d.places){const n=en||z,h=isHotel(n)||isHotel(z),e={name:n,zh:/[\u3400-\u9fff]/.test(z)?z:'',lat:y,lng:x,c,kind:h?'hotel':'activity',tier:2};if(!h&&!toks(n).length&&!cjk(z))continue;if(T2C[flat(n).trim()]||T2C[z])continue;entry(h?hotels:sights,h?HL:SL,c,e,[en,z].filter(Boolean),h)}
  for(const[c,en,z,x,y]of d.stations){if(T2C[flat(en).trim()])continue;entry(sights,SL,c,{name:en+' metro',zh:z,lat:y,lng:x,c,kind:'activity',tier:3},[en,en+' metro',z,z+'站',z+'地铁站'])}}
const one=(L,r=.4)=>!L?.length?undefined:L.every(p=>km(p,L[0])<r)?L[0]:null;
// smaller towns that share a city page: "Suzhou Museum" must not become "Shanghai Museum"
const TP={suzhou:[120.62,31.31],hangzhou:[120.16,30.25],dongguan:[113.75,23.02],guangzhou:[113.3,23.13],'hong kong':[114.17,22.32],macau:[113.55,22.19],huizhou:[114.42,23.11],foshan:[113.12,23.02],leshan:[103.76,29.56],emeishan:[103.48,29.6],guanghan:[104.28,30.98],deyang:[104.4,31.13],guilin:[110.28,25.27],longsheng:[110.01,25.8],jiaxing:[120.75,30.75],tongxiang:[120.55,30.63],ningbo:[121.55,29.87],kunshan:[120.98,31.38],xianyang:[108.71,34.33]},ZT={苏州:'suzhou',杭州:'hangzhou',东莞:'dongguan',广州:'guangzhou',香港:'hong kong',hongkong:'hong kong',澳门:'macau',惠州:'huizhou',佛山:'foshan',桂林:'guilin',龙胜:'longsheng',嘉兴:'jiaxing',桐乡:'tongxiang',宁波:'ningbo',昆山:'kunshan',咸阳:'xianyang'};
const town=s=>{const f=' '+flat(s).replace(/[^a-z\u3400-\u9fff]+/g,' ')+' ';for(const k in TP)if(f.includes(' '+k+' '))return k;for(const k in ZT)if(f.includes(k))return ZT[k]};
const keep=(n,L)=>{if(!L?.length)return L||[];const w=town(n);if(w)return L.filter(e=>km(e,{lng:TP[w][0],lat:TP[w][1]})<35);const M=L.filter(e=>!town(e.name));return M.length?M:L};
const sub=(a,b)=>a.every(t=>b.includes(t));
function sight(n,c,loose){const S=sights[c];if(!S)return;const z=cjk(n),t=toks(n),k=key(t);let L=keep(n,[...(z&&S.get(z)||[]),...(k&&(!z||t.length>1)&&S.get(k)||[])]);
  if(L.length){const m=Math.min(...L.map(e=>e.tier));if(m<2)return L.find(e=>e.tier==m);const e=one(L.filter(e=>e.tier==m),m==3?1:.6);return e||undefined}
  if(!loose)return;
  if(z&&z.length>2){L=keep(n,SL[c].filter(e=>e.tier<3&&e.zh&&(cjk(e.zh).includes(z)&&cjk(e.zh).length-z.length<4)));return one(L.filter(e=>e.tier<2),.6)||one(L,.6)||undefined}
  if(t.length<2)return;const inn=keep(n,SL[c].filter(e=>e.tier<3&&e.t.some(u=>u.length-t.length<3&&sub(t,u))));const e=one(inn.filter(e=>e.tier<2),.6)||one(inn,.6);if(e)return{...e,loose:1};
  if(/\b(station|airport|metro|museum|school|restaurant|park|plaza|mall|shop)\b/.test(flat(n)))return;
  const out=keep(n,SL[c].filter(e=>e.tier<2&&e.t.some(u=>u.length>1&&t.length-u.length<3&&sub(u,t)))).sort((a,b)=>Math.max(...b.t.map(u=>u.length))-Math.max(...a.t.map(u=>u.length)));const f=one(out,.6);return f?{...f,loose:1,approx:true}:undefined}
const BUDGET=/^(atour|atour s|ji|hanting|orange|crystal orange|jinjiang|home|homeinn|7 days|vienna|vienna international|holiday express|holiday|ibis|ibis styles|super 8|greentree|yitel|citigo|hampton|campanile|city|international|garden|business|park|center|grand|boutique|pod|zsmart|starway|manxin|joya|lavande|metropolo)$/;
// undefined: no such hotel. null: several, so do not guess
function hotel(n,c,loose){const S=hotels[c];if(!S)return;const z=cjk(n);if(z&&S.get(z))return one(keep(n,S.get(z)));const t=toks(n,1),k=key(t);if(!t.length)return;
  const same=(S.get(k)||[]).filter(e=>flat(e.name).trim()==flat(n).trim());if(BUDGET.test(t.join(' ')))return cityIn(n)&&same.length&&one(same)||null;
  if(t.length==1&&!cityIn(n)){const a=keep(n,HL[c].filter(e=>e.t.some(u=>sub(t,u)))),x=one(a);if(x!==undefined)return x}
  const L=keep(n,S.get(k));if(L.length)return one(same)||one(L);
  if(!loose||t.length<2&&!cityIn(n))return;const e=one(keep(n,HL[c].filter(e=>e.t.some(u=>u.length-t.length<5&&sub(t,u)))));return e&&{...e,loose:1}}
// best single match, or nothing when it is a coin toss. cur: open city, want: city given by the link
function match(n,cur,o={}){n=String(n||'').trim();if(!n)return null;const said=o.want||cityIn(n),c=said||cur,rest=said?[]:Object.keys(CEN).filter(x=>x!=c);
  const h=o.kind=='hotel'||o.kind!='activity'&&isHotel(n);let e;
  if(o.link&&o.kind=='hotel')return null;if(h){e=hotel(n,c);if(e===undefined)e=hotel(n,c,1);if(e)return e;if(e===undefined)for(const x of rest)if(e=hotel(n,x))return e;if(o.kind=='hotel')return null;e=sight(n,c);return e||null}
  if(e=sight(n,c))return e;const far=rest.map(x=>sight(n,x)).filter(Boolean);if(e=far.find(x=>x.tier==0))return e;
  if(e=sight(n,c,1))return e;if(e=far.find(x=>x.tier==1))return e;if(e=hotel(n,c))return e;if(far.length==1&&far[0].tier<3&&(toks(n).length>1||cjk(n).length>2))return far[0];
  for(const x of rest)if(toks(n).length>1&&(e=hotel(n,x)))return e;return null}
const bare=n=>{const f=flat(n).replace(/[^a-z\u3400-\u9fff ]/g,' ').replace(/\b(city|china)\b|市$/g,'').trim();return T2C[f]};

const dec=s=>{try{return decodeURIComponent(s)}catch{return s.replace(/%[0-9a-f]{2}/gi,'')}};
const URLX=/(?:https?:\/\/|(?<![\w.\/@-])(?=(?:[a-z0-9-]+\.)*(?:trip\.com|ctrip\.com|amap\.com|google\.[a-z.]+|goo\.gl|apple\.com)\/))[^\s，。；、【】<>"]+/gi;
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
function name(s){let m=s.match(/【([^】]+)】/g);if(m){const q=m.map(x=>x.slice(1,-1)).filter(x=>!/^(高德地图|百度地图|携程|Trip\.com|Google Maps|腾讯地图)$/i.test(x))[0];if(q)return q.trim();s=s.replace(/【[^】]+】/g,' ')}
  s=s.replace(/^\s*(trip\.com|携程旅行?|高德地图|amap|google maps)\s*[:：|-]?\s*/i,'').replace(/\s*(地址|address|电话|tel|phone)\s*[:：].*$/is,'').replace(/^(i found|check out|look at|have a look at)\s+/i,'');return s.replace(/\s+/g,' ').replace(/^[\s|,:;-]+|[\s|,:;-]+$/g,'').slice(0,120)}
function parse(t){t=String(t).replace(/([,;，；])(?=https?:)/g,'$1 ');const G=t.match(/\|?\s*gcj\s+(\d+\.\d+),\s*(\d+\.\d+)/i);if(G)t=t.replace(G[0],' ');
  const raw=(t.match(URLX)||[])[0]||'';let url=raw.replace(/^http:/i,'https:').replace(/[)\].,;]+$/,'');if(url&&!/^https:/i.test(url))url='https://'+url;const o={url,name:name(raw?t.replace(raw,' '):t)};if(G)Object.assign(o,gcj(+G[2],+G[1]));let U=null,m;try{U=url&&new URL(url)}catch{}
  const xy=s=>{const q=String(s||'').replace(/，/g,',').match(/(-?\d{1,3}\.\d{2,})\s*°?\s*([NSEW])?\s*[, ]\s*(-?\d{1,3}\.\d{2,})\s*°?\s*([NSEW])?/i);if(!q)return;let a=+q[1],b=+q[3];if(/e|w/i.test(q[2]||'')||a>60&&b<60)[a,b]=[b,a];return[a,b,q[0]]};
  if(!U){if(o.lat==null&&(m=xy(t))){o.lat=m[0];o.lng=m[1];o.name=name(t.replace(/，/g,',').replace(m[2],' ').replace(/°\s*[NSEW]?|\b[NSEW]\b/g,' '))||'Dropped pin'}return o}
  const h=U.hostname,P=dec(U.pathname),lowq={};for(const[k,v]of U.searchParams)lowq[k.toLowerCase()]??=v;const q=k=>lowq[k];
  if(/amap\.com|gaode/.test(h)){let nm=q('name'),a,sys=q('coordinate');const parts=s=>String(s||'').split(',');
    const dest=q('to[lnglat]')||q('to')||q('dest')||q('destination');if(dest){a=xy(dest);nm=q('to[name]')||parts(dest)[2]||q('dname')||q('to_name')||nm}
    else if(q('dlat')&&q('dlon')){a=[+q('dlat'),+q('dlon')];nm=q('dname')}
    else if(q('p')){const s=parts(q('p'));a=[+s[1],+s[2]];nm=s[3]||nm}
    else if(q('lng')&&q('lat'))a=[+q('lat'),+q('lng')];else{const s=q('position')||q('lnglat')||q('q')||q('location')||q('center');a=xy(s);nm=nm||(a?parts(s)[2]:'')}
    if(a&&isFinite(a[0])&&isFinite(a[1])){if(a[0]>60)a=[a[1],a[0]];Object.assign(o,sys=='wgs84'?{lat:a[0],lng:a[1]}:gcj(a[1],a[0]))}
    o.name=o.name||nm||q('query')||q('keywords')||(o.lat!=null?'Amap pin':'')||P.match(/\/search\/([^/]+)/)?.[1]||'';if(o.lat==null&&!o.name)o.no='That Amap link does not hold a position. Use Share, Copy link on a full Amap page, or paste the name.'}
  else if(/google\.|goo\.gl/.test(h)){let a=null;if((m=url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/))||(m=dec(url).match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)))a=[+m[1],+m[2]];const s=q('destination')||q('daddr')||q('query')||q('q')||q('ll');if(!a||q('destination')){const b=xy(s);if(b)a=b}
    if(a)Object.assign(o,goog(a[0],a[1]),{approx:!hk(a[1],a[0])});o.name=o.name||(P.match(/place\/([^/@]+)/)?.[1]||(s&&!xy(s)?s:'')).replace(/\+/g,' ')||(a?'Google pin':'');if(!a&&!o.name)o.no='That short Google link does not hold a position. Open it, then copy the full address from the browser.'}
  else if(/apple\.com/.test(h)){const a=xy(q('ll')||q('coordinate')||q('daddr'));if(a)Object.assign(o,gcj(a[1],a[0]),{approx:true});o.name=o.name||q('q')||q('name')||(a?'Apple Maps pin':'')}
  else if(/(^|\.)c?trip\.com$/.test(h)){const id=(q('cityid')||q('city')||'').match(/\d+/)?.[0];o.trip=1;
    let hid=(q('hotelid')||'').match(/^\d+/)?.[0]||P.match(/hotel-detail-(\d+)/i)?.[1]||P.match(/\/hotels?\/(?:detail\/|hoteldetail\/)?(\d{4,})(?:\.html|\/|$)/i)?.[1]||P.match(/hoteldetail\/(\d{4,})/i)?.[1];
    const hc=P.match(/\/hotels\/([a-z-]+?)-hotel-detail-/i)?.[1],ac=P.match(/\/attraction\/([a-z-]+)\//i)?.[1]||P.match(/\/(?:travel-guide|things-to-do)\/(?!attraction|destination|review|detail)([a-z-]+?)(?:-\d+)?\//i)?.[1];
    o.c=TID[hid&&id||!ac&&id]||slugCity(hc)||slugCity(ac);const town=hc||ac;if(!o.c&&(id||town))o.out=town?cap(town.replace(/-/g,' ')):'another city';
    if(hid){o.kind='hotel';o.k='h'+hid;const s=P.match(/hotel-detail-\d+\/([^/]+)/i)?.[1];if(s&&s.length>5&&!/\.html$/.test(s)){o.slug=s.replace(/-/g,' ').trim()}o.name=o.name||cap(o.slug)||'';o.ask='Trip.com hotel ID '+hid+(id?', Trip.com city ID '+id:'')}
    else if((m=P.match(/poi-([a-z0-9%.'-]*?)-(\d{4,})(?:-|\/|$)/i))||(m=P.match(/review(?:-attraction)?\/([a-z0-9.'-]+?)-(\d{4,})(?:-\d+)?(?:\/|$)/i))||(m=P.match(/([a-z0-9][a-z0-9.'-]*?)-(\d{4,})\/?$/i))&&!/^(poi|detail|.*-hotels-list|.*things-to-do)$/i.test(m[1])&&!/moments\/detail/.test(P)){o.kind='activity';o.k='a'+m[2];o.slug=m[1].replace(/^(poi|new)-/,'').replace(/-/g,' ');o.name=o.name||cap(o.slug);o.c=o.c||cityIn(o.slug)}
    else if(m=P.match(/attraction\/([a-z0-9-]+?)(?:-tickets)?\.html/i)){o.kind='activity';o.slug=m[1].replace(/-/g,' ');o.name=o.name||cap(o.slug)}
    else if(/^\/t\/|^\/w\//.test(P)||/^t\./.test(h)){if(!o.name)o.no='That is a short share link, which hides the place. Open it and paste the full address, or add the name on the same line.'}
    else if(m=P.match(/things-to-do\/detail\/(\d+)|\/detail\/(\d+)/)){o.kind='activity';if(!o.name){o.ask='Trip.com activity ID '+(m[1]||m[2]);o.vague=1}}
    else if(!o.name)o.no='That is a list or city page, not one place. Open a hotel or activity and paste its link.'}
  else if(m=P.split('/').filter(s=>/[a-z]-[a-z]/i.test(s)).pop())o.name=o.name||m.replace(/[-_]/g,' ').replace(/\s?t?\d+$|\.html?$/g,'');
  if(!o.name&&!o.k&&o.lat==null&&!o.no&&!o.vague)o.no='I could not read a place from that link. Add its name on the same line.';return o}
// a pasted block into separate places
function split(raw){const out=[],L=raw.replace(/([,;，；])(?=https?:)/g,' ').split(/\n+/).map(s=>s.trim()).filter(Boolean);
  for(let i=0;i<L.length;i++){const l=L[i],u=l.match(URLX)||[];
    if(u.length>1){const lead=l.slice(0,l.indexOf(u[0])).replace(/[\s,:;|-]+$/,'');if(lead&&match(name(lead),'shanghai'))out.push({t:lead});out.push(...u.map(x=>({t:x})));continue}
    if(u.length){const bareLink=l.replace(u[0],'').trim()=='';if(bareLink&&out.length&&out[out.length-1].plain){const p=parse(u[0]);let j=out.length;while(j>0&&out[j-1].plain)j--;
        // a share message is a title, maybe an address or phone, then a link that names nothing itself
        const title=out[j].t,same=p.name&&(()=>{const a=toks(title,1),b=toks(p.name,1);return a.length&&b.length&&a.filter(x=>b.includes(x)).length>=Math.min(a.length,b.length)*.6})();
        const g=p.kind=='hotel'&&!isHotel(title)&&match(title,'shanghai');if(!(g&&!g.loose&&g.kind!='hotel')&&(p.no||p.vague||same||!p.name&&out.length-j==1&&!known[p.k])){out.length=j;out.push({t:title+' '+u[0]});continue}}
      out.push({t:l});continue}
    if(/gcj\s+\d|\d\.\d{2,}\s*°?\s*[NSEW]?\s*[,， ]\s*\d+\.\d{2,}/i.test(l)){out.push({t:l});continue}
    const parts=l.split(/\s*[,，、;；]\s*/).filter(Boolean);
    if(parts.length>1&&parts.filter(p=>!bare(p)&&match(p,cityIn(l)||'shanghai')).length>1){const c=cityIn(l);out.push(...parts.filter(p=>!bare(p)).map(p=>({t:p,plain:1})));continue}
    if(/^\+?[\d\s()-]{7,}$/.test(l)&&out.length)continue;out.push({t:l,plain:1})}
  return out.map(x=>x.t)}
self.Find={km,gcj,goog,cityAt,cityIn,CEN,cen,load,match,parse,split,bare,flat,toks,isHotel}}
