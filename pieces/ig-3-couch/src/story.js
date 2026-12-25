// ---------- fifteen seconds, spoken straight to the viewer ----------
const DUR=15,CHW=[.25,.85,1.45],SW=6,FACE=8,CNT=[10,10.75,11.5],UP=12.25;
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const skeys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],sm(t,a[0],b[0]))};
const storm=t=>.3,dawn=t=>0,A1=0,STOP=1;
