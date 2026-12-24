// jjr25 問10（差し替え）: 円錐に入る3個の球
{ const r=10*(9-4*Math.sqrt(3))/11, d=2*r/Math.sqrt(3); if(Math.abs((60-12*d-5*r)/13-r)>1e-9 || Math.abs(d*Math.sqrt(3)-2*r)>1e-9 || !(d>0 && r>0 && r<6)){ console.log('NG 問10'); process.exit(1); } console.log('OK 問10'); }
