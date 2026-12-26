// ---------- story: the last light, given away, comes back as a hundred ----------
const DUR=33,PASS=[2.75,3.35,3.85,4.25,4.6,4.9,5.15,5.4,5.6,5.78,5.94,6.1,6.24,6.36],GIVEN=12.45,FALL=18.55,RUSH=23,DAY=28.9;
const skeys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],sm(t,a[0],b[0]))};
const py=x=>-.26*x+16*Math.sin(x*.0042);
const HUG=(t,o={})=>P({hy:52,lean:.34,hl:[46,14],hr:[56,30],fl:[-52,0],fr:[34,0],mood:'happy',tilt:.12,...o});
const LIE=(t,o={})=>P({hy:16,lean:1.42,hl:[50,8],hr:[64,14],fl:[-96,2],fr:[-84,8],mood:'shut',tilt:.1,...o});
const trudge=(t,k,o={})=>{const w=walk(t*k);return P({...w,lean:.3,hl:[30,30],hr:[42,30],tilt:.12,mood:'focus',...o})};
