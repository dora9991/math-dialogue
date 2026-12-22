// independent review check for jr35 (blind solve)
const R = new Proxy({}, { set(o,k,v){ console.log('問'+k+': '+v); o[k]=v; return true; } });
function perms(a){ if(a.length<=1) return [a]; const o=[]; a.forEach((x,i)=>{ for(const p of perms(a.slice(0,i).concat(a.slice(i+1)))) o.push([x].concat(p)); }); return o; }
// 1 cube
{ const E=[]; for(let u=0;u<8;u++) for(let b=0;b<3;b++){ const v=u^(1<<b); if(u<v) E.push([u,v]); }
  let c=0; for(const p of perms([1,2,3,4,5,6,7,8])) if(E.every(([u,v])=>p[u]+p[v]<=11)) c++; R[1]=c; }
// 2
{ let c=0; for(let a2=0;a2<=12;a2++)for(let b2=0;a2+b2<=12;b2++)for(let a3=0;a3<=6;a3++)for(let b3=0;a3+b3<=6;b3++){
  const c2=12-a2-b2,c3=6-a3-b3; if((a2+b2)%2==0&&(a3+b3)%2==0&&(b2+c2)%3==0&&(b3+c3)%3==0) c++; } R[2]=c; }
// ---- new 3, 6, 7, 11 ----
const chk=(v,w)=>v+(v===w?' OK':' NG expected '+w);
// new 3: all 10! orders
{ let c=0; const p=[]; const used=Array(10).fill(false); (function rec(i){ if(i==10){ for(let j=0;j<10;j++){ let l=0,r=0; for(let k=0;k<10;k++) if(p[k]>p[j]){ if(k<j) l++; else r++; } if(l>1&&r>1) return; } c++; return; }
    for(let v=0;v<10;v++) if(!used[v]){ used[v]=true; p[i]=v; rec(i+1); used[v]=false; } })(0); R['3 new']=chk(c,98304); }
// new 6: long division; purely periodic iff remainder a comes back
{ let c=0; for(let b=2;b<=50;b++) for(let a=1;a<b;a++){ let r=a; for(let k=0;k<b;k++){ r=r*10%b; if(r==a){c++;break;} } } R['6 new']=chk(c,642); }
// new 7: set partitions of 1..24 into divisibility chains, by number of groups (<=12)
{ const by={}; const g=[]; (function rec(n){ if(n==0){ by[g.length]=(by[g.length]||0)+1; return; }
    for(const h of g) if(h.every(x=>x%n==0)){ h.push(n); rec(n-1); h.pop(); } if(g.length<12){ g.push([n]); rec(n-1); g.pop(); } })(24);
  R['7 new']=chk(JSON.stringify(by),'{"12":360}'); }
// new 11: day-by-day DP on visit counts; short periods by listing every choice
{ const w=n=>n%4==0?3:n%4==3?2:1; const dp=D=>{ let m=new Map([[0,1n]]); for(let d=1;d<=D;d++){ const q=new Map(); for(const [i,v] of m){ const j=d-1-i; q.set(i+1,(q.get(i+1)||0n)+v*BigInt(w(i+1))); q.set(i,(q.get(i)||0n)+v*BigInt(w(j+1))); } m=q; } return [...m.values()].reduce((a,b)=>a+b); };
  const all=D=>{ let c=0n; (function rec(i,j){ if(i+j==D){c++;return;} for(let t=0;t<w(i+1);t++) rec(i+1,j); for(let t=0;t<w(j+1);t++) rec(i,j+1); })(0,0); return c; };
  R['11 new']='small '+[4,7,10,12].map(D=>dp(D)===all(D))+' ; '+chk(dp(100),2n**73n*3n**24n*(11n*2n**49n-5n)); }
// old 3, 6, 7, 11 below were replaced and are not run
if(false){ const N=10, ks=[10,9,8,7,6,5,3,2]; const g=Array(N*N).fill(0); let c=0;
  function rec(i){ if(i==ks.length){c++;return;} const k=ks[i];
    for(let r=0;r<N;r++)for(let s=0;s<N;s++)for(const dr of[1,-1])for(const dc of[1,-1]){
      const cells=[[r,s]]; for(let t=1;t<k;t++){cells.push([r+dr*t,s]);cells.push([r,s+dc*t]);}
      if(cells.some(([x,y])=>x<0||y<0||x>=N||y>=N||g[x*N+y])) continue;
      cells.forEach(([x,y])=>g[x*N+y]=1); rec(i+1); cells.forEach(([x,y])=>g[x*N+y]=0); } }
  rec(0); R[3]=c; }
// 4
{ let c=0; for(let n=1;n<=2000;n++){ const r=[2,3,4,5,6].map(m=>n%m); if(r.every((x,i)=>i==0||r[i-1]<=x)) c++; } R[4]=c; }
// 5 numeric: sides a=17, find b,c with r=6, then D,E antiparallel tangent, r(ADE)=3
{ let best=null; for(let c=8.6;c<60;c+=0.0005){ // solve b from r=6 by bisection-free scan over b
  } // closed check with b=26,c=25
  const a=17,b=26,c=25,s=(a+b+c)/2,A=Math.sqrt(s*(s-a)*(s-b)*(s-c)); const r=A/s;
  // coordinates
  const B=[0,0],C=[17,0]; const x=(c*c-b*b+a*a)/(2*a), y=Math.sqrt(c*c-x*x); const Ap=[x,y];
  const I=[(a*Ap[0]+b*B[0]+c*C[0])/(2*s),(a*Ap[1])/(2*s)];
  // D on AB with AD = t, E on AC with AE = t*c/b (antiparallel: AD*AB=AE*AC)
  const lerp=(P,Q,u)=>[P[0]+(Q[0]-P[0])*u,P[1]+(Q[1]-P[1])*u];
  let lo=0.1,hi=c-0.1; const f=t=>{const D=lerp(Ap,B,t/c),E=lerp(Ap,C,(t*c/b)/b); const dx=E[0]-D[0],dy=E[1]-D[1];
    return Math.abs(dx*(I[1]-D[1])-dy*(I[0]-D[0]))/Math.hypot(dx,dy)-r;};
  for(let it=0;it<200;it++){const m=(lo+hi)/2; if(f(lo)*f(m)<=0) hi=m; else lo=m;}
  const t=lo, D=lerp(Ap,B,t/c),E=lerp(Ap,C,(t*c/b)/b); const d=(P,Q)=>Math.hypot(P[0]-Q[0],P[1]-Q[1]);
  const p1=d(Ap,D),p2=d(Ap,E),p3=d(D,E),ss=(p1+p2+p3)/2; const rin=Math.sqrt(ss*(ss-p1)*(ss-p2)*(ss-p3))/ss;
  // uniqueness of (b,c): b+c=51 and r=6 gives b in {25,26}
  const sols=[]; for(let bb=17.01;bb<34;bb+=0.001){const cc=51-bb; const s2=34,Ar=Math.sqrt(s2*(s2-17)*(s2-bb)*(s2-cc)); if(Math.abs(Ar/s2-6)<2e-3) sols.push(bb.toFixed(1));}
  R[5]=[r.toFixed(9), rin.toFixed(9), d(D,B).toFixed(9), [...new Set(sols)].join(',')].join(' '); }
// old 6
if(false){ const ops=([a,b])=>{const o=[]; if(a%3==0&&a/3>0) o.push([a/3,b+2*a/3]); if((2*a+b)%3==0) o.push([(2*a+b)/3,(a+2*b)/3]); if(b%3==0&&b/3>0) o.push([a+2*b/3,b/3]); return o;};
  const memo=new Map(); function inf(p,stack){const k=p.join(); if(memo.has(k)) return memo.get(k); if(stack.has(k)) return true;
    stack.add(k); let r=false; for(const q of ops(p)) if(inf(q,stack)){r=true;break;} stack.delete(k); memo.set(k,r); return r; }
  let c=0; for(let a=1;a<=50;a++)for(let b=1;b<=50;b++){ memo.clear(); if(inf([a,b],new Set())) c++; } R[6]=c; }
// 7 lawn: brute force on small analog to validate method, then product formula
function lawnCount(n,m){ // n x n minus top-right m x m ; returns [minPaths, #path partitions with min] via per-diagonal matchings
  const cells=[]; for(let x=0;x<n;x++)for(let y=0;y<n;y++) if(!(x>=n-m&&y>=n-m)) cells.push([x,y]);
  const diag=d=>cells.filter(([x,y])=>x+y==d); let tot=1n, matched=0;
  for(let d=0;d<2*n;d++){ const A=diag(d),B=diag(d+1); if(!A.length) continue; // enumerate partial matchings
    let best=-1,cnt=0n; const used=new Set();
    (function rec(i,sz){ if(i==A.length){ if(sz>best){best=sz;cnt=1n;} else if(sz==best) cnt++; return; }
      rec(i+1,sz); const [x,y]=A[i]; for(const q of [[x+1,y],[x,y+1]]){ const k=q.join(); if(B.some(c=>c.join()==k)&&!used.has(k)){used.add(k);rec(i+1,sz+1);used.delete(k);} } })(0,0);
    tot*=cnt; matched+=best; }
  return [cells.length-matched, tot]; }
function lawnBrute(n,m){ // full brute force: number of labelled minimum path covers
  const cells=[]; for(let x=0;x<n;x++)for(let y=0;y<n;y++) if(!(x>=n-m&&y>=n-m)) cells.push(x+','+y);
  const S=new Set(cells); let best=1e9; const res={};
  const lab=new Map();
  // assign successor for each cell (or none), count path covers by #paths
  const succ=new Map(), hasPred=new Set();
  function rec(i){ if(i==cells.length){ const p=cells.length-succ.size; res[p]=(res[p]||0)+1; return; }
    const [x,y]=cells[i].split(',').map(Number); rec(i+1);
    for(const q of [(x+1)+','+y, x+','+(y+1)]) if(S.has(q)&&!hasPred.has(q)){ succ.set(cells[i],q); hasPred.add(q); rec(i+1); succ.delete(cells[i]); hasPred.delete(q);} }
  rec(0); const mn=Math.min(...Object.keys(res).map(Number)); return [mn, BigInt(res[mn])]; }
if(false){ const fact=k=>{let r=1n;for(let i=2n;i<=BigInt(k);i++)r*=i;return r;};
  const s1=lawnCount(4,2), b1=lawnBrute(4,2), s2=lawnCount(4,1), b2=lawnBrute(4,1);
  const [p,t]=lawnCount(12,6); R[7]=`small ${s1}|${b1} ${s2}|${b2}; paths ${p}, labelled ${t*fact(p)} = (12!*6!)^2 ? ${t*fact(p)==(fact(12)*fact(6))**2n}`; }
// 8 : search all sets? use tails DP: maximize n, then minimal x_n (check directly)
{ function ok(xs){ for(let j=1;j<xs.length-1;j++) for(let i=0;i<j;i++) for(let k=j+1;k<xs.length;k++) if(2*(xs[k]-xs[j])>xs[j]-xs[i]) return false; return true; }
  // for given N, max length chain 0..N containing 2000: greedy search over tails by DFS from the end
  // tails T_j = x_n - x_j : constraint (k=n,i=j-1 is binding) T_{j-1} >= 3 T_j for 2<=j<=n-1, T_1=N=x_n
  // longest chain of tails from a to b (a>b, both included, factor>=3 between consecutive): greedy from b upward
  const up=(b,a)=>{let c=1,cur=b; while(cur*3<=a){cur*=3;c++;} if(cur!=a){ c++; } return cur*3>a&&cur!=a&&c>1?(c-1>=1? c-1 : c):c;};
  const chainLen=(b,a)=>{ // max number of elements in chain b=t_m<...<t_1=a with t_{i-1}>=3t_i
    let c=1,cur=b; while(cur*3<=a){cur*=3;c++;} // cur<=a, last element replace by a
    if(c==1&&b!=a) return -1e9; return c; };
  const down=t=>{let c=0;while(t>=1){c++;t=Math.floor(t/3);}return c;}; // longest chain t>=..>=1 with factor 3
  const formula=(T,M)=>{let bn=down(T)+1,bx=T; for(let N=T+1;N<=M;N++){ const t=N-T; const L=chainLen(t,N)+down(t)-1+1; if(L>bn){bn=L;bx=N;} } return [bn,bx];};
  const [bestN,bestX]=formula(2000,30000);
  // brute force small analogue: target T, all sequences from 0 with max element <= 4T
  const brute=T=>{ let bn=0,bx=0; const xs=[0];
    (function rec(){ const n=xs.length, last=xs[n-1]; if(xs.includes(T)&&(n>bn||(n==bn&&last<bx))){bn=n;bx=last;}
      for(let v=last+1;v<=4*T;v++){ xs.push(v); if(ok(xs)) rec(); xs.pop(); } })(); return [bn,bx]; };
  const small=[20,27,40].map(T=>brute(T).join('/')+'='+formula(T,4*T).join('/')).join(' ');
  // verify optimum sequence directly
  const xs=[0,1514,2000,2162,2216,2234,2240,2242,2243];
  R[8]=`maxn ${bestN} minN ${bestX} seqOK ${ok(xs)} small ${small}`; }
// 9 numeric: place triangle with circumradius, search angles
{ const P2=(t)=>[50*Math.cos(t),50*Math.sin(t)]; let out='';
  // A at top (0,50), O origin; B,C angles; condition AP=36 PO=14 OQ=25
  const sol=[]; for(let i=1;i<3000;i++){ const tb=-Math.PI/2+ (i/3000-0.5)*2*Math.PI; }
  // direct construction: A on circle, line AO direction, BC at distance 20 from O perpendicular making angle with AO
  const A=[0,50]; const dir=[0,-1]; const Q=[0,-25]; // AQ=75
  // BC line through Q with AD=60: D foot, angle between AQ and AD: cos=60/75
  const cth=0.8, sth=0.6; // AD direction = rotate dir by th
  const ad=[dir[0]*cth-dir[1]*sth, dir[0]*sth+dir[1]*cth]; const D=[A[0]+60*ad[0],A[1]+60*ad[1]];
  const u=[Q[0]-D[0],Q[1]-D[1]]; const ul=Math.hypot(...u); const e=[u[0]/ul,u[1]/ul];
  // intersect line D + s e with circle r=50
  const bq=D[0]*e[0]+D[1]*e[1], cq=D[0]**2+D[1]**2-2500, disc=Math.sqrt(bq*bq-cq);
  const B=[D[0]+(-bq-disc)*e[0],D[1]+(-bq-disc)*e[1]], C=[D[0]+(-bq+disc)*e[0],D[1]+(-bq+disc)*e[1]];
  const foot=(P,X,Y)=>{const v=[Y[0]-X[0],Y[1]-X[1]],w=[P[0]-X[0],P[1]-X[1]],k=(v[0]*w[0]+v[1]*w[1])/(v[0]**2+v[1]**2);return [X[0]+k*v[0],X[1]+k*v[1]];};
  const E=foot(D,A,B),F=foot(D,A,C); // P = AO ∩ EF (x=0)
  const k=(0-E[0])/(F[0]-E[0]); const Py=E[1]+k*(F[1]-E[1]);
  const dot=(B[0]-A[0])*(C[0]-A[0])+(B[1]-A[1])*(C[1]-A[1]);
  R['9(old version, replaced)']=`AP ${(50-Py).toFixed(9)} EF ${Math.hypot(E[0]-F[0],E[1]-F[1]).toFixed(9)} vs 12sqrt21 ${(12*Math.sqrt(21)).toFixed(9)} acuteA ${dot>0} Dbetween ${(D[0]-B[0])*(D[0]-C[0])<0}`; }
// 9 (revised) AB=16 AC=12 AE=6, AP=3sqrt15/2 -> BC ; scan BC for acute triangles
{ const apOf=a=>{ const c=16,b=12; const x=(c*c-b*b+a*a)/(2*a), y=Math.sqrt(c*c-x*x); const A=[x,y],B=[0,0],C=[a,0];
    const d=2*(A[0]*(B[1]-C[1])+B[0]*(C[1]-A[1])+C[0]*(A[1]-B[1])); const n2=P=>P[0]**2+P[1]**2;
    const O=[(n2(A)*(B[1]-C[1])+n2(B)*(C[1]-A[1])+n2(C)*(A[1]-B[1]))/d,(n2(A)*(C[0]-B[0])+n2(B)*(A[0]-C[0])+n2(C)*(B[0]-A[0]))/d];
    const E=[A[0]+(B[0]-A[0])*6/16,A[1]+(B[1]-A[1])*6/16], F=[A[0]+(C[0]-A[0])*8/12,A[1]+(C[1]-A[1])*8/12]; // AF=96/12 (power of A)
    // intersection of line A->O with line E->F
    const u=[O[0]-A[0],O[1]-A[1]],v=[F[0]-E[0],F[1]-E[1]],w=[E[0]-A[0],E[1]-A[1]]; const den=u[0]*v[1]-u[1]*v[0]; const t=(w[0]*v[1]-w[1]*v[0])/den;
    const acute=a*a<400&&256<a*a+144&&144<a*a+256; return [t*Math.hypot(...u),acute]; };
  const tgt=3*Math.sqrt(15)/2; const hits=[]; for(let a=4.001;a<28;a+=0.001){ const [p,ac]=apOf(a); if(Math.abs(p-tgt)<2e-3) hits.push(a.toFixed(2)+(ac?'acute':'obtuse')); }
  R['9b']=`AP(14)=${apOf(14)[0].toFixed(9)} target ${tgt.toFixed(9)} hits ${[...new Set(hits)].join(',')}`; }
// 10 backtracking count
{ const p=13; const f=Array(p).fill(-1); let c=0;
  function okp(i){ for(let x=0;x<=i;x++) for(let y=0;y<=i;y++){ const r=(x*f[y])%p; if(r>i) continue; if(x!=i&&y!=i&&r!=i) continue; if(f[r]!=(f[x]*f[y])%p) return false; } return true; }
  function rec(i){ if(i==p){c++;return;} for(let v=0;v<p;v++){ f[i]=v; if(okp(i)) rec(i+1); } f[i]=-1; }
  rec(0); R[10]=c; }
// old 11
if(false){ let V=['X','Y1','Y2','Z1','Z2','Z3','W']; const E0=[['X','Y1'],['X','Y2']]; for(const y of['Y1','Y2'])for(const z of['Z1','Z2','Z3'])E0.push([y,z]); for(const z of['Z1','Z2','Z3'])E0.push([z,'W']); E0.push(['W','X']);
  let n=7, sc=[1,0,0,0,0,0,0], E=E0.map(([u,v])=>[V.indexOf(u),V.indexOf(v)]).map(x=>x);
  const sim=[]; for(let k=1;k<=7;k++){ const ns=E.map(([u,v])=>sc[u]+sc[v]); const NE=[]; E.forEach(([u,v],i)=>E.forEach(([w,z],j)=>{ if(v==w) NE.push([i,j]); })); sc=ns; E=NE; sim.push(sc.reduce((a,b)=>a+b,0)); }
  const out=[0,2,6,6], inn=[0,1,3,6]; const A=i=>{const q=Math.floor(i/4),r=i%4; return (r==0?1n:BigInt([1,1,3,6][r]))*6n**BigInt(q);}; // walks of length i ending at X
  const Bw=j=>{const q=Math.floor(j/4),r=j%4; return BigInt([1,2,6,6][r])*6n**BigInt(q);};
  const C=(n,k)=>{let r=1n;for(let i=0;i<k;i++)r=r*BigInt(n-i)/BigInt(i+1);return r;};
  const tot=k=>{let s=0n;for(let i=0;i<=k;i++)s+=C(k,i)*A(i)*Bw(k-i);return s;};
  const form=[1,2,3,4,5,6,7].map(tot).map(String);
  R[11]=`sim ${sim.join(',')} formula ${form.join(',')} k100 ${tot(100)}`; }
// 12 numeric: circle diameter AC=125 from solution; verify reflections and search for uniqueness of k
{ const g=k=>23.4*Math.sqrt(k*k-49)-7*Math.sqrt(k*k-547.56)-20*k, h=k=>23.4*Math.sqrt(k*k-49)+7*Math.sqrt(k*k-547.56)-20*k;
  let roots=[]; for(let k=23.41;k<2000;k+=0.01){ if(g(k)*g(k+0.01)<=0) roots.push('g'+k.toFixed(2)); if(h(k)*h(k+0.01)<=0) roots.push('h'+k.toFixed(2)); }
  const Rr=62.5, pt=t=>[Rr*Math.cos(t),Rr*Math.sin(t)]; const A=pt(Math.PI), C=pt(0);
  // B above with AB=100, D below with AD=120; P on arc AB with PA=75
  const ang=(L)=>Math.PI-2*Math.asin(L/125); // central angle from C? chord from A of length L -> point angle
  const fromA=(L,sgn)=>{const th=2*Math.asin(L/125); return pt(Math.PI - sgn*th);};
  const B=fromA(100,1), D=fromA(120,-1), P=fromA(75,1);
  const refl=(Pp,X,Y)=>{const v=[Y[0]-X[0],Y[1]-X[1]],w=[Pp[0]-X[0],Pp[1]-X[1]],k=(v[0]*w[0]+v[1]*w[1])/(v[0]**2+v[1]**2);const F=[X[0]+k*v[0],X[1]+k*v[1]];return [2*F[0]-Pp[0],2*F[1]-Pp[1]];};
  const P1=refl(P,A,B),P2=refl(P,B,C),P3=refl(P,C,D),P4=refl(P,D,A); const d=(X,Y)=>Math.hypot(X[0]-Y[0],X[1]-Y[1]);
  const area=Math.abs([A,B,C,D].reduce((s,X,i,a)=>{const Y=a[(i+1)%4];return s+X[0]*Y[1]-X[1]*Y[0];},0))/2;
  R[12]=`roots ${roots.join(',')} lens ${[d(P1,P2),d(P2,P3),d(P3,P4),d(P4,P1)].map(x=>x.toFixed(6)).join(',')} area ${area.toFixed(6)}`; }
console.log('done');
