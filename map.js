// Street map drawn from data/<city>.json, plus walking and driving routes on the same roads.
// Coordinates in the data are lng,lat times 1e5, delta encoded.
const CLS=['motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','pedestrian','footway','path','steps','service','track','cycleway'];
const SPEED=[70,45,28,24,20,15,15,10,0,0,0,0,10,10,0];
const STYLE=[[9,'#e8a15a',3.2],[9,'#f1be72',2.8],[9,'#f8dc92',2.4],[11,'#fff',2.1],[12,'#fff',1.7],[13,'#fff',1.3],[13,'#fff',1.3],[14,'#fff',1.1],[14,'#eadcf0',1.6],[16,'#d9cfc0',.6],[16,'#d9cfc0',.6],[16,'#d9cfc0',.6],[15,'#fff',.9],[15,'#fff',.7],[16,'#d9cfc0',.6]];
const RAD=Math.PI/180,mx=l=>(l+180)/360*256,my=l=>{const s=Math.sin(l*RAD);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256};
const km=(a,b)=>Math.hypot((a.lng-b.lng)*Math.cos(a.lat*RAD),a.lat-b.lat)*111.32;
class CityMap{
  constructor(d){
    this.d=d;const BIN=this.BIN=.02;this.F=[];this.bins=[new Map,new Map];
    const add=(t,c,a,o,n)=>{const p=new Float64Array(a.length-o);let x=0,y=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
      for(let i=o;i<a.length;i+=2){x=i==o?a[i]:x+a[i];y=i==o?a[i+1]:y+a[i+1];const X=x/1e5,Y=y/1e5;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;p[i-o]=mx(X);p[i-o+1]=my(Y)}
      const id=this.F.push({t,c,p,n})-1,b=this.bins[t=='r'&&c>2?1:0];
      for(let i=Math.floor(x0/BIN);i<=Math.floor(x1/BIN);i++)for(let j=Math.floor(y0/BIN);j<=Math.floor(y1/BIN);j++){const k=i*1e5+j;b.has(k)?b.get(k).push(id):b.set(k,[id])}};
    d.land.forEach(a=>add('l',0,a,0));d.water.forEach(a=>add('w',0,a,0));d.rivers.forEach(a=>add('v',0,a,0));d.rail.forEach(a=>add('t',0,a,0));d.subway.forEach(a=>add('s',0,a,0));d.roads.forEach(a=>add('r',a[0],a,2,a[1]));
    this.lab={};this.stamp=new Int32Array(this.F.length);this.st=0;this.cache=new Map;this.graph();
  }
  // ---- drawing
  find(X0,Y0,X1,Y1,z){const o=[],s=++this.st,B=this.BIN;
    for(const b of z>=11?this.bins:[this.bins[0]])for(let i=Math.floor(X0/B);i<=Math.floor(X1/B);i++)for(let j=Math.floor(Y0/B);j<=Math.floor(Y1/B);j++)for(const f of b.get(i*1e5+j)||[])if(this.stamp[f]!=s){this.stamp[f]=s;o.push(this.F[f])}
    return o}
  labels(z){if(this.lab[z])return this.lab[z];
    const S=2**z,g=new Map,out=[],c=document.createElement('canvas').getContext('2d');
    const put=(x,y,w,h)=>{const a=[x-w/2,y-h/2,x+w/2,y+h/2],ks=[];for(let i=Math.floor(a[0]/80);i<=a[2]/80;i++)for(let j=Math.floor(a[1]/80);j<=a[3]/80;j++){const k=i+'_'+j;ks.push(k);for(const q of g.get(k)||[])if(a[0]<q[2]&&a[2]>q[0]&&a[1]<q[3]&&a[3]>q[1])return 0}ks.forEach(k=>g.has(k)?g.get(k).push(a):g.set(k,[a]));return 1};
    if(z>=13){c.font='600 11.5px Figtree,sans-serif';for(const[e,zh,x,y]of this.d.stations){const X=mx(x)*S,Y=my(y)*S,w=c.measureText(e).width+6;if(put(X,Y+14,w,15))out.push({k:'s',s:e,x:X,y:Y+14,w})}}
    if(z>=14){c.font='600 11.5px Figtree,sans-serif';for(const[e,zh,x,y]of this.d.places){const s=z>=16?e||zh:e;if(!s||s.length>34)continue;const X=mx(x)*S,Y=my(y)*S,w=c.measureText(s).width+(z<16?50:14);if(put(X,Y,w,z<16?34:16))out.push({k:'p',s,x:X,y:Y,w})}}
    if(z>=14){c.font='500 11px Figtree,sans-serif';const best=new Map;for(const f of this.F){if(f.t!='r'||f.n<0||(z<15&&f.c>3)||f.c>7)continue;const p=f.p,n=p.length,dx=(p[n-2]-p[0])*S,dy=(p[n-1]-p[1])*S,L=Math.hypot(dx,dy);const x=(p[0]+p[n-2])/2*S,y=(p[1]+p[n-1])/2*S,k=f.n+'_'+Math.floor(x/420)+'_'+Math.floor(y/420),b=best.get(k);if(!b||b.L<L)best.set(k,{L,x,y,a:Math.atan2(dy,dx),n:f.n})}
      for(const b of best.values()){const s=this.d.names[b.n],w=c.measureText(s).width;if(b.L<w*.45)continue;let a=b.a;if(a>Math.PI/2)a-=Math.PI;if(a<=-Math.PI/2)a+=Math.PI;const C=Math.abs(Math.cos(a)),N=Math.abs(Math.sin(a));if(put(b.x,b.y,w*C+13*N,w*N+13*C))out.push({k:'r',s,x:b.x,y:b.y,a,w})}}
    return this.lab[z]=out}
  tile(cv,X,Y,z){const r=cv.width/256,c=cv.getContext('2d'),S=2**z,ox=X*256,oy=Y*256;c.scale(r,r);c.fillStyle='#f4f1ea';c.fillRect(0,0,256,256);
    const un=(x,y)=>[x/S/256*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y/S/256)))/RAD],[a,b]=un(ox,oy+256),[e,f]=un(ox+256,oy),q=this.find(a,b,e,f,z);
    const path=(fs,cl)=>{c.beginPath();for(const F of fs){const p=F.p;c.moveTo(p[0]*S-ox,p[1]*S-oy);let lx=p[0]*S,ly=p[1]*S;for(let i=2;i<p.length;i+=2){const x=p[i]*S,y=p[i+1]*S;if(i<p.length-2&&Math.abs(x-lx)+Math.abs(y-ly)<1)continue;c.lineTo(x-ox,y-oy);lx=x;ly=y}if(cl)c.closePath()}},T=t=>q.filter(F=>F.t==t);
    c.lineJoin=c.lineCap='round';c.fillStyle='#cfe6c4';path(T('l'),1);c.fill();c.fillStyle='#a9d3e8';for(const F of T('w')){path([F],1);c.fill()}c.strokeStyle='#a9d3e8';c.lineWidth=z>14?3:1.3;path(T('v'));c.stroke();
    const m=Math.max(.45,2**((z-14)*.55)),R=STYLE.map((s,i)=>z>=s[0]?q.filter(F=>F.t=='r'&&F.c==i):[]);
    if(z>=11)for(let i=14;i>=0;i--)if(R[i].length&&STYLE[i][2]>.65){c.strokeStyle='#cfc6b6';c.lineWidth=STYLE[i][2]*m+1.1;path(R[i]);c.stroke()}
    for(let i=14;i>=0;i--)if(R[i].length){c.strokeStyle=STYLE[i][1];c.lineWidth=STYLE[i][2]*m;path(R[i]);c.stroke()}
    c.strokeStyle='#8d877d';c.lineWidth=1;c.setLineDash([5,3]);path(T('t'));c.stroke();c.setLineDash([]);c.globalAlpha=.6;c.strokeStyle='#4f6fce';c.lineWidth=z>13?3:1.7;path(T('s'));c.stroke();c.globalAlpha=1;
    if(z>=12)for(const s of this.d.stations){const x=mx(s[2])*S-ox,y=my(s[3])*S-oy;if(x>-9&&x<265&&y>-9&&y<265){c.beginPath();c.arc(x,y,z>13?4.6:2.8,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle='#2c4fae';c.stroke()}}
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    for(const l of this.labels(z)){const x=l.x-ox,y=l.y-oy;if(x+l.w<-9||x-l.w>265||y<-90||y>346)continue;c.save();c.translate(x,y);if(l.a)c.rotate(l.a);c.font=l.k=='r'?'500 11px Figtree,sans-serif':'600 11.5px Figtree,sans-serif';c.lineWidth=3;c.strokeStyle='#fffd';c.strokeText(l.s,0,0);c.fillStyle=l.k=='s'?'#23408f':l.k=='p'?'#4c6b3c':'#6b6257';c.fillText(l.s,0,0);c.restore()}}
  layer(){const me=this;return new(L.GridLayer.extend({createTile(p){const t=document.createElement('canvas'),r=Math.min(2,devicePixelRatio||1);t.width=t.height=256*r;try{me.tile(t,p.x,p.y,p.z)}catch(e){console.error(e)}return t}}))({maxZoom:18,minZoom:8,attribution:'© OpenStreetMap contributors, Overture Maps'})}
  // ---- routing
  graph(){const id=new Map,xs=[],ys=[],E=[];
    const node=(x,y)=>{const k=x*1e7+y;let i=id.get(k);if(i===undefined){i=xs.length;id.set(k,i);xs.push(x/1e5);ys.push(y/1e5)}return i};
    this.d.roads.forEach((a,f)=>{let x=a[2],y=a[3],len=0;const u=node(x,y),k=Math.cos(y/1e5*RAD);for(let i=4;i<a.length;i+=2){len+=Math.hypot(a[i]*k,a[i+1]);x+=a[i];y+=a[i+1]}E.push([u,node(x,y),len/1e5*111.32,a[0],f])});
    this.xs=xs;this.ys=ys;const base=this.d.land.length+this.d.water.length+this.d.rivers.length+this.d.rail.length+this.d.subway.length;
    this.G=[0,1].map(drive=>{const ok=E.filter(e=>drive?SPEED[e[3]]>0:e[3]>1),n=xs.length,h=new Int32Array(n+1);for(const e of ok){h[e[0]+1]++;h[e[1]+1]++}for(let i=0;i<n;i++)h[i+1]+=h[i];const c=h.slice(),to=new Int32Array(ok.length*2),w=new Float32Array(ok.length*2),fi=new Int32Array(ok.length*2),par=Int32Array.from({length:n},(_,i)=>i),root=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i};
      for(const[u,v,l,k,f]of ok){const t=drive?l/SPEED[k]:l/4.8;for(const[p,q,s]of[[u,v,1],[v,u,-1]]){const j=c[p]++;to[j]=q;w[j]=t;fi[j]=s*(base+f+1)}par[root(u)]=root(v)}
      const sz=new Map;for(let i=0;i<n;i++){const r=root(i);sz.set(r,(sz.get(r)||0)+1)}let big=0,bn=0;for(const[r,s]of sz)if(s>bn){bn=s;big=r}
      const bin=new Map;for(let i=0;i<n;i++)if(root(i)==big){const k=Math.floor(xs[i]/.01)*1e5+Math.floor(ys[i]/.01);bin.has(k)?bin.get(k).push(i):bin.set(k,[i])}
      return{h,to,w,fi,bin}})}
  snap(p,m){const G=this.G[m],a=Math.floor(p.lng/.01),b=Math.floor(p.lat/.01);let best=-1,bd=1e9;for(let r=0;r<9;r++){for(let i=a-r;i<=a+r;i++)for(let j=b-r;j<=b+r;j++)if(Math.max(Math.abs(i-a),Math.abs(j-b))==r)for(const n of G.bin.get(i*1e5+j)||[]){const d=km(p,{lng:this.xs[n],lat:this.ys[n]});if(d<bd){bd=d;best=n}}if(best>=0&&bd<r*.9)break}return[best,bd]}
  tree(s,m){const k=m+'_'+s;if(this.cache.has(k))return this.cache.get(k);
    const{h,to,w}=this.G[m],n=h.length-1,D=new Float64Array(n).fill(Infinity),P=new Int32Array(n).fill(-1),lim=m?6:3.2;let H=[s],V=[0];D[s]=0;
    const push=(x,v)=>{let i=H.length;H.push(x);V.push(v);while(i){const p=(i-1)>>1;if(V[p]<=v)break;H[i]=H[p];V[i]=V[p];i=p}H[i]=x;V[i]=v};
    while(H.length){const u=H[0],d=V[0],x=H.pop(),v=V.pop(),N=H.length;if(N){let i=0;for(;;){let c=2*i+1;if(c>=N)break;if(c+1<N&&V[c+1]<V[c])c++;if(V[c]>=v)break;H[i]=H[c];V[i]=V[c];i=c}H[i]=x;V[i]=v}
      if(d>D[u]||d>lim)continue;for(let j=h[u];j<h[u+1];j++){const q=d+w[j];if(q<D[to[j]]){D[to[j]]=q;P[to[j]]=j;push(to[j],q)}}}
    const r={D,P,s};if(this.cache.size>60)this.cache.delete(this.cache.keys().next().value);this.cache.set(k,r);return r}
  // m: 0 walk, 1 drive. Returns {km,min,path,about}
  route(a,b,m){const[s,sd]=this.snap(a,m),[t,td]=this.snap(b,m),line=km(a,b);
    if(s>=0&&t>=0&&sd<(m?8:1)&&td<(m?8:1)){const T=this.tree(s,m);if(T.D[t]<Infinity){const G=this.G[m],segs=[];let u=t,len=0;while(u!=s){const j=T.P[u],f=G.fi[j],p=this.F[Math.abs(f)-1].p,q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);if(f<0)q.reverse();segs.push(q);for(let i=1;i<q.length;i++)len+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);u=this.from(G,j)}
        const lat=(a.lat+b.lat)/2;len*=360/256*111.32*Math.cos(lat*RAD);const path=segs.reverse().flat().map(([x,y])=>[Math.atan(Math.sinh(Math.PI*(1-2*y/256)))/RAD,x/256*360-180]);
        const ex=(sd+td)*1.3;return{km:len+ex,min:T.D[t]*60+(m?Math.min(ex,.4)/4.8*60+Math.max(0,ex-.4)/25*60+4:ex/4.8*60),about:sd+td>1,path:[[a.lat,a.lng],...path,[b.lat,b.lng]]}}}
    if(!m&&line>12)return null;const d=line*1.35;return{km:d,min:m?d/40*60+5:d/4.8*60,path:[[a.lat,a.lng],[b.lat,b.lng]],about:1}}
  from(G,j){let a=0,b=G.h.length-1;while(b-a>1){const c=(a+b)>>1;if(G.h[c]<=j)a=c;else b=c}return a}
  metro(p){let b=null;for(const s of this.d.stations.map(s=>({n:s[0],lng:s[2],lat:s[3]})).filter(s=>km(p,s)<2).sort((x,y)=>km(p,x)-km(p,y)).slice(0,3)){let r=this.route(p,s,0);const l=km(p,s);if(!r||r.km>l*2.5+.3)r={km:l*1.35,min:l*1.35/4.8*60};if(r.km<2.6&&(!b||r.km<b.km))b={n:s.n,km:r.km,min:r.min}}return b}
  near(p,name){let best=null;const i=this.d.names.map((n,i)=>[n.toLowerCase(),i]).filter(([n])=>n.length>1&&name.toLowerCase().includes(n)).sort((a,b)=>b[0].length-a[0].length)[0];if(!i)return null;for(const f of this.F)if(f.t=='r'&&f.n==i[1])for(let j=0;j<f.p.length;j+=2){const q={lng:f.p[j]/256*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*f.p[j+1]/256)))/RAD},d=km(p,q);if(d<3&&(!best||d<best.d))best={...q,d}}return best}
}
