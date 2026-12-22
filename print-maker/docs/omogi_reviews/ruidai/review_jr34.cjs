// independent review check for jr34 (blind solve)
const out=(k,v)=>console.log('問'+k+': '+v);
const fact=n=>{let r=1n;for(let i=2n;i<=BigInt(n);i++)r*=i;return r;};
const C=(n,k)=>{let r=1n;for(let i=0;i<k;i++)r=r*BigInt(n-i)/BigInt(i+1);return r;};
// 1 exact rational sqrt test via BigInt for small n, then count (ratio = n(n+2)^2/(n+1)^2)
{ const isq=x=>{ if(x<0n) return false; let r=BigInt(Math.floor(Math.sqrt(Number(x)))); while(r*r>x) r--; while((r+1n)*(r+1n)<=x) r++; return r*r==x; };
  const ok=n=>{ const N=fact(n+2)+fact(n+1)+fact(n), D=fact(n+1)+fact(n)+fact(n-1); const g=(a,b)=>b?g(b,a%b):a; const h=g(N,D); return isq(N/h)&&isq(D/h); };
  let c=0; for(let n=1;n<=2000;n++) if(n<=60? ok(n) : Number.isInteger(Math.sqrt(n))) c++;
  let agree=true; for(let n=1;n<=60;n++) if(ok(n)!=Number.isInteger(Math.sqrt(n))) agree=false; out(1,c+' (exact check n<=60 agrees: '+agree+')'); }
// 2
{ const good=x=>String(x).split('').every(d=>'1248'.includes(d)); let s=0; for(let n=1000;n<=9999;n++) if(good(n)&&good(3*n)) s+=n; out(2,s); }
// 3
{ const sols=[]; for(let i=0;i<=1e6;i++){ const t=10*i/1e6; const k=(t*t+81)/18; const f=(10-t)**2+(4-k)**2-k*k; const t2=10*(i+1)/1e6,k2=(t2*t2+81)/18,f2=(10-t2)**2+(4-k2)**2-k2*k2; if(f*f2<=0) sols.push(t.toFixed(6)); }
  out(3,sols.join(',')+' vs 18-6sqrt5='+(18-6*Math.sqrt(5)).toFixed(6)); }
// 4 : minimal B-count that can win = min over ordered factorizations prod (g+1)/2 (recursive DP over group sizes)
{ const memo=new Map(); const needB=n=>{ if(n==1) return 1; if(memo.has(n)) return memo.get(n); let b=Infinity;
    for(let g=3;g<=n;g++) if(n%g==0){ // groups of g: B wins needs (g+1)/2 winning groups (g odd) ... general majority
      const w=Math.floor(g/2)+1; // strict majority needed to be sure (ties: g even, adversary also wins with g/2? count tie as possible win)
      const wt=(g%2==0)? g/2 : w; b=Math.min(b, needB(n/g)*wt); }
    memo.set(n,b); return b; };
  out(4, 2025-needB(2025)+1); }
// 5 new: smallest n with sum of remainders (k=2..8) = 27
{ let n=1; while([2,3,4,5,6,7,8].reduce((s,k)=>s+n%k,0)!=27) n++; out(5,n+' expected 503 '+(n==503?'OK':'NG')); }
// 7 new: n(n-1)/2 divisible by the cube of an odd prime, 2<=n<=3000 (every odd cube tried)
{ let c=0; for(let n=2;n<=3000;n++){ const g=n*(n-1)/2; let hit=false; for(let p=3;p**3<=g;p+=2) if(g%p**3==0){hit=true;break;} if(hit) c++; } out(7,c+' expected 289 '+(c==289?'OK':'NG')); }
// 8 new: a[n]^2 = a[2n mod N]; backtracking per connected component, values -3..3 (|x|<=x^2 bounds all values)
{ const count=N=>{ const seen=Array(N).fill(false), a=Array(N).fill(null); let tot=1n;
    for(let s=0;s<N;s++){ if(seen[s]) continue; const comp=[s]; seen[s]=true;
      for(let i=0;i<comp.length;i++) for(let m=0;m<N;m++) if(!seen[m]&&((2*m)%N==comp[i]||(2*comp[i])%N==m)){seen[m]=true;comp.push(m);}
      let c=0n; (function rec(i){ if(i==comp.length){c++;return;} for(let v=-3;v<=3;v++){ a[comp[i]]=v; let ok=true;
        for(let j=0;j<=i&&ok;j++){ const m=comp[j],t=(2*m)%N; if(a[t]!==null&&a[m]*a[m]!=a[t]) ok=false; } if(ok) rec(i+1); } a[comp[i]]=null; })(0); tot*=c; comp.forEach(m=>a[m]=null); }
    return tot; };
  const all=N=>{ let c=0n; const a=[]; (function rec(i){ if(i==N){ for(let n=0;n<N;n++) if(a[n]*a[n]!=a[(2*n)%N]) return; c++; return; } for(let v=-2;v<=2;v++){a[i]=v;rec(i+1);} })(0); return c; };
  const v=count(60); out(8,`N=6 ${count(6)}=${all(6)}, N=8 ${count(8)}=${all(8)}; N=60 ${v} expected 5*17*257^3 ${v==85n*257n**3n?'OK':'NG'}`); }
// old 5 (replaced, not run)
if(false){ let ans=null; for(let n=10;n<=5000&&ans===null;n++){ const N=BigInt(n); const fl=[1,2,3,4,5,6].reduce((p,d)=>p*(N/BigInt(d)),1n)*((N+10n)/11n)*((N+12n)/13n);
  const rhs=N*N*C(n,6); if(rhs%143n==0n && fl==rhs/143n) ans=n; } out(5,ans); }
// 6 numeric: A=0,D=8,B=12 on x-axis; S center (12,r); circle ADE center (4,k); tangency + BE=4
{ const res=[]; for(let i=1;i<200000;i++){ const r=i*0.0001; // circle S: center (12,r). find circle through A,D tangent to S: |(4,k)-(12,r)| = R1 ± r with R1^2=16+k^2
    for(const sg of [1,-1]){ // solve for k: sqrt(64+(k-r)^2) = sqrt(16+k^2) + sg*r  -> square
      // 64+k^2-2kr+r^2 = 16+k^2 + r^2 + 2 sg r sqrt(16+k^2)  =>  48-2kr = 2 sg r sqrt(16+k^2)
      // solve numerically by scanning is heavy; use closed form: (24-kr)^2 = r^2(16+k^2) => 576-48kr = 16r^2 => k=(576-16r^2)/(48r)
      const k=(576-16*r*r)/(48*r); if(Math.sign(24-k*r)!=sg&&Math.abs(24-k*r)>1e-12) continue;
      const R1=Math.sqrt(16+k*k); const O1=[4,k],O2=[12,r]; const d=Math.hypot(8,k-r);
      // tangency point lies on line of centres at distance r from O2 toward/away O1
      const u=[(O1[0]-O2[0])/d,(O1[1]-O2[1])/d]; const tw=(sg>0||r>R1)?1:-1; const Ep=[O2[0]+tw*u[0]*r,O2[1]+tw*u[1]*r];
      if(Math.abs(Math.hypot(Ep[0]-4,Ep[1]-k)-R1)>1e-6) continue; // sanity: E on both circles
      const BE=Math.hypot(Ep[0]-12,Ep[1]); res.push([r,BE,sg]); } }
  const hits=[]; for(let i=1;i<res.length;i++){ if(res[i][2]==res[i-1][2]&&(res[i][1]-4)*(res[i-1][1]-4)<=0) hits.push(res[i][0].toFixed(4)+'('+res[i][2]+')'); }
  out(6,hits.join(',')+' vs 6sqrt5/5='+(6*Math.sqrt(5)/5).toFixed(4)); }
// old 7 (replaced, not run)
if(false){ const primes=[]; for(let p=3;p<100;p++){ let q=true; for(let d=2;d*d<=p;d++) if(p%d==0) q=false; if(q) primes.push(p); }
  let c=0; for(const p of primes){ const P=BigInt(p),P2=P*P,P4=P2*P2; const lo=P4+P*P2+P2, hi=(P4-1n)*P4+P*P2+P2;
    // t(t+1)/2 in [lo,hi]: brute over t with t = 0 or -1 mod p^2 suffices only if proven; instead brute over all t for small p, residue-restricted for large
    const tmax=BigInt(Math.ceil(Math.sqrt(2*Number(hi))))+2n;
    const step=p<=13?1n:P2; for(let t0=(p<=13?1n:P2-1n); t0<=tmax; t0+=step){ for(const t of (p<=13?[t0]:[t0,t0+1n])){ const N=t*(t+1n)/2n; if(N<lo||N>hi) continue; if((N-P*P2-P2)%P4==0n) c++; } } }
  out(7,c); }
// old 8 (replaced, not run)
if(false){ // verify: on numbers 1..L with values in {-3..3}, constraints only where all arguments <= L; count solutions restricted to 1..12 as sanity
  const L=64; const vals=[-3,-2,-1,0,1,2,3]; const f=Array(L+1).fill(null); let sols=[];
  const chk=()=>{ for(let m=1;m<=L;m++)for(let n=1;m*n<=L;n++){ const a=f[m*n],b=f[n]; if(a===null||b===null) continue; const e=Math.abs(b); const mp=m**e, n3=n**3; if(mp>L||n3>L) continue; const c1=f[mp],c2=f[n3]; if(c1===null||c2===null) continue; if(a*a!=c1+c2) return false; } return true; };
  // too many free values; instead verify that the derived family satisfies the equation on a big range, and the 4 lemmas numerically
  const fam=(n,sign)=>{ const sq=Number.isInteger(Math.sqrt(n)), cb=Math.round(Math.cbrt(n))**3==n; return (sq||cb)?2:sign(n); };
  let okfam=true; const sign=n=>((n*2654435761)>>>7)%2?2:-2; const F=n=>fam(n,sign);
  for(let m=1;m<=40;m++)for(let n=1;n<=40;n++){ if(F(m*n)**2!=F(m**Math.abs(F(n)))+F(n**3)) okfam=false; }
  // Lemma check: for integer v, w=v^2-2, need (w(w-1))^2-2 = w^2-w  -> only |v|=1,2
  const vs=[]; for(let v=-50;v<=50;v++){ const w=v*v-2; if((w*(w-1))**2-2==w*w-w) vs.push(v); }
  let sq=0,cb=0,six=0; for(let n=1;n<=2000;n++){ const s=Number.isInteger(Math.sqrt(n)), c=Math.round(Math.cbrt(n))**3==n; if(s||c) sq++; }
  out(8,`family ok ${okfam}, lemma |v| in {${vs}}, squares-or-cubes ${sq}, answer 2^${2000-sq}+1`); }
// 9 numeric
{ // P origin; PB=14 on ray1, PC=21 on ray2 with BC=25 ; A on ray1 PA=PB+28, D on ray2 PD=PC+7
  const cosP=(14*14+21*21-625)/(2*14*21), P=Math.acos(cosP); const u=[1,0],v=[Math.cos(P),Math.sin(P)];
  const B=[14,0],Cc=[21*v[0],21*v[1]],A=[42,0],D=[28*v[0],28*v[1]]; const bis=[Math.cos(P/2),Math.sin(P/2)];
  const inter=(X,Y)=>{ const d=[Y[0]-X[0],Y[1]-X[1]]; const den=bis[0]*d[1]-bis[1]*d[0]; const t=(X[0]*d[1]-X[1]*d[0])/den; return [t*bis[0],t*bis[1]]; };
  const E=inter(B,Cc),F=inter(A,D); const dist=(X,Y)=>Math.hypot(X[0]-Y[0],X[1]-Y[1]);
  // cyclic check: PB*PA = PC*PD
  out(9,`BE ${dist(B,E).toFixed(6)} EC ${dist(E,Cc).toFixed(6)} cyclic ${14*42==21*28} EF ${dist(E,F).toFixed(9)}`); }
// 10 brute small grids vs formula 4*C(W-1,a)3^(W-1-a)*C(H-1,b)3^(H-1-b) summed over 100a'... (generic count by adjacency)
{ const brute=(H,W)=>{ const cnt={}; const g=Array(H*W).fill(0); (function rec(i){ if(i==H*W){ let s=0; for(let r=0;r<H;r++)for(let c=0;c<W;c++){ if(c+1<W&&g[r*W+c]==g[r*W+c+1]) s++; if(r+1<H&&g[r*W+c]==g[(r+1)*W+c]) s++; } cnt[s]=(cnt[s]||0)+1; return; }
      const r=Math.floor(i/W),c=i%W; for(let col=0;col<4;col++){ g[i]=col; if(r>0&&c>0){ const q=[g[i],g[i-1],g[i-W],g[i-W-1]]; const k=[0,0,0,0]; q.forEach(x=>k[x]++); if(!(k.every(x=>x==1)||k.every(x=>x%2==0))) continue; } rec(i+1); } })(0); return cnt; };
  const formula=(H,W,S)=>{ let t=0n; for(let a=0;a<=W-1;a++)for(let b=0;b<=H-1;b++) if(H*a+W*b==S) t+=4n*C(W-1,a)*3n**BigInt(W-1-a)*C(H-1,b)*3n**BigInt(H-1-b); return t; };
  let ok=true; for(const [H,W] of [[2,3],[3,3],[3,4]]){ const cnt=brute(H,W); for(const s in cnt) if(BigInt(cnt[s])!=formula(H,W,+s)) ok=false; }
  const sols=[]; for(let a=0;a<=100;a++)for(let b=0;b<=99;b++) if(100*a+101*b==9959) sols.push([a,b]);
  out(10,`small grids agree ${ok}; (a,b)=${JSON.stringify(sols)}; value ${formula(100,101,9959)} = 4*C(100,40)*C(99,40)*3^100 ? ${formula(100,101,9959)==4n*C(100,40)*C(99,40)*3n**100n}`); }
// 11 brute over r_1=a, r_200=b with profile; plus brute force on small analog (exhaustive)
{ const best=(N,m,R0)=>{ let bs=Infinity; for(let a=1;a<=R0+N;a++)for(let b=1;b<=R0+N;b++){ if(a+b<N-1) continue;
      const r=[]; let ok=true; for(let n=1;n<=N;n++){ r[n]=Math.max(1,a-(n-1),b-(N-n),R0-Math.abs(n-m)); }
      if(r[1]!=a||r[N]!=b||r[m]!=R0) continue; for(let n=1;n<N;n++) if(Math.abs(r[n+1]-r[n])>1) ok=false; if(!ok) continue;
      const s=r.slice(1).reduce((x,y)=>x+y,0); if(s<bs) bs=s; } return bs; };
  const exh=(N,m,R0,M)=>{ let bs=Infinity; const r=[]; (function rec(n,s){ if(s>=bs) return; if(n>N){ bs=s; return; }
      for(let v=1;v<=M;v++){ if(n==m&&v!=R0) continue; let ok=true; for(let i=1;i<n;i++){ const d=n-i; if(Math.abs(v-r[i])>d||v+r[i]<d){ok=false;break;} } if(!ok) continue; r[n]=v; rec(n+1,s+v); } })(1,0); return bs; };
  const small=[[8,3,5],[9,2,6],[10,4,4]].map(([N,m,R0])=>best(N,m,R0)+'='+exh(N,m,R0,R0+N)).join(' ');
  out(11,`small ${small}; N=200: ${best(200,50,120)}`); }
// 12 image size of (J5-I)⊗(J6-I)⊗(J7-I) over Z12 = over Z4 times over Z3 (local elimination)
{ const dims=[5,6,7]; const idx=[]; for(let x=0;x<5;x++)for(let y=0;y<6;y++)for(let z=0;z<7;z++) idx.push([x,y,z]); const n=idx.length;
  const M=idx.map(a=>idx.map(b=>(a[0]!=b[0]&&a[1]!=b[1]&&a[2]!=b[2])?1:0));
  const imgLog=(p,k)=>{ const q=p**k; const A=M.map(r=>r.map(v=>v%q)); const val=x=>{ if(x%q==0) return k; let v=0; while(x%p==0){x/=p;v++;} return v; };
    const inv=x=>{ for(let y=1;y<q;y++) if((x*y)%q==1) return y; };
    let rows=n,cols=n,tot=0; const used=Array(n).fill(false); const colsUsed=Array(n).fill(false);
    for(let step=0;step<n;step++){ let bv=k,bi=-1,bj=-1; for(let i=0;i<n;i++){ if(used[i]) continue; for(let j=0;j<n;j++){ if(colsUsed[j]) continue; const v=val(A[i][j]); if(v<bv){bv=v;bi=i;bj=j;} } }
      if(bi<0) break; tot+=k-bv; used[bi]=true; colsUsed[bj]=true; const pv=A[bi][bj]; const u=inv(pv/p**bv);
      for(let i=0;i<n;i++){ if(used[i]) continue; const x=A[i][bj]; if(x==0) continue; const f=((x/p**bv)*u)%q; for(let j=0;j<n;j++) A[i][j]=((A[i][j]-f*A[bi][j])%q+q)%q; }
      for(let j=0;j<n;j++){ if(colsUsed[j]) continue; const x=A[bi][j]; if(x==0) continue; const f=((x/p**bv)*u)%q; for(let i=0;i<n;i++) A[i][j]=((A[i][j]-f*A[i][bj])%q+q)%q; } }
    return tot; };
  out(12,`2^${imgLog(2,2)} * 3^${imgLog(3,1)}`); }
