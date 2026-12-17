var uc="171";var zd=0,Ch=1,Hd=2;var Ih=1,fc=2,ui=3,qn=0,Zt=1,Dn=2,ki=0,vs=1,Ph=2,Lh=3,Dh=4,Gd=5,Qi=100,Vd=101,Wd=102,Xd=103,$d=104,qd=200,Yd=201,Kd=202,Zd=203,Uo=204,Oo=205,Jd=206,jd=207,Qd=208,ep=209,tp=210,np=211,ip=212,sp=213,rp=214,dc=0,pc=1,mc=2,Ms=3,gc=4,yc=5,xc=6,_c=7,kh=0,ap=1,op=2,Ni=0,cp=1,lp=2,hp=3,up=4,fp=5,dp=6,pp=7,vh="attached",mp="detached",Nh=300,Ls=301,Ds=302,vc=303,Mc=304,Ua=306,si=1e3,ni=1001,lr=1002,Nt=1003,bc=1004;var ks=1005;var an=1006,Tr=1007;var Kn=1008;var fi=1009,Uh=1010,Oh=1011,Er=1012,Sc=1013,is=1014,kn=1015,wr=1016,Tc=1017,Ec=1018,Ns=1020,Fh=35902,Bh=1021,zh=1022,un=1023,Hh=1024,Gh=1025,_s=1026,bs=1027,wc=1028,Ac=1029,Vh=1030,Rc=1031;var Cc=1033,Oa=33776,Fa=33777,Ba=33778,za=33779,Ic=35840,Pc=35841,Lc=35842,Dc=35843,kc=36196,Nc=37492,Uc=37496,Oc=37808,Fc=37809,Bc=37810,zc=37811,Hc=37812,Gc=37813,Vc=37814,Wc=37815,Xc=37816,$c=37817,qc=37818,Yc=37819,Kc=37820,Zc=37821,Ha=36492,Jc=36494,jc=36495,Wh=36283,Qc=36284,el=36285,tl=36286,gp=2200,yp=2201,xp=2202,Ss=2300,Ts=2301,No=2302,ys=2400,xs=2401,ra=2402,nl=2500,_p=2501,Xh=0,Ga=1,Ar=2,vp=3200,Mp=3201;var il=0,bp=1,Ui="",bt="srgb",Kt="srgb-linear",aa="linear",ft="srgb";var gs=7680;var Mh=519,Sp=512,Tp=513,Ep=514,$h=515,wp=516,Ap=517,Rp=518,Cp=519,Fo=35044;var qh="300 es",ii=2e3,oa=2001,ri=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},en=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ed=1234567,ta=Math.PI/180,Es=180/Math.PI;function $n(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(en[i&255]+en[i>>8&255]+en[i>>16&255]+en[i>>24&255]+"-"+en[e&255]+en[e>>8&255]+"-"+en[e>>16&15|64]+en[e>>24&255]+"-"+en[t&63|128]+en[t>>8&255]+"-"+en[t>>16&255]+en[t>>24&255]+en[n&255]+en[n>>8&255]+en[n>>16&255]+en[n>>24&255]).toLowerCase()}function Ye(i,e,t){return Math.max(e,Math.min(t,i))}function Yh(i,e){return(i%e+e)%e}function jg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Qg(i,e,t){return i!==e?(t-i)/(e-i):0}function na(i,e,t){return(1-t)*i+t*e}function e0(i,e,t,n){return na(i,e,1-Math.exp(-t*n))}function t0(i,e=1){return e-Math.abs(Yh(i,e*2)-e)}function n0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function i0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function s0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function r0(i,e){return i+Math.random()*(e-i)}function a0(i){return i*(.5-Math.random())}function o0(i){i!==void 0&&(ed=i);let e=ed+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function c0(i){return i*ta}function l0(i){return i*Es}function h0(i){return(i&i-1)===0&&i!==0}function u0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function f0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function d0(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),f=a((e-n)/2),d=r((n-e)/2),y=a((n-e)/2);switch(s){case"XYX":i.set(o*h,c*u,c*f,o*l);break;case"YZY":i.set(c*f,o*h,c*u,o*l);break;case"ZXZ":i.set(c*u,c*f,o*h,o*l);break;case"XZX":i.set(o*h,c*y,c*d,o*l);break;case"YXY":i.set(c*d,o*h,c*y,o*l);break;case"ZYZ":i.set(c*y,c*d,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Xn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ut(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Kh={DEG2RAD:ta,RAD2DEG:Es,generateUUID:$n,clamp:Ye,euclideanModulo:Yh,mapLinear:jg,inverseLerp:Qg,lerp:na,damp:e0,pingpong:t0,smoothstep:n0,smootherstep:i0,randInt:s0,randFloat:r0,randFloatSpread:a0,seededRandom:o0,degToRad:c0,radToDeg:l0,isPowerOfTwo:h0,ceilPowerOfTwo:u0,floorPowerOfTwo:f0,setQuaternionFromProperEuler:d0,normalize:ut,denormalize:Xn},ge=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ye(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Xe=class i{constructor(e,t,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],y=n[8],g=s[0],m=s[3],p=s[6],M=s[1],S=s[4],_=s[7],R=s[2],A=s[5],P=s[8];return r[0]=a*g+o*M+c*R,r[3]=a*m+o*S+c*A,r[6]=a*p+o*_+c*P,r[1]=l*g+h*M+u*R,r[4]=l*m+h*S+u*A,r[7]=l*p+h*_+u*P,r[2]=f*g+d*M+y*R,r[5]=f*m+d*S+y*A,r[8]=f*p+d*_+y*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,f=o*c-h*r,d=l*r-a*c,y=t*u+n*f+s*d;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/y;return e[0]=u*g,e[1]=(s*l-h*n)*g,e[2]=(o*n-s*a)*g,e[3]=f*g,e[4]=(h*t-s*c)*g,e[5]=(s*r-o*t)*g,e[6]=d*g,e[7]=(n*c-l*t)*g,e[8]=(a*t-n*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply($l.makeScale(e,t)),this}rotate(e){return this.premultiply($l.makeRotation(-e)),this}translate(e,t){return this.premultiply($l.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},$l=new Xe;function Zh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function hr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ip(){let i=hr("canvas");return i.style.display="block",i}var td={};function Us(i){i in td||(td[i]=!0,console.warn(i))}function Pp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Lp(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Dp(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var nd=new Xe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),id=new Xe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function p0(){let i={enabled:!0,workingColorSpace:Kt,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ft&&(s.r=Ri(s.r),s.g=Ri(s.g),s.b=Ri(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ft&&(s.r=cr(s.r),s.g=cr(s.g),s.b=cr(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ui?aa:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Kt]:{primaries:e,whitePoint:n,transfer:aa,toXYZ:nd,fromXYZ:id,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:bt},outputColorSpaceConfig:{drawingBufferColorSpace:bt}},[bt]:{primaries:e,whitePoint:n,transfer:ft,toXYZ:nd,fromXYZ:id,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:bt}}}),i}var Qe=p0();function Ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function cr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ks,Bo=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Ks===void 0&&(Ks=hr("canvas")),Ks.width=e.width,Ks.height=e.height;let n=Ks.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Ks}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=hr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ri(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ri(t[n]/255)*255):t[n]=Ri(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},m0=0,ca=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:m0++}),this.uuid=$n(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ql(s[a].image)):r.push(ql(s[a]))}else r=ql(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function ql(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Bo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var g0=0,Ut=class i extends ri{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ni,s=ni,r=an,a=Kn,o=un,c=fi,l=i.DEFAULT_ANISOTROPY,h=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:g0++}),this.uuid=$n(),this.name="",this.source=new ca(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ge(0,0),this.repeat=new ge(1,1),this.center=new ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Nh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case si:e.x=e.x-Math.floor(e.x);break;case ni:e.x=e.x<0?0:1;break;case lr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case si:e.y=e.y-Math.floor(e.y);break;case ni:e.y=e.y<0?0:1;break;case lr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ut.DEFAULT_IMAGE=null;Ut.DEFAULT_MAPPING=Nh;Ut.DEFAULT_ANISOTROPY=1;var at=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],y=c[9],g=c[2],m=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(y-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(y+m)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(l+1)/2,_=(d+1)/2,R=(p+1)/2,A=(h+f)/4,P=(u+g)/4,D=(y+m)/4;return S>_&&S>R?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=A/n,r=P/n):_>R?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=A/s,r=D/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=P/r,s=D/r),this.set(n,s,r,t),this}let M=Math.sqrt((m-y)*(m-y)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(m-y)/M,this.y=(u-g)/M,this.z=(f-h)/M,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this.w=Ye(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this.w=Ye(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},zo=class extends ri{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new at(0,0,e,t),this.scissorTest=!1,this.viewport=new at(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:an,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Ut(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new ca(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ai=class extends zo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},la=class extends Ut{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ho=class extends Ut{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Yt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],d=r[a+1],y=r[a+2],g=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=d,e[t+2]=y,e[t+3]=g;return}if(u!==g||c!==f||l!==d||h!==y){let m=1-o,p=c*f+l*d+h*y+u*g,M=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){let R=Math.sqrt(S),A=Math.atan2(R,p*M);m=Math.sin(m*A)/R,o=Math.sin(o*A)/R}let _=o*M;if(c=c*m+f*_,l=l*m+d*_,h=h*m+y*_,u=u*m+g*_,m===1-o){let R=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=R,l*=R,h*=R,u*=R}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],f=r[a+1],d=r[a+2],y=r[a+3];return e[t]=o*y+h*u+c*d-l*f,e[t+1]=c*y+h*f+l*u-o*d,e[t+2]=l*y+h*d+o*f-c*u,e[t+3]=h*y-o*u-c*f-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),f=c(n/2),d=c(s/2),y=c(r/2);switch(a){case"XYZ":this._x=f*h*u+l*d*y,this._y=l*d*u-f*h*y,this._z=l*h*y+f*d*u,this._w=l*h*u-f*d*y;break;case"YXZ":this._x=f*h*u+l*d*y,this._y=l*d*u-f*h*y,this._z=l*h*y-f*d*u,this._w=l*h*u+f*d*y;break;case"ZXY":this._x=f*h*u-l*d*y,this._y=l*d*u+f*h*y,this._z=l*h*y+f*d*u,this._w=l*h*u-f*d*y;break;case"ZYX":this._x=f*h*u-l*d*y,this._y=l*d*u+f*h*y,this._z=l*h*y-f*d*u,this._w=l*h*u+f*d*y;break;case"YZX":this._x=f*h*u+l*d*y,this._y=l*d*u+f*h*y,this._z=l*h*y-f*d*u,this._w=l*h*u-f*d*y;break;case"XZY":this._x=f*h*u-l*d*y,this._y=l*d*u-f*h*y,this._z=l*h*y+f*d*u,this._w=l*h*u+f*d*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ye(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let d=1-t;return this._w=d*a+t*this._w,this._x=d*n+t*this._x,this._y=d*s+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-t)*h)/l,f=Math.sin(t*h)/l;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Yl.copy(this).projectOnVector(e),this.sub(Yl)}reflect(e){return this.sub(Yl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ye(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Yl=new L,sd=new Yt,Ot=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Gn):Gn.fromBufferAttribute(r,a),Gn.applyMatrix4(e.matrixWorld),this.expandByPoint(Gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),lo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),lo.copy(n.boundingBox)),lo.applyMatrix4(e.matrixWorld),this.union(lo)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Gn),Gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qr),ho.subVectors(this.max,qr),Zs.subVectors(e.a,qr),Js.subVectors(e.b,qr),js.subVectors(e.c,qr),$i.subVectors(Js,Zs),qi.subVectors(js,Js),fs.subVectors(Zs,js);let t=[0,-$i.z,$i.y,0,-qi.z,qi.y,0,-fs.z,fs.y,$i.z,0,-$i.x,qi.z,0,-qi.x,fs.z,0,-fs.x,-$i.y,$i.x,0,-qi.y,qi.x,0,-fs.y,fs.x,0];return!Kl(t,Zs,Js,js,ho)||(t=[1,0,0,0,1,0,0,0,1],!Kl(t,Zs,Js,js,ho))?!1:(uo.crossVectors($i,qi),t=[uo.x,uo.y,uo.z],Kl(t,Zs,Js,js,ho))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Mi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Mi=[new L,new L,new L,new L,new L,new L,new L,new L],Gn=new L,lo=new Ot,Zs=new L,Js=new L,js=new L,$i=new L,qi=new L,fs=new L,qr=new L,ho=new L,uo=new L,ds=new L;function Kl(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ds.fromArray(i,r);let o=s.x*Math.abs(ds.x)+s.y*Math.abs(ds.y)+s.z*Math.abs(ds.z),c=e.dot(ds),l=t.dot(ds),h=n.dot(ds);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var y0=new Ot,Yr=new L,Zl=new L,pn=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):y0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Yr.subVectors(e,this.center);let t=Yr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Yr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Zl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Yr.copy(e.center).add(Zl)),this.expandByPoint(Yr.copy(e.center).sub(Zl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},bi=new L,Jl=new L,fo=new L,Yi=new L,jl=new L,po=new L,Ql=new L,es=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,bi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=bi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(bi.copy(this.origin).addScaledVector(this.direction,t),bi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Jl.copy(e).add(t).multiplyScalar(.5),fo.copy(t).sub(e).normalize(),Yi.copy(this.origin).sub(Jl);let r=e.distanceTo(t)*.5,a=-this.direction.dot(fo),o=Yi.dot(this.direction),c=-Yi.dot(fo),l=Yi.lengthSq(),h=Math.abs(1-a*a),u,f,d,y;if(h>0)if(u=a*c-o,f=a*o-c,y=r*h,u>=0)if(f>=-y)if(f<=y){let g=1/h;u*=g,f*=g,d=u*(u+a*f+2*o)+f*(a*u+f+2*c)+l}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;else f<=-y?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=y?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Jl).addScaledVector(fo,f),d}intersectSphere(e,t){bi.subVectors(e.center,this.origin);let n=bi.dot(this.direction),s=bi.dot(bi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,bi)!==null}intersectTriangle(e,t,n,s,r){jl.subVectors(t,e),po.subVectors(n,e),Ql.crossVectors(jl,po);let a=this.direction.dot(Ql),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Yi.subVectors(this.origin,e);let c=o*this.direction.dot(po.crossVectors(Yi,po));if(c<0)return null;let l=o*this.direction.dot(jl.cross(Yi));if(l<0||c+l>a)return null;let h=-o*Yi.dot(Ql);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Fe=class i{constructor(e,t,n,s,r,a,o,c,l,h,u,f,d,y,g,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,u,f,d,y,g,m)}set(e,t,n,s,r,a,o,c,l,h,u,f,d,y,g,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=y,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Qs.setFromMatrixColumn(e,0).length(),r=1/Qs.setFromMatrixColumn(e,1).length(),a=1/Qs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,y=o*h,g=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=d+y*l,t[5]=f-g*l,t[9]=-o*c,t[2]=g-f*l,t[6]=y+d*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*h,d=c*u,y=l*h,g=l*u;t[0]=f+g*o,t[4]=y*o-d,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-y,t[6]=g+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*h,d=c*u,y=l*h,g=l*u;t[0]=f-g*o,t[4]=-a*u,t[8]=y+d*o,t[1]=d+y*o,t[5]=a*h,t[9]=g-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*h,d=a*u,y=o*h,g=o*u;t[0]=c*h,t[4]=y*l-d,t[8]=f*l+g,t[1]=c*u,t[5]=g*l+f,t[9]=d*l-y,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,d=a*l,y=o*c,g=o*l;t[0]=c*h,t[4]=g-f*u,t[8]=y*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=d*u+y,t[10]=f-g*u}else if(e.order==="XZY"){let f=a*c,d=a*l,y=o*c,g=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=f*u+g,t[5]=a*h,t[9]=d*u-y,t[2]=y*u-d,t[6]=o*h,t[10]=g*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(x0,e,_0)}lookAt(e,t,n){let s=this.elements;return _n.subVectors(e,t),_n.lengthSq()===0&&(_n.z=1),_n.normalize(),Ki.crossVectors(n,_n),Ki.lengthSq()===0&&(Math.abs(n.z)===1?_n.x+=1e-4:_n.z+=1e-4,_n.normalize(),Ki.crossVectors(n,_n)),Ki.normalize(),mo.crossVectors(_n,Ki),s[0]=Ki.x,s[4]=mo.x,s[8]=_n.x,s[1]=Ki.y,s[5]=mo.y,s[9]=_n.y,s[2]=Ki.z,s[6]=mo.z,s[10]=_n.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],y=n[2],g=n[6],m=n[10],p=n[14],M=n[3],S=n[7],_=n[11],R=n[15],A=s[0],P=s[4],D=s[8],T=s[12],b=s[1],k=s[5],F=s[9],U=s[13],O=s[2],J=s[6],Y=s[10],ee=s[14],V=s[3],ce=s[7],ie=s[11],j=s[15];return r[0]=a*A+o*b+c*O+l*V,r[4]=a*P+o*k+c*J+l*ce,r[8]=a*D+o*F+c*Y+l*ie,r[12]=a*T+o*U+c*ee+l*j,r[1]=h*A+u*b+f*O+d*V,r[5]=h*P+u*k+f*J+d*ce,r[9]=h*D+u*F+f*Y+d*ie,r[13]=h*T+u*U+f*ee+d*j,r[2]=y*A+g*b+m*O+p*V,r[6]=y*P+g*k+m*J+p*ce,r[10]=y*D+g*F+m*Y+p*ie,r[14]=y*T+g*U+m*ee+p*j,r[3]=M*A+S*b+_*O+R*V,r[7]=M*P+S*k+_*J+R*ce,r[11]=M*D+S*F+_*Y+R*ie,r[15]=M*T+S*U+_*ee+R*j,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],f=e[10],d=e[14],y=e[3],g=e[7],m=e[11],p=e[15];return y*(+r*c*u-s*l*u-r*o*f+n*l*f+s*o*d-n*c*d)+g*(+t*c*d-t*l*f+r*a*f-s*a*d+s*l*h-r*c*h)+m*(+t*l*u-t*o*d-r*a*u+n*a*d+r*o*h-n*l*h)+p*(-s*o*h-t*c*u+t*o*f+s*a*u-n*a*f+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],f=e[10],d=e[11],y=e[12],g=e[13],m=e[14],p=e[15],M=u*m*l-g*f*l+g*c*d-o*m*d-u*c*p+o*f*p,S=y*f*l-h*m*l-y*c*d+a*m*d+h*c*p-a*f*p,_=h*g*l-y*u*l+y*o*d-a*g*d-h*o*p+a*u*p,R=y*u*c-h*g*c-y*o*f+a*g*f+h*o*m-a*u*m,A=t*M+n*S+s*_+r*R;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/A;return e[0]=M*P,e[1]=(g*f*r-u*m*r-g*s*d+n*m*d+u*s*p-n*f*p)*P,e[2]=(o*m*r-g*c*r+g*s*l-n*m*l-o*s*p+n*c*p)*P,e[3]=(u*c*r-o*f*r-u*s*l+n*f*l+o*s*d-n*c*d)*P,e[4]=S*P,e[5]=(h*m*r-y*f*r+y*s*d-t*m*d-h*s*p+t*f*p)*P,e[6]=(y*c*r-a*m*r-y*s*l+t*m*l+a*s*p-t*c*p)*P,e[7]=(a*f*r-h*c*r+h*s*l-t*f*l-a*s*d+t*c*d)*P,e[8]=_*P,e[9]=(y*u*r-h*g*r-y*n*d+t*g*d+h*n*p-t*u*p)*P,e[10]=(a*g*r-y*o*r+y*n*l-t*g*l-a*n*p+t*o*p)*P,e[11]=(h*o*r-a*u*r-h*n*l+t*u*l+a*n*d-t*o*d)*P,e[12]=R*P,e[13]=(h*g*s-y*u*s+y*n*f-t*g*f-h*n*m+t*u*m)*P,e[14]=(y*o*s-a*g*s-y*n*c+t*g*c+a*n*m-t*o*m)*P,e[15]=(a*u*s-h*o*s+h*n*c-t*u*c-a*n*f+t*o*f)*P,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,u=o+o,f=r*l,d=r*h,y=r*u,g=a*h,m=a*u,p=o*u,M=c*l,S=c*h,_=c*u,R=n.x,A=n.y,P=n.z;return s[0]=(1-(g+p))*R,s[1]=(d+_)*R,s[2]=(y-S)*R,s[3]=0,s[4]=(d-_)*A,s[5]=(1-(f+p))*A,s[6]=(m+M)*A,s[7]=0,s[8]=(y+S)*P,s[9]=(m-M)*P,s[10]=(1-(f+g))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Qs.set(s[0],s[1],s[2]).length(),a=Qs.set(s[4],s[5],s[6]).length(),o=Qs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Vn.copy(this);let l=1/r,h=1/a,u=1/o;return Vn.elements[0]*=l,Vn.elements[1]*=l,Vn.elements[2]*=l,Vn.elements[4]*=h,Vn.elements[5]*=h,Vn.elements[6]*=h,Vn.elements[8]*=u,Vn.elements[9]*=u,Vn.elements[10]*=u,t.setFromRotationMatrix(Vn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=ii){let c=this.elements,l=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),d,y;if(o===ii)d=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===oa)d=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ii){let c=this.elements,l=1/(t-e),h=1/(n-s),u=1/(a-r),f=(t+e)*l,d=(n+s)*h,y,g;if(o===ii)y=(a+r)*u,g=-2*u;else if(o===oa)y=r*u,g=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=g,c[14]=-y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Qs=new L,Vn=new Fe,x0=new L(0,0,0),_0=new L(1,1,1),Ki=new L,mo=new L,_n=new L,rd=new Fe,ad=new Yt,Mn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(Ye(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ye(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ye(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ye(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return rd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(rd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ad.setFromEuler(this),this.setFromQuaternion(ad,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mn.DEFAULT_ORDER="XYZ";var ur=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},v0=0,od=new L,er=new Yt,Si=new Fe,go=new L,Kr=new L,M0=new L,b0=new Yt,cd=new L(1,0,0),ld=new L(0,1,0),hd=new L(0,0,1),ud={type:"added"},S0={type:"removed"},tr={type:"childadded",child:null},eh={type:"childremoved",child:null},St=class i extends ri{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:v0++}),this.uuid=$n(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new L,t=new Mn,n=new Yt,s=new L(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Fe},normalMatrix:{value:new Xe}}),this.matrix=new Fe,this.matrixWorld=new Fe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ur,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return er.setFromAxisAngle(e,t),this.quaternion.multiply(er),this}rotateOnWorldAxis(e,t){return er.setFromAxisAngle(e,t),this.quaternion.premultiply(er),this}rotateX(e){return this.rotateOnAxis(cd,e)}rotateY(e){return this.rotateOnAxis(ld,e)}rotateZ(e){return this.rotateOnAxis(hd,e)}translateOnAxis(e,t){return od.copy(e).applyQuaternion(this.quaternion),this.position.add(od.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(cd,e)}translateY(e){return this.translateOnAxis(ld,e)}translateZ(e){return this.translateOnAxis(hd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Si.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?go.copy(e):go.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Kr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Si.lookAt(Kr,go,this.up):Si.lookAt(go,Kr,this.up),this.quaternion.setFromRotationMatrix(Si),s&&(Si.extractRotation(s.matrixWorld),er.setFromRotationMatrix(Si),this.quaternion.premultiply(er.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ud),tr.child=e,this.dispatchEvent(tr),tr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(S0),eh.child=e,this.dispatchEvent(eh),eh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Si.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Si.multiply(e.parent.matrixWorld)),e.applyMatrix4(Si),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ud),tr.child=e,this.dispatchEvent(tr),tr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Kr,e,M0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Kr,b0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),y=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};St.DEFAULT_UP=new L(0,1,0);St.DEFAULT_MATRIX_AUTO_UPDATE=!0;St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Wn=new L,Ti=new L,th=new L,Ei=new L,nr=new L,ir=new L,fd=new L,nh=new L,ih=new L,sh=new L,rh=new at,ah=new at,oh=new at,ji=class i{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Wn.subVectors(e,t),s.cross(Wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Wn.subVectors(s,t),Ti.subVectors(n,t),th.subVectors(e,t);let a=Wn.dot(Wn),o=Wn.dot(Ti),c=Wn.dot(th),l=Ti.dot(Ti),h=Ti.dot(th),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-o*h)*f,y=(a*h-o*c)*f;return r.set(1-d-y,y,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ei)===null?!1:Ei.x>=0&&Ei.y>=0&&Ei.x+Ei.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Ei)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ei.x),c.addScaledVector(a,Ei.y),c.addScaledVector(o,Ei.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return rh.setScalar(0),ah.setScalar(0),oh.setScalar(0),rh.fromBufferAttribute(e,t),ah.fromBufferAttribute(e,n),oh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(rh,r.x),a.addScaledVector(ah,r.y),a.addScaledVector(oh,r.z),a}static isFrontFacing(e,t,n,s){return Wn.subVectors(n,t),Ti.subVectors(e,t),Wn.cross(Ti).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Wn.subVectors(this.c,this.b),Ti.subVectors(this.a,this.b),Wn.cross(Ti).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;nr.subVectors(s,n),ir.subVectors(r,n),nh.subVectors(e,n);let c=nr.dot(nh),l=ir.dot(nh);if(c<=0&&l<=0)return t.copy(n);ih.subVectors(e,s);let h=nr.dot(ih),u=ir.dot(ih);if(h>=0&&u<=h)return t.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(nr,a);sh.subVectors(e,r);let d=nr.dot(sh),y=ir.dot(sh);if(y>=0&&d<=y)return t.copy(r);let g=d*l-c*y;if(g<=0&&l>=0&&y<=0)return o=l/(l-y),t.copy(n).addScaledVector(ir,o);let m=h*y-d*u;if(m<=0&&u-h>=0&&d-y>=0)return fd.subVectors(r,s),o=(u-h)/(u-h+(d-y)),t.copy(s).addScaledVector(fd,o);let p=1/(m+g+f);return a=g*p,o=f*p,t.copy(n).addScaledVector(nr,a).addScaledVector(ir,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},kp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zi={h:0,s:0,l:0},yo={h:0,s:0,l:0};function ch(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ce=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=bt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Qe.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Qe.workingColorSpace){if(e=Yh(e,1),t=Ye(t,0,1),n=Ye(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ch(a,r,e+1/3),this.g=ch(a,r,e),this.b=ch(a,r,e-1/3)}return Qe.toWorkingColorSpace(this,s),this}setStyle(e,t=bt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=bt){let n=kp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ri(e.r),this.g=Ri(e.g),this.b=Ri(e.b),this}copyLinearToSRGB(e){return this.r=cr(e.r),this.g=cr(e.g),this.b=cr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=bt){return Qe.fromWorkingColorSpace(tn.copy(this),e),Math.round(Ye(tn.r*255,0,255))*65536+Math.round(Ye(tn.g*255,0,255))*256+Math.round(Ye(tn.b*255,0,255))}getHexString(e=bt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.fromWorkingColorSpace(tn.copy(this),t);let n=tn.r,s=tn.g,r=tn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Qe.workingColorSpace){return Qe.fromWorkingColorSpace(tn.copy(this),t),e.r=tn.r,e.g=tn.g,e.b=tn.b,e}getStyle(e=bt){Qe.fromWorkingColorSpace(tn.copy(this),e);let t=tn.r,n=tn.g,s=tn.b;return e!==bt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Zi),this.setHSL(Zi.h+e,Zi.s+t,Zi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Zi),e.getHSL(yo);let n=na(Zi.h,yo.h,t),s=na(Zi.s,yo.s,t),r=na(Zi.l,yo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},tn=new Ce;Ce.NAMES=kp;var T0=0,on=class extends ri{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:T0++}),this.uuid=$n(),this.name="",this.type="Material",this.blending=vs,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Uo,this.blendDst=Oo,this.blendEquation=Qi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gs,this.stencilZFail=gs,this.stencilZPass=gs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==vs&&(n.blending=this.blending),this.side!==qn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Uo&&(n.blendSrc=this.blendSrc),this.blendDst!==Oo&&(n.blendDst=this.blendDst),this.blendEquation!==Qi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ms&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Mh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==gs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==gs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==gs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},cn=class extends on{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Pt=new L,xo=new ge,At=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Fo,this.updateRanges=[],this.gpuType=kn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)xo.fromBufferAttribute(this,t),xo.applyMatrix3(e),this.setXY(t,xo.x,xo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyMatrix3(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyMatrix4(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.applyNormalMatrix(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Pt.fromBufferAttribute(this,t),Pt.transformDirection(e),this.setXYZ(t,Pt.x,Pt.y,Pt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Xn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ut(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Xn(t,this.array)),t}setX(e,t){return this.normalized&&(t=ut(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Xn(t,this.array)),t}setY(e,t){return this.normalized&&(t=ut(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Xn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ut(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Xn(t,this.array)),t}setW(e,t){return this.normalized&&(t=ut(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ut(t,this.array),n=ut(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=ut(t,this.array),n=ut(n,this.array),s=ut(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=ut(t,this.array),n=ut(n,this.array),s=ut(s,this.array),r=ut(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Fo&&(e.usage=this.usage),e}};var ha=class extends At{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ua=class extends At{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ot=class extends At{constructor(e,t,n){super(new Float32Array(e),t,n)}},E0=0,Cn=new Fe,lh=new St,sr=new L,vn=new Ot,Zr=new Ot,Gt=new L,Ft=class i extends ri{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:E0++}),this.uuid=$n(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zh(e)?ua:ha)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Xe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Cn.makeRotationFromQuaternion(e),this.applyMatrix4(Cn),this}rotateX(e){return Cn.makeRotationX(e),this.applyMatrix4(Cn),this}rotateY(e){return Cn.makeRotationY(e),this.applyMatrix4(Cn),this}rotateZ(e){return Cn.makeRotationZ(e),this.applyMatrix4(Cn),this}translate(e,t,n){return Cn.makeTranslation(e,t,n),this.applyMatrix4(Cn),this}scale(e,t,n){return Cn.makeScale(e,t,n),this.applyMatrix4(Cn),this}lookAt(e){return lh.lookAt(e),lh.updateMatrix(),this.applyMatrix4(lh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sr).negate(),this.translate(sr.x,sr.y,sr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ot(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ot);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];vn.setFromBufferAttribute(r),this.morphTargetsRelative?(Gt.addVectors(this.boundingBox.min,vn.min),this.boundingBox.expandByPoint(Gt),Gt.addVectors(this.boundingBox.max,vn.max),this.boundingBox.expandByPoint(Gt)):(this.boundingBox.expandByPoint(vn.min),this.boundingBox.expandByPoint(vn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(vn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Zr.setFromBufferAttribute(o),this.morphTargetsRelative?(Gt.addVectors(vn.min,Zr.min),vn.expandByPoint(Gt),Gt.addVectors(vn.max,Zr.max),vn.expandByPoint(Gt)):(vn.expandByPoint(Zr.min),vn.expandByPoint(Zr.max))}vn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Gt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Gt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Gt.fromBufferAttribute(o,l),c&&(sr.fromBufferAttribute(e,l),Gt.add(sr)),s=Math.max(s,n.distanceToSquared(Gt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new At(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let D=0;D<n.count;D++)o[D]=new L,c[D]=new L;let l=new L,h=new L,u=new L,f=new ge,d=new ge,y=new ge,g=new L,m=new L;function p(D,T,b){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,b),f.fromBufferAttribute(r,D),d.fromBufferAttribute(r,T),y.fromBufferAttribute(r,b),h.sub(l),u.sub(l),d.sub(f),y.sub(f);let k=1/(d.x*y.y-y.x*d.y);isFinite(k)&&(g.copy(h).multiplyScalar(y.y).addScaledVector(u,-d.y).multiplyScalar(k),m.copy(u).multiplyScalar(d.x).addScaledVector(h,-y.x).multiplyScalar(k),o[D].add(g),o[T].add(g),o[b].add(g),c[D].add(m),c[T].add(m),c[b].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let D=0,T=M.length;D<T;++D){let b=M[D],k=b.start,F=b.count;for(let U=k,O=k+F;U<O;U+=3)p(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let S=new L,_=new L,R=new L,A=new L;function P(D){R.fromBufferAttribute(s,D),A.copy(R);let T=o[D];S.copy(T),S.sub(R.multiplyScalar(R.dot(T))).normalize(),_.crossVectors(A,T);let k=_.dot(c[D])<0?-1:1;a.setXYZW(D,S.x,S.y,S.z,k)}for(let D=0,T=M.length;D<T;++D){let b=M[D],k=b.start,F=b.count;for(let U=k,O=k+F;U<O;U+=3)P(e.getX(U+0)),P(e.getX(U+1)),P(e.getX(U+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new At(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new L,r=new L,a=new L,o=new L,c=new L,l=new L,h=new L,u=new L;if(e)for(let f=0,d=e.count;f<d;f+=3){let y=e.getX(f+0),g=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,y),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Gt.fromBufferAttribute(e,t),Gt.normalize(),e.setXYZ(t,Gt.x,Gt.y,Gt.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,u=o.normalized,f=new l.constructor(c.length*h),d=0,y=0;for(let g=0,m=c.length;g<m;g++){o.isInterleavedBufferAttribute?d=c[g]*o.data.stride+o.offset:d=c[g]*h;for(let p=0;p<h;p++)f[y++]=l[d++]}return new At(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=e(f,n);c.push(d)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},dd=new Fe,ps=new es,_o=new pn,pd=new L,vo=new L,Mo=new L,bo=new L,hh=new L,So=new L,md=new L,To=new L,fe=class extends St{constructor(e=new Ft,t=new cn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){So.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(hh.fromBufferAttribute(u,e),a?So.addScaledVector(hh,h):So.addScaledVector(hh.sub(t),h))}t.add(So)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),_o.copy(n.boundingSphere),_o.applyMatrix4(r),ps.copy(e.ray).recast(e.near),!(_o.containsPoint(ps.origin)===!1&&(ps.intersectSphere(_o,pd)===null||ps.origin.distanceToSquared(pd)>(e.far-e.near)**2))&&(dd.copy(r).invert(),ps.copy(e.ray).applyMatrix4(dd),!(n.boundingBox!==null&&ps.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ps)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,g=f.length;y<g;y++){let m=f[y],p=a[m.materialIndex],M=Math.max(m.start,d.start),S=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let _=M,R=S;_<R;_+=3){let A=o.getX(_),P=o.getX(_+1),D=o.getX(_+2);s=Eo(this,p,e,n,l,h,u,A,P,D),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let m=y,p=g;m<p;m+=3){let M=o.getX(m),S=o.getX(m+1),_=o.getX(m+2);s=Eo(this,a,e,n,l,h,u,M,S,_),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let y=0,g=f.length;y<g;y++){let m=f[y],p=a[m.materialIndex],M=Math.max(m.start,d.start),S=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let _=M,R=S;_<R;_+=3){let A=_,P=_+1,D=_+2;s=Eo(this,p,e,n,l,h,u,A,P,D),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,d.start),g=Math.min(c.count,d.start+d.count);for(let m=y,p=g;m<p;m+=3){let M=m,S=m+1,_=m+2;s=Eo(this,a,e,n,l,h,u,M,S,_),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function w0(i,e,t,n,s,r,a,o){let c;if(e.side===Zt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===qn,o),c===null)return null;To.copy(o),To.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(To);return l<t.near||l>t.far?null:{distance:l,point:To.clone(),object:i}}function Eo(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,vo),i.getVertexPosition(c,Mo),i.getVertexPosition(l,bo);let h=w0(i,e,t,n,vo,Mo,bo,md);if(h){let u=new L;ji.getBarycoord(md,vo,Mo,bo,u),s&&(h.uv=ji.getInterpolatedAttribute(s,o,c,l,u,new ge)),r&&(h.uv1=ji.getInterpolatedAttribute(r,o,c,l,u,new ge)),a&&(h.normal=ji.getInterpolatedAttribute(a,o,c,l,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new L,materialIndex:0};ji.getNormal(vo,Mo,bo,f.normal),h.face=f,h.barycoord=u}return h}var dt=class i extends Ft{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],f=0,d=0;y("z","y","x",-1,-1,n,t,e,a,r,0),y("z","y","x",1,-1,n,t,-e,a,r,1),y("x","z","y",1,1,e,n,t,s,a,2),y("x","z","y",1,-1,e,n,-t,s,a,3),y("x","y","z",1,-1,e,t,n,s,r,4),y("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ot(l,3)),this.setAttribute("normal",new ot(h,3)),this.setAttribute("uv",new ot(u,2));function y(g,m,p,M,S,_,R,A,P,D,T){let b=_/P,k=R/D,F=_/2,U=R/2,O=A/2,J=P+1,Y=D+1,ee=0,V=0,ce=new L;for(let ie=0;ie<Y;ie++){let j=ie*k-U;for(let re=0;re<J;re++){let ve=re*b-F;ce[g]=ve*M,ce[m]=j*S,ce[p]=O,l.push(ce.x,ce.y,ce.z),ce[g]=0,ce[m]=0,ce[p]=A>0?1:-1,h.push(ce.x,ce.y,ce.z),u.push(re/P),u.push(1-ie/D),ee+=1}}for(let ie=0;ie<D;ie++)for(let j=0;j<P;j++){let re=f+j+J*ie,ve=f+j+J*(ie+1),G=f+(j+1)+J*(ie+1),X=f+(j+1)+J*ie;c.push(re,ve,X),c.push(ve,G,X),V+=6}o.addGroup(d,V,T),d+=V,f+=ee}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Os(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function nn(i){let e={};for(let t=0;t<i.length;t++){let n=Os(i[t]);for(let s in n)e[s]=n[s]}return e}function A0(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Jh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}var Np={clone:Os,merge:nn},R0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,C0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yn=class extends on{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=R0,this.fragmentShader=C0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Os(e.uniforms),this.uniformsGroups=A0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},fa=class extends St{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Fe,this.projectionMatrix=new Fe,this.projectionMatrixInverse=new Fe,this.coordinateSystem=ii}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ji=new L,gd=new ge,yd=new ge,Lt=class extends fa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Es*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ta*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Es*2*Math.atan(Math.tan(ta*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ji.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ji.x,Ji.y).multiplyScalar(-e/Ji.z),Ji.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ji.x,Ji.y).multiplyScalar(-e/Ji.z)}getViewSize(e,t){return this.getViewBounds(e,gd,yd),t.subVectors(yd,gd)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ta*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},rr=-90,ar=1,Go=class extends St{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Lt(rr,ar,e,t);s.layers=this.layers,this.add(s);let r=new Lt(rr,ar,e,t);r.layers=this.layers,this.add(r);let a=new Lt(rr,ar,e,t);a.layers=this.layers,this.add(a);let o=new Lt(rr,ar,e,t);o.layers=this.layers,this.add(o);let c=new Lt(rr,ar,e,t);c.layers=this.layers,this.add(c);let l=new Lt(rr,ar,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===ii)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===oa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},da=class extends Ut{constructor(e,t,n,s,r,a,o,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:Ls,super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Vo=class extends ai{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new da(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:an}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new dt(5,5,5),r=new Yn({name:"CubemapFromEquirect",uniforms:Os(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Zt,blending:ki});r.uniforms.tEquirect.value=t;let a=new fe(s,r),o=t.minFilter;return t.minFilter===Kn&&(t.minFilter=an),new Go(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}};var fr=class extends St{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mn,this.environmentIntensity=1,this.environmentRotation=new Mn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},dr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Fo,this.updateRanges=[],this.version=0,this.uuid=$n()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$n()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$n()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},rn=new L,pr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix4(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyNormalMatrix(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.transformDirection(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Xn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ut(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ut(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ut(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ut(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ut(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Xn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Xn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Xn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Xn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ut(t,this.array),n=ut(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ut(t,this.array),n=ut(n,this.array),s=ut(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ut(t,this.array),n=ut(n,this.array),s=ut(s,this.array),r=ut(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new At(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var xd=new L,_d=new at,vd=new at,I0=new L,Md=new Fe,wo=new L,uh=new pn,bd=new Fe,fh=new es,ws=class extends fe{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=vh,this.bindMatrix=new Fe,this.bindMatrixInverse=new Fe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ot),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,wo),this.boundingBox.expandByPoint(wo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new pn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,wo),this.boundingSphere.expandByPoint(wo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),uh.copy(this.boundingSphere),uh.applyMatrix4(s),e.ray.intersectsSphere(uh)!==!1&&(bd.copy(s).invert(),fh.copy(e.ray).applyMatrix4(bd),!(this.boundingBox!==null&&fh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,fh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new at,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===vh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===mp?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;_d.fromBufferAttribute(s.attributes.skinIndex,e),vd.fromBufferAttribute(s.attributes.skinWeight,e),xd.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=vd.getComponent(r);if(a!==0){let o=_d.getComponent(r);Md.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(I0.copy(xd).applyMatrix4(Md),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},mr=class extends St{constructor(){super(),this.isBone=!0,this.type="Bone"}},As=class extends Ut{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Nt,h=Nt,u,f){super(null,a,o,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Sd=new Fe,P0=new Fe,pa=class i{constructor(e=[],t=[]){this.uuid=$n(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Fe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Fe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:P0;Sd.multiplyMatrices(o,t[r]),Sd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new As(t,e,e,un,kn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new mr),this.bones.push(a),this.boneInverses.push(new Fe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},ts=class extends At{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},or=new Fe,Td=new Fe,Ao=[],Ed=new Ot,L0=new Fe,Jr=new fe,jr=new pn,Rs=class extends fe{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ts(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,L0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ot),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,or),Ed.copy(e.boundingBox).applyMatrix4(or),this.boundingBox.union(Ed)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new pn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,or),jr.copy(e.boundingSphere).applyMatrix4(or),this.boundingSphere.union(jr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Jr.geometry=this.geometry,Jr.material=this.material,Jr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),jr.copy(this.boundingSphere),jr.applyMatrix4(n),e.ray.intersectsSphere(jr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,or),Td.multiplyMatrices(n,or),Jr.matrixWorld=Td,Jr.raycast(e,Ao);for(let a=0,o=Ao.length;a<o;a++){let c=Ao[a];c.instanceId=r,c.object=this,t.push(c)}Ao.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ts(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new As(new Float32Array(s*this.count),s,this.count,wc,kn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;r[c]=o,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},dh=new L,D0=new L,k0=new Xe,In=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=dh.subVectors(n,t).cross(D0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(dh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||k0.getNormalMatrix(e),s=this.coplanarPoint(dh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ms=new pn,Ro=new L,gr=class{constructor(e=new In,t=new In,n=new In,s=new In,r=new In,a=new In){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ii){let n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],c=s[3],l=s[4],h=s[5],u=s[6],f=s[7],d=s[8],y=s[9],g=s[10],m=s[11],p=s[12],M=s[13],S=s[14],_=s[15];if(n[0].setComponents(c-r,f-l,m-d,_-p).normalize(),n[1].setComponents(c+r,f+l,m+d,_+p).normalize(),n[2].setComponents(c+a,f+h,m+y,_+M).normalize(),n[3].setComponents(c-a,f-h,m-y,_-M).normalize(),n[4].setComponents(c-o,f-u,m-g,_-S).normalize(),t===ii)n[5].setComponents(c+o,f+u,m+g,_+S).normalize();else if(t===oa)n[5].setComponents(o,u,g,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ms.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ms.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ms)}intersectsSprite(e){return ms.center.set(0,0,0),ms.radius=.7071067811865476,ms.applyMatrix4(e.matrixWorld),this.intersectsSphere(ms)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Ro.x=s.normal.x>0?e.max.x:e.min.x,Ro.y=s.normal.y>0?e.max.y:e.min.y,Ro.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ro)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var yr=class extends on{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ce(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Wo=new L,Xo=new L,wd=new Fe,Qr=new es,Co=new pn,ph=new L,Ad=new L,Cs=class extends St{constructor(e=new Ft,t=new yr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Wo.fromBufferAttribute(t,s-1),Xo.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Wo.distanceTo(Xo);e.setAttribute("lineDistance",new ot(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Co.copy(n.boundingSphere),Co.applyMatrix4(s),Co.radius+=r,e.ray.intersectsSphere(Co)===!1)return;wd.copy(s).invert(),Qr.copy(e.ray).applyMatrix4(wd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),y=Math.min(h.count,a.start+a.count);for(let g=d,m=y-1;g<m;g+=l){let p=h.getX(g),M=h.getX(g+1),S=Io(this,e,Qr,c,p,M);S&&t.push(S)}if(this.isLineLoop){let g=h.getX(y-1),m=h.getX(d),p=Io(this,e,Qr,c,g,m);p&&t.push(p)}}else{let d=Math.max(0,a.start),y=Math.min(f.count,a.start+a.count);for(let g=d,m=y-1;g<m;g+=l){let p=Io(this,e,Qr,c,g,g+1);p&&t.push(p)}if(this.isLineLoop){let g=Io(this,e,Qr,c,y-1,d);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Io(i,e,t,n,s,r){let a=i.geometry.attributes.position;if(Wo.fromBufferAttribute(a,s),Xo.fromBufferAttribute(a,r),t.distanceSqToSegment(Wo,Xo,ph,Ad)>n)return;ph.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ph);if(!(c<e.near||c>e.far))return{distance:c,point:Ad.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var Rd=new L,Cd=new L,ma=class extends Cs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Rd.fromBufferAttribute(t,s),Cd.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Rd.distanceTo(Cd);e.setAttribute("lineDistance",new ot(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ga=class extends Cs{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},xr=class extends on{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Id=new Fe,bh=new es,Po=new pn,Lo=new L,ya=class extends St{constructor(e=new Ft,t=new xr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Po.copy(n.boundingSphere),Po.applyMatrix4(s),Po.radius+=r,e.ray.intersectsSphere(Po)===!1)return;Id.copy(s).invert(),bh.copy(e.ray).applyMatrix4(Id);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,u=n.attributes.position;if(l!==null){let f=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let y=f,g=d;y<g;y++){let m=l.getX(y);Lo.fromBufferAttribute(u,m),Pd(Lo,m,c,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let y=f,g=d;y<g;y++)Lo.fromBufferAttribute(u,y),Pd(Lo,y,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Pd(i,e,t,n,s,r,a){let o=bh.distanceSqToPoint(i);if(o<t){let c=new L;bh.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Ze=class extends St{constructor(){super(),this.isGroup=!0,this.type="Group"}};var _r=class extends Ut{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},xa=class extends Ut{constructor(e,t,n,s,r,a,o,c,l,h=_s){if(h!==_s&&h!==bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===_s&&(n=is),n===void 0&&h===bs&&(n=Ns),super(null,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Nt,this.minFilter=c!==void 0?c:Nt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},bn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new ge:new L);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new L,s=[],r=[],a=[],o=new L,c=new Fe;for(let d=0;d<=e;d++){let y=d/e;s[d]=this.getTangentAt(y,new L)}r[0]=new L,a[0]=new L;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let y=Math.acos(Ye(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(o,y))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(Ye(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let y=1;y<=e;y++)r[y].applyMatrix4(c.makeRotationAxis(s[y],d*y)),a[y].crossVectors(s[y],r[y])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},vr=class extends bn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new ge){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},$o=class extends vr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function jh(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let f=(a-r)/l-(o-r)/(l+h)+(o-a)/h,d=(o-a)/h-(c-a)/(h+u)+(c-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Do=new L,mh=new jh,gh=new jh,yh=new jh,qo=class extends bn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new L){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(Do.subVectors(s[0],s[1]).add(s[0]),l=Do);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Do.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Do),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,y=Math.pow(l.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);g<1e-4&&(g=1),y<1e-4&&(y=g),m<1e-4&&(m=g),mh.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,y,g,m),gh.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,y,g,m),yh.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,y,g,m)}else this.curveType==="catmullrom"&&(mh.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),gh.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),yh.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(mh.calc(c),gh.calc(c),yh.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new L().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ld(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,c=i*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*i+t}function N0(i,e){let t=1-i;return t*t*e}function U0(i,e){return 2*(1-i)*i*e}function O0(i,e){return i*i*e}function ia(i,e,t,n){return N0(i,e)+U0(i,t)+O0(i,n)}function F0(i,e){let t=1-i;return t*t*t*e}function B0(i,e){let t=1-i;return 3*t*t*i*e}function z0(i,e){return 3*(1-i)*i*i*e}function H0(i,e){return i*i*i*e}function sa(i,e,t,n,s){return F0(i,e)+B0(i,t)+z0(i,n)+H0(i,s)}var _a=class extends bn{constructor(e=new ge,t=new ge,n=new ge,s=new ge){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ge){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(sa(e,s.x,r.x,a.x,o.x),sa(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Yo=class extends bn{constructor(e=new L,t=new L,n=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new L){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(sa(e,s.x,r.x,a.x,o.x),sa(e,s.y,r.y,a.y,o.y),sa(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},va=class extends bn{constructor(e=new ge,t=new ge){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ge){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ge){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ko=class extends bn{constructor(e=new L,t=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new L){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new L){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ma=class extends bn{constructor(e=new ge,t=new ge,n=new ge){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ge){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ia(e,s.x,r.x,a.x),ia(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zo=class extends bn{constructor(e=new L,t=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new L){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ia(e,s.x,r.x,a.x),ia(e,s.y,r.y,a.y),ia(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ba=class extends bn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ge){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Ld(o,c.x,l.x,h.x,u.x),Ld(o,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ge().fromArray(s))}return this}},Dd=Object.freeze({__proto__:null,ArcCurve:$o,CatmullRomCurve3:qo,CubicBezierCurve:_a,CubicBezierCurve3:Yo,EllipseCurve:vr,LineCurve:va,LineCurve3:Ko,QuadraticBezierCurve:Ma,QuadraticBezierCurve3:Zo,SplineCurve:ba}),Jo=class extends bn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Dd[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Dd[s.type]().fromJSON(s))}return this}},jo=class extends Jo{constructor(e){super(),this.type="Path",this.currentPoint=new ge,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new va(this.currentPoint.clone(),new ge(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Ma(this.currentPoint.clone(),new ge(e,t),new ge(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new _a(this.currentPoint.clone(),new ge(e,t),new ge(n,s),new ge(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new ba(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+o,t+c,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,a,o,c),this}absellipse(e,t,n,s,r,a,o,c){let l=new vr(e,t,n,s,r,a,o,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Qo=class i extends Ft{constructor(e=[new ge(0,-.5),new ge(.5,0),new ge(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=Ye(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/t,u=new L,f=new ge,d=new L,y=new L,g=new L,m=0,p=0;for(let M=0;M<=e.length-1;M++)switch(M){case 0:m=e[M+1].x-e[M].x,p=e[M+1].y-e[M].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case e.length-1:c.push(g.x,g.y,g.z);break;default:m=e[M+1].x-e[M].x,p=e[M+1].y-e[M].y,d.x=p*1,d.y=-m,d.z=p*0,y.copy(d),d.x+=g.x,d.y+=g.y,d.z+=g.z,d.normalize(),c.push(d.x,d.y,d.z),g.copy(y)}for(let M=0;M<=t;M++){let S=n+M*h*s,_=Math.sin(S),R=Math.cos(S);for(let A=0;A<=e.length-1;A++){u.x=e[A].x*_,u.y=e[A].y,u.z=e[A].x*R,a.push(u.x,u.y,u.z),f.x=M/t,f.y=A/(e.length-1),o.push(f.x,f.y);let P=c[3*A+0]*_,D=c[3*A+1],T=c[3*A+0]*R;l.push(P,D,T)}}for(let M=0;M<t;M++)for(let S=0;S<e.length-1;S++){let _=S+M*e.length,R=_,A=_+e.length,P=_+e.length+1,D=_+1;r.push(R,A,D),r.push(P,D,A)}this.setIndex(r),this.setAttribute("position",new ot(a,3)),this.setAttribute("uv",new ot(o,2)),this.setAttribute("normal",new ot(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},Sa=class i extends Qo{constructor(e=1,t=1,n=4,s=8){let r=new jo;r.absarc(0,-t/2,e,Math.PI*1.5,0),r.absarc(0,t/2,e,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:s}}static fromJSON(e){return new i(e.radius,e.length,e.capSegments,e.radialSegments)}},Ta=class i extends Ft{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new L,h=new ge;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=n+u/t*s;l.x=e*Math.cos(d),l.y=e*Math.sin(d),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ot(a,3)),this.setAttribute("normal",new ot(o,3)),this.setAttribute("uv",new ot(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ln=class i extends Ft{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],y=0,g=[],m=n/2,p=0;M(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new ot(u,3)),this.setAttribute("normal",new ot(f,3)),this.setAttribute("uv",new ot(d,2));function M(){let _=new L,R=new L,A=0,P=(t-e)/n;for(let D=0;D<=r;D++){let T=[],b=D/r,k=b*(t-e)+e;for(let F=0;F<=s;F++){let U=F/s,O=U*c+o,J=Math.sin(O),Y=Math.cos(O);R.x=k*J,R.y=-b*n+m,R.z=k*Y,u.push(R.x,R.y,R.z),_.set(J,P,Y).normalize(),f.push(_.x,_.y,_.z),d.push(U,1-b),T.push(y++)}g.push(T)}for(let D=0;D<s;D++)for(let T=0;T<r;T++){let b=g[T][D],k=g[T+1][D],F=g[T+1][D+1],U=g[T][D+1];(e>0||T!==0)&&(h.push(b,k,U),A+=3),(t>0||T!==r-1)&&(h.push(k,F,U),A+=3)}l.addGroup(p,A,0),p+=A}function S(_){let R=y,A=new ge,P=new L,D=0,T=_===!0?e:t,b=_===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,m*b,0),f.push(0,b,0),d.push(.5,.5),y++;let k=y;for(let F=0;F<=s;F++){let O=F/s*c+o,J=Math.cos(O),Y=Math.sin(O);P.x=T*Y,P.y=m*b,P.z=T*J,u.push(P.x,P.y,P.z),f.push(0,b,0),A.x=J*.5+.5,A.y=Y*.5*b+.5,d.push(A.x,A.y),y++}for(let F=0;F<s;F++){let U=R+F,O=k+F;_===!0?h.push(O,O+1,U):h.push(O+1,O,U),D+=3}l.addGroup(p,D,_===!0?1:2),p+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Mr=class i extends ln{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ec=class i extends Ft{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new ot(r,3)),this.setAttribute("normal",new ot(r.slice(),3)),this.setAttribute("uv",new ot(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(M){let S=new L,_=new L,R=new L;for(let A=0;A<t.length;A+=3)d(t[A+0],S),d(t[A+1],_),d(t[A+2],R),c(S,_,R,M)}function c(M,S,_,R){let A=R+1,P=[];for(let D=0;D<=A;D++){P[D]=[];let T=M.clone().lerp(_,D/A),b=S.clone().lerp(_,D/A),k=A-D;for(let F=0;F<=k;F++)F===0&&D===A?P[D][F]=T:P[D][F]=T.clone().lerp(b,F/k)}for(let D=0;D<A;D++)for(let T=0;T<2*(A-D)-1;T++){let b=Math.floor(T/2);T%2===0?(f(P[D][b+1]),f(P[D+1][b]),f(P[D][b])):(f(P[D][b+1]),f(P[D+1][b+1]),f(P[D+1][b]))}}function l(M){let S=new L;for(let _=0;_<r.length;_+=3)S.x=r[_+0],S.y=r[_+1],S.z=r[_+2],S.normalize().multiplyScalar(M),r[_+0]=S.x,r[_+1]=S.y,r[_+2]=S.z}function h(){let M=new L;for(let S=0;S<r.length;S+=3){M.x=r[S+0],M.y=r[S+1],M.z=r[S+2];let _=m(M)/2/Math.PI+.5,R=p(M)/Math.PI+.5;a.push(_,1-R)}y(),u()}function u(){for(let M=0;M<a.length;M+=6){let S=a[M+0],_=a[M+2],R=a[M+4],A=Math.max(S,_,R),P=Math.min(S,_,R);A>.9&&P<.1&&(S<.2&&(a[M+0]+=1),_<.2&&(a[M+2]+=1),R<.2&&(a[M+4]+=1))}}function f(M){r.push(M.x,M.y,M.z)}function d(M,S){let _=M*3;S.x=e[_+0],S.y=e[_+1],S.z=e[_+2]}function y(){let M=new L,S=new L,_=new L,R=new L,A=new ge,P=new ge,D=new ge;for(let T=0,b=0;T<r.length;T+=9,b+=6){M.set(r[T+0],r[T+1],r[T+2]),S.set(r[T+3],r[T+4],r[T+5]),_.set(r[T+6],r[T+7],r[T+8]),A.set(a[b+0],a[b+1]),P.set(a[b+2],a[b+3]),D.set(a[b+4],a[b+5]),R.copy(M).add(S).add(_).divideScalar(3);let k=m(R);g(A,b+0,M,k),g(P,b+2,S,k),g(D,b+4,_,k)}}function g(M,S,_,R){R<0&&M.x===1&&(a[S]=M.x-1),_.x===0&&_.z===0&&(a[S]=R/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var Pn=class i extends ec{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Ln=class i extends Ft{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=e/o,f=t/c,d=[],y=[],g=[],m=[];for(let p=0;p<h;p++){let M=p*f-a;for(let S=0;S<l;S++){let _=S*u-r;y.push(_,-M,0),g.push(0,0,1),m.push(S/o),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let M=0;M<o;M++){let S=M+l*p,_=M+l*(p+1),R=M+1+l*(p+1),A=M+1+l*p;d.push(S,_,A),d.push(_,R,A)}this.setIndex(d),this.setAttribute("position",new ot(y,3)),this.setAttribute("normal",new ot(g,3)),this.setAttribute("uv",new ot(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var hn=class i extends Ft{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new L,f=new L,d=[],y=[],g=[],m=[];for(let p=0;p<=n;p++){let M=[],S=p/n,_=0;p===0&&a===0?_=.5/t:p===n&&c===Math.PI&&(_=-.5/t);for(let R=0;R<=t;R++){let A=R/t;u.x=-e*Math.cos(s+A*r)*Math.sin(a+S*o),u.y=e*Math.cos(a+S*o),u.z=e*Math.sin(s+A*r)*Math.sin(a+S*o),y.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),m.push(A+_,1-S),M.push(l++)}h.push(M)}for(let p=0;p<n;p++)for(let M=0;M<t;M++){let S=h[p][M+1],_=h[p][M],R=h[p+1][M],A=h[p+1][M+1];(p!==0||a>0)&&d.push(S,_,A),(p!==n-1||c<Math.PI)&&d.push(_,R,A)}this.setIndex(d),this.setAttribute("position",new ot(y,3)),this.setAttribute("normal",new ot(g,3)),this.setAttribute("uv",new ot(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Ea=class i extends Ft{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],c=[],l=[],h=new L,u=new L,f=new L;for(let d=0;d<=n;d++)for(let y=0;y<=s;y++){let g=y/s*r,m=d/n*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(g),u.y=(e+t*Math.cos(m))*Math.sin(g),u.z=t*Math.sin(m),o.push(u.x,u.y,u.z),h.x=e*Math.cos(g),h.y=e*Math.sin(g),f.subVectors(u,h).normalize(),c.push(f.x,f.y,f.z),l.push(y/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let y=1;y<=s;y++){let g=(s+1)*d+y-1,m=(s+1)*(d-1)+y-1,p=(s+1)*(d-1)+y,M=(s+1)*d+y;a.push(g,m,M),a.push(m,p,M)}this.setIndex(a),this.setAttribute("position",new ot(o,3)),this.setAttribute("normal",new ot(c,3)),this.setAttribute("uv",new ot(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Tt=class extends on{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=il,this.normalScale=new ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},mn=class extends Tt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ge(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ye(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ce(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ce(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ce(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var wa=class extends on{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Ce(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=il,this.normalScale=new ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var tc=class extends on{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=vp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},nc=class extends on{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ko(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function G0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function V0(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function kd(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let c=0;c!==e;++c)s[a++]=i[o+c]}return s}function Up(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push.apply(t,a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var Ci=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ic=class extends Ci{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ys,endingEnd:ys}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case xs:r=e,o=2*t-n;break;case ra:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case xs:a=e,c=2*n-t;break;case ra:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,y=(n-t)/(s-t),g=y*y,m=g*y,p=-f*m+2*f*g-f*y,M=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*y+1,S=(-1-d)*m+(1.5+d)*g+.5*y,_=d*m-d*g;for(let R=0;R!==o;++R)r[R]=p*a[h+R]+M*a[l+R]+S*a[c+R]+_*a[u+R];return r}},Aa=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[l+f]*u+a[c+f]*h;return r}},sc=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Sn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ko(t,this.TimeBufferType),this.values=ko(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ko(e.times,Array),values:ko(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Aa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ic(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ss:t=this.InterpolantFactoryMethodDiscrete;break;case Ts:t=this.InterpolantFactoryMethodLinear;break;case No:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ss;case this.InterpolantFactoryMethodLinear:return Ts;case this.InterpolantFactoryMethodSmooth:return No}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&G0(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===No,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let u=o*n,f=u-n,d=u+n;for(let y=0;y!==n;++y){let g=t[u+y];if(g!==t[f+y]||g!==t[d+y]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Sn.prototype.TimeBufferType=Float32Array;Sn.prototype.ValueBufferType=Float32Array;Sn.prototype.DefaultInterpolation=Ts;var Ii=class extends Sn{constructor(e,t,n){super(e,t,n)}};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=Ss;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Ra=class extends Sn{};Ra.prototype.ValueTypeName="color";var oi=class extends Sn{};oi.prototype.ValueTypeName="number";var rc=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)Yt.slerpFlat(r,0,a,l-o,a,l,c);return r}},ci=class extends Sn{InterpolantFactoryMethodLinear(e){return new rc(this.times,this.values,this.getValueSize(),e)}};ci.prototype.ValueTypeName="quaternion";ci.prototype.InterpolantFactoryMethodSmooth=void 0;var Pi=class extends Sn{constructor(e,t,n){super(e,t,n)}};Pi.prototype.ValueTypeName="string";Pi.prototype.ValueBufferType=Array;Pi.prototype.DefaultInterpolation=Ss;Pi.prototype.InterpolantFactoryMethodLinear=void 0;Pi.prototype.InterpolantFactoryMethodSmooth=void 0;var li=class extends Sn{};li.prototype.ValueTypeName="vector";var Is=class{constructor(e="",t=-1,n=[],s=nl){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=$n(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(X0(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(Sn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let c=[],l=[];c.push((o+r-1)%r,o,(o+1)%r),l.push(0,1,0);let h=V0(c);c=kd(c,1,h),l=kd(l,1,h),!s&&c[0]===0&&(c.push(r),l.push(l[0])),a.push(new oi(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],h=l.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(l)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,d,y,g){if(d.length!==0){let m=[],p=[];Up(d,m,p,y),m.length!==0&&g.push(new u(f,m,p))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let u=0;u<l.length;u++){let f=l[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let d={},y;for(y=0;y<f.length;y++)if(f[y].morphTargets)for(let g=0;g<f[y].morphTargets.length;g++)d[f[y].morphTargets[g]]=-1;for(let g in d){let m=[],p=[];for(let M=0;M!==f[y].morphTargets.length;++M){let S=f[y];m.push(S.time),p.push(S.morphTarget===g?1:0)}s.push(new oi(".morphTargetInfluence["+g+"]",m,p))}c=d.length*a}else{let d=".bones["+t[u].name+"]";n(li,d+".position",f,"pos",s),n(ci,d+".quaternion",f,"rot",s),n(li,d+".scale",f,"scl",s)}}return s.length===0?null:new this(r,c,s,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function W0(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return oi;case"vector":case"vector2":case"vector3":case"vector4":return li;case"color":return Ra;case"quaternion":return ci;case"bool":case"boolean":return Ii;case"string":return Pi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function X0(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=W0(i.type);if(i.times===void 0){let t=[],n=[];Up(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var Ai={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},ac=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],y=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return y}return null}}},Op=new ac,hi=class{constructor(e){this.manager=e!==void 0?e:Op,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};hi.DEFAULT_MATERIAL_NAME="__DEFAULT";var wi={},Sh=class extends Error{constructor(e,t){super(e),this.response=t}},br=class extends hi{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Ai.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(wi[e]!==void 0){wi[e].push({onLoad:t,onProgress:n,onError:s});return}wi[e]=[],wi[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=wi[e],u=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=f?parseInt(f):0,y=d!==0,g=0,m=new ReadableStream({start(p){M();function M(){u.read().then(({done:S,value:_})=>{if(S)p.close();else{g+=_.byteLength;let R=new ProgressEvent("progress",{lengthComputable:y,loaded:g,total:d});for(let A=0,P=h.length;A<P;A++){let D=h[A];D.onProgress&&D.onProgress(R)}p.enqueue(_),M()}},S=>{p.error(S)})}}});return new Response(m)}else throw new Sh(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o===void 0)return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return l.arrayBuffer().then(y=>d.decode(y))}}}).then(l=>{Ai.add(e,l);let h=wi[e];delete wi[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(l)}}).catch(l=>{let h=wi[e];if(h===void 0)throw this.manager.itemError(e),l;delete wi[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var oc=class extends hi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ai.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;let o=hr("img");function c(){h(),Ai.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(u){h(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}};var Ca=class extends hi{constructor(e){super(e)}load(e,t,n,s){let r=new Ut,a=new oc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Ps=class extends St{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ce(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Sr=class extends Ps{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ce(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},xh=new Fe,Nd=new L,Ud=new L,Ia=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ge(512,512),this.map=null,this.mapPass=null,this.matrix=new Fe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gr,this._frameExtents=new ge(1,1),this._viewportCount=1,this._viewports=[new at(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Nd.setFromMatrixPosition(e.matrixWorld),t.position.copy(Nd),Ud.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ud),t.updateMatrixWorld(),xh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xh),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(xh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Th=class extends Ia{constructor(){super(new Lt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Es*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Pa=class extends Ps{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Th}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Od=new Fe,ea=new L,_h=new L,Eh=class extends Ia{constructor(){super(new Lt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ge(4,2),this._viewportCount=6,this._viewports=[new at(2,1,1,1),new at(0,1,1,1),new at(3,1,1,1),new at(1,1,1,1),new at(3,0,1,1),new at(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),ea.setFromMatrixPosition(e.matrixWorld),n.position.copy(ea),_h.copy(n.position),_h.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(_h),n.updateMatrixWorld(),s.makeTranslation(-ea.x,-ea.y,-ea.z),Od.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Od)}},La=class extends Ps{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Eh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Li=class extends fa{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},wh=class extends Ia{constructor(){super(new Li(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ns=class extends Ps{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.shadow=new wh}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Di=class{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Da=class extends hi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ai.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(l=>{t&&t(l),r.manager.itemEnd(e)}).catch(l=>{s&&s(l)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Ai.add(e,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),Ai.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Ai.add(e,c),r.manager.itemStart(e)}};var cc=class extends Lt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}};var lc=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let c=t*this._origIndex;this._mixBufferRegion(n,s,c,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){o.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,a=s;r!==a;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,s){Yt.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let a=this._workIndex*r;Yt.multiplyQuaternionsFlat(e,a,e,t,e,n),Yt.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,n,s,r){let a=1-s;for(let o=0;o!==r;++o){let c=t+o;e[c]=e[c]*a+e[n+o]*s}}_lerpAdditive(e,t,n,s,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[n+a]*s}}},Qh="\\[\\]\\.:\\/",$0=new RegExp("["+Qh+"]","g"),eu="[^"+Qh+"]",q0="[^"+Qh.replace("\\.","")+"]",Y0=/((?:WC+[\/:])*)/.source.replace("WC",eu),K0=/(WCOD+)?/.source.replace("WCOD",q0),Z0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",eu),J0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",eu),j0=new RegExp("^"+Y0+K0+Z0+J0+"$"),Q0=["material","materials","bones","map"],Ah=class{constructor(e,t,n){let s=n||pt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},pt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace($0,"")}static parseTrackName(e){let t=j0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Q0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};pt.Composite=Ah;pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};pt.prototype.GetterByBindingType=[pt.prototype._getValue_direct,pt.prototype._getValue_array,pt.prototype._getValue_arrayElement,pt.prototype._getValue_toArray];pt.prototype.SetterByBindingTypeAndVersioning=[[pt.prototype._setValue_direct,pt.prototype._setValue_direct_setNeedsUpdate,pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_array,pt.prototype._setValue_array_setNeedsUpdate,pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_arrayElement,pt.prototype._setValue_arrayElement_setNeedsUpdate,pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_fromArray,pt.prototype._setValue_fromArray_setNeedsUpdate,pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var hc=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,a=r.length,o=new Array(a),c={endingStart:ys,endingEnd:ys};for(let l=0;l!==a;++l){let h=r[l].createInterpolant(null);o[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=yp,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n){if(e.fadeOut(t),this.fadeIn(t),n){let s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,l=o.sampleValues;return c[0]=r,c[1]=r+n,l[0]=e/a,l[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let c=(e-r)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case _p:for(let h=0,u=c.length;h!==u;++h)c[h].evaluate(a),l[h].accumulateAdditive(o);break;case nl:default:for(let h=0,u=c.length;h!==u;++h)c[h].evaluate(a),l[h].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,a=n===xp;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(n===gp){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){let o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);let c=this.repetitions-r;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let l=e<0;this._setEndings(l,!l,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings;n?(s.endingStart=xs,s.endingEnd=xs):(e?s.endingStart=this.zeroSlopeAtStart?xs:ys:s.endingStart=ra,t?s.endingEnd=this.zeroSlopeAtEnd?xs:ys:s.endingEnd=ra)}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,c=a.sampleValues;return o[0]=r,c[0]=t,o[1]=r+e,c[1]=n,this}},ey=new Float32Array(1),ka=class extends ri{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l[c];h===void 0&&(h={},l[c]=h);for(let u=0;u!==r;++u){let f=s[u],d=f.name,y=h[d];if(y!==void 0)++y.referenceCount,a[u]=y;else{if(y=a[u],y!==void 0){y._cacheIndex===null&&(++y.referenceCount,this._addInactiveBinding(y,c,d));continue}let g=t&&t._propertyBindings[u].binding.parsedPath;y=new lc(pt.create(n,d,g),f.ValueTypeName,f.getValueSize()),++y.referenceCount,this._addInactiveBinding(y,c,d),a[u]=y}o[u].resultBuffer=y.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],c=o.knownActions,l=c[c.length-1],h=e._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),e._byClipCacheIndex=null;let u=o.actionByRoot,f=(e._localRoot||this._root).uuid;delete u[f],c.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,a=s[t];a===void 0&&(a={},s[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[s],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Aa(new Float32Array(2),new Float32Array(2),1,ey),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,a=typeof e=="string"?Is.findByName(s,e):e,o=a!==null?a.uuid:e,c=this._actionsByClip[o],l=null;if(n===void 0&&(a!==null?n=a.blendMode:n=nl),c!==void 0){let u=c.actionByRoot[r];if(u!==void 0&&u.blendMode===n)return u;l=c.knownActions[0],a===null&&(a=l._clip)}if(a===null)return null;let h=new hc(this,a,t,n);return this._bindAction(h,l),this._addInactiveAction(h,o,r),h}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?Is.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(s,e,r,a);let o=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)o[l].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s[n];if(r!==void 0){let a=r.knownActions;for(let o=0,c=a.length;o!==c;++o){let l=a[o];this._deactivateAction(l);let h=l._cacheIndex,u=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(l)}delete s[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,c=o[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Fd=new Fe,Na=class{constructor(e,t,n=0,s=1/0){this.ray=new es(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ur,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Fd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Fd),this}intersectObject(e,t=!0,n=[]){return Rh(e,this,n,t),n.sort(Bd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Rh(e[s],this,n,t);return n.sort(Bd),n}};function Bd(i,e){return i.distance-e.distance}function Rh(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Rh(r[a],e,t,!0)}}function tu(i,e,t,n){let s=ty(n);switch(t){case Bh:return i*e;case Hh:return i*e;case Gh:return i*e*2;case wc:return i*e/s.components*s.byteLength;case Ac:return i*e/s.components*s.byteLength;case Vh:return i*e*2/s.components*s.byteLength;case Rc:return i*e*2/s.components*s.byteLength;case zh:return i*e*3/s.components*s.byteLength;case un:return i*e*4/s.components*s.byteLength;case Cc:return i*e*4/s.components*s.byteLength;case Oa:case Fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ba:case za:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Pc:case Dc:return Math.max(i,16)*Math.max(e,8)/4;case Ic:case Lc:return Math.max(i,8)*Math.max(e,8)/2;case kc:case Nc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Uc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Fc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Bc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case zc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Hc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Gc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Vc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Wc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Xc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case $c:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case qc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Yc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Kc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Zc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ha:case Jc:case jc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Wh:case Qc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case el:case tl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ty(i){switch(i){case fi:case Uh:return{byteLength:1,components:1};case Er:case Oh:case wr:return{byteLength:2,components:1};case Tc:case Ec:return{byteLength:2,components:4};case is:case Sc:case kn:return{byteLength:4,components:1};case Fh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:uc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=uc);function om(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ny(i){let e=new WeakMap;function t(o,c){let l=o.array,h=o.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),o.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,h);else{u.sort((d,y)=>d.start-y.start);let f=0;for(let d=1;d<u.length;d++){let y=u[f],g=u[d];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++f,u[f]=g)}u.length=f+1;for(let d=0,y=u.length;d<y;d++){let g=u[d];i.bufferSubData(l,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var iy=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sy=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ry=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ay=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,oy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,cy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ly=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,hy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,uy=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,fy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,dy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,py=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,my=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,gy=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,yy=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,xy=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,_y=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,vy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,My=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,by=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Sy=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ty=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ey=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,wy=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ay=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Ry=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Cy=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Iy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Py=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ly=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Dy="gl_FragColor = linearToOutputTexel( gl_FragColor );",ky=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ny=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Uy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Oy=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Fy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,By=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,zy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Hy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Vy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wy=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Xy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$y=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,qy=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Yy=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Ky=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Zy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Jy=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,jy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Qy=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ex=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,tx=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,nx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ix=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,sx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,rx=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ax=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ox=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cx=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,lx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,hx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ux=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,fx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,px=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,mx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,gx=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,_x=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Mx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,bx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ex=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,wx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ax=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Rx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Cx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ix=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Px=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Lx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Dx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,kx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ux=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ox=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Fx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Bx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,zx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Hx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Gx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Vx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Wx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Xx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,$x=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,qx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Yx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Kx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Zx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Jx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,jx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Qx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,e_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,t_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,n_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,i_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,r_=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,o_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,c_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,l_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,h_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,u_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,f_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,d_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,p_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,m_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,g_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,y_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,x_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,__=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,v_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,M_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,b_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,S_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,T_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,E_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,w_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,A_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,R_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,C_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,I_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,P_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,L_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,D_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,k_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,N_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ke={alphahash_fragment:iy,alphahash_pars_fragment:sy,alphamap_fragment:ry,alphamap_pars_fragment:ay,alphatest_fragment:oy,alphatest_pars_fragment:cy,aomap_fragment:ly,aomap_pars_fragment:hy,batching_pars_vertex:uy,batching_vertex:fy,begin_vertex:dy,beginnormal_vertex:py,bsdfs:my,iridescence_fragment:gy,bumpmap_pars_fragment:yy,clipping_planes_fragment:xy,clipping_planes_pars_fragment:_y,clipping_planes_pars_vertex:vy,clipping_planes_vertex:My,color_fragment:by,color_pars_fragment:Sy,color_pars_vertex:Ty,color_vertex:Ey,common:wy,cube_uv_reflection_fragment:Ay,defaultnormal_vertex:Ry,displacementmap_pars_vertex:Cy,displacementmap_vertex:Iy,emissivemap_fragment:Py,emissivemap_pars_fragment:Ly,colorspace_fragment:Dy,colorspace_pars_fragment:ky,envmap_fragment:Ny,envmap_common_pars_fragment:Uy,envmap_pars_fragment:Oy,envmap_pars_vertex:Fy,envmap_physical_pars_fragment:Ky,envmap_vertex:By,fog_vertex:zy,fog_pars_vertex:Hy,fog_fragment:Gy,fog_pars_fragment:Vy,gradientmap_pars_fragment:Wy,lightmap_pars_fragment:Xy,lights_lambert_fragment:$y,lights_lambert_pars_fragment:qy,lights_pars_begin:Yy,lights_toon_fragment:Zy,lights_toon_pars_fragment:Jy,lights_phong_fragment:jy,lights_phong_pars_fragment:Qy,lights_physical_fragment:ex,lights_physical_pars_fragment:tx,lights_fragment_begin:nx,lights_fragment_maps:ix,lights_fragment_end:sx,logdepthbuf_fragment:rx,logdepthbuf_pars_fragment:ax,logdepthbuf_pars_vertex:ox,logdepthbuf_vertex:cx,map_fragment:lx,map_pars_fragment:hx,map_particle_fragment:ux,map_particle_pars_fragment:fx,metalnessmap_fragment:dx,metalnessmap_pars_fragment:px,morphinstance_vertex:mx,morphcolor_vertex:gx,morphnormal_vertex:yx,morphtarget_pars_vertex:xx,morphtarget_vertex:_x,normal_fragment_begin:vx,normal_fragment_maps:Mx,normal_pars_fragment:bx,normal_pars_vertex:Sx,normal_vertex:Tx,normalmap_pars_fragment:Ex,clearcoat_normal_fragment_begin:wx,clearcoat_normal_fragment_maps:Ax,clearcoat_pars_fragment:Rx,iridescence_pars_fragment:Cx,opaque_fragment:Ix,packing:Px,premultiplied_alpha_fragment:Lx,project_vertex:Dx,dithering_fragment:kx,dithering_pars_fragment:Nx,roughnessmap_fragment:Ux,roughnessmap_pars_fragment:Ox,shadowmap_pars_fragment:Fx,shadowmap_pars_vertex:Bx,shadowmap_vertex:zx,shadowmask_pars_fragment:Hx,skinbase_vertex:Gx,skinning_pars_vertex:Vx,skinning_vertex:Wx,skinnormal_vertex:Xx,specularmap_fragment:$x,specularmap_pars_fragment:qx,tonemapping_fragment:Yx,tonemapping_pars_fragment:Kx,transmission_fragment:Zx,transmission_pars_fragment:Jx,uv_pars_fragment:jx,uv_pars_vertex:Qx,uv_vertex:e_,worldpos_vertex:t_,background_vert:n_,background_frag:i_,backgroundCube_vert:s_,backgroundCube_frag:r_,cube_vert:a_,cube_frag:o_,depth_vert:c_,depth_frag:l_,distanceRGBA_vert:h_,distanceRGBA_frag:u_,equirect_vert:f_,equirect_frag:d_,linedashed_vert:p_,linedashed_frag:m_,meshbasic_vert:g_,meshbasic_frag:y_,meshlambert_vert:x_,meshlambert_frag:__,meshmatcap_vert:v_,meshmatcap_frag:M_,meshnormal_vert:b_,meshnormal_frag:S_,meshphong_vert:T_,meshphong_frag:E_,meshphysical_vert:w_,meshphysical_frag:A_,meshtoon_vert:R_,meshtoon_frag:C_,points_vert:I_,points_frag:P_,shadow_vert:L_,shadow_frag:D_,sprite_vert:k_,sprite_frag:N_},de={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xe},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xe}},envmap:{envMap:{value:null},envMapRotation:{value:new Xe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xe},normalScale:{value:new ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0},uvTransform:{value:new Xe}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xe},alphaMap:{value:null},alphaMapTransform:{value:new Xe},alphaTest:{value:0}}},di={basic:{uniforms:nn([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.fog]),vertexShader:Ke.meshbasic_vert,fragmentShader:Ke.meshbasic_frag},lambert:{uniforms:nn([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new Ce(0)}}]),vertexShader:Ke.meshlambert_vert,fragmentShader:Ke.meshlambert_frag},phong:{uniforms:nn([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30}}]),vertexShader:Ke.meshphong_vert,fragmentShader:Ke.meshphong_frag},standard:{uniforms:nn([de.common,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.roughnessmap,de.metalnessmap,de.fog,de.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag},toon:{uniforms:nn([de.common,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.gradientmap,de.fog,de.lights,{emissive:{value:new Ce(0)}}]),vertexShader:Ke.meshtoon_vert,fragmentShader:Ke.meshtoon_frag},matcap:{uniforms:nn([de.common,de.bumpmap,de.normalmap,de.displacementmap,de.fog,{matcap:{value:null}}]),vertexShader:Ke.meshmatcap_vert,fragmentShader:Ke.meshmatcap_frag},points:{uniforms:nn([de.points,de.fog]),vertexShader:Ke.points_vert,fragmentShader:Ke.points_frag},dashed:{uniforms:nn([de.common,de.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ke.linedashed_vert,fragmentShader:Ke.linedashed_frag},depth:{uniforms:nn([de.common,de.displacementmap]),vertexShader:Ke.depth_vert,fragmentShader:Ke.depth_frag},normal:{uniforms:nn([de.common,de.bumpmap,de.normalmap,de.displacementmap,{opacity:{value:1}}]),vertexShader:Ke.meshnormal_vert,fragmentShader:Ke.meshnormal_frag},sprite:{uniforms:nn([de.sprite,de.fog]),vertexShader:Ke.sprite_vert,fragmentShader:Ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Xe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ke.background_vert,fragmentShader:Ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xe}},vertexShader:Ke.backgroundCube_vert,fragmentShader:Ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ke.cube_vert,fragmentShader:Ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ke.equirect_vert,fragmentShader:Ke.equirect_frag},distanceRGBA:{uniforms:nn([de.common,de.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ke.distanceRGBA_vert,fragmentShader:Ke.distanceRGBA_frag},shadow:{uniforms:nn([de.lights,de.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:Ke.shadow_vert,fragmentShader:Ke.shadow_frag}};di.physical={uniforms:nn([di.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xe},clearcoatNormalScale:{value:new ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xe},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xe},transmissionSamplerSize:{value:new ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xe},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xe},anisotropyVector:{value:new ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xe}}]),vertexShader:Ke.meshphysical_vert,fragmentShader:Ke.meshphysical_frag};var sl={r:0,b:0,g:0},Fs=new Mn,U_=new Fe;function O_(i,e,t,n,s,r,a){let o=new Ce(0),c=r===!0?0:1,l,h,u=null,f=0,d=null;function y(S){let _=S.isScene===!0?S.background:null;return _&&_.isTexture&&(_=(S.backgroundBlurriness>0?t:e).get(_)),_}function g(S){let _=!1,R=y(S);R===null?p(o,c):R&&R.isColor&&(p(R,1),_=!0);let A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(S,_){let R=y(_);R&&(R.isCubeTexture||R.mapping===Ua)?(h===void 0&&(h=new fe(new dt(1,1,1),new Yn({name:"BackgroundCubeMaterial",uniforms:Os(di.backgroundCube.uniforms),vertexShader:di.backgroundCube.vertexShader,fragmentShader:di.backgroundCube.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,P,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Fs.copy(_.backgroundRotation),Fs.x*=-1,Fs.y*=-1,Fs.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1&&(Fs.y*=-1,Fs.z*=-1),h.material.uniforms.envMap.value=R,h.material.uniforms.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(U_.makeRotationFromEuler(Fs)),h.material.toneMapped=Qe.getTransfer(R.colorSpace)!==ft,(u!==R||f!==R.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=R,f=R.version,d=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):R&&R.isTexture&&(l===void 0&&(l=new fe(new Ln(2,2),new Yn({name:"BackgroundMaterial",uniforms:Os(di.background.uniforms),vertexShader:di.background.vertexShader,fragmentShader:di.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=R,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=Qe.getTransfer(R.colorSpace)!==ft,R.matrixAutoUpdate===!0&&R.updateMatrix(),l.material.uniforms.uvTransform.value.copy(R.matrix),(u!==R||f!==R.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=R,f=R.version,d=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function p(S,_){S.getRGB(sl,Jh(i)),n.buffers.color.setClear(sl.r,sl.g,sl.b,_,a)}function M(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),l!==void 0&&(l.geometry.dispose(),l.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(S,_=1){o.set(S),c=_,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,p(o,c)},render:g,addToRenderList:m,dispose:M}}function F_(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(b,k,F,U,O){let J=!1,Y=u(U,F,k);r!==Y&&(r=Y,l(r.object)),J=d(b,U,F,O),J&&y(b,U,F,O),O!==null&&e.update(O,i.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,_(b,k,F,U),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(O).buffer))}function c(){return i.createVertexArray()}function l(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function u(b,k,F){let U=F.wireframe===!0,O=n[b.id];O===void 0&&(O={},n[b.id]=O);let J=O[k.id];J===void 0&&(J={},O[k.id]=J);let Y=J[U];return Y===void 0&&(Y=f(c()),J[U]=Y),Y}function f(b){let k=[],F=[],U=[];for(let O=0;O<t;O++)k[O]=0,F[O]=0,U[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:F,attributeDivisors:U,object:b,attributes:{},index:null}}function d(b,k,F,U){let O=r.attributes,J=k.attributes,Y=0,ee=F.getAttributes();for(let V in ee)if(ee[V].location>=0){let ie=O[V],j=J[V];if(j===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(j=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(j=b.instanceColor)),ie===void 0||ie.attribute!==j||j&&ie.data!==j.data)return!0;Y++}return r.attributesNum!==Y||r.index!==U}function y(b,k,F,U){let O={},J=k.attributes,Y=0,ee=F.getAttributes();for(let V in ee)if(ee[V].location>=0){let ie=J[V];ie===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(ie=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(ie=b.instanceColor));let j={};j.attribute=ie,ie&&ie.data&&(j.data=ie.data),O[V]=j,Y++}r.attributes=O,r.attributesNum=Y,r.index=U}function g(){let b=r.newAttributes;for(let k=0,F=b.length;k<F;k++)b[k]=0}function m(b){p(b,0)}function p(b,k){let F=r.newAttributes,U=r.enabledAttributes,O=r.attributeDivisors;F[b]=1,U[b]===0&&(i.enableVertexAttribArray(b),U[b]=1),O[b]!==k&&(i.vertexAttribDivisor(b,k),O[b]=k)}function M(){let b=r.newAttributes,k=r.enabledAttributes;for(let F=0,U=k.length;F<U;F++)k[F]!==b[F]&&(i.disableVertexAttribArray(F),k[F]=0)}function S(b,k,F,U,O,J,Y){Y===!0?i.vertexAttribIPointer(b,k,F,O,J):i.vertexAttribPointer(b,k,F,U,O,J)}function _(b,k,F,U){g();let O=U.attributes,J=F.getAttributes(),Y=k.defaultAttributeValues;for(let ee in J){let V=J[ee];if(V.location>=0){let ce=O[ee];if(ce===void 0&&(ee==="instanceMatrix"&&b.instanceMatrix&&(ce=b.instanceMatrix),ee==="instanceColor"&&b.instanceColor&&(ce=b.instanceColor)),ce!==void 0){let ie=ce.normalized,j=ce.itemSize,re=e.get(ce);if(re===void 0)continue;let ve=re.buffer,G=re.type,X=re.bytesPerElement,ue=G===i.INT||G===i.UNSIGNED_INT||ce.gpuType===Sc;if(ce.isInterleavedBufferAttribute){let se=ce.data,Se=se.stride,Ne=ce.offset;if(se.isInstancedInterleavedBuffer){for(let Be=0;Be<V.locationSize;Be++)p(V.location+Be,se.meshPerAttribute);b.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let Be=0;Be<V.locationSize;Be++)m(V.location+Be);i.bindBuffer(i.ARRAY_BUFFER,ve);for(let Be=0;Be<V.locationSize;Be++)S(V.location+Be,j/V.locationSize,G,ie,Se*X,(Ne+j/V.locationSize*Be)*X,ue)}else{if(ce.isInstancedBufferAttribute){for(let se=0;se<V.locationSize;se++)p(V.location+se,ce.meshPerAttribute);b.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let se=0;se<V.locationSize;se++)m(V.location+se);i.bindBuffer(i.ARRAY_BUFFER,ve);for(let se=0;se<V.locationSize;se++)S(V.location+se,j/V.locationSize,G,ie,j*X,j/V.locationSize*se*X,ue)}}else if(Y!==void 0){let ie=Y[ee];if(ie!==void 0)switch(ie.length){case 2:i.vertexAttrib2fv(V.location,ie);break;case 3:i.vertexAttrib3fv(V.location,ie);break;case 4:i.vertexAttrib4fv(V.location,ie);break;default:i.vertexAttrib1fv(V.location,ie)}}}}M()}function R(){D();for(let b in n){let k=n[b];for(let F in k){let U=k[F];for(let O in U)h(U[O].object),delete U[O];delete k[F]}delete n[b]}}function A(b){if(n[b.id]===void 0)return;let k=n[b.id];for(let F in k){let U=k[F];for(let O in U)h(U[O].object),delete U[O];delete k[F]}delete n[b.id]}function P(b){for(let k in n){let F=n[k];if(F[b.id]===void 0)continue;let U=F[b.id];for(let O in U)h(U[O].object),delete U[O];delete F[b.id]}}function D(){T(),a=!0,r!==s&&(r=s,l(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:D,resetDefaultState:T,dispose:R,releaseStatesOfGeometry:A,releaseStatesOfProgram:P,initAttributes:g,enableAttribute:m,disableUnusedAttributes:M}}function B_(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function a(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function o(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let d=0;for(let y=0;y<u;y++)d+=h[y];t.update(d,n,1)}function c(l,h,u,f){if(u===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let y=0;y<l.length;y++)a(l[y],h[y],f[y]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let y=0;for(let g=0;g<u;g++)y+=h[g]*f[g];t.update(y,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function z_(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(P){return!(P!==un&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){let D=P===wr&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==fi&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==kn&&!D)}function c(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=y>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:y,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:_,vertexTextures:R,maxSamples:A}}function H_(i){let e=this,t=null,n=0,s=!1,r=!1,a=new In,o=new Xe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let y=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||y===null||y.length===0||r&&!m)r?h(null):l();else{let M=r?0:n,S=M*4,_=p.clippingState||null;c.value=_,_=h(y,f,S,d);for(let R=0;R!==S;++R)_[R]=t[R];p.clippingState=_,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,y){let g=u!==null?u.length:0,m=null;if(g!==0){if(m=c.value,y!==!0||m===null){let p=d+g*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<p)&&(m=new Float32Array(p));for(let S=0,_=d;S!==g;++S,_+=4)a.copy(u[S]).applyMatrix4(M,o),a.normal.toArray(m,_),m[_+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function G_(i){let e=new WeakMap;function t(a,o){return o===vc?a.mapping=Ls:o===Mc&&(a.mapping=Ds),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===vc||o===Mc)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new Vo(c.height);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Cr=4,Fp=[.125,.215,.35,.446,.526,.582],Hs=20,nu=new Li,Bp=new Ce,iu=null,su=0,ru=0,au=!1,zs=(1+Math.sqrt(5))/2,Rr=1/zs,zp=[new L(-zs,Rr,0),new L(zs,Rr,0),new L(-Rr,0,zs),new L(Rr,0,zs),new L(0,zs,-Rr),new L(0,zs,Rr),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],ol=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){iu=this._renderer.getRenderTarget(),su=this._renderer.getActiveCubeFace(),ru=this._renderer.getActiveMipmapLevel(),au=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Gp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(iu,su,ru),this._renderer.xr.enabled=au,e.scissorTest=!1,rl(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ls||e.mapping===Ds?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),iu=this._renderer.getRenderTarget(),su=this._renderer.getActiveCubeFace(),ru=this._renderer.getActiveMipmapLevel(),au=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:an,minFilter:an,generateMipmaps:!1,type:wr,format:un,colorSpace:Kt,depthBuffer:!1},s=Hp(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Hp(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=V_(r)),this._blurMaterial=W_(r,e,t)}return s}_compileMaterial(e){let t=new fe(this._lodPlanes[0],e);this._renderer.compile(t,nu)}_sceneToCubeUV(e,t,n,s){let o=new Lt(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Bp),h.toneMapping=Ni,h.autoClear=!1;let d=new cn({name:"PMREM.Background",side:Zt,depthWrite:!1,depthTest:!1}),y=new fe(new dt,d),g=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,g=!0):(d.color.copy(Bp),g=!0);for(let p=0;p<6;p++){let M=p%3;M===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):M===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));let S=this._cubeSize;rl(s,M*S,p>2?S:0,S,S),h.setRenderTarget(s),g&&h.render(y,o),h.render(e,o)}y.geometry.dispose(),y.material.dispose(),h.toneMapping=f,h.autoClear=u,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ls||e.mapping===Ds;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Gp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new fe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;rl(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,nu)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=zp[(s-r-1)%zp.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new fe(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Hs-1),g=r/y,m=isFinite(r)?1+Math.floor(h*g):Hs;m>Hs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Hs}`);let p=[],M=0;for(let P=0;P<Hs;++P){let D=P/g,T=Math.exp(-D*D/2);p.push(T),P===0?M+=T:P<m&&(M+=2*T)}for(let P=0;P<p.length;P++)p[P]=p[P]/M;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:S}=this;f.dTheta.value=y,f.mipInt.value=S-n;let _=this._sizeLods[s],R=3*_*(s>S-Cr?s-S+Cr:0),A=4*(this._cubeSize-_);rl(t,R,A,3*_,2*_),c.setRenderTarget(t),c.render(u,nu)}};function V_(i){let e=[],t=[],n=[],s=i,r=i-Cr+1+Fp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-Cr?c=Fp[a-i+Cr-1]:a===0&&(c=0),n.push(c);let l=1/(o-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,y=6,g=3,m=2,p=1,M=new Float32Array(g*y*d),S=new Float32Array(m*y*d),_=new Float32Array(p*y*d);for(let A=0;A<d;A++){let P=A%3*2/3-1,D=A>2?0:-1,T=[P,D,0,P+2/3,D,0,P+2/3,D+1,0,P,D,0,P+2/3,D+1,0,P,D+1,0];M.set(T,g*y*A),S.set(f,m*y*A);let b=[A,A,A,A,A,A];_.set(b,p*y*A)}let R=new Ft;R.setAttribute("position",new At(M,g)),R.setAttribute("uv",new At(S,m)),R.setAttribute("faceIndex",new At(_,p)),e.push(R),s>Cr&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Hp(i,e,t){let n=new ai(i,e,t);return n.texture.mapping=Ua,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function rl(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function W_(i,e,t){let n=new Float32Array(Hs),s=new L(0,1,0);return new Yn({name:"SphericalGaussianBlur",defines:{n:Hs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:gu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Gp(){return new Yn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:gu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Vp(){return new Yn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:gu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function gu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function X_(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===vc||c===Mc,h=c===Ls||c===Ds;if(l||h){let u=e.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new ol(i)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return l&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new ol(i)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let c=0,l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function $_(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Us("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function q_(i,e,t,n){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let y in f.attributes)e.remove(f.attributes[y]);f.removeEventListener("dispose",a),delete s[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function c(u){let f=u.attributes;for(let d in f)e.update(f[d],i.ARRAY_BUFFER)}function l(u){let f=[],d=u.index,y=u.attributes.position,g=0;if(d!==null){let M=d.array;g=d.version;for(let S=0,_=M.length;S<_;S+=3){let R=M[S+0],A=M[S+1],P=M[S+2];f.push(R,A,A,P,P,R)}}else if(y!==void 0){let M=y.array;g=y.version;for(let S=0,_=M.length/3-1;S<_;S+=3){let R=S+0,A=S+1,P=S+2;f.push(R,A,A,P,P,R)}}else return;let m=new(Zh(f)?ua:ha)(f,1);m.version=g;let p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function Y_(i,e,t){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*a),t.update(d,n,1)}function l(f,d,y){y!==0&&(i.drawElementsInstanced(n,d,r,f*a,y),t.update(d,n,y))}function h(f,d,y){if(y===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,y);let m=0;for(let p=0;p<y;p++)m+=d[p];t.update(m,n,1)}function u(f,d,y,g){if(y===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)l(f[p]/a,d[p],g[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,g,0,y);let p=0;for(let M=0;M<y;M++)p+=d[M]*g[M];t.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function K_(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Z_(i,e,t){let n=new WeakMap,s=new at;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==u){let T=function(){P.dispose(),n.delete(o),o.removeEventListener("dispose",T)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],S=0;d===!0&&(S=1),y===!0&&(S=2),g===!0&&(S=3);let _=o.attributes.position.count*S,R=1;_>e.maxTextureSize&&(R=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let A=new Float32Array(_*R*4*u),P=new la(A,_,R,u);P.type=kn,P.needsUpdate=!0;let D=S*4;for(let b=0;b<u;b++){let k=m[b],F=p[b],U=M[b],O=_*R*4*b;for(let J=0;J<k.count;J++){let Y=J*D;d===!0&&(s.fromBufferAttribute(k,J),A[O+Y+0]=s.x,A[O+Y+1]=s.y,A[O+Y+2]=s.z,A[O+Y+3]=0),y===!0&&(s.fromBufferAttribute(F,J),A[O+Y+4]=s.x,A[O+Y+5]=s.y,A[O+Y+6]=s.z,A[O+Y+7]=0),g===!0&&(s.fromBufferAttribute(U,J),A[O+Y+8]=s.x,A[O+Y+9]=s.y,A[O+Y+10]=s.z,A[O+Y+11]=U.itemSize===4?s.w:1)}}f={count:u,texture:P,size:new ge(_,R)},n.set(o,f),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let d=0;for(let g=0;g<l.length;g++)d+=l[g];let y=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",y),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function J_(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return u}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var cm=new Ut,Wp=new xa(1,1),lm=new la,hm=new Ho,um=new da,Xp=[],$p=[],qp=new Float32Array(16),Yp=new Float32Array(9),Kp=new Float32Array(4);function Pr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Xp[s];if(r===void 0&&(r=new Float32Array(s),Xp[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Bt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function zt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function cl(i,e){let t=$p[e];t===void 0&&(t=new Int32Array(e),$p[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function j_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Q_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;i.uniform2fv(this.addr,e),zt(t,e)}}function ev(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Bt(t,e))return;i.uniform3fv(this.addr,e),zt(t,e)}}function tv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;i.uniform4fv(this.addr,e),zt(t,e)}}function nv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Bt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),zt(t,e)}else{if(Bt(t,n))return;Kp.set(n),i.uniformMatrix2fv(this.addr,!1,Kp),zt(t,n)}}function iv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Bt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),zt(t,e)}else{if(Bt(t,n))return;Yp.set(n),i.uniformMatrix3fv(this.addr,!1,Yp),zt(t,n)}}function sv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Bt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),zt(t,e)}else{if(Bt(t,n))return;qp.set(n),i.uniformMatrix4fv(this.addr,!1,qp),zt(t,n)}}function rv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function av(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;i.uniform2iv(this.addr,e),zt(t,e)}}function ov(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;i.uniform3iv(this.addr,e),zt(t,e)}}function cv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;i.uniform4iv(this.addr,e),zt(t,e)}}function lv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function hv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;i.uniform2uiv(this.addr,e),zt(t,e)}}function uv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;i.uniform3uiv(this.addr,e),zt(t,e)}}function fv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;i.uniform4uiv(this.addr,e),zt(t,e)}}function dv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Wp.compareFunction=$h,r=Wp):r=cm,t.setTexture2D(e||r,s)}function pv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||hm,s)}function mv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||um,s)}function gv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||lm,s)}function yv(i){switch(i){case 5126:return j_;case 35664:return Q_;case 35665:return ev;case 35666:return tv;case 35674:return nv;case 35675:return iv;case 35676:return sv;case 5124:case 35670:return rv;case 35667:case 35671:return av;case 35668:case 35672:return ov;case 35669:case 35673:return cv;case 5125:return lv;case 36294:return hv;case 36295:return uv;case 36296:return fv;case 35678:case 36198:case 36298:case 36306:case 35682:return dv;case 35679:case 36299:case 36307:return pv;case 35680:case 36300:case 36308:case 36293:return mv;case 36289:case 36303:case 36311:case 36292:return gv}}function xv(i,e){i.uniform1fv(this.addr,e)}function _v(i,e){let t=Pr(e,this.size,2);i.uniform2fv(this.addr,t)}function vv(i,e){let t=Pr(e,this.size,3);i.uniform3fv(this.addr,t)}function Mv(i,e){let t=Pr(e,this.size,4);i.uniform4fv(this.addr,t)}function bv(i,e){let t=Pr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Sv(i,e){let t=Pr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Tv(i,e){let t=Pr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Ev(i,e){i.uniform1iv(this.addr,e)}function wv(i,e){i.uniform2iv(this.addr,e)}function Av(i,e){i.uniform3iv(this.addr,e)}function Rv(i,e){i.uniform4iv(this.addr,e)}function Cv(i,e){i.uniform1uiv(this.addr,e)}function Iv(i,e){i.uniform2uiv(this.addr,e)}function Pv(i,e){i.uniform3uiv(this.addr,e)}function Lv(i,e){i.uniform4uiv(this.addr,e)}function Dv(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Bt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||cm,r[a])}function kv(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Bt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||hm,r[a])}function Nv(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Bt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||um,r[a])}function Uv(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Bt(n,r)||(i.uniform1iv(this.addr,r),zt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||lm,r[a])}function Ov(i){switch(i){case 5126:return xv;case 35664:return _v;case 35665:return vv;case 35666:return Mv;case 35674:return bv;case 35675:return Sv;case 35676:return Tv;case 5124:case 35670:return Ev;case 35667:case 35671:return wv;case 35668:case 35672:return Av;case 35669:case 35673:return Rv;case 5125:return Cv;case 36294:return Iv;case 36295:return Pv;case 36296:return Lv;case 35678:case 36198:case 36298:case 36306:case 35682:return Dv;case 35679:case 36299:case 36307:return kv;case 35680:case 36300:case 36308:case 36293:return Nv;case 36289:case 36303:case 36311:case 36292:return Uv}}var cu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=yv(t.type)}},lu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ov(t.type)}},hu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},ou=/(\w+)(\])?(\[|\.)?/g;function Zp(i,e){i.seq.push(e),i.map[e.id]=e}function Fv(i,e,t){let n=i.name,s=n.length;for(ou.lastIndex=0;;){let r=ou.exec(n),a=ou.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Zp(t,l===void 0?new cu(o,i,e):new lu(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new hu(o),Zp(t,u)),t=u}}}var Ir=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Fv(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Jp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Bv=37297,zv=0;function Hv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var jp=new Xe;function Gv(i){Qe._getMatrix(jp,Qe.workingColorSpace,i);let e=`mat3( ${jp.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(i)){case aa:return[e,"LinearTransferOETF"];case ft:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Qp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Hv(i.getShaderSource(e),a)}else return s}function Vv(i,e){let t=Gv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Wv(i,e){let t;switch(e){case cp:t="Linear";break;case lp:t="Reinhard";break;case hp:t="Cineon";break;case up:t="ACESFilmic";break;case dp:t="AgX";break;case pp:t="Neutral";break;case fp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var al=new L;function Xv(){Qe.getLuminanceCoefficients(al);let i=al.x.toFixed(4),e=al.y.toFixed(4),t=al.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function $v(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Va).join(`
`)}function qv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Yv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Va(i){return i!==""}function em(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function tm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Kv=/^[ \t]*#include +<([\w\d./]+)>/gm;function uu(i){return i.replace(Kv,Jv)}var Zv=new Map;function Jv(i,e){let t=Ke[e];if(t===void 0){let n=Zv.get(e);if(n!==void 0)t=Ke[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return uu(t)}var jv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nm(i){return i.replace(jv,Qv)}function Qv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function im(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function eM(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Ih?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===fc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ui&&(e="SHADOWMAP_TYPE_VSM"),e}function tM(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ls:case Ds:e="ENVMAP_TYPE_CUBE";break;case Ua:e="ENVMAP_TYPE_CUBE_UV";break}return e}function nM(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ds:e="ENVMAP_MODE_REFRACTION";break}return e}function iM(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case kh:e="ENVMAP_BLENDING_MULTIPLY";break;case ap:e="ENVMAP_BLENDING_MIX";break;case op:e="ENVMAP_BLENDING_ADD";break}return e}function sM(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function rM(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=eM(t),l=tM(t),h=nM(t),u=iM(t),f=sM(t),d=$v(t),y=qv(r),g=s.createProgram(),m,p,M=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Va).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Va).join(`
`),p.length>0&&(p+=`
`)):(m=[im(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Va).join(`
`),p=[im(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ni?"#define TONE_MAPPING":"",t.toneMapping!==Ni?Ke.tonemapping_pars_fragment:"",t.toneMapping!==Ni?Wv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ke.colorspace_pars_fragment,Vv("linearToOutputTexel",t.outputColorSpace),Xv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Va).join(`
`)),a=uu(a),a=em(a,t),a=tm(a,t),o=uu(o),o=em(o,t),o=tm(o,t),a=nm(a),o=nm(o),t.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===qh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===qh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let S=M+m+a,_=M+p+o,R=Jp(s,s.VERTEX_SHADER,S),A=Jp(s,s.FRAGMENT_SHADER,_);s.attachShader(g,R),s.attachShader(g,A),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function P(k){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(g).trim(),U=s.getShaderInfoLog(R).trim(),O=s.getShaderInfoLog(A).trim(),J=!0,Y=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(J=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,R,A);else{let ee=Qp(s,R,"vertex"),V=Qp(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+k.name+`
Material Type: `+k.type+`

Program Info Log: `+F+`
`+ee+`
`+V)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(U===""||O==="")&&(Y=!1);Y&&(k.diagnostics={runnable:J,programLog:F,vertexShader:{log:U,prefix:m},fragmentShader:{log:O,prefix:p}})}s.deleteShader(R),s.deleteShader(A),D=new Ir(s,g),T=Yv(s,g)}let D;this.getUniforms=function(){return D===void 0&&P(this),D};let T;this.getAttributes=function(){return T===void 0&&P(this),T};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(g,Bv)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=zv++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=R,this.fragmentShader=A,this}var aM=0,fu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new du(e),t.set(e,n)),n}},du=class{constructor(e){this.id=aM++,this.code=e,this.usedTimes=0}};function oM(i,e,t,n,s,r,a){let o=new ur,c=new fu,l=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(T){return l.add(T),T===0?"uv":`uv${T}`}function m(T,b,k,F,U){let O=F.fog,J=U.geometry,Y=T.isMeshStandardMaterial?F.environment:null,ee=(T.isMeshStandardMaterial?t:e).get(T.envMap||Y),V=ee&&ee.mapping===Ua?ee.image.height:null,ce=y[T.type];T.precision!==null&&(d=s.getMaxPrecision(T.precision),d!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",d,"instead."));let ie=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,j=ie!==void 0?ie.length:0,re=0;J.morphAttributes.position!==void 0&&(re=1),J.morphAttributes.normal!==void 0&&(re=2),J.morphAttributes.color!==void 0&&(re=3);let ve,G,X,ue;if(ce){let ht=di[ce];ve=ht.vertexShader,G=ht.fragmentShader}else ve=T.vertexShader,G=T.fragmentShader,c.update(T),X=c.getVertexShaderID(T),ue=c.getFragmentShaderID(T);let se=i.getRenderTarget(),Se=i.state.buffers.depth.getReversed(),Ne=U.isInstancedMesh===!0,Be=U.isBatchedMesh===!0,yt=!!T.map,je=!!T.matcap,Rt=!!ee,N=!!T.aoMap,wn=!!T.lightMap,et=!!T.bumpMap,tt=!!T.normalMap,Pe=!!T.displacementMap,_t=!!T.emissiveMap,Le=!!T.metalnessMap,I=!!T.roughnessMap,E=T.anisotropy>0,W=T.clearcoat>0,te=T.dispersion>0,ae=T.iridescence>0,Q=T.sheen>0,Re=T.transmission>0,xe=E&&!!T.anisotropyMap,Te=W&&!!T.clearcoatMap,it=W&&!!T.clearcoatNormalMap,le=W&&!!T.clearcoatRoughnessMap,Ee=ae&&!!T.iridescenceMap,Oe=ae&&!!T.iridescenceThicknessMap,ze=Q&&!!T.sheenColorMap,we=Q&&!!T.sheenRoughnessMap,nt=!!T.specularMap,qe=!!T.specularColorMap,xt=!!T.specularIntensityMap,B=Re&&!!T.transmissionMap,pe=Re&&!!T.thicknessMap,Z=!!T.gradientMap,ne=!!T.alphaMap,Me=T.alphaTest>0,_e=!!T.alphaHash,$e=!!T.extensions,Et=Ni;T.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(Et=i.toneMapping);let Qt={shaderID:ce,shaderType:T.type,shaderName:T.name,vertexShader:ve,fragmentShader:G,defines:T.defines,customVertexShaderID:X,customFragmentShaderID:ue,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:d,batching:Be,batchingColor:Be&&U._colorsTexture!==null,instancing:Ne,instancingColor:Ne&&U.instanceColor!==null,instancingMorph:Ne&&U.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:se===null?i.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:Kt,alphaToCoverage:!!T.alphaToCoverage,map:yt,matcap:je,envMap:Rt,envMapMode:Rt&&ee.mapping,envMapCubeUVHeight:V,aoMap:N,lightMap:wn,bumpMap:et,normalMap:tt,displacementMap:f&&Pe,emissiveMap:_t,normalMapObjectSpace:tt&&T.normalMapType===bp,normalMapTangentSpace:tt&&T.normalMapType===il,metalnessMap:Le,roughnessMap:I,anisotropy:E,anisotropyMap:xe,clearcoat:W,clearcoatMap:Te,clearcoatNormalMap:it,clearcoatRoughnessMap:le,dispersion:te,iridescence:ae,iridescenceMap:Ee,iridescenceThicknessMap:Oe,sheen:Q,sheenColorMap:ze,sheenRoughnessMap:we,specularMap:nt,specularColorMap:qe,specularIntensityMap:xt,transmission:Re,transmissionMap:B,thicknessMap:pe,gradientMap:Z,opaque:T.transparent===!1&&T.blending===vs&&T.alphaToCoverage===!1,alphaMap:ne,alphaTest:Me,alphaHash:_e,combine:T.combine,mapUv:yt&&g(T.map.channel),aoMapUv:N&&g(T.aoMap.channel),lightMapUv:wn&&g(T.lightMap.channel),bumpMapUv:et&&g(T.bumpMap.channel),normalMapUv:tt&&g(T.normalMap.channel),displacementMapUv:Pe&&g(T.displacementMap.channel),emissiveMapUv:_t&&g(T.emissiveMap.channel),metalnessMapUv:Le&&g(T.metalnessMap.channel),roughnessMapUv:I&&g(T.roughnessMap.channel),anisotropyMapUv:xe&&g(T.anisotropyMap.channel),clearcoatMapUv:Te&&g(T.clearcoatMap.channel),clearcoatNormalMapUv:it&&g(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:le&&g(T.clearcoatRoughnessMap.channel),iridescenceMapUv:Ee&&g(T.iridescenceMap.channel),iridescenceThicknessMapUv:Oe&&g(T.iridescenceThicknessMap.channel),sheenColorMapUv:ze&&g(T.sheenColorMap.channel),sheenRoughnessMapUv:we&&g(T.sheenRoughnessMap.channel),specularMapUv:nt&&g(T.specularMap.channel),specularColorMapUv:qe&&g(T.specularColorMap.channel),specularIntensityMapUv:xt&&g(T.specularIntensityMap.channel),transmissionMapUv:B&&g(T.transmissionMap.channel),thicknessMapUv:pe&&g(T.thicknessMap.channel),alphaMapUv:ne&&g(T.alphaMap.channel),vertexTangents:!!J.attributes.tangent&&(tt||E),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!J.attributes.uv&&(yt||ne),fog:!!O,useFog:T.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Se,skinning:U.isSkinnedMesh===!0,morphTargets:J.morphAttributes.position!==void 0,morphNormals:J.morphAttributes.normal!==void 0,morphColors:J.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:re,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:i.shadowMap.enabled&&k.length>0,shadowMapType:i.shadowMap.type,toneMapping:Et,decodeVideoTexture:yt&&T.map.isVideoTexture===!0&&Qe.getTransfer(T.map.colorSpace)===ft,decodeVideoTextureEmissive:_t&&T.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(T.emissiveMap.colorSpace)===ft,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===Dn,flipSided:T.side===Zt,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:$e&&T.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($e&&T.extensions.multiDraw===!0||Be)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return Qt.vertexUv1s=l.has(1),Qt.vertexUv2s=l.has(2),Qt.vertexUv3s=l.has(3),l.clear(),Qt}function p(T){let b=[];if(T.shaderID?b.push(T.shaderID):(b.push(T.customVertexShaderID),b.push(T.customFragmentShaderID)),T.defines!==void 0)for(let k in T.defines)b.push(k),b.push(T.defines[k]);return T.isRawShaderMaterial===!1&&(M(b,T),S(b,T),b.push(i.outputColorSpace)),b.push(T.customProgramCacheKey),b.join()}function M(T,b){T.push(b.precision),T.push(b.outputColorSpace),T.push(b.envMapMode),T.push(b.envMapCubeUVHeight),T.push(b.mapUv),T.push(b.alphaMapUv),T.push(b.lightMapUv),T.push(b.aoMapUv),T.push(b.bumpMapUv),T.push(b.normalMapUv),T.push(b.displacementMapUv),T.push(b.emissiveMapUv),T.push(b.metalnessMapUv),T.push(b.roughnessMapUv),T.push(b.anisotropyMapUv),T.push(b.clearcoatMapUv),T.push(b.clearcoatNormalMapUv),T.push(b.clearcoatRoughnessMapUv),T.push(b.iridescenceMapUv),T.push(b.iridescenceThicknessMapUv),T.push(b.sheenColorMapUv),T.push(b.sheenRoughnessMapUv),T.push(b.specularMapUv),T.push(b.specularColorMapUv),T.push(b.specularIntensityMapUv),T.push(b.transmissionMapUv),T.push(b.thicknessMapUv),T.push(b.combine),T.push(b.fogExp2),T.push(b.sizeAttenuation),T.push(b.morphTargetsCount),T.push(b.morphAttributeCount),T.push(b.numDirLights),T.push(b.numPointLights),T.push(b.numSpotLights),T.push(b.numSpotLightMaps),T.push(b.numHemiLights),T.push(b.numRectAreaLights),T.push(b.numDirLightShadows),T.push(b.numPointLightShadows),T.push(b.numSpotLightShadows),T.push(b.numSpotLightShadowsWithMaps),T.push(b.numLightProbes),T.push(b.shadowMapType),T.push(b.toneMapping),T.push(b.numClippingPlanes),T.push(b.numClipIntersection),T.push(b.depthPacking)}function S(T,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),T.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),T.push(o.mask)}function _(T){let b=y[T.type],k;if(b){let F=di[b];k=Np.clone(F.uniforms)}else k=T.uniforms;return k}function R(T,b){let k;for(let F=0,U=h.length;F<U;F++){let O=h[F];if(O.cacheKey===b){k=O,++k.usedTimes;break}}return k===void 0&&(k=new rM(i,b,T,r),h.push(k)),k}function A(T){if(--T.usedTimes===0){let b=h.indexOf(T);h[b]=h[h.length-1],h.pop(),T.destroy()}}function P(T){c.remove(T)}function D(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:_,acquireProgram:R,releaseProgram:A,releaseShaderCache:P,programs:h,dispose:D}}function cM(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function lM(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function sm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function rm(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,f,d,y,g,m){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:y,renderOrder:u.renderOrder,z:g,group:m},i[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=y,p.renderOrder=u.renderOrder,p.z=g,p.group=m),e++,p}function o(u,f,d,y,g,m){let p=a(u,f,d,y,g,m);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):t.push(p)}function c(u,f,d,y,g,m){let p=a(u,f,d,y,g,m);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,f){t.length>1&&t.sort(u||lM),n.length>1&&n.sort(f||sm),s.length>1&&s.sort(f||sm)}function h(){for(let u=e,f=i.length;u<f;u++){let d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function hM(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new rm,i.set(n,[a])):s>=r.length?(a=new rm,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function uM(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new Ce};break;case"SpotLight":t={position:new L,direction:new L,color:new Ce,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new Ce,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new Ce,groundColor:new Ce};break;case"RectAreaLight":t={color:new Ce,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function fM(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var dM=0;function pM(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function mM(i){let e=new uM,t=fM(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let s=new L,r=new Fe,a=new Fe;function o(l){let h=0,u=0,f=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let d=0,y=0,g=0,m=0,p=0,M=0,S=0,_=0,R=0,A=0,P=0;l.sort(pM);for(let T=0,b=l.length;T<b;T++){let k=l[T],F=k.color,U=k.intensity,O=k.distance,J=k.shadow&&k.shadow.map?k.shadow.map.texture:null;if(k.isAmbientLight)h+=F.r*U,u+=F.g*U,f+=F.b*U;else if(k.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(k.sh.coefficients[Y],U);P++}else if(k.isDirectionalLight){let Y=e.get(k);if(Y.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let ee=k.shadow,V=t.get(k);V.shadowIntensity=ee.intensity,V.shadowBias=ee.bias,V.shadowNormalBias=ee.normalBias,V.shadowRadius=ee.radius,V.shadowMapSize=ee.mapSize,n.directionalShadow[d]=V,n.directionalShadowMap[d]=J,n.directionalShadowMatrix[d]=k.shadow.matrix,M++}n.directional[d]=Y,d++}else if(k.isSpotLight){let Y=e.get(k);Y.position.setFromMatrixPosition(k.matrixWorld),Y.color.copy(F).multiplyScalar(U),Y.distance=O,Y.coneCos=Math.cos(k.angle),Y.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),Y.decay=k.decay,n.spot[g]=Y;let ee=k.shadow;if(k.map&&(n.spotLightMap[R]=k.map,R++,ee.updateMatrices(k),k.castShadow&&A++),n.spotLightMatrix[g]=ee.matrix,k.castShadow){let V=t.get(k);V.shadowIntensity=ee.intensity,V.shadowBias=ee.bias,V.shadowNormalBias=ee.normalBias,V.shadowRadius=ee.radius,V.shadowMapSize=ee.mapSize,n.spotShadow[g]=V,n.spotShadowMap[g]=J,_++}g++}else if(k.isRectAreaLight){let Y=e.get(k);Y.color.copy(F).multiplyScalar(U),Y.halfWidth.set(k.width*.5,0,0),Y.halfHeight.set(0,k.height*.5,0),n.rectArea[m]=Y,m++}else if(k.isPointLight){let Y=e.get(k);if(Y.color.copy(k.color).multiplyScalar(k.intensity),Y.distance=k.distance,Y.decay=k.decay,k.castShadow){let ee=k.shadow,V=t.get(k);V.shadowIntensity=ee.intensity,V.shadowBias=ee.bias,V.shadowNormalBias=ee.normalBias,V.shadowRadius=ee.radius,V.shadowMapSize=ee.mapSize,V.shadowCameraNear=ee.camera.near,V.shadowCameraFar=ee.camera.far,n.pointShadow[y]=V,n.pointShadowMap[y]=J,n.pointShadowMatrix[y]=k.shadow.matrix,S++}n.point[y]=Y,y++}else if(k.isHemisphereLight){let Y=e.get(k);Y.skyColor.copy(k.color).multiplyScalar(U),Y.groundColor.copy(k.groundColor).multiplyScalar(U),n.hemi[p]=Y,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=de.LTC_FLOAT_1,n.rectAreaLTC2=de.LTC_FLOAT_2):(n.rectAreaLTC1=de.LTC_HALF_1,n.rectAreaLTC2=de.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let D=n.hash;(D.directionalLength!==d||D.pointLength!==y||D.spotLength!==g||D.rectAreaLength!==m||D.hemiLength!==p||D.numDirectionalShadows!==M||D.numPointShadows!==S||D.numSpotShadows!==_||D.numSpotMaps!==R||D.numLightProbes!==P)&&(n.directional.length=d,n.spot.length=g,n.rectArea.length=m,n.point.length=y,n.hemi.length=p,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=_+R-A,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=P,D.directionalLength=d,D.pointLength=y,D.spotLength=g,D.rectAreaLength=m,D.hemiLength=p,D.numDirectionalShadows=M,D.numPointShadows=S,D.numSpotShadows=_,D.numSpotMaps=R,D.numLightProbes=P,n.version=dM++)}function c(l,h){let u=0,f=0,d=0,y=0,g=0,m=h.matrixWorldInverse;for(let p=0,M=l.length;p<M;p++){let S=l[p];if(S.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),u++}else if(S.isSpotLight){let _=n.spot[d];_.position.setFromMatrixPosition(S.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),d++}else if(S.isRectAreaLight){let _=n.rectArea[y];_.position.setFromMatrixPosition(S.matrixWorld),_.position.applyMatrix4(m),a.identity(),r.copy(S.matrixWorld),r.premultiply(m),a.extractRotation(r),_.halfWidth.set(S.width*.5,0,0),_.halfHeight.set(0,S.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),y++}else if(S.isPointLight){let _=n.point[f];_.position.setFromMatrixPosition(S.matrixWorld),_.position.applyMatrix4(m),f++}else if(S.isHemisphereLight){let _=n.hemi[g];_.direction.setFromMatrixPosition(S.matrixWorld),_.direction.transformDirection(m),g++}}}return{setup:o,setupView:c,state:n}}function am(i){let e=new mM(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function gM(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new am(i),e.set(s,[o])):r>=a.length?(o=new am(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var yM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function _M(i,e,t){let n=new gr,s=new ge,r=new ge,a=new at,o=new tc({depthPacking:Mp}),c=new nc,l={},h=t.maxTextureSize,u={[qn]:Zt,[Zt]:qn,[Dn]:Dn},f=new Yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ge},radius:{value:4}},vertexShader:yM,fragmentShader:xM}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let y=new Ft;y.setAttribute("position",new At(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new fe(y,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ih;let p=this.type;this.render=function(A,P,D){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;let T=i.getRenderTarget(),b=i.getActiveCubeFace(),k=i.getActiveMipmapLevel(),F=i.state;F.setBlending(ki),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let U=p!==ui&&this.type===ui,O=p===ui&&this.type!==ui;for(let J=0,Y=A.length;J<Y;J++){let ee=A[J],V=ee.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",ee,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let ce=V.getFrameExtents();if(s.multiply(ce),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ce.x),s.x=r.x*ce.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ce.y),s.y=r.y*ce.y,V.mapSize.y=r.y)),V.map===null||U===!0||O===!0){let j=this.type!==ui?{minFilter:Nt,magFilter:Nt}:{};V.map!==null&&V.map.dispose(),V.map=new ai(s.x,s.y,j),V.map.texture.name=ee.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();let ie=V.getViewportCount();for(let j=0;j<ie;j++){let re=V.getViewport(j);a.set(r.x*re.x,r.y*re.y,r.x*re.z,r.y*re.w),F.viewport(a),V.updateMatrices(ee,j),n=V.getFrustum(),_(P,D,V.camera,ee,this.type)}V.isPointLightShadow!==!0&&this.type===ui&&M(V,D),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(T,b,k)};function M(A,P){let D=e.update(g);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new ai(s.x,s.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(P,null,D,f,g,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(P,null,D,d,g,null)}function S(A,P,D,T){let b=null,k=D.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(k!==void 0)b=k;else if(b=D.isPointLight===!0?c:o,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){let F=b.uuid,U=P.uuid,O=l[F];O===void 0&&(O={},l[F]=O);let J=O[U];J===void 0&&(J=b.clone(),O[U]=J,P.addEventListener("dispose",R)),b=J}if(b.visible=P.visible,b.wireframe=P.wireframe,T===ui?b.side=P.shadowSide!==null?P.shadowSide:P.side:b.side=P.shadowSide!==null?P.shadowSide:u[P.side],b.alphaMap=P.alphaMap,b.alphaTest=P.alphaTest,b.map=P.map,b.clipShadows=P.clipShadows,b.clippingPlanes=P.clippingPlanes,b.clipIntersection=P.clipIntersection,b.displacementMap=P.displacementMap,b.displacementScale=P.displacementScale,b.displacementBias=P.displacementBias,b.wireframeLinewidth=P.wireframeLinewidth,b.linewidth=P.linewidth,D.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let F=i.properties.get(b);F.light=D}return b}function _(A,P,D,T,b){if(A.visible===!1)return;if(A.layers.test(P.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&b===ui)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,A.matrixWorld);let U=e.update(A),O=A.material;if(Array.isArray(O)){let J=U.groups;for(let Y=0,ee=J.length;Y<ee;Y++){let V=J[Y],ce=O[V.materialIndex];if(ce&&ce.visible){let ie=S(A,ce,T,b);A.onBeforeShadow(i,A,P,D,U,ie,V),i.renderBufferDirect(D,null,U,ie,A,V),A.onAfterShadow(i,A,P,D,U,ie,V)}}}else if(O.visible){let J=S(A,O,T,b);A.onBeforeShadow(i,A,P,D,U,J,null),i.renderBufferDirect(D,null,U,J,A,null),A.onAfterShadow(i,A,P,D,U,J,null)}}let F=A.children;for(let U=0,O=F.length;U<O;U++)_(F[U],P,D,T,b)}function R(A){A.target.removeEventListener("dispose",R);for(let D in l){let T=l[D],b=A.target.uuid;b in T&&(T[b].dispose(),delete T[b])}}}var vM={[dc]:pc,[mc]:xc,[gc]:_c,[Ms]:yc,[pc]:dc,[xc]:mc,[_c]:gc,[yc]:Ms};function MM(i,e){function t(){let B=!1,pe=new at,Z=null,ne=new at(0,0,0,0);return{setMask:function(Me){Z!==Me&&!B&&(i.colorMask(Me,Me,Me,Me),Z=Me)},setLocked:function(Me){B=Me},setClear:function(Me,_e,$e,Et,Qt){Qt===!0&&(Me*=Et,_e*=Et,$e*=Et),pe.set(Me,_e,$e,Et),ne.equals(pe)===!1&&(i.clearColor(Me,_e,$e,Et),ne.copy(pe))},reset:function(){B=!1,Z=null,ne.set(-1,0,0,0)}}}function n(){let B=!1,pe=!1,Z=null,ne=null,Me=null;return{setReversed:function(_e){if(pe!==_e){let $e=e.get("EXT_clip_control");pe?$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.ZERO_TO_ONE_EXT):$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.NEGATIVE_ONE_TO_ONE_EXT);let Et=Me;Me=null,this.setClear(Et)}pe=_e},getReversed:function(){return pe},setTest:function(_e){_e?se(i.DEPTH_TEST):Se(i.DEPTH_TEST)},setMask:function(_e){Z!==_e&&!B&&(i.depthMask(_e),Z=_e)},setFunc:function(_e){if(pe&&(_e=vM[_e]),ne!==_e){switch(_e){case dc:i.depthFunc(i.NEVER);break;case pc:i.depthFunc(i.ALWAYS);break;case mc:i.depthFunc(i.LESS);break;case Ms:i.depthFunc(i.LEQUAL);break;case gc:i.depthFunc(i.EQUAL);break;case yc:i.depthFunc(i.GEQUAL);break;case xc:i.depthFunc(i.GREATER);break;case _c:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ne=_e}},setLocked:function(_e){B=_e},setClear:function(_e){Me!==_e&&(pe&&(_e=1-_e),i.clearDepth(_e),Me=_e)},reset:function(){B=!1,Z=null,ne=null,Me=null,pe=!1}}}function s(){let B=!1,pe=null,Z=null,ne=null,Me=null,_e=null,$e=null,Et=null,Qt=null;return{setTest:function(ht){B||(ht?se(i.STENCIL_TEST):Se(i.STENCIL_TEST))},setMask:function(ht){pe!==ht&&!B&&(i.stencilMask(ht),pe=ht)},setFunc:function(ht,zn,vi){(Z!==ht||ne!==zn||Me!==vi)&&(i.stencilFunc(ht,zn,vi),Z=ht,ne=zn,Me=vi)},setOp:function(ht,zn,vi){(_e!==ht||$e!==zn||Et!==vi)&&(i.stencilOp(ht,zn,vi),_e=ht,$e=zn,Et=vi)},setLocked:function(ht){B=ht},setClear:function(ht){Qt!==ht&&(i.clearStencil(ht),Qt=ht)},reset:function(){B=!1,pe=null,Z=null,ne=null,Me=null,_e=null,$e=null,Et=null,Qt=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,l=new WeakMap,h={},u={},f=new WeakMap,d=[],y=null,g=!1,m=null,p=null,M=null,S=null,_=null,R=null,A=null,P=new Ce(0,0,0),D=0,T=!1,b=null,k=null,F=null,U=null,O=null,J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,ee=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(V)[1]),Y=ee>=1):V.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),Y=ee>=2);let ce=null,ie={},j=i.getParameter(i.SCISSOR_BOX),re=i.getParameter(i.VIEWPORT),ve=new at().fromArray(j),G=new at().fromArray(re);function X(B,pe,Z,ne){let Me=new Uint8Array(4),_e=i.createTexture();i.bindTexture(B,_e),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let $e=0;$e<Z;$e++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(pe,0,i.RGBA,1,1,ne,0,i.RGBA,i.UNSIGNED_BYTE,Me):i.texImage2D(pe+$e,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Me);return _e}let ue={};ue[i.TEXTURE_2D]=X(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=X(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=X(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=X(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),se(i.DEPTH_TEST),a.setFunc(Ms),et(!1),tt(Ch),se(i.CULL_FACE),N(ki);function se(B){h[B]!==!0&&(i.enable(B),h[B]=!0)}function Se(B){h[B]!==!1&&(i.disable(B),h[B]=!1)}function Ne(B,pe){return u[B]!==pe?(i.bindFramebuffer(B,pe),u[B]=pe,B===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=pe),B===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=pe),!0):!1}function Be(B,pe){let Z=d,ne=!1;if(B){Z=f.get(pe),Z===void 0&&(Z=[],f.set(pe,Z));let Me=B.textures;if(Z.length!==Me.length||Z[0]!==i.COLOR_ATTACHMENT0){for(let _e=0,$e=Me.length;_e<$e;_e++)Z[_e]=i.COLOR_ATTACHMENT0+_e;Z.length=Me.length,ne=!0}}else Z[0]!==i.BACK&&(Z[0]=i.BACK,ne=!0);ne&&i.drawBuffers(Z)}function yt(B){return y!==B?(i.useProgram(B),y=B,!0):!1}let je={[Qi]:i.FUNC_ADD,[Vd]:i.FUNC_SUBTRACT,[Wd]:i.FUNC_REVERSE_SUBTRACT};je[Xd]=i.MIN,je[$d]=i.MAX;let Rt={[qd]:i.ZERO,[Yd]:i.ONE,[Kd]:i.SRC_COLOR,[Uo]:i.SRC_ALPHA,[tp]:i.SRC_ALPHA_SATURATE,[Qd]:i.DST_COLOR,[Jd]:i.DST_ALPHA,[Zd]:i.ONE_MINUS_SRC_COLOR,[Oo]:i.ONE_MINUS_SRC_ALPHA,[ep]:i.ONE_MINUS_DST_COLOR,[jd]:i.ONE_MINUS_DST_ALPHA,[np]:i.CONSTANT_COLOR,[ip]:i.ONE_MINUS_CONSTANT_COLOR,[sp]:i.CONSTANT_ALPHA,[rp]:i.ONE_MINUS_CONSTANT_ALPHA};function N(B,pe,Z,ne,Me,_e,$e,Et,Qt,ht){if(B===ki){g===!0&&(Se(i.BLEND),g=!1);return}if(g===!1&&(se(i.BLEND),g=!0),B!==Gd){if(B!==m||ht!==T){if((p!==Qi||_!==Qi)&&(i.blendEquation(i.FUNC_ADD),p=Qi,_=Qi),ht)switch(B){case vs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ph:i.blendFunc(i.ONE,i.ONE);break;case Lh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Dh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case vs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ph:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Lh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Dh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}M=null,S=null,R=null,A=null,P.set(0,0,0),D=0,m=B,T=ht}return}Me=Me||pe,_e=_e||Z,$e=$e||ne,(pe!==p||Me!==_)&&(i.blendEquationSeparate(je[pe],je[Me]),p=pe,_=Me),(Z!==M||ne!==S||_e!==R||$e!==A)&&(i.blendFuncSeparate(Rt[Z],Rt[ne],Rt[_e],Rt[$e]),M=Z,S=ne,R=_e,A=$e),(Et.equals(P)===!1||Qt!==D)&&(i.blendColor(Et.r,Et.g,Et.b,Qt),P.copy(Et),D=Qt),m=B,T=!1}function wn(B,pe){B.side===Dn?Se(i.CULL_FACE):se(i.CULL_FACE);let Z=B.side===Zt;pe&&(Z=!Z),et(Z),B.blending===vs&&B.transparent===!1?N(ki):N(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),a.setFunc(B.depthFunc),a.setTest(B.depthTest),a.setMask(B.depthWrite),r.setMask(B.colorWrite);let ne=B.stencilWrite;o.setTest(ne),ne&&(o.setMask(B.stencilWriteMask),o.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),o.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),_t(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?se(i.SAMPLE_ALPHA_TO_COVERAGE):Se(i.SAMPLE_ALPHA_TO_COVERAGE)}function et(B){b!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),b=B)}function tt(B){B!==zd?(se(i.CULL_FACE),B!==k&&(B===Ch?i.cullFace(i.BACK):B===Hd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Se(i.CULL_FACE),k=B}function Pe(B){B!==F&&(Y&&i.lineWidth(B),F=B)}function _t(B,pe,Z){B?(se(i.POLYGON_OFFSET_FILL),(U!==pe||O!==Z)&&(i.polygonOffset(pe,Z),U=pe,O=Z)):Se(i.POLYGON_OFFSET_FILL)}function Le(B){B?se(i.SCISSOR_TEST):Se(i.SCISSOR_TEST)}function I(B){B===void 0&&(B=i.TEXTURE0+J-1),ce!==B&&(i.activeTexture(B),ce=B)}function E(B,pe,Z){Z===void 0&&(ce===null?Z=i.TEXTURE0+J-1:Z=ce);let ne=ie[Z];ne===void 0&&(ne={type:void 0,texture:void 0},ie[Z]=ne),(ne.type!==B||ne.texture!==pe)&&(ce!==Z&&(i.activeTexture(Z),ce=Z),i.bindTexture(B,pe||ue[B]),ne.type=B,ne.texture=pe)}function W(){let B=ie[ce];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function te(){try{i.compressedTexImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ae(){try{i.compressedTexImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Q(){try{i.texSubImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Re(){try{i.texSubImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function xe(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Te(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function it(){try{i.texStorage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function le(){try{i.texStorage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Ee(){try{i.texImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Oe(){try{i.texImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ze(B){ve.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),ve.copy(B))}function we(B){G.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),G.copy(B))}function nt(B,pe){let Z=l.get(pe);Z===void 0&&(Z=new WeakMap,l.set(pe,Z));let ne=Z.get(B);ne===void 0&&(ne=i.getUniformBlockIndex(pe,B.name),Z.set(B,ne))}function qe(B,pe){let ne=l.get(pe).get(B);c.get(pe)!==ne&&(i.uniformBlockBinding(pe,ne,B.__bindingPointIndex),c.set(pe,ne))}function xt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ce=null,ie={},u={},f=new WeakMap,d=[],y=null,g=!1,m=null,p=null,M=null,S=null,_=null,R=null,A=null,P=new Ce(0,0,0),D=0,T=!1,b=null,k=null,F=null,U=null,O=null,ve.set(0,0,i.canvas.width,i.canvas.height),G.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:se,disable:Se,bindFramebuffer:Ne,drawBuffers:Be,useProgram:yt,setBlending:N,setMaterial:wn,setFlipSided:et,setCullFace:tt,setLineWidth:Pe,setPolygonOffset:_t,setScissorTest:Le,activeTexture:I,bindTexture:E,unbindTexture:W,compressedTexImage2D:te,compressedTexImage3D:ae,texImage2D:Ee,texImage3D:Oe,updateUBOMapping:nt,uniformBlockBinding:qe,texStorage2D:it,texStorage3D:le,texSubImage2D:Q,texSubImage3D:Re,compressedTexSubImage2D:xe,compressedTexSubImage3D:Te,scissor:ze,viewport:we,reset:xt}}function bM(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ge,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(I,E){return d?new OffscreenCanvas(I,E):hr("canvas")}function g(I,E,W){let te=1,ae=Le(I);if((ae.width>W||ae.height>W)&&(te=W/Math.max(ae.width,ae.height)),te<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let Q=Math.floor(te*ae.width),Re=Math.floor(te*ae.height);u===void 0&&(u=y(Q,Re));let xe=E?y(Q,Re):u;return xe.width=Q,xe.height=Re,xe.getContext("2d").drawImage(I,0,0,Q,Re),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ae.width+"x"+ae.height+") to ("+Q+"x"+Re+")."),xe}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ae.width+"x"+ae.height+")."),I;return I}function m(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function M(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(I,E,W,te,ae=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Q=E;if(E===i.RED&&(W===i.FLOAT&&(Q=i.R32F),W===i.HALF_FLOAT&&(Q=i.R16F),W===i.UNSIGNED_BYTE&&(Q=i.R8)),E===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.R8UI),W===i.UNSIGNED_SHORT&&(Q=i.R16UI),W===i.UNSIGNED_INT&&(Q=i.R32UI),W===i.BYTE&&(Q=i.R8I),W===i.SHORT&&(Q=i.R16I),W===i.INT&&(Q=i.R32I)),E===i.RG&&(W===i.FLOAT&&(Q=i.RG32F),W===i.HALF_FLOAT&&(Q=i.RG16F),W===i.UNSIGNED_BYTE&&(Q=i.RG8)),E===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.RG8UI),W===i.UNSIGNED_SHORT&&(Q=i.RG16UI),W===i.UNSIGNED_INT&&(Q=i.RG32UI),W===i.BYTE&&(Q=i.RG8I),W===i.SHORT&&(Q=i.RG16I),W===i.INT&&(Q=i.RG32I)),E===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),W===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),W===i.UNSIGNED_INT&&(Q=i.RGB32UI),W===i.BYTE&&(Q=i.RGB8I),W===i.SHORT&&(Q=i.RGB16I),W===i.INT&&(Q=i.RGB32I)),E===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),W===i.UNSIGNED_INT&&(Q=i.RGBA32UI),W===i.BYTE&&(Q=i.RGBA8I),W===i.SHORT&&(Q=i.RGBA16I),W===i.INT&&(Q=i.RGBA32I)),E===i.RGB&&W===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),E===i.RGBA){let Re=ae?aa:Qe.getTransfer(te);W===i.FLOAT&&(Q=i.RGBA32F),W===i.HALF_FLOAT&&(Q=i.RGBA16F),W===i.UNSIGNED_BYTE&&(Q=Re===ft?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function _(I,E){let W;return I?E===null||E===is||E===Ns?W=i.DEPTH24_STENCIL8:E===kn?W=i.DEPTH32F_STENCIL8:E===Er&&(W=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===is||E===Ns?W=i.DEPTH_COMPONENT24:E===kn?W=i.DEPTH_COMPONENT32F:E===Er&&(W=i.DEPTH_COMPONENT16),W}function R(I,E){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==Nt&&I.minFilter!==an?Math.log2(Math.max(E.width,E.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?E.mipmaps.length:1}function A(I){let E=I.target;E.removeEventListener("dispose",A),D(E),E.isVideoTexture&&h.delete(E)}function P(I){let E=I.target;E.removeEventListener("dispose",P),b(E)}function D(I){let E=n.get(I);if(E.__webglInit===void 0)return;let W=I.source,te=f.get(W);if(te){let ae=te[E.__cacheKey];ae.usedTimes--,ae.usedTimes===0&&T(I),Object.keys(te).length===0&&f.delete(W)}n.remove(I)}function T(I){let E=n.get(I);i.deleteTexture(E.__webglTexture);let W=I.source,te=f.get(W);delete te[E.__cacheKey],a.memory.textures--}function b(I){let E=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(E.__webglFramebuffer[te]))for(let ae=0;ae<E.__webglFramebuffer[te].length;ae++)i.deleteFramebuffer(E.__webglFramebuffer[te][ae]);else i.deleteFramebuffer(E.__webglFramebuffer[te]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[te])}else{if(Array.isArray(E.__webglFramebuffer))for(let te=0;te<E.__webglFramebuffer.length;te++)i.deleteFramebuffer(E.__webglFramebuffer[te]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let te=0;te<E.__webglColorRenderbuffer.length;te++)E.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[te]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let W=I.textures;for(let te=0,ae=W.length;te<ae;te++){let Q=n.get(W[te]);Q.__webglTexture&&(i.deleteTexture(Q.__webglTexture),a.memory.textures--),n.remove(W[te])}n.remove(I)}let k=0;function F(){k=0}function U(){let I=k;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),k+=1,I}function O(I){let E=[];return E.push(I.wrapS),E.push(I.wrapT),E.push(I.wrapR||0),E.push(I.magFilter),E.push(I.minFilter),E.push(I.anisotropy),E.push(I.internalFormat),E.push(I.format),E.push(I.type),E.push(I.generateMipmaps),E.push(I.premultiplyAlpha),E.push(I.flipY),E.push(I.unpackAlignment),E.push(I.colorSpace),E.join()}function J(I,E){let W=n.get(I);if(I.isVideoTexture&&Pe(I),I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){let te=I.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{G(W,I,E);return}}t.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+E)}function Y(I,E){let W=n.get(I);if(I.version>0&&W.__version!==I.version){G(W,I,E);return}t.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+E)}function ee(I,E){let W=n.get(I);if(I.version>0&&W.__version!==I.version){G(W,I,E);return}t.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+E)}function V(I,E){let W=n.get(I);if(I.version>0&&W.__version!==I.version){X(W,I,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+E)}let ce={[si]:i.REPEAT,[ni]:i.CLAMP_TO_EDGE,[lr]:i.MIRRORED_REPEAT},ie={[Nt]:i.NEAREST,[bc]:i.NEAREST_MIPMAP_NEAREST,[ks]:i.NEAREST_MIPMAP_LINEAR,[an]:i.LINEAR,[Tr]:i.LINEAR_MIPMAP_NEAREST,[Kn]:i.LINEAR_MIPMAP_LINEAR},j={[Sp]:i.NEVER,[Cp]:i.ALWAYS,[Tp]:i.LESS,[$h]:i.LEQUAL,[Ep]:i.EQUAL,[Rp]:i.GEQUAL,[wp]:i.GREATER,[Ap]:i.NOTEQUAL};function re(I,E){if(E.type===kn&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===an||E.magFilter===Tr||E.magFilter===ks||E.magFilter===Kn||E.minFilter===an||E.minFilter===Tr||E.minFilter===ks||E.minFilter===Kn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,ce[E.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,ce[E.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,ce[E.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,ie[E.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,ie[E.minFilter]),E.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,j[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Nt||E.minFilter!==ks&&E.minFilter!==Kn||E.type===kn&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function ve(I,E){let W=!1;I.__webglInit===void 0&&(I.__webglInit=!0,E.addEventListener("dispose",A));let te=E.source,ae=f.get(te);ae===void 0&&(ae={},f.set(te,ae));let Q=O(E);if(Q!==I.__cacheKey){ae[Q]===void 0&&(ae[Q]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,W=!0),ae[Q].usedTimes++;let Re=ae[I.__cacheKey];Re!==void 0&&(ae[I.__cacheKey].usedTimes--,Re.usedTimes===0&&T(E)),I.__cacheKey=Q,I.__webglTexture=ae[Q].texture}return W}function G(I,E,W){let te=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(te=i.TEXTURE_3D);let ae=ve(I,E),Q=E.source;t.bindTexture(te,I.__webglTexture,i.TEXTURE0+W);let Re=n.get(Q);if(Q.version!==Re.__version||ae===!0){t.activeTexture(i.TEXTURE0+W);let xe=Qe.getPrimaries(Qe.workingColorSpace),Te=E.colorSpace===Ui?null:Qe.getPrimaries(E.colorSpace),it=E.colorSpace===Ui||xe===Te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);let le=g(E.image,!1,s.maxTextureSize);le=_t(E,le);let Ee=r.convert(E.format,E.colorSpace),Oe=r.convert(E.type),ze=S(E.internalFormat,Ee,Oe,E.colorSpace,E.isVideoTexture);re(te,E);let we,nt=E.mipmaps,qe=E.isVideoTexture!==!0,xt=Re.__version===void 0||ae===!0,B=Q.dataReady,pe=R(E,le);if(E.isDepthTexture)ze=_(E.format===bs,E.type),xt&&(qe?t.texStorage2D(i.TEXTURE_2D,1,ze,le.width,le.height):t.texImage2D(i.TEXTURE_2D,0,ze,le.width,le.height,0,Ee,Oe,null));else if(E.isDataTexture)if(nt.length>0){qe&&xt&&t.texStorage2D(i.TEXTURE_2D,pe,ze,nt[0].width,nt[0].height);for(let Z=0,ne=nt.length;Z<ne;Z++)we=nt[Z],qe?B&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,we.width,we.height,Ee,Oe,we.data):t.texImage2D(i.TEXTURE_2D,Z,ze,we.width,we.height,0,Ee,Oe,we.data);E.generateMipmaps=!1}else qe?(xt&&t.texStorage2D(i.TEXTURE_2D,pe,ze,le.width,le.height),B&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,le.width,le.height,Ee,Oe,le.data)):t.texImage2D(i.TEXTURE_2D,0,ze,le.width,le.height,0,Ee,Oe,le.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){qe&&xt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,pe,ze,nt[0].width,nt[0].height,le.depth);for(let Z=0,ne=nt.length;Z<ne;Z++)if(we=nt[Z],E.format!==un)if(Ee!==null)if(qe){if(B)if(E.layerUpdates.size>0){let Me=tu(we.width,we.height,E.format,E.type);for(let _e of E.layerUpdates){let $e=we.data.subarray(_e*Me/we.data.BYTES_PER_ELEMENT,(_e+1)*Me/we.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,_e,we.width,we.height,1,Ee,$e)}E.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,we.width,we.height,le.depth,Ee,we.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Z,ze,we.width,we.height,le.depth,0,we.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else qe?B&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,we.width,we.height,le.depth,Ee,Oe,we.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Z,ze,we.width,we.height,le.depth,0,Ee,Oe,we.data)}else{qe&&xt&&t.texStorage2D(i.TEXTURE_2D,pe,ze,nt[0].width,nt[0].height);for(let Z=0,ne=nt.length;Z<ne;Z++)we=nt[Z],E.format!==un?Ee!==null?qe?B&&t.compressedTexSubImage2D(i.TEXTURE_2D,Z,0,0,we.width,we.height,Ee,we.data):t.compressedTexImage2D(i.TEXTURE_2D,Z,ze,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):qe?B&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,we.width,we.height,Ee,Oe,we.data):t.texImage2D(i.TEXTURE_2D,Z,ze,we.width,we.height,0,Ee,Oe,we.data)}else if(E.isDataArrayTexture)if(qe){if(xt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,pe,ze,le.width,le.height,le.depth),B)if(E.layerUpdates.size>0){let Z=tu(le.width,le.height,E.format,E.type);for(let ne of E.layerUpdates){let Me=le.data.subarray(ne*Z/le.data.BYTES_PER_ELEMENT,(ne+1)*Z/le.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,le.width,le.height,1,Ee,Oe,Me)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,le.width,le.height,le.depth,Ee,Oe,le.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ze,le.width,le.height,le.depth,0,Ee,Oe,le.data);else if(E.isData3DTexture)qe?(xt&&t.texStorage3D(i.TEXTURE_3D,pe,ze,le.width,le.height,le.depth),B&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,le.width,le.height,le.depth,Ee,Oe,le.data)):t.texImage3D(i.TEXTURE_3D,0,ze,le.width,le.height,le.depth,0,Ee,Oe,le.data);else if(E.isFramebufferTexture){if(xt)if(qe)t.texStorage2D(i.TEXTURE_2D,pe,ze,le.width,le.height);else{let Z=le.width,ne=le.height;for(let Me=0;Me<pe;Me++)t.texImage2D(i.TEXTURE_2D,Me,ze,Z,ne,0,Ee,Oe,null),Z>>=1,ne>>=1}}else if(nt.length>0){if(qe&&xt){let Z=Le(nt[0]);t.texStorage2D(i.TEXTURE_2D,pe,ze,Z.width,Z.height)}for(let Z=0,ne=nt.length;Z<ne;Z++)we=nt[Z],qe?B&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,Ee,Oe,we):t.texImage2D(i.TEXTURE_2D,Z,ze,Ee,Oe,we);E.generateMipmaps=!1}else if(qe){if(xt){let Z=Le(le);t.texStorage2D(i.TEXTURE_2D,pe,ze,Z.width,Z.height)}B&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ee,Oe,le)}else t.texImage2D(i.TEXTURE_2D,0,ze,Ee,Oe,le);m(E)&&p(te),Re.__version=Q.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function X(I,E,W){if(E.image.length!==6)return;let te=ve(I,E),ae=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+W);let Q=n.get(ae);if(ae.version!==Q.__version||te===!0){t.activeTexture(i.TEXTURE0+W);let Re=Qe.getPrimaries(Qe.workingColorSpace),xe=E.colorSpace===Ui?null:Qe.getPrimaries(E.colorSpace),Te=E.colorSpace===Ui||Re===xe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te);let it=E.isCompressedTexture||E.image[0].isCompressedTexture,le=E.image[0]&&E.image[0].isDataTexture,Ee=[];for(let ne=0;ne<6;ne++)!it&&!le?Ee[ne]=g(E.image[ne],!0,s.maxCubemapSize):Ee[ne]=le?E.image[ne].image:E.image[ne],Ee[ne]=_t(E,Ee[ne]);let Oe=Ee[0],ze=r.convert(E.format,E.colorSpace),we=r.convert(E.type),nt=S(E.internalFormat,ze,we,E.colorSpace),qe=E.isVideoTexture!==!0,xt=Q.__version===void 0||te===!0,B=ae.dataReady,pe=R(E,Oe);re(i.TEXTURE_CUBE_MAP,E);let Z;if(it){qe&&xt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,pe,nt,Oe.width,Oe.height);for(let ne=0;ne<6;ne++){Z=Ee[ne].mipmaps;for(let Me=0;Me<Z.length;Me++){let _e=Z[Me];E.format!==un?ze!==null?qe?B&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,0,0,_e.width,_e.height,ze,_e.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,nt,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):qe?B&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,0,0,_e.width,_e.height,ze,we,_e.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,nt,_e.width,_e.height,0,ze,we,_e.data)}}}else{if(Z=E.mipmaps,qe&&xt){Z.length>0&&pe++;let ne=Le(Ee[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,pe,nt,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(le){qe?B&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Ee[ne].width,Ee[ne].height,ze,we,Ee[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,nt,Ee[ne].width,Ee[ne].height,0,ze,we,Ee[ne].data);for(let Me=0;Me<Z.length;Me++){let $e=Z[Me].image[ne].image;qe?B&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,0,0,$e.width,$e.height,ze,we,$e.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,nt,$e.width,$e.height,0,ze,we,$e.data)}}else{qe?B&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,ze,we,Ee[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,nt,ze,we,Ee[ne]);for(let Me=0;Me<Z.length;Me++){let _e=Z[Me];qe?B&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,0,0,ze,we,_e.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,nt,ze,we,_e.image[ne])}}}m(E)&&p(i.TEXTURE_CUBE_MAP),Q.__version=ae.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function ue(I,E,W,te,ae,Q){let Re=r.convert(W.format,W.colorSpace),xe=r.convert(W.type),Te=S(W.internalFormat,Re,xe,W.colorSpace),it=n.get(E),le=n.get(W);if(le.__renderTarget=E,!it.__hasExternalTextures){let Ee=Math.max(1,E.width>>Q),Oe=Math.max(1,E.height>>Q);ae===i.TEXTURE_3D||ae===i.TEXTURE_2D_ARRAY?t.texImage3D(ae,Q,Te,Ee,Oe,E.depth,0,Re,xe,null):t.texImage2D(ae,Q,Te,Ee,Oe,0,Re,xe,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),tt(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,ae,le.__webglTexture,0,et(E)):(ae===i.TEXTURE_2D||ae>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ae<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,ae,le.__webglTexture,Q),t.bindFramebuffer(i.FRAMEBUFFER,null)}function se(I,E,W){if(i.bindRenderbuffer(i.RENDERBUFFER,I),E.depthBuffer){let te=E.depthTexture,ae=te&&te.isDepthTexture?te.type:null,Q=_(E.stencilBuffer,ae),Re=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xe=et(E);tt(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xe,Q,E.width,E.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,xe,Q,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Q,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Re,i.RENDERBUFFER,I)}else{let te=E.textures;for(let ae=0;ae<te.length;ae++){let Q=te[ae],Re=r.convert(Q.format,Q.colorSpace),xe=r.convert(Q.type),Te=S(Q.internalFormat,Re,xe,Q.colorSpace),it=et(E);W&&tt(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,it,Te,E.width,E.height):tt(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,it,Te,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Te,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Se(I,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let te=n.get(E.depthTexture);te.__renderTarget=E,(!te.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),J(E.depthTexture,0);let ae=te.__webglTexture,Q=et(E);if(E.depthTexture.format===_s)tt(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ae,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ae,0);else if(E.depthTexture.format===bs)tt(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ae,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ae,0);else throw new Error("Unknown depthTexture format")}function Ne(I){let E=n.get(I),W=I.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==I.depthTexture){let te=I.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),te){let ae=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,te.removeEventListener("dispose",ae)};te.addEventListener("dispose",ae),E.__depthDisposeCallback=ae}E.__boundDepthTexture=te}if(I.depthTexture&&!E.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");Se(E.__webglFramebuffer,I)}else if(W){E.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[te]),E.__webglDepthbuffer[te]===void 0)E.__webglDepthbuffer[te]=i.createRenderbuffer(),se(E.__webglDepthbuffer[te],I,!1);else{let ae=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=E.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,Q)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),se(E.__webglDepthbuffer,I,!1);else{let te=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ae=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ae),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ae)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Be(I,E,W){let te=n.get(I);E!==void 0&&ue(te.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&Ne(I)}function yt(I){let E=I.texture,W=n.get(I),te=n.get(E);I.addEventListener("dispose",P);let ae=I.textures,Q=I.isWebGLCubeRenderTarget===!0,Re=ae.length>1;if(Re||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=E.version,a.memory.textures++),Q){W.__webglFramebuffer=[];for(let xe=0;xe<6;xe++)if(E.mipmaps&&E.mipmaps.length>0){W.__webglFramebuffer[xe]=[];for(let Te=0;Te<E.mipmaps.length;Te++)W.__webglFramebuffer[xe][Te]=i.createFramebuffer()}else W.__webglFramebuffer[xe]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){W.__webglFramebuffer=[];for(let xe=0;xe<E.mipmaps.length;xe++)W.__webglFramebuffer[xe]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(Re)for(let xe=0,Te=ae.length;xe<Te;xe++){let it=n.get(ae[xe]);it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture(),a.memory.textures++)}if(I.samples>0&&tt(I)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let xe=0;xe<ae.length;xe++){let Te=ae[xe];W.__webglColorRenderbuffer[xe]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[xe]);let it=r.convert(Te.format,Te.colorSpace),le=r.convert(Te.type),Ee=S(Te.internalFormat,it,le,Te.colorSpace,I.isXRRenderTarget===!0),Oe=et(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe,Ee,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.RENDERBUFFER,W.__webglColorRenderbuffer[xe])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),se(W.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Q){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),re(i.TEXTURE_CUBE_MAP,E);for(let xe=0;xe<6;xe++)if(E.mipmaps&&E.mipmaps.length>0)for(let Te=0;Te<E.mipmaps.length;Te++)ue(W.__webglFramebuffer[xe][Te],I,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Te);else ue(W.__webglFramebuffer[xe],I,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0);m(E)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Re){for(let xe=0,Te=ae.length;xe<Te;xe++){let it=ae[xe],le=n.get(it);t.bindTexture(i.TEXTURE_2D,le.__webglTexture),re(i.TEXTURE_2D,it),ue(W.__webglFramebuffer,I,it,i.COLOR_ATTACHMENT0+xe,i.TEXTURE_2D,0),m(it)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let xe=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(xe=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(xe,te.__webglTexture),re(xe,E),E.mipmaps&&E.mipmaps.length>0)for(let Te=0;Te<E.mipmaps.length;Te++)ue(W.__webglFramebuffer[Te],I,E,i.COLOR_ATTACHMENT0,xe,Te);else ue(W.__webglFramebuffer,I,E,i.COLOR_ATTACHMENT0,xe,0);m(E)&&p(xe),t.unbindTexture()}I.depthBuffer&&Ne(I)}function je(I){let E=I.textures;for(let W=0,te=E.length;W<te;W++){let ae=E[W];if(m(ae)){let Q=M(I),Re=n.get(ae).__webglTexture;t.bindTexture(Q,Re),p(Q),t.unbindTexture()}}}let Rt=[],N=[];function wn(I){if(I.samples>0){if(tt(I)===!1){let E=I.textures,W=I.width,te=I.height,ae=i.COLOR_BUFFER_BIT,Q=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Re=n.get(I),xe=E.length>1;if(xe)for(let Te=0;Te<E.length;Te++)t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Re.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Re.__webglFramebuffer);for(let Te=0;Te<E.length;Te++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ae|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ae|=i.STENCIL_BUFFER_BIT)),xe){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Re.__webglColorRenderbuffer[Te]);let it=n.get(E[Te]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,it,0)}i.blitFramebuffer(0,0,W,te,0,0,W,te,ae,i.NEAREST),c===!0&&(Rt.length=0,N.length=0,Rt.push(i.COLOR_ATTACHMENT0+Te),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Rt.push(Q),N.push(Q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,N)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Rt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),xe)for(let Te=0;Te<E.length;Te++){t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,Re.__webglColorRenderbuffer[Te]);let it=n.get(E[Te]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.TEXTURE_2D,it,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Re.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){let E=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function et(I){return Math.min(s.maxSamples,I.samples)}function tt(I){let E=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Pe(I){let E=a.render.frame;h.get(I)!==E&&(h.set(I,E),I.update())}function _t(I,E){let W=I.colorSpace,te=I.format,ae=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||W!==Kt&&W!==Ui&&(Qe.getTransfer(W)===ft?(te!==un||ae!==fi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),E}function Le(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=F,this.setTexture2D=J,this.setTexture2DArray=Y,this.setTexture3D=ee,this.setTextureCube=V,this.rebindTextures=Be,this.setupRenderTarget=yt,this.updateRenderTargetMipmap=je,this.updateMultisampleRenderTarget=wn,this.setupDepthRenderbuffer=Ne,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=tt}function SM(i,e){function t(n,s=Ui){let r,a=Qe.getTransfer(s);if(n===fi)return i.UNSIGNED_BYTE;if(n===Tc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ec)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Fh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Uh)return i.BYTE;if(n===Oh)return i.SHORT;if(n===Er)return i.UNSIGNED_SHORT;if(n===Sc)return i.INT;if(n===is)return i.UNSIGNED_INT;if(n===kn)return i.FLOAT;if(n===wr)return i.HALF_FLOAT;if(n===Bh)return i.ALPHA;if(n===zh)return i.RGB;if(n===un)return i.RGBA;if(n===Hh)return i.LUMINANCE;if(n===Gh)return i.LUMINANCE_ALPHA;if(n===_s)return i.DEPTH_COMPONENT;if(n===bs)return i.DEPTH_STENCIL;if(n===wc)return i.RED;if(n===Ac)return i.RED_INTEGER;if(n===Vh)return i.RG;if(n===Rc)return i.RG_INTEGER;if(n===Cc)return i.RGBA_INTEGER;if(n===Oa||n===Fa||n===Ba||n===za)if(a===ft)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Oa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Oa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Fa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ba)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===za)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ic||n===Pc||n===Lc||n===Dc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ic)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Pc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Lc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Dc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===kc||n===Nc||n===Uc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===kc||n===Nc)return a===ft?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Uc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Oc||n===Fc||n===Bc||n===zc||n===Hc||n===Gc||n===Vc||n===Wc||n===Xc||n===$c||n===qc||n===Yc||n===Kc||n===Zc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Bc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===zc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Hc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Gc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===$c)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===qc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Yc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Kc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Zc)return a===ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ha||n===Jc||n===jc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ha)return a===ft?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===jc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Wh||n===Qc||n===el||n===tl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ha)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Qc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===el)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ns?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var TM={type:"move"},Wa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let g of e.hand.values()){let m=t.getJointPose(g,n),p=this._getHandJoint(l,g);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,y=.005;l.inputState.pinching&&f>d+y?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=d-y&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(TM)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ze;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},EM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,pu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new Ut,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Yn({vertexShader:EM,fragmentShader:wM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new fe(new Ln(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mu=class extends ri{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,y=null,g=new pu,m=t.getContextAttributes(),p=null,M=null,S=[],_=[],R=new ge,A=null,P=new Lt;P.viewport=new at;let D=new Lt;D.viewport=new at;let T=[P,D],b=new cc,k=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let X=S[G];return X===void 0&&(X=new Wa,S[G]=X),X.getTargetRaySpace()},this.getControllerGrip=function(G){let X=S[G];return X===void 0&&(X=new Wa,S[G]=X),X.getGripSpace()},this.getHand=function(G){let X=S[G];return X===void 0&&(X=new Wa,S[G]=X),X.getHandSpace()};function U(G){let X=_.indexOf(G.inputSource);if(X===-1)return;let ue=S[X];ue!==void 0&&(ue.update(G.inputSource,G.frame,l||a),ue.dispatchEvent({type:G.type,data:G.inputSource}))}function O(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",J);for(let G=0;G<S.length;G++){let X=_[G];X!==null&&(_[G]=null,S[G].disconnect(X))}k=null,F=null,g.reset(),e.setRenderTarget(p),d=null,f=null,u=null,s=null,M=null,ve.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){o=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(G){l=G},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",O),s.addEventListener("inputsourceschange",J),m.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(R),s.renderState.layers===void 0){let X={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,X),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new ai(d.framebufferWidth,d.framebufferHeight,{format:un,type:fi,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let X=null,ue=null,se=null;m.depth&&(se=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,X=m.stencil?bs:_s,ue=m.stencil?Ns:is);let Se={colorFormat:t.RGBA8,depthFormat:se,scaleFactor:r};u=new XRWebGLBinding(s,t),f=u.createProjectionLayer(Se),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new ai(f.textureWidth,f.textureHeight,{format:un,type:fi,depthTexture:new xa(f.textureWidth,f.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,X),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),ve.setContext(s),ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function J(G){for(let X=0;X<G.removed.length;X++){let ue=G.removed[X],se=_.indexOf(ue);se>=0&&(_[se]=null,S[se].disconnect(ue))}for(let X=0;X<G.added.length;X++){let ue=G.added[X],se=_.indexOf(ue);if(se===-1){for(let Ne=0;Ne<S.length;Ne++)if(Ne>=_.length){_.push(ue),se=Ne;break}else if(_[Ne]===null){_[Ne]=ue,se=Ne;break}if(se===-1)break}let Se=S[se];Se&&Se.connect(ue)}}let Y=new L,ee=new L;function V(G,X,ue){Y.setFromMatrixPosition(X.matrixWorld),ee.setFromMatrixPosition(ue.matrixWorld);let se=Y.distanceTo(ee),Se=X.projectionMatrix.elements,Ne=ue.projectionMatrix.elements,Be=Se[14]/(Se[10]-1),yt=Se[14]/(Se[10]+1),je=(Se[9]+1)/Se[5],Rt=(Se[9]-1)/Se[5],N=(Se[8]-1)/Se[0],wn=(Ne[8]+1)/Ne[0],et=Be*N,tt=Be*wn,Pe=se/(-N+wn),_t=Pe*-N;if(X.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(_t),G.translateZ(Pe),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert(),Se[10]===-1)G.projectionMatrix.copy(X.projectionMatrix),G.projectionMatrixInverse.copy(X.projectionMatrixInverse);else{let Le=Be+Pe,I=yt+Pe,E=et-_t,W=tt+(se-_t),te=je*yt/I*Le,ae=Rt*yt/I*Le;G.projectionMatrix.makePerspective(E,W,te,ae,Le,I),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}}function ce(G,X){X===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(X.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let X=G.near,ue=G.far;g.texture!==null&&(g.depthNear>0&&(X=g.depthNear),g.depthFar>0&&(ue=g.depthFar)),b.near=D.near=P.near=X,b.far=D.far=P.far=ue,(k!==b.near||F!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),k=b.near,F=b.far),P.layers.mask=G.layers.mask|2,D.layers.mask=G.layers.mask|4,b.layers.mask=P.layers.mask|D.layers.mask;let se=G.parent,Se=b.cameras;ce(b,se);for(let Ne=0;Ne<Se.length;Ne++)ce(Se[Ne],se);Se.length===2?V(b,P,D):b.projectionMatrix.copy(P.projectionMatrix),ie(G,b,se)};function ie(G,X,ue){ue===null?G.matrix.copy(X.matrixWorld):(G.matrix.copy(ue.matrixWorld),G.matrix.invert(),G.matrix.multiply(X.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(X.projectionMatrix),G.projectionMatrixInverse.copy(X.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=Es*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(G){c=G,f!==null&&(f.fixedFoveation=G),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=G)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(b)};let j=null;function re(G,X){if(h=X.getViewerPose(l||a),y=X,h!==null){let ue=h.views;d!==null&&(e.setRenderTargetFramebuffer(M,d.framebuffer),e.setRenderTarget(M));let se=!1;ue.length!==b.cameras.length&&(b.cameras.length=0,se=!0);for(let Ne=0;Ne<ue.length;Ne++){let Be=ue[Ne],yt=null;if(d!==null)yt=d.getViewport(Be);else{let Rt=u.getViewSubImage(f,Be);yt=Rt.viewport,Ne===0&&(e.setRenderTargetTextures(M,Rt.colorTexture,f.ignoreDepthValues?void 0:Rt.depthStencilTexture),e.setRenderTarget(M))}let je=T[Ne];je===void 0&&(je=new Lt,je.layers.enable(Ne),je.viewport=new at,T[Ne]=je),je.matrix.fromArray(Be.transform.matrix),je.matrix.decompose(je.position,je.quaternion,je.scale),je.projectionMatrix.fromArray(Be.projectionMatrix),je.projectionMatrixInverse.copy(je.projectionMatrix).invert(),je.viewport.set(yt.x,yt.y,yt.width,yt.height),Ne===0&&(b.matrix.copy(je.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),se===!0&&b.cameras.push(je)}let Se=s.enabledFeatures;if(Se&&Se.includes("depth-sensing")){let Ne=u.getDepthInformation(ue[0]);Ne&&Ne.isValid&&Ne.texture&&g.init(e,Ne,s.renderState)}}for(let ue=0;ue<S.length;ue++){let se=_[ue],Se=S[ue];se!==null&&Se!==void 0&&Se.update(se,X,l||a)}j&&j(G,X),X.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:X}),y=null}let ve=new om;ve.setAnimationLoop(re),this.setAnimationLoop=function(G){j=G},this.dispose=function(){}}},Bs=new Mn,AM=new Fe;function RM(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Jh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,M,S,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,_)):p.isMeshMatcapMaterial?(r(m,p),y(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),g(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?c(m,p,M,S):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Zt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Zt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let M=e.get(p),S=M.envMap,_=M.envMapRotation;S&&(m.envMap.value=S,Bs.copy(_),Bs.x*=-1,Bs.y*=-1,Bs.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Bs.y*=-1,Bs.z*=-1),m.envMapRotation.value.setFromMatrix4(AM.makeRotationFromEuler(Bs)),m.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,M,S){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*M,m.scale.value=S*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,M){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Zt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function y(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){let M=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function CM(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,S){let _=S.program;n.uniformBlockBinding(M,_)}function l(M,S){let _=s[M.id];_===void 0&&(y(M),_=h(M),s[M.id]=_,M.addEventListener("dispose",m));let R=S.program;n.updateUBOMapping(M,R);let A=e.render.frame;r[M.id]!==A&&(f(M),r[M.id]=A)}function h(M){let S=u();M.__bindingPointIndex=S;let _=i.createBuffer(),R=M.__size,A=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,R,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,_),_}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(M){let S=s[M.id],_=M.uniforms,R=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let A=0,P=_.length;A<P;A++){let D=Array.isArray(_[A])?_[A]:[_[A]];for(let T=0,b=D.length;T<b;T++){let k=D[T];if(d(k,A,T,R)===!0){let F=k.__offset,U=Array.isArray(k.value)?k.value:[k.value],O=0;for(let J=0;J<U.length;J++){let Y=U[J],ee=g(Y);typeof Y=="number"||typeof Y=="boolean"?(k.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,F+O,k.__data)):Y.isMatrix3?(k.__data[0]=Y.elements[0],k.__data[1]=Y.elements[1],k.__data[2]=Y.elements[2],k.__data[3]=0,k.__data[4]=Y.elements[3],k.__data[5]=Y.elements[4],k.__data[6]=Y.elements[5],k.__data[7]=0,k.__data[8]=Y.elements[6],k.__data[9]=Y.elements[7],k.__data[10]=Y.elements[8],k.__data[11]=0):(Y.toArray(k.__data,O),O+=ee.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,k.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(M,S,_,R){let A=M.value,P=S+"_"+_;if(R[P]===void 0)return typeof A=="number"||typeof A=="boolean"?R[P]=A:R[P]=A.clone(),!0;{let D=R[P];if(typeof A=="number"||typeof A=="boolean"){if(D!==A)return R[P]=A,!0}else if(D.equals(A)===!1)return D.copy(A),!0}return!1}function y(M){let S=M.uniforms,_=0,R=16;for(let P=0,D=S.length;P<D;P++){let T=Array.isArray(S[P])?S[P]:[S[P]];for(let b=0,k=T.length;b<k;b++){let F=T[b],U=Array.isArray(F.value)?F.value:[F.value];for(let O=0,J=U.length;O<J;O++){let Y=U[O],ee=g(Y),V=_%R,ce=V%ee.boundary,ie=V+ce;_+=ce,ie!==0&&R-ie<ee.storage&&(_+=R-ie),F.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=_,_+=ee.storage}}}let A=_%R;return A>0&&(_+=R-A),M.__size=_,M.__cache={},this}function g(M){let S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),S}function m(M){let S=M.target;S.removeEventListener("dispose",m);let _=a.indexOf(S.__bindingPointIndex);a.splice(_,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function p(){for(let M in s)i.deleteBuffer(s[M]);a=[],s={},r={}}return{bind:c,update:l,dispose:p}}var Xa=class{constructor(e={}){let{canvas:t=Ip(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;let y=new Uint32Array(4),g=new Int32Array(4),m=null,p=null,M=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=bt,this.toneMapping=Ni,this.toneMappingExposure=1;let _=this,R=!1,A=0,P=0,D=null,T=-1,b=null,k=new at,F=new at,U=null,O=new Ce(0),J=0,Y=t.width,ee=t.height,V=1,ce=null,ie=null,j=new at(0,0,Y,ee),re=new at(0,0,Y,ee),ve=!1,G=new gr,X=!1,ue=!1,se=new Fe,Se=new Fe,Ne=new L,Be=new at,yt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},je=!1;function Rt(){return D===null?V:1}let N=n;function wn(w,z){return t.getContext(w,z)}try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${uc}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",Me,!1),t.addEventListener("webglcontextcreationerror",_e,!1),N===null){let z="webgl2";if(N=wn(z,w),N===null)throw wn(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let et,tt,Pe,_t,Le,I,E,W,te,ae,Q,Re,xe,Te,it,le,Ee,Oe,ze,we,nt,qe,xt,B;function pe(){et=new $_(N),et.init(),qe=new SM(N,et),tt=new z_(N,et,e,qe),Pe=new MM(N,et),tt.reverseDepthBuffer&&f&&Pe.buffers.depth.setReversed(!0),_t=new K_(N),Le=new cM,I=new bM(N,et,Pe,Le,tt,qe,_t),E=new G_(_),W=new X_(_),te=new ny(N),xt=new F_(N,te),ae=new q_(N,te,_t,xt),Q=new J_(N,ae,te,_t),ze=new Z_(N,tt,I),le=new H_(Le),Re=new oM(_,E,W,et,tt,xt,le),xe=new RM(_,Le),Te=new hM,it=new gM(et),Oe=new O_(_,E,W,Pe,Q,d,c),Ee=new _M(_,Q,tt),B=new CM(N,_t,tt,Pe),we=new B_(N,et,_t),nt=new Y_(N,et,_t),_t.programs=Re.programs,_.capabilities=tt,_.extensions=et,_.properties=Le,_.renderLists=Te,_.shadowMap=Ee,_.state=Pe,_.info=_t}pe();let Z=new mu(_,N);this.xr=Z,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let w=et.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=et.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(w){w!==void 0&&(V=w,this.setSize(Y,ee,!1))},this.getSize=function(w){return w.set(Y,ee)},this.setSize=function(w,z,$=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=w,ee=z,t.width=Math.floor(w*V),t.height=Math.floor(z*V),$===!0&&(t.style.width=w+"px",t.style.height=z+"px"),this.setViewport(0,0,w,z)},this.getDrawingBufferSize=function(w){return w.set(Y*V,ee*V).floor()},this.setDrawingBufferSize=function(w,z,$){Y=w,ee=z,V=$,t.width=Math.floor(w*$),t.height=Math.floor(z*$),this.setViewport(0,0,w,z)},this.getCurrentViewport=function(w){return w.copy(k)},this.getViewport=function(w){return w.copy(j)},this.setViewport=function(w,z,$,q){w.isVector4?j.set(w.x,w.y,w.z,w.w):j.set(w,z,$,q),Pe.viewport(k.copy(j).multiplyScalar(V).round())},this.getScissor=function(w){return w.copy(re)},this.setScissor=function(w,z,$,q){w.isVector4?re.set(w.x,w.y,w.z,w.w):re.set(w,z,$,q),Pe.scissor(F.copy(re).multiplyScalar(V).round())},this.getScissorTest=function(){return ve},this.setScissorTest=function(w){Pe.setScissorTest(ve=w)},this.setOpaqueSort=function(w){ce=w},this.setTransparentSort=function(w){ie=w},this.getClearColor=function(w){return w.copy(Oe.getClearColor())},this.setClearColor=function(){Oe.setClearColor.apply(Oe,arguments)},this.getClearAlpha=function(){return Oe.getClearAlpha()},this.setClearAlpha=function(){Oe.setClearAlpha.apply(Oe,arguments)},this.clear=function(w=!0,z=!0,$=!0){let q=0;if(w){let H=!1;if(D!==null){let oe=D.texture.format;H=oe===Cc||oe===Rc||oe===Ac}if(H){let oe=D.texture.type,me=oe===fi||oe===is||oe===Er||oe===Ns||oe===Tc||oe===Ec,be=Oe.getClearColor(),Ae=Oe.getClearAlpha(),He=be.r,Ge=be.g,De=be.b;me?(y[0]=He,y[1]=Ge,y[2]=De,y[3]=Ae,N.clearBufferuiv(N.COLOR,0,y)):(g[0]=He,g[1]=Ge,g[2]=De,g[3]=Ae,N.clearBufferiv(N.COLOR,0,g))}else q|=N.COLOR_BUFFER_BIT}z&&(q|=N.DEPTH_BUFFER_BIT),$&&(q|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",Me,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),Oe.dispose(),Te.dispose(),it.dispose(),Le.dispose(),E.dispose(),W.dispose(),Q.dispose(),xt.dispose(),B.dispose(),Re.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",qf),Z.removeEventListener("sessionend",Yf),hs.stop()};function ne(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function Me(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;let w=_t.autoReset,z=Ee.enabled,$=Ee.autoUpdate,q=Ee.needsUpdate,H=Ee.type;pe(),_t.autoReset=w,Ee.enabled=z,Ee.autoUpdate=$,Ee.needsUpdate=q,Ee.type=H}function _e(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function $e(w){let z=w.target;z.removeEventListener("dispose",$e),Et(z)}function Et(w){Qt(w),Le.remove(w)}function Qt(w){let z=Le.get(w).programs;z!==void 0&&(z.forEach(function($){Re.releaseProgram($)}),w.isShaderMaterial&&Re.releaseShaderCache(w))}this.renderBufferDirect=function(w,z,$,q,H,oe){z===null&&(z=yt);let me=H.isMesh&&H.matrixWorld.determinant()<0,be=qg(w,z,$,q,H);Pe.setMaterial(q,me);let Ae=$.index,He=1;if(q.wireframe===!0){if(Ae=ae.getWireframeAttribute($),Ae===void 0)return;He=2}let Ge=$.drawRange,De=$.attributes.position,st=Ge.start*He,ct=(Ge.start+Ge.count)*He;oe!==null&&(st=Math.max(st,oe.start*He),ct=Math.min(ct,(oe.start+oe.count)*He)),Ae!==null?(st=Math.max(st,0),ct=Math.min(ct,Ae.count)):De!=null&&(st=Math.max(st,0),ct=Math.min(ct,De.count));let It=ct-st;if(It<0||It===1/0)return;xt.setup(H,q,be,$,Ae);let wt,rt=we;if(Ae!==null&&(wt=te.get(Ae),rt=nt,rt.setIndex(wt)),H.isMesh)q.wireframe===!0?(Pe.setLineWidth(q.wireframeLinewidth*Rt()),rt.setMode(N.LINES)):rt.setMode(N.TRIANGLES);else if(H.isLine){let Ue=q.linewidth;Ue===void 0&&(Ue=1),Pe.setLineWidth(Ue*Rt()),H.isLineSegments?rt.setMode(N.LINES):H.isLineLoop?rt.setMode(N.LINE_LOOP):rt.setMode(N.LINE_STRIP)}else H.isPoints?rt.setMode(N.POINTS):H.isSprite&&rt.setMode(N.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)rt.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(et.get("WEBGL_multi_draw"))rt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Ue=H._multiDrawStarts,qt=H._multiDrawCounts,lt=H._multiDrawCount,Hn=Ae?te.get(Ae).bytesPerElement:1,Ys=Le.get(q).currentProgram.getUniforms();for(let xn=0;xn<lt;xn++)Ys.setValue(N,"_gl_DrawID",xn),rt.render(Ue[xn]/Hn,qt[xn])}else if(H.isInstancedMesh)rt.renderInstances(st,It,H.count);else if($.isInstancedBufferGeometry){let Ue=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,qt=Math.min($.instanceCount,Ue);rt.renderInstances(st,It,qt)}else rt.render(st,It)};function ht(w,z,$){w.transparent===!0&&w.side===Dn&&w.forceSinglePass===!1?(w.side=Zt,w.needsUpdate=!0,co(w,z,$),w.side=qn,w.needsUpdate=!0,co(w,z,$),w.side=Dn):co(w,z,$)}this.compile=function(w,z,$=null){$===null&&($=w),p=it.get($),p.init(z),S.push(p),$.traverseVisible(function(H){H.isLight&&H.layers.test(z.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),w!==$&&w.traverseVisible(function(H){H.isLight&&H.layers.test(z.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),p.setupLights();let q=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let oe=H.material;if(oe)if(Array.isArray(oe))for(let me=0;me<oe.length;me++){let be=oe[me];ht(be,$,H),q.add(be)}else ht(oe,$,H),q.add(oe)}),S.pop(),p=null,q},this.compileAsync=function(w,z,$=null){let q=this.compile(w,z,$);return new Promise(H=>{function oe(){if(q.forEach(function(me){Le.get(me).currentProgram.isReady()&&q.delete(me)}),q.size===0){H(w);return}setTimeout(oe,10)}et.get("KHR_parallel_shader_compile")!==null?oe():setTimeout(oe,10)})};let zn=null;function vi(w){zn&&zn(w)}function qf(){hs.stop()}function Yf(){hs.start()}let hs=new om;hs.setAnimationLoop(vi),typeof self<"u"&&hs.setContext(self),this.setAnimationLoop=function(w){zn=w,Z.setAnimationLoop(w),w===null?hs.stop():hs.start()},Z.addEventListener("sessionstart",qf),Z.addEventListener("sessionend",Yf),this.render=function(w,z){if(z!==void 0&&z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(z),z=Z.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,z,D),p=it.get(w,S.length),p.init(z),S.push(p),Se.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),G.setFromProjectionMatrix(Se),ue=this.localClippingEnabled,X=le.init(this.clippingPlanes,ue),m=Te.get(w,M.length),m.init(),M.push(m),Z.enabled===!0&&Z.isPresenting===!0){let oe=_.xr.getDepthSensingMesh();oe!==null&&Wl(oe,z,-1/0,_.sortObjects)}Wl(w,z,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(ce,ie),je=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,je&&Oe.addToRenderList(m,w),this.info.render.frame++,X===!0&&le.beginShadows();let $=p.state.shadowsArray;Ee.render($,w,z),X===!0&&le.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,H=m.transmissive;if(p.setupLights(),z.isArrayCamera){let oe=z.cameras;if(H.length>0)for(let me=0,be=oe.length;me<be;me++){let Ae=oe[me];Zf(q,H,w,Ae)}je&&Oe.render(w);for(let me=0,be=oe.length;me<be;me++){let Ae=oe[me];Kf(m,w,Ae,Ae.viewport)}}else H.length>0&&Zf(q,H,w,z),je&&Oe.render(w),Kf(m,w,z);D!==null&&(I.updateMultisampleRenderTarget(D),I.updateRenderTargetMipmap(D)),w.isScene===!0&&w.onAfterRender(_,w,z),xt.resetDefaultState(),T=-1,b=null,S.pop(),S.length>0?(p=S[S.length-1],X===!0&&le.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function Wl(w,z,$,q){if(w.visible===!1)return;if(w.layers.test(z.layers)){if(w.isGroup)$=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(z);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||G.intersectsSprite(w)){q&&Be.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Se);let me=Q.update(w),be=w.material;be.visible&&m.push(w,me,be,$,Be.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||G.intersectsObject(w))){let me=Q.update(w),be=w.material;if(q&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Be.copy(w.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),Be.copy(me.boundingSphere.center)),Be.applyMatrix4(w.matrixWorld).applyMatrix4(Se)),Array.isArray(be)){let Ae=me.groups;for(let He=0,Ge=Ae.length;He<Ge;He++){let De=Ae[He],st=be[De.materialIndex];st&&st.visible&&m.push(w,me,st,$,Be.z,De)}}else be.visible&&m.push(w,me,be,$,Be.z,null)}}let oe=w.children;for(let me=0,be=oe.length;me<be;me++)Wl(oe[me],z,$,q)}function Kf(w,z,$,q){let H=w.opaque,oe=w.transmissive,me=w.transparent;p.setupLightsView($),X===!0&&le.setGlobalState(_.clippingPlanes,$),q&&Pe.viewport(k.copy(q)),H.length>0&&oo(H,z,$),oe.length>0&&oo(oe,z,$),me.length>0&&oo(me,z,$),Pe.buffers.depth.setTest(!0),Pe.buffers.depth.setMask(!0),Pe.buffers.color.setMask(!0),Pe.setPolygonOffset(!1)}function Zf(w,z,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[q.id]===void 0&&(p.state.transmissionRenderTarget[q.id]=new ai(1,1,{generateMipmaps:!0,type:et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float")?wr:fi,minFilter:Kn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qe.workingColorSpace}));let oe=p.state.transmissionRenderTarget[q.id],me=q.viewport||k;oe.setSize(me.z,me.w);let be=_.getRenderTarget();_.setRenderTarget(oe),_.getClearColor(O),J=_.getClearAlpha(),J<1&&_.setClearColor(16777215,.5),_.clear(),je&&Oe.render($);let Ae=_.toneMapping;_.toneMapping=Ni;let He=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),p.setupLightsView(q),X===!0&&le.setGlobalState(_.clippingPlanes,q),oo(w,$,q),I.updateMultisampleRenderTarget(oe),I.updateRenderTargetMipmap(oe),et.has("WEBGL_multisampled_render_to_texture")===!1){let Ge=!1;for(let De=0,st=z.length;De<st;De++){let ct=z[De],It=ct.object,wt=ct.geometry,rt=ct.material,Ue=ct.group;if(rt.side===Dn&&It.layers.test(q.layers)){let qt=rt.side;rt.side=Zt,rt.needsUpdate=!0,Jf(It,$,q,wt,rt,Ue),rt.side=qt,rt.needsUpdate=!0,Ge=!0}}Ge===!0&&(I.updateMultisampleRenderTarget(oe),I.updateRenderTargetMipmap(oe))}_.setRenderTarget(be),_.setClearColor(O,J),He!==void 0&&(q.viewport=He),_.toneMapping=Ae}function oo(w,z,$){let q=z.isScene===!0?z.overrideMaterial:null;for(let H=0,oe=w.length;H<oe;H++){let me=w[H],be=me.object,Ae=me.geometry,He=q===null?me.material:q,Ge=me.group;be.layers.test($.layers)&&Jf(be,z,$,Ae,He,Ge)}}function Jf(w,z,$,q,H,oe){w.onBeforeRender(_,z,$,q,H,oe),w.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(_,z,$,q,w,oe),H.transparent===!0&&H.side===Dn&&H.forceSinglePass===!1?(H.side=Zt,H.needsUpdate=!0,_.renderBufferDirect($,z,q,H,w,oe),H.side=qn,H.needsUpdate=!0,_.renderBufferDirect($,z,q,H,w,oe),H.side=Dn):_.renderBufferDirect($,z,q,H,w,oe),w.onAfterRender(_,z,$,q,H,oe)}function co(w,z,$){z.isScene!==!0&&(z=yt);let q=Le.get(w),H=p.state.lights,oe=p.state.shadowsArray,me=H.state.version,be=Re.getParameters(w,H.state,oe,z,$),Ae=Re.getProgramCacheKey(be),He=q.programs;q.environment=w.isMeshStandardMaterial?z.environment:null,q.fog=z.fog,q.envMap=(w.isMeshStandardMaterial?W:E).get(w.envMap||q.environment),q.envMapRotation=q.environment!==null&&w.envMap===null?z.environmentRotation:w.envMapRotation,He===void 0&&(w.addEventListener("dispose",$e),He=new Map,q.programs=He);let Ge=He.get(Ae);if(Ge!==void 0){if(q.currentProgram===Ge&&q.lightsStateVersion===me)return Qf(w,be),Ge}else be.uniforms=Re.getUniforms(w),w.onBeforeCompile(be,_),Ge=Re.acquireProgram(be,Ae),He.set(Ae,Ge),q.uniforms=be.uniforms;let De=q.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(De.clippingPlanes=le.uniform),Qf(w,be),q.needsLights=Kg(w),q.lightsStateVersion=me,q.needsLights&&(De.ambientLightColor.value=H.state.ambient,De.lightProbe.value=H.state.probe,De.directionalLights.value=H.state.directional,De.directionalLightShadows.value=H.state.directionalShadow,De.spotLights.value=H.state.spot,De.spotLightShadows.value=H.state.spotShadow,De.rectAreaLights.value=H.state.rectArea,De.ltc_1.value=H.state.rectAreaLTC1,De.ltc_2.value=H.state.rectAreaLTC2,De.pointLights.value=H.state.point,De.pointLightShadows.value=H.state.pointShadow,De.hemisphereLights.value=H.state.hemi,De.directionalShadowMap.value=H.state.directionalShadowMap,De.directionalShadowMatrix.value=H.state.directionalShadowMatrix,De.spotShadowMap.value=H.state.spotShadowMap,De.spotLightMatrix.value=H.state.spotLightMatrix,De.spotLightMap.value=H.state.spotLightMap,De.pointShadowMap.value=H.state.pointShadowMap,De.pointShadowMatrix.value=H.state.pointShadowMatrix),q.currentProgram=Ge,q.uniformsList=null,Ge}function jf(w){if(w.uniformsList===null){let z=w.currentProgram.getUniforms();w.uniformsList=Ir.seqWithValue(z.seq,w.uniforms)}return w.uniformsList}function Qf(w,z){let $=Le.get(w);$.outputColorSpace=z.outputColorSpace,$.batching=z.batching,$.batchingColor=z.batchingColor,$.instancing=z.instancing,$.instancingColor=z.instancingColor,$.instancingMorph=z.instancingMorph,$.skinning=z.skinning,$.morphTargets=z.morphTargets,$.morphNormals=z.morphNormals,$.morphColors=z.morphColors,$.morphTargetsCount=z.morphTargetsCount,$.numClippingPlanes=z.numClippingPlanes,$.numIntersection=z.numClipIntersection,$.vertexAlphas=z.vertexAlphas,$.vertexTangents=z.vertexTangents,$.toneMapping=z.toneMapping}function qg(w,z,$,q,H){z.isScene!==!0&&(z=yt),I.resetTextureUnits();let oe=z.fog,me=q.isMeshStandardMaterial?z.environment:null,be=D===null?_.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:Kt,Ae=(q.isMeshStandardMaterial?W:E).get(q.envMap||me),He=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ge=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),De=!!$.morphAttributes.position,st=!!$.morphAttributes.normal,ct=!!$.morphAttributes.color,It=Ni;q.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(It=_.toneMapping);let wt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,rt=wt!==void 0?wt.length:0,Ue=Le.get(q),qt=p.state.lights;if(X===!0&&(ue===!0||w!==b)){let sn=w===b&&q.id===T;le.setState(q,w,sn)}let lt=!1;q.version===Ue.__version?(Ue.needsLights&&Ue.lightsStateVersion!==qt.state.version||Ue.outputColorSpace!==be||H.isBatchedMesh&&Ue.batching===!1||!H.isBatchedMesh&&Ue.batching===!0||H.isBatchedMesh&&Ue.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Ue.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Ue.instancing===!1||!H.isInstancedMesh&&Ue.instancing===!0||H.isSkinnedMesh&&Ue.skinning===!1||!H.isSkinnedMesh&&Ue.skinning===!0||H.isInstancedMesh&&Ue.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ue.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ue.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ue.instancingMorph===!1&&H.morphTexture!==null||Ue.envMap!==Ae||q.fog===!0&&Ue.fog!==oe||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==le.numPlanes||Ue.numIntersection!==le.numIntersection)||Ue.vertexAlphas!==He||Ue.vertexTangents!==Ge||Ue.morphTargets!==De||Ue.morphNormals!==st||Ue.morphColors!==ct||Ue.toneMapping!==It||Ue.morphTargetsCount!==rt)&&(lt=!0):(lt=!0,Ue.__version=q.version);let Hn=Ue.currentProgram;lt===!0&&(Hn=co(q,z,H));let Ys=!1,xn=!1,$r=!1,Mt=Hn.getUniforms(),An=Ue.uniforms;if(Pe.useProgram(Hn.program)&&(Ys=!0,xn=!0,$r=!0),q.id!==T&&(T=q.id,xn=!0),Ys||b!==w){Pe.buffers.depth.getReversed()?(se.copy(w.projectionMatrix),Lp(se),Dp(se),Mt.setValue(N,"projectionMatrix",se)):Mt.setValue(N,"projectionMatrix",w.projectionMatrix),Mt.setValue(N,"viewMatrix",w.matrixWorldInverse);let dn=Mt.map.cameraPosition;dn!==void 0&&dn.setValue(N,Ne.setFromMatrixPosition(w.matrixWorld)),tt.logarithmicDepthBuffer&&Mt.setValue(N,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Mt.setValue(N,"isOrthographic",w.isOrthographicCamera===!0),b!==w&&(b=w,xn=!0,$r=!0)}if(H.isSkinnedMesh){Mt.setOptional(N,H,"bindMatrix"),Mt.setOptional(N,H,"bindMatrixInverse");let sn=H.skeleton;sn&&(sn.boneTexture===null&&sn.computeBoneTexture(),Mt.setValue(N,"boneTexture",sn.boneTexture,I))}H.isBatchedMesh&&(Mt.setOptional(N,H,"batchingTexture"),Mt.setValue(N,"batchingTexture",H._matricesTexture,I),Mt.setOptional(N,H,"batchingIdTexture"),Mt.setValue(N,"batchingIdTexture",H._indirectTexture,I),Mt.setOptional(N,H,"batchingColorTexture"),H._colorsTexture!==null&&Mt.setValue(N,"batchingColorTexture",H._colorsTexture,I));let Rn=$.morphAttributes;if((Rn.position!==void 0||Rn.normal!==void 0||Rn.color!==void 0)&&ze.update(H,$,Hn),(xn||Ue.receiveShadow!==H.receiveShadow)&&(Ue.receiveShadow=H.receiveShadow,Mt.setValue(N,"receiveShadow",H.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(An.envMap.value=Ae,An.flipEnvMap.value=Ae.isCubeTexture&&Ae.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&z.environment!==null&&(An.envMapIntensity.value=z.environmentIntensity),xn&&(Mt.setValue(N,"toneMappingExposure",_.toneMappingExposure),Ue.needsLights&&Yg(An,$r),oe&&q.fog===!0&&xe.refreshFogUniforms(An,oe),xe.refreshMaterialUniforms(An,q,V,ee,p.state.transmissionRenderTarget[w.id]),Ir.upload(N,jf(Ue),An,I)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Ir.upload(N,jf(Ue),An,I),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Mt.setValue(N,"center",H.center),Mt.setValue(N,"modelViewMatrix",H.modelViewMatrix),Mt.setValue(N,"normalMatrix",H.normalMatrix),Mt.setValue(N,"modelMatrix",H.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let sn=q.uniformsGroups;for(let dn=0,Xl=sn.length;dn<Xl;dn++){let us=sn[dn];B.update(us,Hn),B.bind(us,Hn)}}return Hn}function Yg(w,z){w.ambientLightColor.needsUpdate=z,w.lightProbe.needsUpdate=z,w.directionalLights.needsUpdate=z,w.directionalLightShadows.needsUpdate=z,w.pointLights.needsUpdate=z,w.pointLightShadows.needsUpdate=z,w.spotLights.needsUpdate=z,w.spotLightShadows.needsUpdate=z,w.rectAreaLights.needsUpdate=z,w.hemisphereLights.needsUpdate=z}function Kg(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(w,z,$){Le.get(w.texture).__webglTexture=z,Le.get(w.depthTexture).__webglTexture=$;let q=Le.get(w);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=$===void 0,q.__autoAllocateDepthBuffer||et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,z){let $=Le.get(w);$.__webglFramebuffer=z,$.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(w,z=0,$=0){D=w,A=z,P=$;let q=!0,H=null,oe=!1,me=!1;if(w){let Ae=Le.get(w);if(Ae.__useDefaultFramebuffer!==void 0)Pe.bindFramebuffer(N.FRAMEBUFFER,null),q=!1;else if(Ae.__webglFramebuffer===void 0)I.setupRenderTarget(w);else if(Ae.__hasExternalTextures)I.rebindTextures(w,Le.get(w.texture).__webglTexture,Le.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let De=w.depthTexture;if(Ae.__boundDepthTexture!==De){if(De!==null&&Le.has(De)&&(w.width!==De.image.width||w.height!==De.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(w)}}let He=w.texture;(He.isData3DTexture||He.isDataArrayTexture||He.isCompressedArrayTexture)&&(me=!0);let Ge=Le.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ge[z])?H=Ge[z][$]:H=Ge[z],oe=!0):w.samples>0&&I.useMultisampledRTT(w)===!1?H=Le.get(w).__webglMultisampledFramebuffer:Array.isArray(Ge)?H=Ge[$]:H=Ge,k.copy(w.viewport),F.copy(w.scissor),U=w.scissorTest}else k.copy(j).multiplyScalar(V).floor(),F.copy(re).multiplyScalar(V).floor(),U=ve;if(Pe.bindFramebuffer(N.FRAMEBUFFER,H)&&q&&Pe.drawBuffers(w,H),Pe.viewport(k),Pe.scissor(F),Pe.setScissorTest(U),oe){let Ae=Le.get(w.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+z,Ae.__webglTexture,$)}else if(me){let Ae=Le.get(w.texture),He=z||0;N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ae.__webglTexture,$||0,He)}T=-1},this.readRenderTargetPixels=function(w,z,$,q,H,oe,me){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=Le.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&me!==void 0&&(be=be[me]),be){Pe.bindFramebuffer(N.FRAMEBUFFER,be);try{let Ae=w.texture,He=Ae.format,Ge=Ae.type;if(!tt.textureFormatReadable(He)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!tt.textureTypeReadable(Ge)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=w.width-q&&$>=0&&$<=w.height-H&&N.readPixels(z,$,q,H,qe.convert(He),qe.convert(Ge),oe)}finally{let Ae=D!==null?Le.get(D).__webglFramebuffer:null;Pe.bindFramebuffer(N.FRAMEBUFFER,Ae)}}},this.readRenderTargetPixelsAsync=async function(w,z,$,q,H,oe,me){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=Le.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&me!==void 0&&(be=be[me]),be){let Ae=w.texture,He=Ae.format,Ge=Ae.type;if(!tt.textureFormatReadable(He))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!tt.textureTypeReadable(Ge))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(z>=0&&z<=w.width-q&&$>=0&&$<=w.height-H){Pe.bindFramebuffer(N.FRAMEBUFFER,be);let De=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,De),N.bufferData(N.PIXEL_PACK_BUFFER,oe.byteLength,N.STREAM_READ),N.readPixels(z,$,q,H,qe.convert(He),qe.convert(Ge),0);let st=D!==null?Le.get(D).__webglFramebuffer:null;Pe.bindFramebuffer(N.FRAMEBUFFER,st);let ct=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Pp(N,ct,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,De),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,oe),N.deleteBuffer(De),N.deleteSync(ct),oe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,z=null,$=0){w.isTexture!==!0&&(Us("WebGLRenderer: copyFramebufferToTexture function signature has changed."),z=arguments[0]||null,w=arguments[1]);let q=Math.pow(2,-$),H=Math.floor(w.image.width*q),oe=Math.floor(w.image.height*q),me=z!==null?z.x:0,be=z!==null?z.y:0;I.setTexture2D(w,0),N.copyTexSubImage2D(N.TEXTURE_2D,$,0,0,me,be,H,oe),Pe.unbindTexture()};let Zg=N.createFramebuffer(),Jg=N.createFramebuffer();this.copyTextureToTexture=function(w,z,$=null,q=null,H=0,oe=null){w.isTexture!==!0&&(Us("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,w=arguments[1],z=arguments[2],oe=arguments[3]||0,$=null),oe===null&&(H!==0?(Us("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),oe=H,H=0):oe=0);let me,be,Ae,He,Ge,De,st,ct,It,wt=w.isCompressedTexture?w.mipmaps[oe]:w.image;if($!==null)me=$.max.x-$.min.x,be=$.max.y-$.min.y,Ae=$.isBox3?$.max.z-$.min.z:1,He=$.min.x,Ge=$.min.y,De=$.isBox3?$.min.z:0;else{let Rn=Math.pow(2,-H);me=Math.floor(wt.width*Rn),be=Math.floor(wt.height*Rn),w.isDataArrayTexture?Ae=wt.depth:w.isData3DTexture?Ae=Math.floor(wt.depth*Rn):Ae=1,He=0,Ge=0,De=0}q!==null?(st=q.x,ct=q.y,It=q.z):(st=0,ct=0,It=0);let rt=qe.convert(z.format),Ue=qe.convert(z.type),qt;z.isData3DTexture?(I.setTexture3D(z,0),qt=N.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(I.setTexture2DArray(z,0),qt=N.TEXTURE_2D_ARRAY):(I.setTexture2D(z,0),qt=N.TEXTURE_2D),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,z.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,z.unpackAlignment);let lt=N.getParameter(N.UNPACK_ROW_LENGTH),Hn=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Ys=N.getParameter(N.UNPACK_SKIP_PIXELS),xn=N.getParameter(N.UNPACK_SKIP_ROWS),$r=N.getParameter(N.UNPACK_SKIP_IMAGES);N.pixelStorei(N.UNPACK_ROW_LENGTH,wt.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,wt.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,He),N.pixelStorei(N.UNPACK_SKIP_ROWS,Ge),N.pixelStorei(N.UNPACK_SKIP_IMAGES,De);let Mt=w.isDataArrayTexture||w.isData3DTexture,An=z.isDataArrayTexture||z.isData3DTexture;if(w.isDepthTexture){let Rn=Le.get(w),sn=Le.get(z),dn=Le.get(Rn.__renderTarget),Xl=Le.get(sn.__renderTarget);Pe.bindFramebuffer(N.READ_FRAMEBUFFER,dn.__webglFramebuffer),Pe.bindFramebuffer(N.DRAW_FRAMEBUFFER,Xl.__webglFramebuffer);for(let us=0;us<Ae;us++)Mt&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Le.get(w).__webglTexture,H,De+us),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Le.get(z).__webglTexture,oe,It+us)),N.blitFramebuffer(He,Ge,me,be,st,ct,me,be,N.DEPTH_BUFFER_BIT,N.NEAREST);Pe.bindFramebuffer(N.READ_FRAMEBUFFER,null),Pe.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||Le.has(w)){let Rn=Le.get(w),sn=Le.get(z);Pe.bindFramebuffer(N.READ_FRAMEBUFFER,Zg),Pe.bindFramebuffer(N.DRAW_FRAMEBUFFER,Jg);for(let dn=0;dn<Ae;dn++)Mt?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Rn.__webglTexture,H,De+dn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Rn.__webglTexture,H),An?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,sn.__webglTexture,oe,It+dn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,sn.__webglTexture,oe),H!==0?N.blitFramebuffer(He,Ge,me,be,st,ct,me,be,N.COLOR_BUFFER_BIT,N.NEAREST):An?N.copyTexSubImage3D(qt,oe,st,ct,It+dn,He,Ge,me,be):N.copyTexSubImage2D(qt,oe,st,ct,He,Ge,me,be);Pe.bindFramebuffer(N.READ_FRAMEBUFFER,null),Pe.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else An?w.isDataTexture||w.isData3DTexture?N.texSubImage3D(qt,oe,st,ct,It,me,be,Ae,rt,Ue,wt.data):z.isCompressedArrayTexture?N.compressedTexSubImage3D(qt,oe,st,ct,It,me,be,Ae,rt,wt.data):N.texSubImage3D(qt,oe,st,ct,It,me,be,Ae,rt,Ue,wt):w.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,oe,st,ct,me,be,rt,Ue,wt.data):w.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,oe,st,ct,wt.width,wt.height,rt,wt.data):N.texSubImage2D(N.TEXTURE_2D,oe,st,ct,me,be,rt,Ue,wt);N.pixelStorei(N.UNPACK_ROW_LENGTH,lt),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Hn),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Ys),N.pixelStorei(N.UNPACK_SKIP_ROWS,xn),N.pixelStorei(N.UNPACK_SKIP_IMAGES,$r),oe===0&&z.generateMipmaps&&N.generateMipmap(qt),Pe.unbindTexture()},this.copyTextureToTexture3D=function(w,z,$=null,q=null,H=0){return w.isTexture!==!0&&(Us("WebGLRenderer: copyTextureToTexture3D function signature has changed."),$=arguments[0]||null,q=arguments[1]||null,w=arguments[2],z=arguments[3],H=arguments[4]||0),Us('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,z,$,q,H)},this.initRenderTarget=function(w){Le.get(w).__webglFramebuffer===void 0&&I.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?I.setTextureCube(w,0):w.isData3DTexture?I.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?I.setTexture2DArray(w,0):I.setTexture2D(w,0),Pe.unbindTexture()},this.resetState=function(){A=0,P=0,D=null,Pe.reset(),xt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ii}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}};function yu(i,e){if(e===Xh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Ar||e===Ga){let t=i.getIndex();if(t===null){let a=[],o=i.getAttribute("position");if(o!==void 0){for(let c=0;c<o.count;c++)a.push(c);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Ar)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var ll=class extends hi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Tu(t)}),this.register(function(t){return new Eu(t)}),this.register(function(t){return new ku(t)}),this.register(function(t){return new Nu(t)}),this.register(function(t){return new Uu(t)}),this.register(function(t){return new Au(t)}),this.register(function(t){return new Ru(t)}),this.register(function(t){return new Cu(t)}),this.register(function(t){return new Iu(t)}),this.register(function(t){return new Su(t)}),this.register(function(t){return new Pu(t)}),this.register(function(t){return new wu(t)}),this.register(function(t){return new Du(t)}),this.register(function(t){return new Lu(t)}),this.register(function(t){return new Mu(t)}),this.register(function(t){return new Ou(t)}),this.register(function(t){return new Fu(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let l=Di.extractUrlBase(e);a=Di.resolveURL(l,this.path)}else a=Di.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new br(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===gm){try{a[Je.KHR_BINARY_GLTF]=new Bu(e)}catch(u){s&&s(u);return}r=JSON.parse(a[Je.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new $u(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case Je.KHR_MATERIALS_UNLIT:a[u]=new bu;break;case Je.KHR_DRACO_MESH_COMPRESSION:a[u]=new zu(r,this.dracoLoader);break;case Je.KHR_TEXTURE_TRANSFORM:a[u]=new Hu;break;case Je.KHR_MESH_QUANTIZATION:a[u]=new Gu;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(a),l.setPlugins(o),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function PM(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var Je={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Mu=class{constructor(e){this.parser=e,this.name=Je.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new Ce(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],Kt);let u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new ns(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new La(h),l.distance=u;break;case"spot":l=new Pa(h),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),l.decay=2,Oi(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},bu=class{constructor(){this.name=Je.KHR_MATERIALS_UNLIT}getMaterialType(){return cn}extendParams(e,t,n){let s=[];e.color=new Ce(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Kt),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,bt))}return Promise.all(s)}},Su=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Tu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ge(o,o)}return Promise.all(r)}},Eu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},wu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}},Au=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new Ce(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Kt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,bt)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}},Ru=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}},Cu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Ce().setRGB(o[0],o[1],o[2],Kt),Promise.all(r)}},Iu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Pu=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new Ce().setRGB(o[0],o[1],o[2],Kt),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,bt)),Promise.all(r)}},Lu=class{constructor(e){this.parser=e,this.name=Je.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}},Du=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:mn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}},ku=class{constructor(e){this.parser=e,this.name=Je.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},Nu=class{constructor(e){this.parser=e,this.name=Je.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,a.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Uu=class{constructor(e){this.parser=e,this.name=Je.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,a.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Ou=class{constructor(e){this.name=Je.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let c=s.byteOffset||0,l=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(o,c,l);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(d),h,u,f,s.mode,s.filter),d})})}else return null}},Fu=class{constructor(e){this.name=Je.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Nn.TRIANGLES&&l.mode!==Nn.TRIANGLE_STRIP&&l.mode!==Nn.TRIANGLE_FAN&&l.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let l in a)o.push(this.parser.getDependency("accessor",a[l]).then(h=>(c[l]=h,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let h=l.pop(),u=h.isGroup?h.children:[h],f=l[0].count,d=[];for(let y of u){let g=new Fe,m=new L,p=new Yt,M=new L(1,1,1),S=new Rs(y.geometry,y.material,f);for(let _=0;_<f;_++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,_),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,_),c.SCALE&&M.fromBufferAttribute(c.SCALE,_),S.setMatrixAt(_,g.compose(m,p,M));for(let _ in c)if(_==="_COLOR_0"){let R=c[_];S.instanceColor=new ts(R.array,R.itemSize,R.normalized)}else _!=="TRANSLATION"&&_!=="ROTATION"&&_!=="SCALE"&&y.geometry.setAttribute(_,c[_]);St.prototype.copy.call(S,y),this.parser.assignFinalMaterial(S),d.push(S)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},gm="glTF",$a=12,fm={JSON:1313821514,BIN:5130562},Bu=class{constructor(e){this.name=Je.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,$a),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==gm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-$a,r=new DataView(e,$a),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let c=r.getUint32(a,!0);if(a+=4,c===fm.JSON){let l=new Uint8Array(e,$a+a,o);this.content=n.decode(l)}else if(c===fm.BIN){let l=$a+a;this.body=e.slice(l,l+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},zu=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Je.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},l={};for(let h in a){let u=Wu[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=Wu[h]||h.toLowerCase();if(a[h]!==void 0){let f=n.accessors[e.attributes[h]],d=Lr[f.componentType];l[u]=d.name,c[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(d){for(let y in d.attributes){let g=d.attributes[y],m=c[y];m!==void 0&&(g.normalized=m)}u(d)},o,l,Kt,f)})})}},Hu=class{constructor(){this.name=Je.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Gu=class{constructor(){this.name=Je.KHR_MESH_QUANTIZATION}},hl=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,h=s-t,u=(n-t)/h,f=u*u,d=f*u,y=e*l,g=y-l,m=-2*d+3*f,p=d-f,M=1-m,S=p-f+u;for(let _=0;_!==o;_++){let R=a[g+_+o],A=a[g+_+c]*h,P=a[y+_+o],D=a[y+_]*h;r[_]=M*R+S*A+m*P+p*D}return r}},LM=new Yt,Vu=class extends hl{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return LM.fromArray(r).normalize().toArray(r),r}},Nn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Lr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},dm={9728:Nt,9729:an,9984:bc,9985:Tr,9986:ks,9987:Kn},pm={33071:ni,33648:lr,10497:si},xu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Wu={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ss={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},DM={CUBICSPLINE:void 0,LINEAR:Ts,STEP:Ss},_u={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function kM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Tt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:qn})),i.DefaultMaterial}function Gs(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Oi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function NM(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let u=e[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],c=[];for(let l=0,h=e.length;l<h;l++){let u=e[l];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;a.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;o.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(l){let h=l[0],u=l[1],f=l[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function UM(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function OM(i){let e,t=i.extensions&&i.extensions[Je.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+vu(t.attributes):e=i.indices+":"+vu(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+vu(i.targets[n]);return e}function vu(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Xu(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function FM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var BM=new Fe,$u=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new PM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?this.textureLoader=new Ca(this.options.manager):this.textureLoader=new Da(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new br(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Gs(r,o,s),Oi(o,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[l,h]of a.children.entries())r(h,o.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Je.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Di.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=xu[s.type],o=Lr[s.componentType],c=s.normalized===!0,l=new o(s.count*a);return Promise.resolve(new At(l,a,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],c=xu[s.type],l=Lr[s.componentType],h=l.BYTES_PER_ELEMENT,u=h*c,f=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,y=s.normalized===!0,g,m;if(d&&d!==u){let p=Math.floor(f/d),M="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,S=t.cache.get(M);S||(g=new l(o,p*d,s.count*d/h),S=new dr(g,d/h),t.cache.add(M,S)),m=new pr(S,c,f%d/h,y)}else o===null?g=new l(s.count*c):g=new l(o,f,s.count*c),m=new At(g,c,y);if(s.sparse!==void 0){let p=xu.SCALAR,M=Lr[s.sparse.indices.componentType],S=s.sparse.indices.byteOffset||0,_=s.sparse.values.byteOffset||0,R=new M(a[1],S,s.sparse.count*p),A=new l(a[2],_,s.sparse.count*c);o!==null&&(m=new At(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let P=0,D=R.length;P<D;P++){let T=R[P];if(m.setX(T,A[P*c]),c>=2&&m.setY(T,A[P*c+1]),c>=3&&m.setZ(T,A[P*c+2]),c>=4&&m.setW(T,A[P*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=y}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return h.magFilter=dm[f.magFilter]||an,h.minFilter=dm[f.minFilter]||Kn,h.wrapS=pm[f.wrapS]||si,h.wrapT=pm[f.wrapT]||si,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Nt&&h.minFilter!==an,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let a=s.images[e],o=self.URL||self.webkitURL,c=a.uri||"",l=!1;if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(u){l=!0;let f=new Blob([u],{type:a.mimeType});return c=o.createObjectURL(f),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(u){return new Promise(function(f,d){let y=f;t.isImageBitmapLoader===!0&&(y=function(g){let m=new Ut(g);m.needsUpdate=!0,f(m)}),t.load(Di.resolveURL(u,r.path),y,void 0,d)})}).then(function(u){return l===!0&&o.revokeObjectURL(c),Oi(u,a),u.userData.mimeType=a.mimeType||FM(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Je.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[Je.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=r.associations.get(a);a=r.extensions[Je.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,c)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new xr,on.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new yr,on.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),r&&(c.vertexColors=!0),a&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Tt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},c=r.extensions||{},l=[];if(c[Je.KHR_MATERIALS_UNLIT]){let u=s[Je.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),l.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new Ce(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],Kt),o.opacity=f[3]}u.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",u.baseColorTexture,bt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Dn);let h=r.alphaMode||_u.OPAQUE;if(h===_u.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===_u.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==cn&&(l.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new ge(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==cn&&(l.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==cn){let u=r.emissiveFactor;o.emissive=new Ce().setRGB(u[0],u[1],u[2],Kt)}return r.emissiveTexture!==void 0&&a!==cn&&l.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,bt)),Promise.all(l).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Oi(u,r),t.associations.set(u,{materials:e}),r.extensions&&Gs(s,u,r),u})}createUniqueName(e){let t=pt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[Je.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return mm(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],h=OM(l),u=s[h];if(u)a.push(u.promise);else{let f;l.extensions&&l.extensions[Je.KHR_DRACO_MESH_COMPRESSION]?f=r(l):f=mm(new Ft,l,t),s[h]={primitive:l,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let c=0,l=a.length;c<l;c++){let h=a[c].material===void 0?kM(this.cache):this.getDependency("material",a[c].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],u=[];for(let d=0,y=h.length;d<y;d++){let g=h[d],m=a[d],p,M=l[d];if(m.mode===Nn.TRIANGLES||m.mode===Nn.TRIANGLE_STRIP||m.mode===Nn.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new ws(g,M):new fe(g,M),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===Nn.TRIANGLE_STRIP?p.geometry=yu(p.geometry,Ga):m.mode===Nn.TRIANGLE_FAN&&(p.geometry=yu(p.geometry,Ar));else if(m.mode===Nn.LINES)p=new ma(g,M);else if(m.mode===Nn.LINE_STRIP)p=new Cs(g,M);else if(m.mode===Nn.LINE_LOOP)p=new ga(g,M);else if(m.mode===Nn.POINTS)p=new ya(g,M);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&UM(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),Oi(p,r),m.extensions&&Gs(s,p,m),t.assignFinalMaterial(p),u.push(p)}for(let d=0,y=u.length;d<y;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&Gs(s,u[0],r),u[0];let f=new Ze;r.extensions&&Gs(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,y=u.length;d<y;d++)f.add(u[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Lt(Kh.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Li(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Oi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],c=[];for(let l=0,h=a.length;l<h;l++){let u=a[l];if(u){o.push(u);let f=new Fe;r!==null&&f.fromArray(r.array,l*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new pa(o,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],c=[],l=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let d=s.channels[u],y=s.samplers[d.sampler],g=d.target,m=g.node,p=s.parameters!==void 0?s.parameters[y.input]:y.input,M=s.parameters!==void 0?s.parameters[y.output]:y.output;g.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",M)),l.push(y),h.push(g))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],y=u[2],g=u[3],m=u[4],p=[];for(let M=0,S=f.length;M<S;M++){let _=f[M],R=d[M],A=y[M],P=g[M],D=m[M];if(_===void 0)continue;_.updateMatrix&&_.updateMatrix();let T=n._createAnimationTracks(_,R,A,P,D);if(T)for(let b=0;b<T.length;b++)p.push(T[b])}return new Is(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,l=s.weights.length;c<l;c++)o.morphTargetInfluences[c]=s.weights[c]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let l=0,h=o.length;l<h;l++)a.push(n.getDependency("node",o[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),c]).then(function(l){let h=l[0],u=l[1],f=l[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,BM)});for(let d=0,y=u.length;d<y;d++)h.add(u[d]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let h;if(r.isBone===!0?h=new mr:l.length>1?h=new Ze:l.length===1?h=l[0]:h=new St,h!==l[0])for(let u=0,f=l.length;u<f;u++)h.add(l[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Oi(h,r),r.extensions&&Gs(n,h,r),r.matrix!==void 0){let u=new Fe;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return s.associations.has(h)||s.associations.set(h,{}),s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Ze;n.name&&(r.name=s.createUniqueName(n.name)),Oi(r,n),n.extensions&&Gs(t,r,n);let a=n.nodes||[],o=[];for(let c=0,l=a.length;c<l;c++)o.push(s.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let h=0,u=c.length;h<u;h++)r.add(c[h]);let l=h=>{let u=new Map;for(let[f,d]of s.associations)(f instanceof on||f instanceof Ut)&&u.set(f,d);return h.traverse(f=>{let d=s.associations.get(f);d!=null&&u.set(f,d)}),u};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,c=[];ss[r.path]===ss.weights?e.traverse(function(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}):c.push(o);let l;switch(ss[r.path]){case ss.weights:l=oi;break;case ss.rotation:l=ci;break;case ss.position:case ss.scale:l=li;break;default:switch(n.itemSize){case 1:l=oi;break;case 2:case 3:default:l=li;break}break}let h=s.interpolation!==void 0?DM[s.interpolation]:Ts,u=this._getArrayFromAccessor(n);for(let f=0,d=c.length;f<d;f++){let y=new l(c[f]+"."+ss[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),a.push(y)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Xu(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof ci?Vu:hl;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function zM(i,e,t){let n=e.attributes,s=new Ot;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(s.set(new L(c[0],c[1],c[2]),new L(l[0],l[1],l[2])),o.normalized){let h=Xu(Lr[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new L,c=new L;for(let l=0,h=r.length;l<h;l++){let u=r[l];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,y=f.max;if(d!==void 0&&y!==void 0){if(c.setX(Math.max(Math.abs(d[0]),Math.abs(y[0]))),c.setY(Math.max(Math.abs(d[1]),Math.abs(y[1]))),c.setZ(Math.max(Math.abs(d[2]),Math.abs(y[2]))),f.normalized){let g=Xu(Lr[f.componentType]);c.multiplyScalar(g)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new pn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function mm(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(c){i.setAttribute(o,c)})}for(let a in n){let o=Wu[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return Qe.workingColorSpace!==Kt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Qe.workingColorSpace}" not supported.`),Oi(i,e),zM(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?NM(i,e.targets,t):i})}function ym(i){let e=new Map,t=new Map,n=i.clone();return xm(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function xm(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)xm(i.children[n],e.children[n],t)}var ye=i=>document.getElementById(i),wf="kaosMarket_v1",vt=(i,e)=>i+Math.random()*(e-i),eo=(i,e)=>Math.floor(vt(i,e+1)),Un=i=>i[Math.random()*i.length|0],$m=()=>{let i=new Date;return i.getFullYear()+"-"+(i.getMonth()+1)+"-"+i.getDate()},_m=()=>{let i=new Date(Date.now()-864e5);return i.getFullYear()+"-"+(i.getMonth()+1)+"-"+i.getDate()},ls='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#ffcf2e" stroke="#b9770f" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="none" stroke="#e9a91a" stroke-width="2.5"/><path d="M17 14h6v12h-6z" fill="#e9a91a"/></svg>',Af='<svg viewBox="0 0 40 40"><path d="M10 8h20l7 9-17 18L3 17z" fill="#b46bff" stroke="#6a2ab0" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 8l5 9h10l5-9M3 17h34M15 17l5 18 5-18" stroke="#6a2ab0" stroke-width="1.5" fill="none"/></svg>',HM='<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffcf2e" stroke="#b9770f" stroke-width="2.5" stroke-linejoin="round"/></svg>',GM='<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#e4d8bb" stroke="#b5a785" stroke-width="2.5" stroke-linejoin="round"/></svg>',Jt=i=>Math.floor(i).toLocaleString("tr-TR"),zi=[{id:"meyve",e:"\u{1F34E}",p:5,col:"#e94b3c",tr:"Meyve-Sebze",en:"Fruit & Veg"},{id:"firin",e:"\u{1F35E}",p:6,col:"#d9963b",tr:"F\u0131r\u0131n",en:"Bakery"},{id:"icecek",e:"\u{1F964}",p:8,col:"#3aa0e0",tr:"\u0130\xE7ecekler",en:"Drinks"},{id:"atistir",e:"\u{1F37F}",p:7,col:"#f2b632",tr:"At\u0131\u015Ft\u0131rmal\u0131k",en:"Snacks"},{id:"donuk",e:"\u{1F9CA}",p:12,col:"#7fd3f0",tr:"Dondurulmu\u015F",en:"Frozen"}],Nr=[{W:9,H:7},{W:11,H:8},{W:13,H:9}],Ka=[{m:.8,d:.85,tr:"Ucuz",en:"Cheap"},{m:1,d:1,tr:"Normal",en:"Normal"},{m:1.35,d:1.3,tr:"Pahal\u0131",en:"Pricey"}],hf=[{id:"cap",ic:"\u{1F4E6}",tr:"Raf Kapasitesi",en:"Shelf Capacity",max:6,base:60,eff:i=>C(`${Vi(i)} \xFCr\xFCn/raf`,`${Vi(i)} items/shelf`)},{id:"kasa",ic:"\u{1F9FE}",tr:"Kasa H\u0131z\u0131",en:"Checkout Speed",max:6,base:80,eff:i=>C(`${ff(i).toFixed(1)} sn/m\xFC\u015Fteri`,`${ff(i).toFixed(1)} s/customer`)},{id:"serv",ic:"\u{1F45F}",tr:"Servis H\u0131z\u0131",en:"Service Speed",max:6,base:70,eff:i=>C(`H\u0131z +%${i*12}, koli ${vl(i)}`,`Speed +${i*12}%, box ${vl(i)}`)},{id:"cust",ic:"\u{1F465}",tr:"M\xFC\u015Fteri Kapasitesi",en:"Customer Capacity",max:6,base:90,eff:i=>C(`En fazla ${df(i)} m\xFC\u015Fteri`,`Up to ${df(i)} customers`)},{id:"variety",ic:"\u{1F6CD}\uFE0F",tr:"\xDCr\xFCn \xC7e\u015Fidi",en:"Product Variety",max:3,base:150,mult:2.2,req:[3,6,10],eff:i=>C(`${2+i} reyon`,`${2+i} departments`)},{id:"size",ic:"\u{1F3EA}",tr:"Market B\xFCy\xFCkl\xFC\u011F\xFC",en:"Store Size",max:2,base:500,mult:3,req:[5,12],eff:i=>C(`${Nr[i].W}\xD7${Nr[i].H} alan, ${bm(i)} raf`,`${Nr[i].W}\xD7${Nr[i].H} floor, ${bm(i)} shelves`)}],Fr=[{id:"cashier",ic:"\u{1F9D1}\u200D\u{1F4BC}",tr:"Kasiyer",en:"Cashier",hire:120,ap:"#2a6fe0",d:["Kasada m\xFC\u015Fterilere bakar.","Serves customers at checkout."]},{id:"stocker",ic:"\u{1F4E6}",tr:"Reyon G\xF6revlisi",en:"Shelf Stocker",hire:150,ap:"#36a62f",d:["Depodan koli al\u0131p raflar\u0131 doldurur.","Restocks shelves from storage."]},{id:"cleaner",ic:"\u{1F9F9}",tr:"Temizlik\xE7i",en:"Cleaner",hire:100,ap:"#f5a623",d:["Yerdeki pislikleri ve arabalar\u0131 toplar.","Cleans messes and moves carts."]},{id:"assistant",ic:"\u{1F64B}",tr:"M\xFC\u015Fteri Asistan\u0131",en:"Assistant",hire:200,ap:"#8a4ae0",d:["Bekleyen m\xFC\u015Fterileri sakinle\u015Ftirir, ke\xE7i kovalar.","Calms waiting customers, chases goats."]}],Br={guler:{e:"\u{1F60A}",p:1,v:1,tr:"G\xFCler y\xFCzl\xFC",en:"Cheerful",d:["M\xFC\u015Fteriler daha sab\u0131rl\u0131 bekler","Customers wait more patiently"]},hizli:{e:"\u26A1",p:1,v:1,tr:"H\u0131zl\u0131",en:"Fast",d:["%35 daha h\u0131zl\u0131 \xE7al\u0131\u015F\u0131r","Works 35% faster"]},caliskan:{e:"\u{1F4AA}",p:1,v:1,tr:"\xC7al\u0131\u015Fkan",en:"Hard-working",d:["\u0130\u015Fi \xE7abuk bitirir, ge\xE7 yorulur","Finishes fast, tires slowly"]},dikkatli:{e:"\u{1F3AF}",p:1,v:.8,tr:"Dikkatli",en:"Careful",d:["Daha \xE7ok koli ta\u015F\u0131r, hata yapmaz","Carries more, no mistakes"]},sakin:{e:"\u{1F9D8}",p:1,v:.6,tr:"Sakin",en:"Calm",d:["Kaosta bile morali bozulmaz","Mood stays up in chaos"]},yavas:{e:"\u{1F422}",p:0,v:-1,tr:"Yava\u015F",en:"Slow",d:["%30 daha yava\u015F","30% slower"]},sakar:{e:"\u{1F648}",p:0,v:-1,tr:"Sakar",en:"Clumsy",d:["Bazen \xFCr\xFCn d\xFC\u015F\xFCr\xFCr, hata yapar","Drops things, makes mistakes"]},tembel:{e:"\u{1F634}",p:0,v:-1,tr:"Tembel",en:"Lazy",d:["Arada bir oturup kestirir","Takes naps now and then"]},asik:{e:"\u{1F612}",p:0,v:-.8,tr:"As\u0131k suratl\u0131",en:"Grumpy",d:["M\xFC\u015Fterilerin sabr\u0131 \xE7abuk t\xFCkenir","Customers get impatient"]},unutkan:{e:"\u{1F914}",p:0,v:-.7,tr:"Unutkan",en:"Forgetful",d:["Bazen i\u015Fini unutup durur","Sometimes forgets the task"]}},qu=Object.keys(Br).filter(i=>Br[i].p),VM=Object.keys(Br).filter(i=>!Br[i].p),WM={f:["Ay\u015Fe","Zeynep","Elif","Selin","Ece","Merve","Seda","Deniz","Buse","Nil","Derya","Gizem"],m:["Mehmet","Can","Burak","Emre","Cem","Kaan","Ozan","Tolga","Mert","Arda","Bar\u0131\u015F","Onur"]},kr=i=>i[Math.random()*i.length|0];function Rf(i){let e=Math.random()<.5?"f":"m",t=`character-${e==="f"?"female":"male"}-${"abcdef"[Math.random()*6|0]}`,n,s={hizli:"yavas",caliskan:"tembel",guler:"asik",dikkatli:"sakar"},r=kr(qu),a;do a=kr(VM);while(s[r]===a);if(i==="2p"){let o=kr(qu);for(;o===r;)o=kr(qu);n=[r,o]}else i==="1p"?n=[r]:n=[r,a];return{n:kr(WM[e]),m:t,g:e,tr:n,mood:85}}function vm(){let i=Math.random(),e=i<.25?"2p":i<.65?"1p":"pn",t=[];for(let n of["pn","pn",e]){let s,r=0;do s=Rf(n);while(r++<200&&t.some(a=>a.n===s.n||a.m===s.m||a.tr.some(o=>s.tr.includes(o))));t.push(s)}return t.sort(()=>Math.random()-.5),t}function Mm(i,e,t){let n=Fr.find(a=>a.id===i),s=e.tr.reduce((a,o)=>a+Br[o].v,0),r=Math.max(.7,Math.min(1.9,1+.32*s));return Math.round((t?n.hire*.5:n.hire)*r/10)*10}var gt=(i,e)=>!!(i&&i.tr&&i.tr.includes(e)),qm=i=>i>70?"\u{1F604}":i>45?"\u{1F642}":i>22?"\u{1F610}":"\u{1F62B}";function uf(i,e){return'<div class="trs">'+i.map(t=>{let n=Br[t];return`<span class="tchip ${n.p?"p":"n"}">${n.e} ${C(n.tr,n.en)}</span>`+(e?`<small class="td">${C(...n.d)}</small>`:"")}).join("")+"</div>"}var Vi=i=>6+3*i,ff=i=>2.4*Math.pow(.84,i),vl=i=>6+2*i,df=i=>3+2*i+2*(v?v.up.size:0),bm=i=>{let{W:e,H:t}=Nr[i],n=0;for(let s=2;s<=t-3;s+=2)n+=Math.max(0,e-6);return n},Yu=[[["serve",3]],[["restock",4]],[["earn",100]],[["serve",10],["sat",60]],[["upgrade",2]],[["hire",1]],[["earn",400]],[["clean",5]],[["dept",3]],[["event",3]],[["serve",40]],[["hire",2]],[["size",1]],[["earn",1500]],[["dept",4]],[["serve",20],["sat",80]],[["hire",4]],[["event",10]],[["dept",5],["earn",3e3]],[["size",2],["serve",150]]],XM={8:["\xDCr\xFCn fiyatlar\u0131 a\xE7\u0131ld\u0131! \u{1F6D2}","Product prices unlocked! \u{1F6D2}"],2:["Aceleci m\xFC\u015Fteriler gelmeye ba\u015Flad\u0131!","Impatient customers arrive!"],3:["Kaos olaylar\u0131 ba\u015Flad\u0131! \xC7ocuklar da geliyor.","Chaos events begin! Kids arrive too."],4:["Y\xFCkseltmeler a\xE7\u0131ld\u0131! \u2B06\uFE0F Ya\u015Fl\u0131 m\xFC\u015Fteriler de geliyor.","Upgrades unlocked! \u2B06\uFE0F Elderly customers arrive too."],5:["Zengin m\xFC\u015Fteriler bah\u015Fi\u015F b\u0131rak\u0131r!","Rich customers tip big!"],6:["\xC7al\u0131\u015Fanlar a\xE7\u0131ld\u0131! \u{1F465} Huysuz m\xFC\u015Fteriler de geliyor.","Staff unlocked! \u{1F465} Grumpy customers incoming."],7:["\u015Eakac\u0131 m\xFC\u015Fteriler geldi!","Funny customers arrive!"]},Za=[{id:"klasik",tr:"Market \xD6nl\xFC\u011F\xFC",en:"Store Apron",g:0,m:"character-employee"},{id:"beyaz",tr:"Beyaz G\xF6mlek",en:"White Shirt",g:10,m:"character-female-e"},{id:"takim",tr:"Tak\u0131m Elbise",en:"Business Suit",g:15,m:"character-male-d"},{id:"gozluk",tr:"G\xF6zl\xFCkl\xFC",en:"Glasses",g:20,m:"character-male-e"},{id:"bekci",tr:"Bek\xE7i",en:"Guard",g:25,m:"character-male-c"},{id:"usta",tr:"Sakall\u0131 Usta",en:"Bearded Pro",g:30,m:"character-male-b"}],Sm=[{c:50},{c:80},{g:5},{c:120},{c:150},{g:10},{c:300,g:20}],v;function Ym(){return{coins:30,gems:0,lvl:1,c:{serve:0,earn:0,restock:0,clean:0,event:0,upgrade:0,goat:0},lb:null,up:{cap:0,kasa:0,serv:0,cust:0,variety:0,size:0},emp:{cashier:0,stocker:0,cleaner:0,assistant:0},staff:{},cand:{},price:{},stock:[],sat:70,tut:0,skin:"klasik",skins:["klasik"],snd:!0,mus:!0,vib:!0,gfx:"auto",seen:{},last:0,lang:"tr",daily:{last:"",streak:0},st:{served:0,earned:0,angry:0,events:0,play:0,best:70,goats:0}}}try{v=JSON.parse(localStorage.getItem(wf))}catch{v=null}{let i=Ym();(!v||typeof v!="object")&&(v=i);for(let e in i)v[e]===void 0&&(v[e]=i[e]);for(let e of["c","up","emp","st","daily"])v[e]={...i[e],...v[e]};v.lb||(v.lb={...v.c}),v.seen=v.seen||{};for(let[e,t]of[["up",4],["staff",6],["prod",8]])v.lvl>t&&(v.seen[e]=1,v.seen["c_"+e]=1);v.st.events>0&&(v.seen.chaos=1),v.tut>=3&&v.st.served>3&&(v.seen.pat=1)}var Ct=()=>{try{localStorage.setItem(wf,JSON.stringify(v))}catch{}},C=(i,e)=>v.lang==="en"?e:i,Hi=i=>v.lang==="en"?i.en:i.tr,Zn=null,Ja=null,Bi=null,ul=null;function so(){try{if(Zn=Zn||new(window.AudioContext||window.webkitAudioContext),Zn.state==="suspended"&&Zn.resume(),!Ja){let i=Zn.createDynamicsCompressor();i.threshold.value=-16,i.ratio.value=4,i.connect(Zn.destination),Ja=Zn.createGain(),Ja.connect(i),Bi=Zn.createGain(),Bi.connect(i)}}catch{}return Zn}function Ve(i,e,t="sine",n=.12,s=0,r=0,a){if(!v.snd)return;let o=so();if(!o)return;a||(i*=1+(Math.random()-.5)*.06);let c=o.currentTime+s,l=o.createOscillator(),h=o.createGain();l.type=t,l.frequency.setValueAtTime(i,c),r&&l.frequency.exponentialRampToValueAtTime(i*r,c+e),h.gain.setValueAtTime(n,c),h.gain.exponentialRampToValueAtTime(.001,c+e),l.connect(h).connect(a||Ja),l.start(c),l.stop(c+e+.02)}function as(i,e=.05,t=2e3,n=0,s,r=1){if(!v.snd)return;let a=so();if(!a)return;if(!ul){ul=a.createBuffer(1,a.sampleRate*.5|0,a.sampleRate);let u=ul.getChannelData(0);for(let f=0;f<u.length;f++)u[f]=Math.random()*2-1}let o=a.currentTime+n,c=a.createBufferSource(),l=a.createBiquadFilter(),h=a.createGain();c.buffer=ul,l.type="bandpass",l.frequency.value=t,l.Q.value=r,h.gain.setValueAtTime(e,o),h.gain.exponentialRampToValueAtTime(.001,o+i),c.connect(l).connect(h).connect(s||Ja),c.start(o),c.stop(o+i+.02)}function Km(i=2){if(!Bi||!Zn)return;let e=Zn.currentTime;Bi.gain.cancelScheduledValues(e),Bi.gain.setValueAtTime(.35,e),Bi.gain.linearRampToValueAtTime(1,e+i)}var Tm=0,he={click:()=>Ve(660,.06,"triangle",.1),coin:()=>{Ve(1320,.08,"square",.05),Ve(1760,.14,"square",.05,.07)},till:()=>{as(.06,.09,3200,0,null,2),Ve(1500,.05,"square",.05),Ve(2e3,.05,"square",.05,.06),Ve(2600,.2,"triangle",.06,.12)},box:()=>{Ve(160,.12,"triangle",.18,0,.6),as(.09,.1,280,0,null,.8)},tick:()=>{let i=performance.now();i-Tm<55||(Tm=i,Ve(1900+Math.random()*500,.05,"triangle",.045))},combo:i=>{let e=[523,587,659,784,880,1046][Math.min(5,i-2)];Ve(e,.09,"triangle",.09),Ve(e*1.25,.09,"triangle",.09,.07),Ve(e*1.5,.22,"triangle",.1,.14),as(.18,.04,6e3,.14,null,.6)},gold:()=>{[1318,1568,1976,2637].forEach((i,e)=>Ve(i,.18,"sine",.06,e*.06)),as(.4,.03,8e3,0,null,.5)},stock:()=>{Ve(520,.06,"triangle",.1),Ve(780,.08,"triangle",.1,.05)},angry:()=>Ve(180,.35,"sawtooth",.06,0,.6),happy:()=>{Ve(880,.08,"sine",.08),Ve(1100,.1,"sine",.08,.07)},event:()=>{Ve(523,.12,"square",.06),Ve(659,.12,"square",.06,.12),Ve(784,.25,"square",.06,.24)},level:()=>{[523,659,784,1046,1318].forEach((i,e)=>Ve(i,.2,"triangle",.1,e*.1))},step:()=>Ve(90,.03,"triangle",.05),clean:()=>{as(.22,.06,4200,0,null,.7),Ve(500,.15,"sine",.04,.08,2)},goat:()=>{Ve(420,.1,"sawtooth",.06,0,1.3),Ve(400,.25,"sawtooth",.06,.12,.8)},err:()=>Ve(150,.15,"square",.06)};var qa=0,Em=[523,0,659,784,659,0,523,587,659,0,587,523,440,0,494,523,587,0,698,880,698,0,587,659,784,0,698,659,587,0,523,0],wm=[131,131,165,165,147,147,131,131],Dr=0;function $M(){if(!v.mus||!v.snd||!Qn||Fn||document.hidden){Dr=0;return}let i=so();if(!i||i.state!=="running")return;let e=x&&x.rushT>0?.15:.19;for(Dr<i.currentTime&&(Dr=i.currentTime+.05);Dr<i.currentTime+.3;){let t=Dr-i.currentTime,n=Em[qa%Em.length];n&&Ve(n,.18,"triangle",.035,t,0,Bi),qa%4===0&&Ve(wm[(qa/4|0)%wm.length],.4,"sine",.06,t,0,Bi),qa%2&&as(.03,.012,7e3,t,Bi,.8),qa++,Dr+=e}}setInterval($M,60);var mi=0,qM=matchMedia("(prefers-reduced-motion: reduce)").matches;function Ht(i){if(i>=1&&!qM&&(mi=Math.max(mi,i>=2?.7:.32)),v.vib!==!1&&navigator.vibrate)try{navigator.vibrate(i>=2?[30,40,60]:i>=1?22:0)}catch{}}function YM(i){if(mi<=0)return;mi=Math.max(0,mi-i*1.6);let e=mi*mi*9,t=mi?`translate(${((Math.random()-.5)*e).toFixed(1)}px,${((Math.random()-.5)*e).toFixed(1)}px)`:"";$s.style.transform=Ml.style.transform=t}function kl(i,e,t){let n=ye("cChip");if(!n)return;let s=n.getBoundingClientRect(),r=s.left+18,a=s.top+s.height/2;t=Math.min(7,t);for(let o=0;o<t;o++){let c=document.createElement("i");c.className="fcoin",c.style.left=i+"px",c.style.top=e+"px",document.body.appendChild(c);let l=(Math.random()-.5)*60,h=-20-Math.random()*40,u=c.animate([{transform:"translate(-50%,-50%) scale(.6)"},{transform:`translate(calc(-50% + ${l}px),calc(-50% + ${h}px)) scale(1.1)`,offset:.3},{transform:`translate(calc(-50% + ${r-i}px),calc(-50% + ${a-e}px)) scale(.7)`}],{duration:620+o*70,easing:"cubic-bezier(.5,0,.6,1)"});u.onfinish=()=>{c.remove(),he.tick(),ye("coins").textContent=Jt(v.coins),n.classList.remove("pop"),n.offsetWidth,n.classList.add("pop")}}}function yn(i=40){let e=["#ff4e3e","#ffcf2e","#3fbf3a","#3d8bff","#b46bff","#ff8fd0"];for(let t=0;t<i;t++){let n=document.createElement("i");n.className="cnf",n.style.left=Math.random()*100+"vw",n.style.background=e[t%e.length],document.body.appendChild(n);let s=(Math.random()-.5)*160,r=Math.random()*720;n.animate([{transform:"translateY(-20px) rotate(0)"},{transform:`translate(${s}px,${innerHeight+40}px) rotate(${r}deg)`}],{duration:1600+Math.random()*1400,easing:"cubic-bezier(.3,.2,.7,1)",delay:Math.random()*250}).onfinish=()=>n.remove()}}function KM(){let i=ye("combo");if(!i||!x)return;let e=x.cmb||0;if(e<2||x.cmbT<=0||!Qn){i.hidden||(i.hidden=!0);return}i.hidden&&(i.hidden=!1,i.firstChild.textContent="\u{1F525} "+C("KOMBO","COMBO"));let t=i.querySelector("b");t.textContent!=="x"+e&&(t.textContent="x"+e,i.classList.remove("bump"),i.offsetWidth,i.classList.add("bump")),i.querySelector("i").style.width=(x.cmbT/Zm*100).toFixed(1)+"%"}var Zm=7,$s=ye("cv"),Ml=ye("ov"),K=Ml.getContext("2d"),Jn=0,On=0,Ws=1,Wt=60,to=80,jn=new Xa({canvas:$s,antialias:!0,alpha:!0});jn.outputColorSpace=bt;jn.shadowMap.enabled=!0;jn.shadowMap.type=fc;var Bn=new fr,Xt=new Li(-1,1,1,-1,1,200),ZM=new L(1,1.1,1).normalize();Bn.add(new Sr(16777215,10127994,1.7));var gi=new ns(16774368,2.1);gi.castShadow=!0;gi.shadow.mapSize.set(1024,1024);gi.shadow.bias=-8e-4;gi.shadow.normalBias=.02;Bn.add(gi,gi.target);var Xs=1.05;function Nl(){Ws=Math.min(Bg,window.devicePixelRatio||1),Jn=innerWidth,On=innerHeight,jn.setPixelRatio(Ws),jn.setSize(Jn,On,!1),Ml.width=Jn*Ws,Ml.height=On*Ws,Jm()}function Jm(){if(!x)return;let i=x.W,e=x.H,t=new L(i/2,0,e/2);Xt.position.copy(t).addScaledVector(ZM,60),Xt.lookAt(t),Xt.updateMatrixWorld();let n=[[-.6,0,-.6],[i,0,-.6],[-.6,0,e],[i+.9,0,e+.3],[-.6,Xs,-.6],[i,Xs,-.6],[-.6,Xs,e]].map(_=>new L(..._).applyMatrix4(Xt.matrixWorldInverse)),s=1e9,r=-1e9,a=1e9,o=-1e9;for(let _ of n)s=Math.min(s,_.x),r=Math.max(r,_.x),a=Math.min(a,_.y),o=Math.max(o,_.y);let c=Jn>On,l=c?34:58,h=c?2:84,u=6,f=6,d=Math.min((Jn-u-f)/(r-s),(On-l-h)/(o-a+.25));ja=c?1:Math.min(1.4,Math.max(1,(On-l-h)/((o-a+.25)*d)*.62)),Wt=d*ja;let y=(s+r)/2,g=(a+o)/2+.1,m=(u+Jn-f)/2,p=(l+On-h)/2;pf={x0:s,x1:r,y0:a,y1:o,top:l,bot:h,lm:u,rm:f,cx:y,cy:g,scx:m,scy:p},Vt=null,Xt.left=y-m/Wt,Xt.right=y+(Jn-m)/Wt,Xt.top=g+p/Wt,Xt.bottom=g-(On-p)/Wt,Xt.updateProjectionMatrix(),ja>1&&Cf(1),to=Wt*1.3,gi.position.set(i/2-5,16,e/2+7),gi.target.position.set(i/2,0,e/2);let M=gi.shadow.camera,S=Math.max(i,e);M.left=-S,M.right=S,M.top=S,M.bottom=-S,M.near=1,M.far=60,M.updateProjectionMatrix()}var ja=1,pf=null,Vt=null,Ku=new L;function Cf(i){if(ja<=1||!pf||!x)return;let e=x.player;Ku.set(e.x,0,e.y).applyMatrix4(Xt.matrixWorldInverse);let t=Jn/2/Wt,n=On/2/Wt,s=pf,r=(c,l,h)=>l>h?(l+h)/2:Math.max(l,Math.min(h,c)),a=r(Ku.x,s.x0-s.lm/Wt+t,s.x1+s.rm/Wt-t),o=r(Ku.y-.3,s.y0-s.bot/Wt+n,s.y1+s.top/Wt-n);Vt||(Vt={x:a,y:o}),$f?(Vt.x=r(Vt.x,s.x0-s.lm/Wt+t,s.x1+s.rm/Wt-t),Vt.y=r(Vt.y,s.y0-s.bot/Wt+n,s.y1+s.top/Wt-n)):(Vt.x+=(a-Vt.x)*i,Vt.y+=(o-Vt.y)*i),Xt.left=Vt.x-t,Xt.right=Vt.x+t,Xt.top=Vt.y+n,Xt.bottom=Vt.y-n,Xt.updateProjectionMatrix()}addEventListener("resize",Nl);var Zu=new L;function If(i,e,t){return Zu.set(i,e,t).project(Xt),[(Zu.x+1)/2*Jn,(1-Zu.y)/2*On]}var En=(i,e,t=0)=>If(i,t,e),os={},Ju={},bl=1,zr=.6,mf=1,Pf=1.6,JM=1.32,Am=[...["floor","wall","wall-window","wall-corner","column","shelf-boxes","shelf-bags","shelf-end","display-bread","display-fruit","freezer","freezers-standing","cash-register","shopping-cart","shopping-basket","bottle-return","fence","character-employee"].map(i=>["market",i]),...["male","female"].flatMap(i=>["a","b","c","d","e","f"].map(e=>["chars",`character-${i}-${e}`]))];async function jM(i){let e=new ll,t=0,n=await(await fetch("models/pack.json")).json();i(.3),await Promise.all(Am.map(([a,o])=>{let c=atob(n[a+"/"+o]),l=new Uint8Array(c.length);for(let h=0;h<c.length;h++)l[h]=c.charCodeAt(h);return e.parseAsync(l.buffer,`models/${a}/`).then(h=>{h.scene.traverse(u=>{u.isMesh&&(u.castShadow=!0,u.receiveShadow=!0)}),os[o]=h,i(.3+.7*++t/Am.length)})}));let s=new Ot().setFromObject(os.floor.scene);bl=1/(s.max.x-s.min.x);let r=new Ot().setFromObject(os["character-employee"].scene);mf=r.max.y-r.min.y,zr=mf*bl*Pf*1.1}function Tn(i){let e=os[i].scene.clone(!0),t=new Ze;return e.scale.setScalar(bl),t.add(e),t}function Ul(i,e){let t=i+"|"+e;if(Ju[t])return Ju[t];let n=os[i],s;return e.endsWith("-noarms")?(s=n.animations.find(a=>a.name===e.slice(0,-7)).clone(),s.name=e,s.tracks=s.tracks.filter(a=>!/^arm-/.test(a.name))):s=n.animations.find(r=>r.name===e)||n.animations[0],Ju[t]=s}var ju=null,fl=null,Rm=new Map,Cm=new WeakMap;function QM(){let i=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),e=new As(i,3,1,un);return e.minFilter=e.magFilter=Nt,e.needsUpdate=!0,e}function eb(){let i=new cn({color:"#2a1c14",side:Zt}),e=(mf*.03).toFixed(5);return i.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 onorm;`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed += onorm * `+e+";")},i}function tb(i){let e=Cm.get(i);if(e)return e;let t=i.attributes.position,n=i.attributes.normal,s=new Map,r=o=>t.getX(o).toFixed(4)+","+t.getY(o).toFixed(4)+","+t.getZ(o).toFixed(4);for(let o=0;o<t.count;o++){let c=r(o),l=s.get(c)||[0,0,0];l[0]+=n.getX(o),l[1]+=n.getY(o),l[2]+=n.getZ(o),s.set(c,l)}let a=new Float32Array(t.count*3);for(let o=0;o<t.count;o++){let c=s.get(r(o)),l=Math.hypot(...c)||1;a[o*3]=c[0]/l,a[o*3+1]=c[1]/l,a[o*3+2]=c[2]/l}return i.setAttribute("onorm",new At(a,3)),Cm.set(i,1),1}function jm(i){ju=ju||QM(),fl=fl||eb();let e=[];i.traverse(t=>{t.isMesh&&!t.userData.ol&&e.push(t)});for(let t of e){let n=t.material,s=Rm.get(n.uuid);s||(s=new wa({map:n.map,color:n.color.clone().multiplyScalar(1.08),gradientMap:ju}),Rm.set(n.uuid,s)),t.material=s,tb(t.geometry);let r;t.isSkinnedMesh?(r=new ws(t.geometry,fl),r.bind(t.skeleton,t.bindMatrix)):r=new fe(t.geometry,fl),r.userData.ol=1,r.castShadow=!1,r.position.copy(t.position),r.quaternion.copy(t.quaternion),r.scale.copy(t.scale),t.parent.add(r)}}function Lf(i){i.head===void 0&&(i.head=i.o.getObjectByName("head")||null),i.head&&i.head.scale.setScalar(JM)}function Df(i,e=1){let t=ym(os[i].scene);jm(t);let n=new Ze;return t.scale.setScalar(bl*e*Pf),n.add(t),{w:n,o:t,model:i,mixer:new ka(t),cur:null,hold:null,yaw:0,box:null}}function nb(i,e,t=.18){if(i.cur===e)return;let n=i.mixer.clipAction(Ul(i.model,e));n.enabled=!0,n.setEffectiveWeight(1),n.reset().fadeIn(t).play(),i.act&&i.act.fadeOut(t),i.act=n,i.cur=e}function ib(i,e){e&&!i.hold?(i.hold=i.mixer.clipAction(Ul(i.model,"holding-both")),i.hold.reset().fadeIn(.15).play(),i.box=kf(.25),i.box.position.set(0,zr*.42,.22),i.w.add(i.box)):!e&&i.hold&&(i.hold.fadeOut(.15),i.hold=null,i.w.remove(i.box),i.box=null)}var Im={},ke=(i,e={})=>Im[i+JSON.stringify(e)]||(Im[i+JSON.stringify(e)]=new Tt({color:i,roughness:.8,...e}));function kf(i){let e=new Ze,t=new fe(new dt(i,i*.75,i*.8),ke("#c99a5e"));t.castShadow=!0,e.add(t);let n=new fe(new dt(i*.22,i*.76,i*.81),ke("#e8d6a0"));return e.add(n),e}var Pm={normal:["male-a","male-c","male-e","male-f","female-a","female-b","female-d","female-e","female-f"],impatient:["male-f","female-a"],child:["female-b","male-f"],elderly:["female-c","male-b"],rich:["male-d","female-d"],angry:["male-a","female-f"],funny:["male-c","male-e"]},Qm=i=>"character-"+Un(Pm[i]||Pm.normal),Nf=()=>(Za.find(i=>i.id===v.skin)||Za[0]).m,sb={meyve:["#e53935","#ff9800","#8bc34a","#fdd835","#c62828","#7cb342"],firin:["#c98a3e","#b5712c","#e0aa5c","#d49440","#a8652a"],icecek:["#e53935","#1e88e5","#43a047","#fb8c00","#8e24aa","#00acc1","#fdd835"],atistir:["#e53935","#fdd835","#1e88e5","#fb8c00","#43a047","#8e24aa"],donuk:["#ffffff","#f48fb1","#81d4fa","#fff59d","#ce93d8","#a5d6a7"]},Qu={};function rb(i){if(Qu[i])return Qu[i];let e;return i==="meyve"?e=new Pn(.052,0):i==="firin"?(e=new Sa(.042,.09,3,6),e.rotateX(Math.PI/2)):i==="icecek"?(e=new ln(.034,.038,.2,7),e.translate(0,.1,0)):i==="atistir"?(e=new dt(.12,.17,.07),e.translate(0,.085,0)):(e=new ln(.05,.045,.09,8),e.translate(0,.045,0)),Qu[i]=e}var gf=()=>{let i=v.up.cap;return i>=5?3:i>=3?2:i>=1?1:0},ab=[.7,.98,1.22,1.46],ob=[[.1,.4],[.1,.4,.7],[.1,.37,.64,.91],[.1,.36,.62,.88,1.14]];function ef(i,e,t=!0,n=!0,s=1){let r=new Ze,a=zi.find(F=>F.id===i).col,o=i==="donuk",c=ab[s],l=1,h=.56,u=ob[s],f=(F,U,O,J,Y,ee,V,ce)=>{let ie=new fe(new dt(F,U,O),ke(J));return ie.position.set(Y,ee,V),ie.castShadow=!0,ie.receiveShadow=!0,ce&&Object.assign(ie.material,{}),r.add(ie),ie};f(l,.08,h,o?"#5f7d95":"#59657a",0,.04,0),f(l,c-.08,.04,o?"#dff4ff":"#e8ebf0",0,c/2+.04,0),t&&f(.05,c,h,a,-l/2+.025,c/2,0),n&&f(.05,c,h,a,l/2-.025,c/2,0);for(let F of u)f(l-.06,.025,h,o?"#b9d7ea":"#c5ccd8",0,F,0);if(f(l,.06,h*.6,a,0,c+.03,0),s>=2&&(f(l*.9,.2,.05,a,0,c+.16,0),f(l*.78,.13,.055,"#fffbee",0,c+.16,0)),s>=3){let F=new fe(new dt(l-.08,.025,.03),new Tt({color:"#fff6c8",emissive:"#ffe27a",emissiveIntensity:1.2}));for(let U of[h/2-.02,-h/2+.02]){let O=F.clone();O.position.set(0,c-.04,U),r.add(O)}for(let U of u)for(let O of[h/2,-h/2])f(l-.08,.035,.012,"#ffcf2e",0,U-.015,O)}if(o){let F=new Tt({color:"#bfe9ff",transparent:!0,opacity:.28,roughness:.1});for(let U of[h/2,-h/2]){let O=new fe(new dt(l-.06,c-.12,.015),F);O.position.set(0,c/2+.06,U),r.add(O)}}if(i==="meyve")for(let F of u)for(let U of[.14,-.14])f(l-.1,.06,.22,"#b9824a",0,F+.04,U);let d=rb(i),y=sb[i],g=[],m=i==="meyve"?8:i==="atistir"||i==="firin"?6:i==="donuk"?7:9,p=i==="meyve"?[.2,.11,-.11,-.2]:[.17,.06,-.06,-.17],M=e*9301+49297,S=()=>(M=(M*9301+49297)%233280)/233280;for(let F=0;F<u.length;F++)for(let U of p)for(let O=0;O<m;O++){let J=-l/2+.07+(l-.14)*(O+.5)/m,Y=u[F]+.013+(i==="meyve"?.11:i==="firin"?.045:0);g.push({x:J+(S()-.5)*.02,y:Y,z:U,ry:(S()-.5)*(i==="atistir"?.4:.2),c:y[Math.floor(S()*y.length)],o:S()+(2-F)*0}),i==="meyve"&&U!==p[0]&&U!==p[3]&&O%2===0&&g.push({x:J,y:Y+.07,z:U*.5,ry:0,c:y[Math.floor(S()*y.length)],o:S()})}g.sort((F,U)=>F.y-U.y||F.o-U.o);let _=1.25,R=new Rs(d,new Tt({roughness:.6}),g.length);R.castShadow=!0;let A=new Fe,P=new Yt,D=new Mn,T=new L(1,1,1),b=new L,k=new Ce;return g.forEach((F,U)=>{D.set(0,F.ry,0),P.setFromEuler(D),b.set(F.x,F.y,F.z),T.setScalar(_),A.compose(b,P,T),R.setMatrixAt(U,A),R.setColorAt(U,k.set(F.c))}),R.instanceMatrix.needsUpdate=!0,R.instanceColor&&(R.instanceColor.needsUpdate=!0),r.add(R),r.userData.im=R,r.userData.total=g.length,r}var Ur=[],Sl=[];function eg(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"),i,e);let s=new _r(n);return s.colorSpace=bt,s.anisotropy=4,s}function tg(i,e,t,n=1,s=.24){let r=eg(512,124,(a,o,c)=>{a.fillStyle=e,a.beginPath(),a.roundRect(4,4,o-8,c-8,26),a.fill(),a.lineWidth=8,a.strokeStyle="#fff",a.stroke(),a.font="800 74px 'Baloo 2',sans-serif",a.textAlign="center",a.textBaseline="middle",a.fillStyle=t,a.fillText(i,o/2,c/2+4)});return new fe(new Ln(n,s),new cn({map:r,transparent:!0}))}var tf=null;function nf(i,e){tf||(tf=eg(128,128,(n,s,r)=>{n.fillStyle="#dcd7ce",n.fillRect(0,0,s,r),n.strokeStyle="#c6bfb3",n.lineWidth=3;for(let a=0;a<=4;a++)n.beginPath(),n.moveTo(0,a*32),n.lineTo(s,a*32),n.stroke();for(let a=0;a<4;a++)for(let o=0;o<=2;o++){let c=a%2*32;n.beginPath(),n.moveTo(c+o*64,a*32),n.lineTo(c+o*64,a*32+32),n.stroke()}}));let t=tf.clone();return t.wrapS=t.wrapT=si,t.repeat.set(i,e),t.needsUpdate=!0,new Tt({map:t,roughness:.95})}function pi(i,e,t,n,s,r){let a=new fe(new Ln(i,e),typeof t=="string"?ke(t):t);return a.rotation.x=-Math.PI/2,a.position.set(n,s,r),a.receiveShadow=!0,We.add(a),a}function Ie(i,e,t,n,s,r,a,o=We){let c=new fe(new dt(i,e,t),typeof n=="string"?ke(n):n);return c.position.set(s,r,a),c.castShadow=!0,c.receiveShadow=!0,o.add(c),c}function Lm(i,e){let t=new Ze;Ie(.07,1.5,.07,"#3b4250",0,.75,0,t),Ie(.32,.05,.05,"#3b4250",.13,1.48,0,t);let n=new fe(new dt(.16,.07,.12),new Tt({color:"#fff6c8",emissive:"#ffd54a",emissiveIntensity:.7}));return n.position.set(.26,1.43,0),t.add(n),Ie(.14,.06,.14,"#2b313c",0,.03,0,t),t.position.set(i,0,e),We.add(t),t}function Or(i,e,t=1){let n=new Ze;Ie(.36*t,.24*t,.36*t,"#b5653a",0,.12*t,0,n),Ie(.3*t,.04,.3*t,"#6b4423",0,.24*t,0,n);let s=["#ff5d8f","#ffd23f","#ff8a3d","#c86bfa","#ffffff"],r=new fe(new Pn(.17*t,0),ke("#4cae4c",{flatShading:!0}));r.position.y=.36*t,n.add(r);for(let a=0;a<5;a++){let o=new fe(new Pn(.045*t,0),ke(s[a])),c=a*1.26;o.position.set(Math.cos(c)*.13*t,.42*t+a%2*.05,Math.sin(c)*.13*t),n.add(o)}return n.position.set(i,0,e),We.add(n),n}function sf(i,e,t){let n=new Ze;for(let s of[.22,.3])Ie(.7,.03,.09,"#c98a4b",0,s,s===.22?0:-.06,n);Ie(.7,.03,.09,"#c98a4b",0,.22,.1,n),Ie(.7,.12,.03,"#c98a4b",0,.36,-.13,n);for(let s of[-.3,.3])Ie(.04,.22,.28,"#3b4250",s,.11,0,n);n.position.set(i,0,e),n.rotation.y=t,We.add(n)}function Dm(i,e){let t=new Ze,n=new fe(new ln(.11,.1,.34,10),ke("#3f9b5a"));n.position.y=.17,n.castShadow=!0,t.add(n);let s=new fe(new ln(.12,.12,.04,10),ke("#2f7a46"));s.position.y=.36,t.add(s),t.position.set(i,0,e),We.add(t)}function cb(i,e){let t=new Ze,n=new fe(new ln(.06,.07,.26,8),ke("#e0392a"));n.position.y=.13,n.castShadow=!0,t.add(n),Ie(.2,.05,.05,"#e0392a",0,.17,0,t);let s=new fe(new hn(.065,8,6),ke("#e0392a"));s.position.y=.26,t.add(s),t.position.set(i,0,e),We.add(t)}function km(i){let e=new Ze;Ie(.9,.22,.44,i,0,.2,0,e),Ie(.5,.18,.4,i,-.04,.4,0,e);let t=ke("#2b3f5c");Ie(.02,.13,.34,t,.22,.41,0,e),Ie(.02,.13,.34,t,-.3,.41,0,e),Ie(.42,.13,.02,t,-.04,.41,.205,e),Ie(.42,.13,.02,t,-.04,.41,-.205,e);for(let[n,s]of[[.28,.2],[-.28,.2],[.28,-.2],[-.28,-.2]]){let r=new fe(new ln(.09,.09,.07,10),ke("#222"));r.rotation.x=Math.PI/2,r.position.set(n,.09,s),e.add(r)}return Ie(.02,.05,.08,ke("#fff3a0"),.455,.24,.13,e),Ie(.02,.05,.08,ke("#fff3a0"),.455,.24,-.13,e),e}function Nm(i,e,t,n,s,r,a){let o=new Ze;Ie(i,t,e,n,0,t/2,0,o),Ie(i+.08,.08,e+.08,"#5d6472",0,t+.04,0,o),Ie(.3,.16,.25,"#aab2bf",i*.2,t+.16,-e*.15,o);let c=new Tt({color:"#6fb4e0",roughness:.15,metalness:.1});Ie(i*.55,.42,.03,c,-i*.12,.36,e/2+.01,o),Ie(i*.57,.04,.04,"#fff",-i*.12,.58,e/2+.02,o),Ie(.26,.56,.03,"#7a4a2b",i*.32,.28,e/2+.01,o);for(let u=1.05;u<t-.25;u+=.48)for(let f=0;f<Math.max(2,Math.floor(i/.6));f++){let d=Math.max(2,Math.floor(i/.6)),y=-i/2+i*(f+.5)/d;Ie(.24,.26,.03,c,y,u,e/2+.01,o),Ie(.28,.04,.05,"#fff",y,u-.15,e/2+.02,o)}let l=Math.max(4,Math.round(i/.22));for(let u=0;u<l;u++){let f=Ie(i/l+.002,.02,.36,u%2?"#ffffff":r,-i/2+(u+.5)*i/l,.78,e/2+.16,o);f.rotation.x=.45}let h=tg(s,a,"#fff",Math.min(i*.8,1.4),.26);return h.position.set(0,.98,e/2+.03),o.add(h),o}function lb(i,e){Ur=[];let t=new fe(new Ln(120,120),ke("#7ccf5e"));t.rotation.x=-Math.PI/2,t.position.set(i/2,-.03,e/2),t.receiveShadow=!0,We.add(t);let n=-6.5,s=-6.5,r=i+3.4,a=e+2;pi(r-n,a-s,nf((r-n)/1.2,(a-s)/1.2),(n+r)/2,-.012,(s+a)/2);let o=3,c="#555c68";pi(140,o,c,i/2,-.011,a+o/2),pi(o,140,c,r+o/2,-.0115,e/2-40+a),pi(o,o,c,r+o/2,-.0105,a+o/2);let l="#b9b4aa";Ie(r-n+60,.06,.1,l,(n+r)/2-30,.03,a+.05),Ie(.1,.06,a-s+60,l,r+.05,.03,(s+a)/2-30);for(let g=-30;g<40;g++)Math.abs(g*1.6-(r+o/2))<o/2+.4||pi(.8,.1,"#f4f4f4",g*1.6,-.009,a+o/2);for(let g=-40;g<10;g++){let m=a-1-g*-1.6;Math.abs(m-(a+o/2))<o/2+.4||pi(.1,.8,"#f4f4f4",r+o/2,-.009,g*1.6+a-8)}for(let g=0;g<6;g++)pi(.22,o*.8,"#f4f4f4",r+.5+g*.4,-.008,a+o/2);for(let g=0;g<6;g++)pi(o*.8,.22,"#f4f4f4",r+o/2,-.008,e-2.2+g*.4);pi(60,2,nf(50,2),i/2,-.012,a+o+1),pi(2,60,nf(2,50),r+o+1,-.012,e/2-20);for(let g=0;g<8;g++){let m=Fm(.7+g*37%10/40);m.position.set(-6+g*2.6,0,a+o+1.1),We.add(m)}for(let g=0;g<7;g++){let m=Fm(.7+g*53%10/40);m.position.set(r+o+1.1,0,e+1-g*2.6),We.add(m)}let h=[["FIRIN","#f6d7a7","#e0392a","#c0532a"],["KAFE","#cfe8d6","#2e8b57","#2e8b57"],["ECZANE","#e8eef7","#2f9e44","#2f9e44"],["OYUNCAK","#ffe08a","#3a7bd5","#3a7bd5"],["\xC7\u0130\xC7EK\xC7\u0130","#f7c6d9","#d6336c","#d6336c"],["BERBER","#d9e2f2","#e0392a","#1d4f91"],["K\u0130TAP","#e9d5c2","#7b4ea3","#7b4ea3"],["PASTANE","#fbe3ee","#e8590c","#e8590c"]],u=0,f=-1.6;for(;f<r-1;){let g=2.1+u*7%3*.35,m=1.5+u*5%4*.35,[p,M,S,_]=h[u%h.length],R=Nm(g,1.6,m,M,p,S,_);R.position.set(f+g/2,0,-2.6),We.add(R),f+=g+.12,u++}let d=-.4;for(;d<e+.5;){let g=2.1+u*7%3*.35,m=1.5+u*5%4*.35,[p,M,S,_]=h[u%h.length],R=Nm(g,1.6,m,M,p,S,_);R.rotation.y=Math.PI/2,R.position.set(-3.7,0,d+g/2),We.add(R),d+=g+.12,u++}for(let g=-4;g<r;g+=3.2)Lm(g,a-.25);for(let g=e-4.5;g>-5;g-=3.2)Lm(r-.25,g);for(let g=-5.2;g<r-1;g+=3.2)Or(g+1.6,a-.35,.9);sf(1.8,e+1.35,0),sf(i*.55,e+1.35,0),Dm(3.1,e+1.6),Dm(r-.35,e-4.2),cb(r-.3,1),sf(r-.5,2.5,-Math.PI/2),Or(r-.4,3.6);for(let g=-5.3;g<-1.2;g+=1.3)Or(g,-1.35,.8);for(let g=.2;g<e-1;g+=1.3)Or(-1.45,g,.7);let y=["#e53935","#1e88e5","#fdd835","#43a047","#fb8c00","#8e24aa","#ffffff","#00acc1"];for(let g=0;g<4;g++){let m=km(y[g]);We.add(m),Ur.push({o:m,ax:"x",lane:a+(g%2?o*.72:o*.28),dir:g%2?-1:1,p:-12+g*9,sp:1.6+g*.25})}for(let g=0;g<3;g++){let m=km(y[4+g]);We.add(m),Ur.push({o:m,ax:"z",lane:r+(g%2?o*.28:o*.72),dir:g%2?-1:1,p:-14+g*8,sp:1.4+g*.3})}Ur.range={x:[-16,r+16],z:[-18,a+14]}}function hb(i){for(let e of Ur){let[t,n]=Ur.range[e.ax];e.p+=e.dir*e.sp*i,e.p>n&&(e.p=t),e.p<t&&(e.p=n),e.ax==="x"?(e.o.position.set(e.p,0,e.lane),e.o.rotation.y=e.dir>0?0:Math.PI):(e.o.position.set(e.lane,0,e.p),e.o.rotation.y=e.dir>0?-Math.PI/2:Math.PI/2)}for(let e of Sl)e.o.position.y=e.y+Math.sin(gn*1.6+e.ph)*.04,e.o.rotation.z=Math.sin(gn*1.2+e.ph)*.08}function ub(i,e){Sl=[];let t=new Ze,n=e-1,s=e;for(let u of[n-.04,s+.04])Ie(.09,1.2,.09,"#e0392a",0,.6,u,t),Ie(.13,.08,.13,"#ffffff",0,1.2,u,t);Ie(.1,.1,s-n+.2,"#ffffff",0,1.22,(n+s)/2,t);let r=7;for(let u=0;u<r;u++){let f=Ie(.62,.025,(s-n+.3)/r+.002,u%2?"#ffffff":"#e0392a",.27,1.17,n-.15+(u+.5)*(s-n+.3)/r,t);f.rotation.z=-.42}for(let u=0;u<r;u++){let f=new fe(new Mr((s-n+.3)/r/2,.12,3),ke(u%2?"#ffffff":"#e0392a"));f.rotation.x=Math.PI,f.position.set(.55,.99,n-.15+(u+.5)*(s-n+.3)/r),t.add(f)}let a=tg("G\u0130R\u0130\u015E","#2f9e44","#fff",.8,.22);a.rotation.y=Math.PI/2,a.position.set(.07,1.42,(n+s)/2),t.add(a);let o=Ie(.7,.012,.86,"#2f6f4f",.45,.006,(n+s)/2,t);o.castShadow=!1,Ie(.6,.013,.7,"#3f8a63",.45,.007,(n+s)/2,t).castShadow=!1,t.position.set(i+.02,0,0),We.add(t);let c=["#ff4d6d","#ffd23f","#4dabf7","#69db7c","#c77dff"];for(let[u,f]of[[n-.04,0],[s+.04,1]])for(let d=0;d<3;d++){let y=new Ze,g=new fe(new hn(.11,10,8),new Tt({color:c[(d+f*2)%5],roughness:.3}));g.scale.y=1.18,y.add(g);let m=new fe(new ln(.004,.004,.45,3),ke("#ffffff"));m.position.y=-.33,y.add(m);let p=1.55+d*.13;y.position.set(i+.02+(d-1)*.12,p,u+(d-1)*.08),We.add(y),Sl.push({o:y,y:p,ph:d+f*2})}let l=new Ze;Ie(.9,.42,.5,"#9b6a3e",0,.21,0,l);let h=["#e53935","#ff9800","#fdd835","#7cb342"];for(let u=0;u<4;u++){Ie(.2,.08,.42,"#c99a5e",-.33+u*.22,.47,0,l);for(let f=0;f<6;f++){let d=new fe(new Pn(.045,0),ke(h[u]));d.position.set(-.33+u*.22+(f%2-.5)*.08,.55+(f>3?.04:0),-.15+f%3*.15),d.castShadow=!0,l.add(d)}}for(let u of[-.24,.24])Ie(.04,.9,.04,"#7a4a2b",-.42,.45,u,l),Ie(.04,.9,.04,"#7a4a2b",.42,.45,u,l);for(let u=0;u<6;u++)Ie(.95/6,.02,.6,u%2?"#ffffff":"#2f9e44",-.475+(u+.5)*.95/6,.92,0,l);l.position.set(i+.9,0,e+.95),We.add(l),Or(i+.35,n-.45),Or(i+.35,s+.4)}var We=null,yf=new Map;var Ya=null,xf=[{k:"floor",tr:"Zemin",en:"Floor",it:[{id:"bej",c:"#ffe6c4",p:0,tr:"Bej",en:"Beige"},{id:"nane",c:"#c9f2d8",p:80,tr:"Nane",en:"Mint"},{id:"gok",c:"#cfe3ff",p:120,tr:"G\xF6k",en:"Sky"},{id:"pembe",c:"#ffd3e3",p:150,tr:"Pembe",en:"Pink"},{id:"lav",c:"#e2d4ff",p:180,tr:"Lavanta",en:"Lavender"},{id:"altin",c:"#ffe08a",p:260,tr:"Alt\u0131n",en:"Gold"}]},{k:"wall",tr:"Duvar",en:"Walls",it:[{id:"std",c:"#ffffff",p:0,tr:"Klasik",en:"Classic"},{id:"krem",c:"#ffe9bd",p:100,tr:"Krem",en:"Cream"},{id:"mavi",c:"#a9cfff",p:140,tr:"Mavi",en:"Blue"},{id:"yesil",c:"#b6ecb0",p:140,tr:"Ye\u015Fil",en:"Green"},{id:"mor",c:"#d6b8ff",p:180,tr:"Mor",en:"Purple"},{id:"mercan",c:"#ffb4a2",p:220,tr:"Mercan",en:"Coral"}]},{k:"sign",tr:"Tabela",en:"Sign",it:[{id:"kirmizi",c:"#e0392a",p:0,tr:"K\u0131rm\u0131z\u0131",en:"Red"},{id:"mavi",c:"#2f7de1",p:120,tr:"Mavi",en:"Blue"},{id:"yesil",c:"#2fa84f",p:120,tr:"Ye\u015Fil",en:"Green"},{id:"mor",c:"#8a4ae0",p:160,tr:"Mor",en:"Purple"},{id:"siyah",c:"#26262c",p:240,tr:"Siyah-Alt\u0131n",en:"Black-Gold"}]},{k:"orn",multi:1,tr:"S\xFCsler",en:"Decorations",it:[{id:"bitki",e:"\u{1FAB4}",p:150,tr:"Bitkiler",en:"Plants"},{id:"balon",e:"\u{1F388}",p:200,tr:"Balonlar",en:"Balloons"},{id:"hali",e:"\u{1F7E5}",p:250,tr:"K\u0131rm\u0131z\u0131 hal\u0131",en:"Red carpet"},{id:"isik",e:"\u{1F4A1}",p:300,tr:"I\u015F\u0131k zinciri",en:"Fairy lights"}]}],ng=5;function Ol(){return v.dec||(v.dec={floor:"bej",wall:"std",sign:"kirmizi",orn:{},own:{}})}var rf=i=>{let e=xf.find(t=>t.k===i);return(e.it.find(t=>t.id===Ol()[i])||e.it[0]).c},fb=()=>Object.keys(Ol().own).length,Tl=()=>1-Math.min(.2,.025*fb());function db(i,e,t){i.traverse(n=>{if(n.isMesh&&n.material){let s=n.material,r=t.get(s.uuid);r||(r=s.clone(),r.color.lerp(new Ce(e),.5),r.emissive=new Ce(e),r.emissiveIntensity=.42,t.set(s.uuid,r)),n.material=r}})}function pb(i,e){let t=Ol().orn;if(t.bitki)for(let[n,s]of[[.42,.42],[i-.45,.42],[.4,e-1.65],[i-.45,e-3.4]]){let r=new Ze;Ie(.26,.22,.26,"#c0703a",0,.11,0,r),Ie(.3,.05,.3,"#a65a2a",0,.22,0,r);let a=new fe(new Pn(.22,0),ke("#3fae4a",{flatShading:!0}));a.position.y=.42,a.scale.y=1.3,r.add(a);let o=new fe(new Pn(.15,0),ke("#5cc35a",{flatShading:!0}));o.position.set(.08,.62,.04),r.add(o),r.position.set(n,0,s),We.add(r)}if(t.balon){let n=["#ff4d6d","#ffd23f","#4dabf7","#69db7c","#c77dff"],s=Math.min(4,i*.42);for(let r of[-1,1])for(let a=0;a<4;a++){let o=new Ze,c=new fe(new hn(.13,10,8),new Tt({color:n[(a+(r>0?2:0))%5],roughness:.3}));c.scale.y=1.18,o.add(c);let l=Xs+.55+a*.12;o.position.set(i*.55+r*(s/2+.15+a*.1),l,-.25+a%2*.1),We.add(o),Sl.push({o,y:l,ph:a*1.3+r})}}if(t.hali){let n=new fe(new Ln(3.2,.7),ke("#c92a2a"));n.rotation.x=-Math.PI/2,n.position.set(i-1.6,.035,e-.5),n.receiveShadow=!0,We.add(n);let s=new fe(new Ln(3.2,.06),ke("#ffcf2e"));s.rotation.x=-Math.PI/2;for(let r of[-.33,.33]){let a=s.clone();a.position.set(i-1.6,.037,e-.5+r),We.add(a)}}if(t.isik){let n=["#ff5d5d","#ffd23f","#5dc8ff","#7dff8a","#ff9df0"],s=new hn(.065,8,6),r=0,a=(o,c,l)=>{let h=n[r++%5],u=new fe(s,new Tt({color:h,emissive:h,emissiveIntensity:1.4}));u.position.set(o,c,l),u.castShadow=!1,We.add(u)};for(let o=.3;o<i;o+=.4)a(o,Xs+.06-Math.abs(Math.sin(o*3.9))*.1,-.05);for(let o=.3;o<e;o+=.4)a(-.05,Xs+.06-Math.abs(Math.sin(o*3.9))*.1,o)}}function Uf(){v.seen.dec2||(v.seen.dec2=1,Ct());let i=Ol(),e=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib p">\u{1F3A8} ${C("Dekorasyon","Decorate")}</div><p class="note" style="margin-top:0">${C(`Her yeni dekor m\xFC\u015Fterileri biraz daha sab\u0131rl\u0131 yapar. \u015Eu an: <b>+%${Math.round((1-Tl())*100)}</b> sab\u0131r`,`Each new decor makes customers a bit more patient. Now: <b>+${Math.round((1-Tl())*100)}%</b> patience`)}</p>`+xf.map(t=>`<h4 class="dh">${C(t.tr,t.en)}</h4><div class="dgrid">`+t.it.map(n=>{let s=t.k+":"+n.id,r=!n.p||i.own[s],a=t.multi?!!i.orn[n.id]:i[t.k]===n.id;return`<button class="dc${a?" on":""}" data-g="${t.k}" data-i="${n.id}" ${!r&&v.coins<n.p?"disabled":""}><span class="sw" style="${n.c?`background:${n.c}`:""}">${n.e||""}</span><b>${C(n.tr,n.en)}</b><small>${a?t.multi?C("A\xE7\u0131k \u2713","On \u2713"):C("Se\xE7ili \u2713","Selected \u2713"):r?t.multi?C("Kapal\u0131","Off"):C("Kullan","Use"):n.p+" \u{1FA99}"}</small></button>`}).join("")+"</div>").join("");$t(e,t=>t.querySelectorAll(".dc").forEach(n=>n.addEventListener("click",()=>{let s=xf.find(o=>o.k===n.dataset.g),r=s.it.find(o=>o.id===n.dataset.i),a=s.k+":"+r.id;if(r.p&&!i.own[a]){if(v.coins<r.p)return;v.coins-=r.p,i.own[a]=1,he.coin(),yn(30),Ht(1),mt(C(`Yeni dekor: ${r.tr}! \u{1F3A8}`,`New decor: ${r.en}! \u{1F3A8}`))}else he.click();s.multi?i.orn[r.id]=!i.orn[r.id]:i[s.k]=r.id,Ya=null,Hr(),Ct(),Uf()})))}var qs=[{id:"hasan",tr:"H\u0131zl\u0131 Hasan",m:"character-male-a",helm:"#ffcf2e",vest:"#ffcf2e",box:"#e0392a",sc:"#ffcf2e"},{id:"yaprak",tr:"Ye\u015Fil Yaprak",m:"character-female-b",helm:"#3fbf3a",vest:"#8ce99a",box:"#2f9e44",sc:"#3fbf3a",x:"leaf"},{id:"turbo",tr:"Turbo Tar\u0131k",m:"character-male-c",helm:"#1c64d6",vest:"#2f7de1",box:"#f4f1ea",sc:"#1c3f8a",x:"siren"},{id:"pizza",tr:"Pizzac\u0131 Pelin",m:"character-female-d",helm:"#ffffff",vest:"#e0392a",box:"#e8a54b",sc:"#e0392a",x:"pizza"},{id:"super",tr:"S\xFCper Kurye",m:"character-male-e",helm:"#8a4ae0",vest:"#8a4ae0",box:"#ffcf2e",sc:"#5d2aa6",x:"cape"},{id:"robo",tr:"Robo-K",m:"character-male-f",helm:"#c5ccd8",vest:"#9aa5b8",box:"#5dc8ff",sc:"#6b7a99",x:"robot"},{id:"panda",tr:"Panda P\u0131nar",m:"character-female-a",helm:"#ffffff",vest:"#26262c",box:"#ffffff",sc:"#26262c",x:"panda"},{id:"noel",tr:"Noel Nuri",m:"character-male-b",helm:"#e0392a",vest:"#e0392a",box:"#2f9e44",sc:"#e0392a",x:"santa"}];function mb(i){let e=new Ze,t="#2a2a30",n=a=>{let o=new fe(new ln(.13,.13,.08,14),ke(t));o.rotation.z=Math.PI/2,o.position.set(0,.13,a),e.add(o);let c=new fe(new ln(.06,.06,.09,10),ke("#d0d4dc"));c.rotation.z=Math.PI/2,c.position.set(0,.13,a),e.add(c)};n(.36),n(-.34),Ie(.22,.08,.62,i,0,.24,0,e),Ie(.24,.2,.3,i,0,.36,-.2,e),Ie(.2,.06,.3,"#3a2a22",0,.49,-.2,e);let s=Ie(.07,.42,.07,"#8a93a3",0,.47,.36,e);s.rotation.x=-.25,Ie(.42,.04,.05,t,0,.68,.42,e),Ie(.12,.14,.06,i,0,.58,.42,e);let r=new fe(new hn(.04,10,8),new Tt({color:"#fff8c0",emissive:"#ffe27a",emissiveIntensity:1.5}));return r.position.set(0,.6,.46),e.add(r),Ie(.24,.04,.22,"#8a93a3",0,.47,-.42,e),e}function Um(i,e){let t=i.o.getObjectByName(e);i.o.updateMatrixWorld(!0);let n=new L;t.getWorldScale(n);let s=new Ze;return s.scale.setScalar(1/n.x),t.add(s),[s,t]}function Of(i){let e=new Ze,t=mb(i.sc);e.add(t);let n=Df(i.m,1);n.mixer.clipAction(Ul(i.m,"drive")).play(),n.mixer.update(.3),Lf(n),e.add(n.w),n.w.position.set(0,.3,-.12),e.updateMatrixWorld(!0);let r=n.o.getObjectByName("head-mesh"),a=new Ot().setFromObject(r,!0),o=a.getSize(new L),c=a.getCenter(new L),[l,h]=Um(n,"head"),u=h.worldToLocal(c.clone()).multiplyScalar(h.getWorldScale(new L).x),f=Math.max(o.x,o.z)*.56,d=u.y+o.y*.2,y=(T,b,k,F)=>(T.position.set(b,k,F),T.castShadow=!0,l.add(T),T);if(i.x!=="santa"){let T=y(new fe(new hn(f,16,10,0,Math.PI*2,0,Math.PI/2),ke(i.helm)),u.x,d,u.z);T.scale.y=.85;let b=y(new fe(new dt(f*1.25,f*.09,f*.55),ke(i.x==="panda"?"#26262c":"#2a2a35")),u.x,d+f*.02,u.z+f*.92);b.rotation.x=-.12}if(i.x==="siren"&&(y(new fe(new dt(f*.5,f*.25,f*.3),new Tt({color:"#ff3030",emissive:"#ff2020",emissiveIntensity:1.5})),u.x-f*.28,d+f*.9,u.z),y(new fe(new dt(f*.5,f*.25,f*.3),new Tt({color:"#3080ff",emissive:"#2060ff",emissiveIntensity:1.5})),u.x+f*.28,d+f*.9,u.z)),i.x==="panda")for(let T of[-1,1])y(new fe(new hn(f*.34,10,8),ke("#26262c")),u.x+T*f*.72,d+f*.72,u.z);if(i.x==="robot"&&(y(new fe(new ln(f*.05,f*.05,f*.7,6),ke("#555")),u.x,d+f*1.1,u.z),y(new fe(new hn(f*.15,8,6),new Tt({color:"#ff4040",emissive:"#ff2020",emissiveIntensity:1.4})),u.x,d+f*1.48,u.z)),i.x==="leaf"){let T=y(new fe(new hn(f*.32,8,6),ke("#2f9e44")),u.x+f*.2,d+f*1.05,u.z);T.scale.set(.6,1.4,.25),T.rotation.z=-.5}if(i.x==="santa"){let T=y(new fe(new Mr(f*.95,f*1.6,14),ke("#e0392a")),u.x,d+f*.55,u.z);T.rotation.x=-.25,y(new fe(new Ea(f*.9,f*.16,8,18),ke("#ffffff")),u.x,d-f*.15,u.z).rotation.x=Math.PI/2,y(new fe(new hn(f*.22,8,6),ke("#ffffff")),u.x,d+f*1.3,u.z-f*.4),y(new fe(new hn(f*.55,12,8),ke("#ffffff")),u.x,u.y-o.y*.45,u.z+f*.7).scale.set(1.1,.7,.4)}let g=n.o.getObjectByName("body-mesh"),m=new Ot().setFromObject(g,!0),p=m.getSize(new L),[M,S]=Um(n,"torso"),_=o.x*.78,R=o.y*.62,A=new fe(new dt(_*1.02,R,_*.62),ke(i.vest));if(A.position.set(0,R*.55,0),M.add(A),i.x==="pizza")for(let T=0;T<3;T++){let b=new fe(new dt(_*.2,R*1.01,_*.63),ke("#ffffff"));b.position.set(-_*.34+T*_*.34,R*.55,0),M.add(b)}if(i.x==="cape"){let T=new fe(new dt(_*1.1,R*1.9,_*.06),ke("#e0392a"));T.position.set(0,-R*.2,-_*.4),T.rotation.x=.35,M.add(T)}if(i.x==="robot"){let T=new fe(new dt(_*.4,R*.3,_*.05),new Tt({color:"#5dc8ff",emissive:"#2fa0e0",emissiveIntensity:1}));T.position.set(0,R*.6,_*.33),M.add(T)}if(i.x==="santa"){let T=new fe(new dt(_*1.06,R*.16,_*.66),ke("#26262c"));T.position.set(0,R*.3,0),M.add(T)}let P=new fe(new dt(_*1.1,_*1.05,_*.75),ke(i.box));P.position.set(0,R*.7,-_*.72),M.add(P);let D=new fe(new dt(_*1.12,_*.12,_*.77),ke("#0003"));if(D.position.set(0,R*.7+_*.47,-_*.72),M.add(D),i.x==="pizza"){let T=new fe(new dt(.3,.04,.3),ke("#f4e2c0"));T.position.set(0,.53,-.44),e.add(T)}return jm(t),e}var El={hasan:{n:0},yaprak:{n:5,tip:.05},turbo:{n:15,time:5},pizza:{n:30,tip:.1},super:{n:50,time:10},robo:{g:20,tip:.15},panda:{g:30,sat:2},noel:{xmas:1}},Om=()=>{let i=new Date,e=i.getMonth(),t=i.getDate();return e===11&&t>=20||e===0&&t<=6};function Ff(){return v.cour||(v.cour={sel:"hasan",own:{hasan:1}})}var ig=()=>qs.find(i=>i.id===Ff().sel)||qs[0],sg=()=>El[ig().id]||{};function gb(){let i=Ff(),e=v.st.ord||0;for(let t of qs){let n=El[t.id];!i.own[t.id]&&n.n!=null&&e>=n.n&&(i.own[t.id]=1,v.seen.cour=0,mt(C(`\u{1F6F5} Yeni kurye a\xE7\u0131ld\u0131: ${t.tr}!`,`\u{1F6F5} New courier: ${t.tr}!`)),yn(30))}}function yb(i){return i.tip?C(`Bah\u015Fi\u015F +%${i.tip*100}`,`Tip +${i.tip*100}%`):i.time?C(`S\xFCre +${i.time} sn`,`Time +${i.time}s`):i.sat?C(`Memnuniyet +${i.sat}`,`Satisfaction +${i.sat}`):i.xmas?C("\u{1F384} Y\u0131lba\u015F\u0131 kozmeti\u011Fi","\u{1F384} New Year cosmetic"):C("Klasik kurye","Classic courier")}function rg(){v.seen.cour||(v.seen.cour=1,Ct());let i=Ff(),e=v.st.ord||0,t=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib y">\u{1F6F5} ${C("Kuryeler","Couriers")}</div><p class="note" style="margin-top:0">${C(`Sipari\u015Fleri se\xE7ti\u011Fin kurye getirir. Teslimat: <b>${e}</b>`,`Your chosen courier picks up orders. Deliveries: <b>${e}</b>`)}</p><div class="dgrid cg">`+qs.map(n=>{let s=El[n.id],r=!!i.own[n.id],a=i.sel===n.id;if(s.xmas&&!r&&!Om())return`<div class="dc lk"><canvas data-c="${n.id}" width="180" height="180"></canvas><b>${n.tr}</b><small>\u{1F384} ${C("20 Ara \u2013 6 Oca","Dec 20 \u2013 Jan 6")}</small></div>`;let o=a?C("Se\xE7ili \u2713","Selected \u2713"):r?C("Se\xE7","Select"):s.n!=null?C(`\u{1F512} ${s.n} teslimat (${e}/${s.n})`,`\u{1F512} ${s.n} deliveries`):s.g?`\u{1F48E} ${s.g}`:C("\u{1F384} \xDCcretsiz al!","\u{1F384} Claim free!");return`<button class="dc${a?" on":""}${!r&&s.n!=null?" lk":""}" data-v="${n.id}" ${!r&&(s.n!=null||s.g&&v.gems<s.g)?"disabled":""}><canvas data-c="${n.id}" width="180" height="180"></canvas><b>${n.tr}</b><small class="pk">${yb(s)}</small><small>${o}</small></button>`}).join("")+"</div>";$t(t,n=>{n.querySelectorAll("canvas[data-c]").forEach(s=>{let r=Of(qs.find(a=>a.id===s.dataset.c));r.rotation.y=.9,Fl(r,s,{zoom:1.3})}),n.querySelectorAll("[data-v]").forEach(s=>s.addEventListener("click",()=>{let r=s.dataset.v,a=El[r];if(i.own[r])he.click();else{if(a.g){if(v.gems<a.g)return;v.gems-=a.g}else if(!(a.xmas&&Om()))return;i.own[r]=1,he.coin(),yn(30)}i.sel=r,x.courO&&x.courO.ph!=="leave"&&(We.remove(x.courO.m),x.courO=null),Ct(),rg()}))})}function xb(i){let e=x.W+1.05,t=x.H-1.75,n=x.courO;if(n&&n.m.parent!==We&&We.add(n.m),x.ord&&!n){let a=Of(ig());a.scale.setScalar(.95),a.rotation.y=-Math.PI/2,a.position.set(e+9,0,t),We.add(a),n=x.courO={m:a,ph:"in",t:0}}if(!n)return;n.t+=i;let s=n.m,r=()=>s.position.y=Math.abs(Math.sin(n.t*14))*.02;n.ph==="in"?(s.position.x=Math.max(e,s.position.x-i*5),r(),s.position.x<=e&&(n.ph="wait",he.happy())):n.ph==="wait"?(s.position.y=0,s.rotation.y<.4&&(s.rotation.y=Math.min(.4,s.rotation.y+i*4)),s.rotation.z=Math.sin(n.t*2)*.02,x.ord||(n.ph="leave",n.t=0,s.rotation.y=Math.PI/2,s.rotation.z=0)):(s.position.x+=i*(2+n.t*3),r(),(s.position.x>e+12||n.t>30)&&(We.remove(s),x.courO=null))}function Hr(){if(!os.floor||!x)return;We&&Bn.remove(We),We=new Ze,Bn.add(We),yf.clear();let i=x.W,e=x.H,t=(l,h,u,f=0)=>(l.position.set(h,0,u),l.rotation.y=f,We.add(l),l);lb(i,e);for(let l=0;l<e;l++)for(let h=0;h<i;h++)t(Tn("floor"),h+.5,l+.5).traverse(f=>{f.isMesh&&(Ya||(Ya=f.material.clone(),Ya.color.set(rf("floor"))),f.material=Ya)});let n=rf("wall"),s=new Map,r=l=>(n!=="#ffffff"&&db(l,n,s),l);for(let l=0;l<i;l++)r(t(Tn(l%3===1?"wall-window":"wall"),l+.5,-.3,0));for(let l=0;l<e;l++)r(t(Tn(l%3===1?"wall-window":"wall"),-.3,l+.5,Math.PI/2));t(Tn("column"),-.3,-.3);for(let l=0;l<i;l++)for(let h of[.5,1.02])t(Tn("fence"),l+h,e+.06,0);for(let l=0;l<e-1;l++)for(let h of[.5,1.02])t(Tn("fence"),i+.06,l+h,Math.PI/2);let a=_b(Math.min(4,i*.42),rf("sign"));a.position.set(i*.55,Xs+.22,-.3),We.add(a);for(let l of x.shelves){let h=t(ef(l.dept.id,l.i+1,!x.shelves.some(u=>u.r===l.r&&u.c===l.c-1),!x.shelves.some(u=>u.r===l.r&&u.c===l.c+1),gf()),l.c+.5,l.r+.5,0);h.traverse(u=>{u.userData.obj={k:"shelf",o:l,acc:l.acc}}),yf.set(l,{o:h,im:h.userData.im,total:h.userData.total,vis:-1})}{let l=["icecek","icecek","donuk","donuk","atistir","atistir","icecek","donuk","firin","firin","atistir","icecek","donuk"];for(let u=1;u<i-1;u++){let f=ef(l[u%l.length],100+u,u===1,u===i-2);f.scale.z=.5,f.position.set(u+.5,0,.15),We.add(f)}let h=["firin","firin","meyve","meyve","atistir","firin","meyve","atistir"];for(let u=1;u<e-2;u++){let f=ef(h[u%h.length],200+u,u===1,u===e-3);f.scale.z=.5,f.rotation.y=Math.PI/2,f.position.set(.15,0,u+.5),We.add(f)}}t(Tn("cash-register"),x.reg.c+.5,x.reg.r+.5,-Math.PI/2).traverse(l=>l.userData.obj={k:"cash",acc:x.cash});let c=new Ze;[[0,0,0,.42],[.2,0,.18,.34],[-.18,0,.2,.3],[0,.32,.05,.32],[.05,.56,.08,.24]].forEach(([l,h,u,f])=>{let d=kf(f);d.position.set(l,h+f*.375,u),d.rotation.y=l*3,c.add(d)}),t(c,x.stor.c+.5,x.stor.r+.5),c.traverse(l=>l.userData.obj={k:"stor",acc:x.storAcc}),t(Tn("bottle-return"),i+.55,e-3.3,-Math.PI/2),t(Tn("shopping-cart"),i+1.5,e-2.6,-.6),t(Tn("shopping-basket"),i+.5,e-2.4,.3),t(Tn("freezers-standing"),-1.2,e-1,Math.PI/2),ub(i,e),pb(i,e),We.traverse(l=>{l.isMesh&&(l.castShadow=l.castShadow!==!1,l.receiveShadow=!0)})}function Fm(i){let e=new Ze,t=new fe(new dt(.14*i,.5*i,.14*i),ke("#8a5a2b"));t.position.y=.25*i,e.add(t);let n=new fe(new Pn(.42*i,0),ke("#4cae4c",{flatShading:!0}));n.position.y=.75*i,e.add(n);let s=new fe(new Pn(.3*i,0),ke("#5cc35a",{flatShading:!0}));return s.position.set(.12*i,1.02*i,.05*i),e.add(s),e.traverse(r=>r.castShadow=!0),e}function _b(i,e="#e0392a"){let t=document.createElement("canvas");t.width=1024,t.height=200;let n=t.getContext("2d");n.fillStyle=e,n.beginPath(),n.roundRect(6,6,1012,188,40),n.fill(),n.lineWidth=10,n.strokeStyle="#fff",n.stroke(),n.font="800 120px 'Baloo 2',sans-serif",n.textAlign="center",n.textBaseline="middle",n.lineWidth=16,n.strokeStyle="#0008",n.strokeText("KAOS MARKET",512,108),n.fillStyle="#ffcf2e",n.fillText("KAOS MARKET",512,108);let s=new _r(t);return s.colorSpace=bt,new fe(new Ln(i,i*200/1024),new cn({map:s,transparent:!0}))}function ag(){let i=new Ze,e=ke("#f4f4f4"),t=ke("#666"),n=ke("#8a6a3a"),s=(a,o,c,l,h,u,f)=>{let d=new fe(new dt(a,o,c),l);return d.position.set(h,u,f),d.castShadow=!0,i.add(d),d};s(.26,.18,.4,e,0,.24,0);for(let[a,o]of[[-.08,-.13],[.08,-.13],[-.08,.13],[.08,.13]])s(.06,.16,.06,t,a,.08,o);let r=s(.16,.16,.18,e,0,.38,.22);return s(.04,.1,.04,n,-.05,.5,.2).rotation.x=-.5,s(.04,.1,.04,n,.05,.5,.2).rotation.x=-.5,s(.12,.06,.05,ke("#ddd"),0,.33,.31),s(.03,.03,.01,ke("#111"),-.05,.41,.31),s(.03,.03,.01,ke("#111"),.05,.41,.31),s(.04,.08,.04,ke("#eee"),0,.27,.3),s(.05,.06,.12,e,0,.3,-.22),i}function vb(i){let e=new Ze,t=new Ce(i.k),n=new fe(new Ta(.3,12),new Tt({color:t,roughness:.3,transparent:!0,opacity:.85}));n.rotation.x=-Math.PI/2,n.position.y=.012,n.scale.set(1,.75,1),n.receiveShadow=!0,e.add(n);for(let r=0;r<3;r++){let a=new fe(new dt(.08,.06,.08),ke(i.k));a.position.set(Math.cos(i.s+r*2)*.18,.03,Math.sin(i.s+r*2.3)*.14),a.rotation.y=i.s+r,a.castShadow=!0,e.add(a)}let s=kf(.12);return s.position.set(.05,.04,-.05),s.rotation.set(Math.PI/2,0,i.s),e.add(s),e.traverse(r=>r.userData.obj={k:"mess",o:i,acc:{c:i.c,r:i.r}}),e}var Wi=new Map,Bf=0;function dl(i,e){let t=Wi.get(i);return t||(t=e(),Bn.add(t.w||t),Wi.set(i,t)),t.f=Bf,t}function Mb(){for(let[i,e]of Wi)e.f!==Bf&&(Bn.remove(e.w||e),Wi.delete(i))}function bb(i,e,t){let n=i.path.length>0||i.goal&&!no(i,i.goal[0],i.goal[1])||i.out,s=i.x-(i.px??i.x),r=i.y-(i.pz??i.y);i.px=i.x,i.pz=i.y,s*s+r*r>1e-6?e.yaw=Math.atan2(s,r):i.face!=null&&(e.yaw=i.face);let a=e.yaw-e.o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a)),e.o.rotation.y+=a*Math.min(1,t*12);let o=i.carry>0;ib(e,o);let c="idle";n?c=i.sp>2.2?"sprint":"walk":i.state==="pick"||i.role==="player"&&i.work>0||i.cleaning?c="pick-up":i.emote&&(c=i.emote),o&&(c==="walk"||c==="idle"||c==="sprint")&&(c+="-noarms"),nb(e,c),e.mixer.update(t*(n?Math.min(1.6,i.sp/1.5):1)),Lf(e)}var gn=0;function Sb(i){gn+=i,Bf++;let e=Vi(v.up.cap);for(let[n,s]of yf){let r=Math.min(s.total,Math.ceil(n.stock/e*s.total));r!==s.vis&&(s.vis=r,s.im.count=r)}let t=[x.player,...x.emps,...x.cust];for(let n of t){let s=dl(n,()=>{let a=Df(n.model,n.sc||1);return v.staff&&Fr.some(o=>o.id===n.role)&&a.w.traverse(o=>o.userData.obj={k:"emp",o:n}),a}),r=n.role==="cust"?Math.max(0,Math.min(1,n.ina??1))*(1-(n.fade||0)):1;if(s.w.scale.setScalar(Math.max(.001,r)),s.w.position.set(n.x,0,n.y),bb(n,s,i),n.role==="cust"){if(!s.bk){let a=n.type==="rich"||n.wants.length>=3,o=new Ze,c=Tn(a?"shopping-cart":"shopping-basket");a?(c.scale.setScalar(1.25),c.position.set(0,0,.46),c.rotation.y=Math.PI/2):(c.scale.setScalar(1.15),c.position.set(.24,.2*Pf,.06)),o.add(c),s.w.add(o),s.bk=o,s.cart=a}s.bk.visible=s.cart||n.items>0||n.state==="pick"||n.state==="queue",s.bk.rotation.y=s.o.rotation.y}}for(let n of x.carts)dl(n,()=>{let r=Tn("shopping-cart");return r.rotation.y=Math.random()*6,r.traverse(a=>a.userData.obj={k:"cart",o:n}),r}).position.set(n.c+.5,0,n.r+.5);for(let n of x.messes)dl(n,()=>vb(n)).position.set(n.c+.5,0,n.r+.5);if(x.goat){let n=x.goat,s=dl(n,()=>{let o=ag();return o.traverse(c=>c.userData.obj={k:"goat"}),o});s.position.set(n.x,Math.abs(Math.sin(n.ph))*.05,n.y);let r=n.x-(n.px??n.x),a=n.y-(n.pz??n.y);n.px=n.x,n.pz=n.y,r*r+a*a>1e-6&&(s.rotation.y=Math.atan2(r,a))}Mb(),!xi&&(hb(i),Cf(Math.min(1,i*4)),jn.render(Bn,Xt),Tb())}function Tb(){K.setTransform(Ws,0,0,Ws,0,0),K.clearRect(0,0,Jn,On);let i=to/64;K.textAlign="center",K.textBaseline="middle";let e=wb();if(e){let[s,r]=En(e.c+.5,e.r+.5,.9),a=Math.sin(gn*6)*6;K.font=`${30*i}px sans-serif`,K.fillText("\u{1F447}",s,r-14*i+a),af(e.c+.5,e.r+.5,.45+.06*Math.sin(gn*6),"#ffcf2e")}x.ring&&af(x.ring.c+.5,x.ring.r+.5,.5-x.ring.t*.4,`rgba(255,255,255,${x.ring.t*1.5})`);{let[s,r]=En(x.stor.c+.5,x.stor.r+.5,.95);Eb(s,r,C("DEPO","STOCK")+(Vr()?" "+v.dep:""),Vr()&&v.dep<20?"#e0392a":"#8a5a2b"),v.trk&&(K.font=`800 ${15*i}px 'Baloo 2',sans-serif`,K.fillStyle="#1d2a44",K.fillText("\u{1F69A} "+Math.ceil(v.trk.t)+C(" sn"," s"),s,r-24*i))}let t=Vi(v.up.cap);for(let s of x.shelves){let[r,a]=En(s.c+.5,s.r+.5,.85);if(s.stock===0){let o=a-8*i+Math.sin(gn*5)*3*i;K.fillStyle="#e0392a",K.beginPath(),K.arc(r,o,11*i,0,7),K.fill(),K.strokeStyle="#fff",K.lineWidth=2.5*i,K.stroke(),K.fillStyle="#fff",K.font=`800 ${16*i}px 'Baloo 2',sans-serif`,K.fillText("!",r,o+1*i)}else s.stock/t<.34&&(K.fillStyle="#ffcf2e",K.beginPath(),K.arc(r,a-6*i,6*i,0,7),K.fill(),K.strokeStyle="#b9770f",K.lineWidth=1.5*i,K.stroke())}if(x.ord){let s=ao(),r=new Set;for(let a of x.shelves)if(!s&&!r.has(a.dept.id)&&x.ord.it.some(o=>o.d.id===a.dept.id&&o.h<o.n)){r.add(a.dept.id);let[o,c]=En(a.c+.5,a.r+.5,1.2);K.font=`${20*i}px sans-serif`,K.fillText("\u{1F6CD}\uFE0F",o,c-22*i+Math.sin(gn*4+a.c)*3*i)}if(x.courO&&x.courO.ph==="wait"){let[a,o]=En(x.courO.m.position.x,x.courO.m.position.z,1.25);K.font=`${(s?30:22)*i}px sans-serif`,K.fillText(s?"\u{1F4E6}":"\u23F3",a,o+(s?Math.sin(gn*7)*5*i:0))}}{let[s,r]=En(x.reg.c+.5,x.reg.r+.5,.9);x.chk>0&&(K.strokeStyle="#fff",K.lineWidth=7*i,K.beginPath(),K.arc(s,r-6*i,11*i,0,7),K.stroke(),K.strokeStyle="#3fbf3a",K.lineWidth=5*i,K.beginPath(),K.arc(s,r-6*i,11*i,-Math.PI/2,-Math.PI/2+x.chk*Math.PI*2),K.stroke()),x.turboT>0&&(K.font=`800 ${17*i}px 'Baloo 2',sans-serif`,K.fillStyle="#ff8a1c",K.fillText("\u26A1 TURBO "+Math.ceil(x.turboT),s,r-30*i+Math.sin(gn*8)*2*i)),!ug()&&x.queue.length&&!x.emps.some(a=>a.role==="cashier")&&(K.font=`${22*i}px sans-serif`,K.fillText("\u{1F514}",s,r-8*i+Math.sin(gn*5)*3*i))}let n={cashier:"\u{1F9FE}",stocker:"\u{1F4E6}",cleaner:"\u{1F9F9}",assistant:"\u{1F64B}"};for(let s of[...x.cust,...x.emps,x.player]){let r=s.sc||1,[a,o]=En(s.x,s.y,zr*r+.08),[,c]=En(s.x,s.y,0);if(s.fade>.5)continue;let l=Ab(s);if(s.gold&&s.state!=="leave"&&(K.globalAlpha=.55+.35*Math.sin(gn*6),af(s.x,s.y,.42,"#ffcf2e"),K.globalAlpha=1,K.font=`${14*i}px sans-serif`,K.fillText("\u2728",a+14*i*Math.cos(gn*3),o-14*i+5*i*Math.sin(gn*3))),s.say?pl(a,o-4*i,s.say,i,!0):s.bub?pl(a,o-2*i,s.bub,i):s.role==="cust"&&l==="angry"&&pl(a,o-2*i,"\u{1F620}",i),s.role==="cust"&&s.state!=="leave"&&s.pat/s.maxPat<.5){let h=s.pat/s.maxPat,u=28*i;K.fillStyle="#0006",rs(a-u/2,c+5*i,u,5*i,2*i),K.fill(),K.fillStyle=h>.28?"#ffc21a":"#ff4e3e",rs(a-u/2,c+5*i,u*h,5*i,2*i),K.fill()}if(s.role==="player"){let h=Math.sin(gn*4)*2*i;s.say||(K.fillStyle="#ffcf2e",K.strokeStyle="#b9770f",K.lineWidth=1.5*i,K.beginPath(),K.moveTo(a,o+2*i+h),K.lineTo(a-7*i,o-7*i+h),K.lineTo(a+7*i,o-7*i+h),K.closePath(),K.fill(),K.stroke()),s.work>0&&(K.fillStyle="#fff",rs(a-15*i,c+6*i,30*i,6*i,3*i),K.fill(),K.fillStyle="#3fbf3a",rs(a-15*i,c+6*i,30*i*Math.min(1,s.work/.7),6*i,3*i),K.fill())}if(n[s.role]&&!s.say){let h=v.staff[s.role];if(K.font=`${13*i}px sans-serif`,K.fillText(n[s.role]+(h?qm(h.mood):""),a,o-4*i),h&&h.mood<25){let u=26*i,f=h.mood/100;K.fillStyle="#0006",rs(a-u/2,c+5*i,u,4*i,2*i),K.fill(),K.fillStyle="#ff4e3e",rs(a-u/2,c+5*i,u*Math.max(.08,f),4*i,2*i),K.fill()}}}if(x.goat){let[s,r]=En(x.goat.x,x.goat.y,.6);pl(s,r,"\u{1F410}\u2757",i)}if(x.spill.length){K.font=`${17*i}px sans-serif`;for(let s of x.spill){let[r,a]=If(s.x,s.h+.12,s.y);K.globalAlpha=Math.min(1,s.life/3),K.save(),K.translate(r,a),K.rotate(s.h>0?s.rot:s.rot%1.2-.6),K.fillText(s.e,0,0),K.restore()}K.globalAlpha=1}for(let s of x.fx){let[r,a]=En(s.x,s.y,zr+.15),o=a-6*i-s.a*to*.5;K.globalAlpha=Math.max(0,1-s.a/1.2),K.font=`800 ${20*i}px 'Baloo 2',sans-serif`,K.lineWidth=4*i,K.strokeStyle="#fff",K.lineJoin="round",s.coin?(K.fillStyle="#ffcf2e",K.beginPath(),K.arc(r-18*i,o,8*i,0,7),K.fill(),K.strokeStyle="#b9770f",K.lineWidth=2*i,K.stroke(),K.strokeStyle="#fff",K.lineWidth=4*i,K.strokeText(s.t,r+5*i,o),K.fillStyle=s.col,K.fillText(s.t,r+5*i,o)):(K.strokeText(s.t,r,o),K.fillStyle=s.col,K.fillText(s.t,r,o)),K.globalAlpha=1}}function af(i,e,t,n){K.strokeStyle=n,K.lineWidth=3.5,K.beginPath();for(let s=0;s<=24;s++){let r=s/24*Math.PI*2,[a,o]=If(i+Math.cos(r)*t,.02,e+Math.sin(r)*t);s?K.lineTo(a,o):K.moveTo(a,o)}K.stroke()}function Eb(i,e,t,n){let s=to/64;K.font=`800 ${11*s}px 'Baloo 2',sans-serif`;let r=K.measureText(t).width+12*s;K.fillStyle="#fffbeee8",rs(i-r/2,e-8*s,r,16*s,8*s),K.fill(),K.fillStyle=n,K.fillText(t,i,e+.5*s)}function rs(i,e,t,n,s){K.beginPath(),K.roundRect(i,e,Math.max(0,t),n,Math.min(s,n/2,Math.max(0,t)/2))}function wb(){if(v.tut===0)return x.stor;if(v.tut===1){let i=x.shelves[0];for(let e of x.shelves)e.stock<i.stock&&(i=e);return i}return v.tut===2?x.cash:null}function Ab(i){if(i.role!=="cust")return"happy";let e=i.pat/i.maxPat;return i.state==="leave"?i.bub==="\u{1F621}"?"angry":"happy":e>.55?"happy":e>.28?"neutral":"angry"}function pl(i,e,t,n,s){K.font=s?`700 ${12.5*n}px 'Baloo 2',sans-serif`:`${16*n}px sans-serif`;let r=Math.max(28*n,K.measureText(t).width+16*n),a=s?22*n:27*n;K.fillStyle="#fff",K.strokeStyle="#1d2a4433",K.lineWidth=1.5,rs(i-r/2,e-a,r,a,10*n),K.fill(),K.stroke(),K.beginPath(),K.moveTo(i-5*n,e-1),K.lineTo(i,e+6*n),K.lineTo(i+5*n,e-1),K.fill(),K.fillStyle="#1d2a44",K.fillText(t,i,e-a/2+1*n)}var of=new Na,Bm=new ge,Rb=new In(new L(0,1,0),0);function Cb(i,e){Bm.set(i/Jn*2-1,-(e/On)*2+1),of.setFromCamera(Bm,Xt);let t=of.intersectObjects(Bn.children,!0);for(let a of t){let o=a.object;for(;o&&!o.userData.obj;)o=o.parent;if(o&&o.userData.obj&&o.visible!==!1)return{...o.userData.obj}}let n=new L;if(!of.ray.intersectPlane(Rb,n))return null;let s=Math.floor(n.x),r=Math.floor(n.z);return{k:"cell",c:s,r}}function Ib(i,e){let t=Cb(i,e);if(!t)return null;if(t.k==="cell"){let{c:n,r:s}=t,r=x.shelves.find(a=>a.c===n&&a.r===s);if(r)t={k:"shelf",o:r,acc:r.acc};else if(n===x.stor.c&&s===x.stor.r)t={k:"stor",acc:x.storAcc};else if((n===x.reg.c||n===x.cash.c)&&s===x.reg.r)t={k:"cash",acc:x.cash};else{let a=x.messes.find(o=>o.c===n&&o.r===s);if(a)t={k:"mess",o:a,acc:{c:n,r:s}};else{let o=x.carts.find(c=>c.c===n&&c.r===s);if(o)t={k:"cart",o};else return t}}}if(t.k==="goat")return{k:"goat",acc:null};if(t.k==="emp")return t;if(t.k==="cart"){let n=t.o,s=[[0,1],[1,0],[0,-1],[-1,0]].map(([r,a])=>({c:n.c+r,r:n.r+a})).find(r=>!yi(r.c,r.r));t.acc=s||{c:n.c,r:n.r}}return t}function Pb(i,e){if(!x||Fn)return;so();let t=x.player,n=Ib(i,e);if(t.task=null,t.work=0,!n)return;if(n.k==="emp"){Fb(n.o);return}if(n.k!=="cell"){t.task=n;let a=n.acc;a&&kt(t,a.c,a.r);return}let{c:s,r}=n;s>=0&&r>=0&&s<x.W&&r<x.H&&!yi(s,r)&&(kt(t,s,r),x.ring={c:s,r,t:.6})}var cf=null;function Fl(i,e,t={}){cf=cf||(()=>{let f=new Xa({antialias:!0,alpha:!0,preserveDrawingBuffer:!0});f.outputColorSpace=bt;let d=new fr;d.add(new Sr(16777215,10127994,1.9));let y=new ns(16777215,1.8);return y.position.set(2,4,5),d.add(y),{r:f,s:d,c:new Lt(26,1,.01,100)}})();let{r:n,s,c:r}=cf;n.setSize(e.width,e.height,!1),s.add(i),i.updateMatrixWorld(!0);let a=new Ot().setFromObject(i,!0),o=a.getSize(new L),c=a.getCenter(new L);r.aspect=e.width/e.height;let l=Math.max(o.y,o.x/r.aspect)*(t.zoom||1.12),h=l/2/Math.tan(13*Math.PI/180);r.position.set(c.x+h*.18,c.y+h*.12,c.z+h),r.lookAt(c.x,c.y-o.y*(t.down||0),c.z),r.updateProjectionMatrix(),n.render(s,r),s.remove(i);let u=e.getContext("2d");u.clearRect(0,0,e.width,e.height),u.drawImage(n.domElement,0,0)}function ro(i,e,t={}){if(!os[i])return;let n=Df(i,1);n.o.scale.setScalar(1),n.o.rotation.y=t.yaw??.35,n.mixer.clipAction(Ul(i,t.anim||"idle")).play(),n.mixer.update(t.t??.4),Lf(n),Fl(n.w,e,t)}var x=null,Qn=!1,Fn=!1,Qa=!1,Lb=[[1,0],[-1,0],[0,1],[0,-1]];function wl(){return zi.slice(0,2+v.up.variety)}function og(){let{W:i,H:e}=Nr[v.up.size],t=x;x={W:i,H:e,blk:new Uint8Array(i*e),res:new Uint8Array(i*e),shelves:[],cust:t?t.cust:[],queue:t?t.queue:[],emps:[],messes:t?t.messes.filter(o=>o.c<i&&o.r<e):[],carts:[],goat:null,fx:[],spill:[],chaos:null,spawnT:3,evT:t?t.evT:60,rushT:0,lvT:1,saveT:5,player:null,hintT:0},x.reg={c:i-3,r:e-2},x.cash={c:i-2,r:e-2},x.serve={c:i-4,r:e-2},x.door={c:i-1,r:e-1},x.stor={c:0,r:e-1},x.storAcc={c:1,r:e-1},x.qcells=[];for(let o=e-2;o>=1&&x.qcells.length<5;o--)x.qcells.push({c:i-4,r:o});let n=(o,c)=>x.blk[c*i+o]=1,s=(o,c)=>x.res[c*i+o]=1;n(x.reg.c,x.reg.r),n(x.stor.c,x.stor.r);let r=0;for(let o=2;o<=e-3;o+=2)for(let c=1;c<=i-6;c++)n(c,o),s(c,o+1),x.shelves.push({c,r:o,i:r,acc:{c,r:o+1},stock:v.stock[r]!=null?v.stock[r]:v.tut<3?2:Vi(v.up.cap)}),r++;s(x.cash.c,x.cash.r),s(x.serve.c,x.serve.r),s(x.door.c,x.door.r),s(x.storAcc.c,x.storAcc.r),x.qcells.forEach(o=>s(o.c,o.r)),cg();let a=t&&t.player;x.player=Bl({x:a?Math.min(a.x,i-.5):i-1.5,y:a?Math.min(a.y,e-.5):e-2.5,sp:2.4,model:Nf(),role:"player"}),x.player.carry=a?a.carry:0;for(let o of Fr)v.emp[o.id]&&(v.staff[o.id]||(v.staff[o.id]=Rf("pn")),x.emps.push(dg(o.id)));for(let o of x.cust)o.x=Math.min(o.x,i-.5),o.y=Math.min(o.y,e-.5),o.path=[],o.qi=-1,o.state==="go"||o.state==="pick"||o.state==="wait"?zl(o):o.state==="leave"&&kt(o,x.door.c,x.door.r);Hr(),Jm()}function cg(){let i=wl();x.shelves.forEach((e,t)=>e.dept=i[t%i.length])}var Al=(i,e)=>e*x.W+i;function yi(i,e){if(i<0||e<0||i>=x.W||e>=x.H||x.blk[Al(i,e)])return!0;for(let t of x.carts)if(t.c===i&&t.r===e)return!0;return!1}function lg(i,e,t,n){let s=x.W,r=Al(i,e),a=Al(t,n);if(r===a)return[];let o=new Int32Array(s*x.H).fill(-1);o[r]=r;let c=[r],l=0;for(;l<c.length;){let f=c[l++];if(f===a)break;let d=f%s,y=f/s|0;for(let[g,m]of Lb){let p=d+g,M=y+m;if(p<0||M<0||p>=s||M>=x.H)continue;let S=M*s+p;o[S]===-1&&(S!==a&&yi(p,M)||(o[S]=f,c.push(S)))}}if(o[a]===-1)return null;let h=[],u=a;for(;u!==r;)h.push([u%s,u/s|0]),u=o[u];return h.reverse()}function Bl(i){return{x:0,y:0,path:[],goal:null,sp:1.4,ph:Math.random()*6,say:null,sayT:0,bub:null,carry:0,work:0,task:null,...i}}function Rl(i){return[Math.max(0,Math.min(x.W-1,Math.floor(i.x))),Math.max(0,Math.min(x.H-1,Math.floor(i.y)))]}function kt(i,e,t){i.goal=[e,t];let[n,s]=Rl(i),r=lg(n,s,e,t);return i.path=r||[],!!r}function no(i,e,t){return!i.path.length&&Math.abs(i.x-e-.5)<.05&&Math.abs(i.y-t-.5)<.05}function Gr(i,e){if(!i.path.length){if(i.goal){let h=i.goal[0]+.5,u=i.goal[1]+.5,f=Math.hypot(h-i.x,u-i.y);if(f>.04&&f<1.2){let d=Math.min(f,i.sp*e);return i.x+=(h-i.x)/f*d,i.y+=(u-i.y)/f*d,i.ph+=e*i.sp*7,!1}}return!0}let[t,n]=i.path[0];if(yi(t,n)&&!(i.goal&&t===i.goal[0]&&n===i.goal[1]))return kt(i,i.goal[0],i.goal[1]),i.path.length,!1;let s=t+.5,r=n+.5,a=s-i.x,o=r-i.y,c=Math.hypot(a,o),l=i.sp*e;return i.ph+=e*i.sp*7,i.dir=a-o>=0?1:-1,c<=l?(i.x=s,i.y=r,i.path.shift()):(i.x+=a/c*l,i.y+=o/c*l),!i.path.length&&(!i.goal||Math.abs(i.x-i.goal[0]-.5)<.05&&Math.abs(i.y-i.goal[1]-.5)<.05)}function Dt(i,e,t=2.2){i.say=e,i.sayT=t}function jt(i,e,t,n="#1d2a44",s=!1){x.fx.push({x:i,y:e,t,col:n,coin:s,a:0})}function mt(i){let e=document.createElement("div");e.textContent=i,ye("toast").appendChild(e),setTimeout(()=>e.remove(),2400)}var gl={normal:{pat:40,sp:1.4,pay:1,tr:"Normal",en:"Normal"},impatient:{pat:22,sp:1.9,pay:1,lv:2,tr:"Aceleci",en:"Impatient"},child:{pat:30,sp:1.7,pay:1,lv:3,sc:.72,tr:"\xC7ocuk",en:"Child"},elderly:{pat:55,sp:.95,pay:1.1,lv:4,tr:"Ya\u015Fl\u0131",en:"Elderly"},rich:{pat:35,sp:1.3,pay:1.9,lv:5,tr:"Zengin",en:"Rich"},angry:{pat:26,sp:1.5,pay:1,lv:6,tr:"Huysuz",en:"Grumpy"},funny:{pat:45,sp:1.5,pay:1,lv:7,tr:"\u015Eakac\u0131",en:"Funny"}},hg=[["Burada wifi var m\u0131?","Is there wifi here?"],["Muzlar indirimde mi?","Are bananas on sale?"],["Kasada dans edebilir miyim?","Can I dance at checkout?"],["Kedim de al\u0131\u015Fveri\u015F yaps\u0131n m\u0131?","Can my cat shop too?"],["Bu elma bana g\xF6z k\u0131rpt\u0131!","This apple winked at me!"]];function _f(){let i=Object.keys(gl).filter(h=>(gl[h].lv||0)<=v.lvl),e=i.map(h=>h==="normal"?4:1.4),t=Math.random()*e.reduce((h,u)=>h+u),n=i[0];for(let h=0;h<i.length;h++)if(t-=e[h],t<=0){n=i[h];break}let s=gl[n],r=wl(),a=n==="child"?1:eo(1,Math.min(3,1+r.length-1)),o=[];for(let h=0;h<a;h++)o.push(Un(r));let c=o.reduce((h,u)=>h+Ka[v.price[u.id]||1].d,0)/o.length,l=Bl({role:"cust",type:n,model:Qm(n),sc:n==="child"?.75:1,ina:0,x:x.W+.8,y:x.door.r+.5,sp:s.sp*vt(.9,1.1),wants:o,bag:0,items:0,maxPat:s.pat*1*(v.sat>80?1.1:1),pm:c,state:"go",fade:0,qi:-1,pay:0});l.pat=l.maxPat,x.cust.push(l),v.tut>=3&&v.lvl>=2&&Math.random()<.06?(l.gold=1,l.maxPat*=1.3,l.pat=l.maxPat,Dt(l,"\u2B50 "+C("Alt\u0131n m\xFC\u015Fteri!","Golden customer!"),2.2),he.gold()):n==="rich"?Dt(l,"\u{1F4B0}",1.5):n==="impatient"?Dt(l,"\u23F1\uFE0F",1.5):n==="funny"&&Dt(l,C(...Un(hg)),2.6),zl(l)}function zf(i){return x.shelves.filter(e=>e.dept===i)}function zl(i){if(i.wants.length){let e=i.wants[0],t=zf(e);if(!t.length)return i.wants.shift(),zl(i);let n=t.filter(o=>o.stock>0),s=n.length?n:t,r=s[0],a=1e9;for(let o of s){let c=Math.abs(o.acc.c+.5-i.x)+Math.abs(o.acc.r+.5-i.y);c<a&&(a=c,r=o)}i.target=r,i.bub=e.e,i.state="go",kt(i,r.acc.c,r.acc.r);return}i.bub=null,i.items>0?(i.state="queue",x.queue.push(i),i.qi=-1):Hf(i,!1)}function Hf(i,e){let t=x.queue.indexOf(i);t>=0&&x.queue.splice(t,1),i.state="leave",kt(i,x.door.c,x.door.r),e?(i.bub="\u{1F621}",v.st.angry++,v.sat+=(0-v.sat)*.07,he.angry(),jt(i.x,i.y,"\u{1F621}")):i.items||(i.bub="\u{1F61E}",v.sat+=(20-v.sat)*.05)}function Db(i,e){if(i.say&&(i.sayT-=e)<=0&&(i.say=null),i.ina=Math.min(1,(i.ina??1)+e*3),i.state==="leave"){(i.out||Gr(i,e))&&(i.out=1,i.face=Math.PI/2,i.x+=e*i.sp,i.fade+=e*1.2,i.fade>=1&&(i.dead=1));return}i.face=i.state==="pick"||i.state==="wait"?Math.PI:null;let t=(x.emps.some(r=>r.role==="assistant")?.8:1)*pg(),n=1;for(let r of x.messes)if(Math.abs(r.c+.5-i.x)+Math.abs(r.r+.5-i.y)<1.6){n=1.3;break}let s=(i.state==="wait"?1.7:i.state==="queue"?1:.55)*i.pm*t*n*(i.type==="angry"?1.2:1)*Tl();if(i.pat-=e*s,i.pat<=0){Hf(i,!0);return}if(i.type==="funny"&&!i.say&&Math.random()<e*.06&&Dt(i,C(...Un(hg)),2.6),i.state==="go")Gr(i,e)&&(i.state="pick",i.wt=.55);else if(i.state==="pick"){if((i.wt-=e)<=0){let r=i.target;r.stock>0?(r.stock--,i.bag+=r.dept.p*Ka[v.price[r.dept.id]||1].m,i.items++,i.wants.shift(),i.type==="child"&&Math.random()<.3&&cs(i.x,i.y),zl(i)):(i.state="wait",i.wt=1,i.bub=r.dept.e+"\u2753")}}else if(i.state==="wait"&&(i.wt-=e)<=0){i.wt=1;let r=i.wants[0];if(i.target.stock>0)i.state="pick",i.wt=.4,i.bub=r.e;else{let a=zf(r).find(o=>o.stock>0);a&&(i.target=a,i.state="go",i.bub=r.e,kt(i,a.acc.c,a.acc.r))}}}function kb(i){x.queue.forEach((t,n)=>{t.face=n===0?Math.PI/2:Math.PI;let s=x.qcells[Math.min(n,x.qcells.length-1)];(t.qi!==n||!t.goal||t.goal[0]!==s.c||t.goal[1]!==s.r)&&(t.qi=n,kt(t,s.c,s.r)),Gr(t,i)});let e=x.queue[0];if(x.chk=0,e&&no(e,x.serve.c,x.serve.r)){let t=ug();t&&(e.pay+=i/t,x.chk=e.pay,e.bub="\u{1F9FE}",e.pay>=1&&fg(e))}}function ug(){let i=x.player,e=ff(v.up.kasa),t=Nb(i,e);return x.turboT>0&&(t=(t||e*1.4)*.35),t}function Nb(i,e){let t=0;no(i,x.cash.c,x.cash.r)&&(t=e);let n=x.emps.find(s=>s.role==="cashier");if(n&&!(n.nap>0)&&no(n,x.cash.c,x.cash.r)){let s=e*Math.pow(.9,v.emp.cashier-1)*1.15*(gt(n,"hizli")?.78:1)*(gt(n,"yavas")?1.35:1)*(gt(n,"caliskan")?.88:1)/(n.mf||1);t=t?Math.min(t,s):s}return t}function fg(i){x.queue.shift();{let s=x.emps.find(r=>r.role==="cashier");s&&gt(s,"sakar")&&!no(x.player,x.cash.c,x.cash.r)&&Math.random()<.12&&(v.coins=Math.max(0,v.coins-3),Dt(s,C("Para \xFCst\xFCn\xFC yanl\u0131\u015F verdim! \u{1F648}","Wrong change! \u{1F648}"),2),jt(s.x,s.y,"-3","#c92a2a"))}let e=Math.max(0,i.pat/i.maxPat),t=Math.max(1,Math.round(i.bag*gl[i.type].pay*(.85+.35*e)));x.cmb=x.cmbT>0?Math.min(6,(x.cmb||1)+1):1,x.cmbT=Zm;let n=x.cmb;n>=2&&(t+=Math.round(t*.1*(n-1))),i.gold&&(t*=3),Xi(t),v.c.serve++,v.st.served++,jt(i.x,i.y,(i.gold?"\u2B50+":"+")+t,"#b9770f",!0),he.till();{let[s,r]=En(i.x,i.y,zr);kl(s,r,i.gold?7:2+Math.min(4,t/8|0))}i.gold?(he.gold(),Ht(2),yn(30),Gi("gold","\u2B50","Alt\u0131n m\xFC\u015Fteri 3 kat \xF6der! Onlar\u0131 hi\xE7 bekletme.","Golden customers pay 3x! Never keep them waiting.")):n>=2&&(n===2&&Gi("combo","\u{1F525}","Kombo! M\xFC\u015Fterilere art arda h\u0131zl\u0131 hizmet et, her sat\u0131\u015F daha \xE7ok jeton getirir.","Combo! Serve customers back to back for more coins each time."),setTimeout(()=>he.combo(n),120),Ht(n>=5?2:n>=3?1:0),n===6&&yn(24)),v.sat+=(Math.min(100,e*110)-v.sat)*.08,v.st.best=Math.max(v.st.best,Math.round(v.sat)),i.bub=e>.6?"\u2764\uFE0F":"\u{1F642}",i.state="leave",kt(i,x.door.c,x.door.r),i.qi=-1,v.tut===2&&(v.tut=3,Xi(10),jt(i.x,i.y-.6,"\u{1F389} +10","#3fbf3a"),yn(50),Ht(2),setTimeout(he.level,250),mt(C("\u0130lk sat\u0131\u015F! Art\u0131k marketin senin. \u{1F389}","First sale! The store is yours now. \u{1F389}")),setTimeout(()=>Gi("pat","\u23F3","M\xFC\u015Fterilerin ba\u015F\u0131ndaki y\xFCz k\u0131zar\u0131rsa sab\u0131rlar\u0131 bitiyor demektir. Kasada fazla bekletme!","A red face means a customer is losing patience. Don't keep them waiting!"),3500))}function Xi(i){v.coins+=i,v.c.earn+=i,v.st.earned+=i}function cs(i,e){let t=Math.floor(i),n=Math.floor(e),s=[[t,n],[t+1,n],[t-1,n],[t,n+1],[t,n-1]].filter(([c,l])=>!yi(c,l)&&!x.messes.some(h=>h.c===c&&h.r===l));if(!s.length)return;let[r,a]=Un(s),o={c:r,r:a,k:Un(["#e94b3c","#f2b632","#7fd3f0","#a0d050","#d9963b"]),s:Math.random()*9};return x.messes.push(o),o}function vf(i,e){return Math.abs(i.x-(e.acc.c+.5))<.08&&Math.abs(i.y-(e.acc.r+.5))<.08}function Ub(i){let e=x.player;e.sp=2.4*(1+.12*v.up.serv),e.say&&(e.sayT-=i)<=0&&(e.say=null);let t=e.path.length>0,n=Gr(e,i);t&&(x.stepT=(x.stepT||0)-i)<=0&&(x.stepT=.32,he.step());let s=e.task;if(s){if(s.k==="ord"){e.path.length||(e.task=null,x.ord&&ao()&&Jb());return}if(s.k==="goat"){if(!x.goat){e.task=null;return}if((e.rt=(e.rt||0)-i)<=0){e.rt=.3;let[r,a]=Rl(x.goat);kt(e,r,a)}Math.hypot(e.x-x.goat.x,e.y-x.goat.y)<.9&&(Tg(e),e.task=null);return}if(!(!n||!vf(e,s))){if(s.k==="stor"){let r=vl(v.up.serv);if(e.carry<r){let a=kg(r-e.carry);a>0?(e.carry+=a,he.box(),jt(e.x,e.y,"+"+a+" \u{1F4E6}"),v.tut===0&&(v.tut=1)):(Dt(e,C("Depo bo\u015F! \u{1F69A} Toptanc\u0131dan sipari\u015F ver","Stock room empty! \u{1F69A} Order from wholesaler")),he.err(),Gi("depE","\u{1F69A}","Depo bo\u015Fald\u0131! Alttaki \u{1F69A} Toptanc\u0131 d\xFC\u011Fmesinden kamyonla mal sipari\u015F et.","Stock room is empty! Order goods by truck with the \u{1F69A} Wholesale button."))}e.task=null}else if(s.k==="shelf"){let r=s.o,a=Vi(v.up.cap);if(!e.carry){Vm(r)||(Dt(e,C("\xD6nce depodan koli!","Grab a box first!")),he.err()),e.task=null;return}let o=Math.min(e.carry,a-r.stock);o>0&&(r.stock+=o,e.carry-=o,v.c.restock++,he.stock(),jt(r.c+.5,r.r+.5,"+"+o+" "+r.dept.e),v.tut===1&&(v.tut=2));let c=Vm(r);!o&&!c&&Dt(e,C("Bu raf dolu!","Shelf is full!")),e.task=null}else if(s.k==="cash")e.task=null;else if((s.k==="mess"||s.k==="cart")&&(e.work+=i,e.work>=.7)){if(s.k==="mess"){let r=x.messes.indexOf(s.o);r>=0&&(x.messes.splice(r,1),v.c.clean++,he.clean(),jt(s.o.c+.5,s.o.r+.5,"\u2728"))}else{let r=x.carts.indexOf(s.o);r>=0&&(x.carts.splice(r,1),v.c.clean++,he.clean(),jt(s.o.c+.5,s.o.r+.5,"\u{1F6D2}\u2713"))}e.task=null,e.work=0}}}}function dg(i){let e=v.staff[i]||(v.staff[i]=Rf("pn"));return Bl({role:i,model:e.m,tr:e.tr,nm:e.n,napT:vt(18,32),forT:vt(25,45),x:x.storAcc.c+.5,y:x.storAcc.r+.5+Math.random()*.01,sp:1.5,carry:0})}function Ob(i,e){let t=v.emp[i.role]||1,n=v.staff[i.role];i.say&&(i.sayT-=e)<=0&&(i.say=null);let s=!!(i.task||i.carry||i.role==="cashier"&&x.queue.length||i.role==="cleaner"&&x.messes.length);s?n.mood-=e*.42*(gt(i,"caliskan")?.7:1)*(gt(i,"sakin")?.45:1)*(x.goat||x.rushT>0?1.7:1):n.mood+=e*1.1,n.mood=Math.max(0,Math.min(100,n.mood)),i.cheerT>0&&(i.cheerT-=e);let r=.75+.35*n.mood/100;if(i.mf=r,i.sp=1.5*(1+.15*t)*(gt(i,"hizli")?1.35:1)*(gt(i,"yavas")?.7:1)*r,i.nap>0){i.nap-=e,i.emote=i.napK==="sit"?"sit":"emote-no",i.nap<=0&&(i.emote=null,i.napK=null);return}let a=()=>{i.task=null,i.path=[],i.goal=null,i.cleaning=0,i.work=0};if(s&&gt(i,"tembel")&&(i.napT-=e)<=0){i.napT=vt(18,32),i.nap=4,a(),i.napK="sit",Dt(i,"\u{1F4A4} Zzz...",3.5);return}if(s&&gt(i,"unutkan")&&(i.forT-=e)<=0){i.forT=vt(25,45),i.nap=2.5,a(),Dt(i,C("\u{1F914} Ne yap\u0131yordum?","\u{1F914} What was I doing?"),2.4);return}if(s&&n.mood<20&&Math.random()<e*.06){i.nap=3,a(),i.napK="no",Dt(i,C("\u{1F62B} \xC7ok yoruldum...","\u{1F62B} So tired..."),2.8);return}let o=Gr(i,e);if(i.role==="cashier"){(!i.goal||i.goal[0]!==x.cash.c||i.goal[1]!==x.cash.r)&&kt(i,x.cash.c,x.cash.r);return}if(i.role==="stocker"){if(!i.task){if(!i.carry)i.task={k:"stor",acc:x.storAcc},kt(i,x.storAcc.c,x.storAcc.r);else{let c=Vi(v.up.cap),l=null,h=.7;for(let u of x.shelves){let f=u.stock/c;f<h&&!x.shelves.some(()=>!1)&&(h=f,l=u)}l?(i.task={k:"shelf",o:l,acc:l.acc},kt(i,l.acc.c,l.acc.r)):lf(i,e)}return}if(o&&vf(i,i.task)){if(i.task.k==="stor")i.carry=kg(vl(Math.max(0,t-1))+(gt(i,"dikkatli")?3:0)),i.carry?he.box():(i.nap=4,i.napK="no",Dt(i,C("\u{1F4E6} Depo bo\u015F!","\u{1F4E6} No stock!"),3));else{let c=i.task.o,l=Math.min(i.carry,Vi(v.up.cap)-c.stock);l>0&&(c.stock+=l,i.carry-=l,jt(c.c+.5,c.r+.5,"+"+l+" "+c.dept.e,"#23711e"),gt(i,"sakar")&&Math.random()<.2&&(c.stock=Math.max(0,c.stock-1),cs(c.acc.c+.5,c.acc.r+.5),Dt(i,C("Ups! \u{1F648}","Oops! \u{1F648}"),1.8)))}i.task=null}return}if(i.role==="cleaner"){if(!i.task||i.task.o&&!x.messes.includes(i.task.o)&&!x.carts.includes(i.task.o)){i.task=null,i.work=0;let c=null,l=1e9;for(let h of x.messes){let u=Math.abs(h.c-i.x)+Math.abs(h.r-i.y);u<l&&(l=u,c={k:"mess",o:h,acc:{c:h.c,r:h.r}})}for(let h of x.carts){let u=[[0,1],[1,0],[0,-1],[-1,0]].map(([f,d])=>({c:h.c+f,r:h.r+d})).find(f=>!yi(f.c,f.r));if(u){c={k:"cart",o:h,acc:u};break}}c?(i.task=c,kt(i,c.acc.c,c.acc.r)):lf(i,e);return}if(o&&vf(i,i.task)){if(i.cleaning=1,i.work+=e*(1+.3*(t-1))*(gt(i,"caliskan")?1.3:1)*(gt(i,"yavas")?.8:1)*r,i.work>=1.2){i.cleaning=0;let c=i.task.k==="mess"?x.messes:x.carts,l=c.indexOf(i.task.o);l>=0&&(c.splice(l,1),jt(i.task.o.c+.5,i.task.o.r+.5,"\u2728")),gt(i,"sakar")&&Math.random()<.15&&(cs(i.x+vt(-.6,.6),i.y+vt(-.6,.6)),Dt(i,C("Ayy, devirdim! \u{1F648}","Oops, knocked it! \u{1F648}"),1.8)),i.task=null,i.work=0}}else i.cleaning=0;return}if(i.role==="assistant"){if(x.goat){if((i.rt=(i.rt||0)-e)<=0){i.rt=.4;let[l,h]=Rl(x.goat);kt(i,l,h)}Math.hypot(i.x-x.goat.x,i.y-x.goat.y)<.9&&Tg(i);return}if(!i.task){let l=x.cust.find(h=>h.state==="wait"&&!h.helped)||x.queue.find(h=>h.pat/h.maxPat<.4&&!h.helped);if(l){i.task={k:"help",o:l};let[h,u]=Rl(l),f=[[0,0],[1,0],[0,1],[-1,0],[0,-1]].map(([d,y])=>[h+d,u+y]).find(([d,y])=>!yi(d,y));f&&kt(i,f[0],f[1])}else lf(i,e);return}let c=i.task.o;if(c.dead||c.state==="leave"){i.task=null;return}if(Math.hypot(i.x-c.x,i.y-c.y)<1.3){let l=(gt(i,"guler")?1.4:1)*(gt(i,"asik")?.6:1)*r;c.pat=Math.min(c.maxPat,c.pat+c.maxPat*.35*(1+.15*t)*l),c.helped=1,Dt(i,gt(i,"asik")?C("Ne var yine? \u{1F612}","What now? \u{1F612}"):gt(i,"guler")?C("Ho\u015F geldiniz! \u{1F60A}","Welcome! \u{1F60A}"):C("Hemen yard\u0131m ediyorum!","Right away!"),1.6),jt(c.x,c.y,gt(i,"asik")?"\u{1F611}":"\u{1F642}"),i.task=null}else o&&(i.task=null)}}function pg(){let i=1;for(let e of x.emps)gt(e,"guler")&&(i*=.9),gt(e,"asik")&&(i*=1.1);return i}function Fb(i){let e=v.staff[i.role];if(e){if(i.cheerT>0){Dt(i,C("Te\u015Fekk\xFCrler, iyiyim! \u{1F642}","Thanks, I'm fine! \u{1F642}"),1.4);return}i.cheerT=15,e.mood=Math.min(100,e.mood+25),i.nap=0,i.emote="emote-yes",setTimeout(()=>{i.emote==="emote-yes"&&(i.emote=null)},1200),jt(i.x,i.y,"\u2764\uFE0F","#e03131"),Ve(660,.1,"triangle",.08),Ve(990,.12,"triangle",.07,.1),Dt(i,kr(C(["Sa\u011F ol patron! \u{1F604}","Moralim d\xFCzeldi! \u{1F4AA}","Harikas\u0131n! \u{1F973}"],["Thanks boss! \u{1F604}","Feeling better! \u{1F4AA}","You're great! \u{1F973}"])),1.8)}}function lf(i,e){if(!i.path.length&&!((i.it=(i.it||0)-e)>0)){i.it=vt(2,5);for(let t=0;t<10;t++){let n=eo(0,x.W-1),s=eo(0,x.H-1);if(!yi(n,s)){kt(i,n,s);break}}}}function Fi(i){return{type:i,model:Qm(i)}}var mg=[{id:"pahali",w:()=>1+(Object.values(v.price).some(i=>i===2)?3:0),who:()=>Fi("elderly"),title:["\xD6zel Olay!","Special Event!"],say:()=>{let i=Un(wl());return C(`Bu ${i.e} neden bu kadar pahal\u0131? \u0130ndirim yap\u0131n hemen!`,`Why is this ${i.e} so expensive? Discount it now!`)},ch:()=>[{t:C("\u0130ndirim Yap","Give Discount"),s:`-${20+v.lvl*4} \u{1FA99}  +6 \u{1F60A}`,c:"g",f:()=>(v.coins=Math.max(0,v.coins-(20+v.lvl*4)),v.sat+=6,C("Teyze mutlu ayr\u0131ld\u0131!","She left happy!"))},{t:C("Nazik\xE7e Reddet","Politely Refuse"),s:"-6 \u{1F60A}",c:"b",f:()=>(v.sat-=6,C("S\xF6ylene s\xF6ylene gitti...","She grumbled away..."))}]},{id:"iade",w:()=>v.up.variety>=0?1.2:0,who:()=>Fi("angry"),title:["Kaos An\u0131!","Chaos Moment!"],say:()=>C("Bu ekmek bayat! De\u011Fi\u015Ftirin hemen!","This bread is stale! Replace it now!"),ch:()=>[{t:C("De\u011Fi\u015Ftir","Replace"),s:"-10 \u{1FA99}  +5 \u{1F60A}",c:"r",f:()=>{v.coins=Math.max(0,v.coins-10),v.sat+=5;let i=zf(zi[1]).find(e=>e.stock>0);return i&&i.stock--,C("Yeni ekme\u011Fini ald\u0131.","Got a fresh loaf.")}},{t:C("\u0130kna Et","Convince"),s:C("\u015Eans\u0131n\u0131 dene","Try your luck"),c:"b",f:()=>Math.random()<.55?(v.sat+=4,C("\u0130kna oldu! Ekmek tazeymi\u015F.","Convinced! It was fresh.")):(v.sat-=8,C("Daha da sinirlendi!","Even angrier now!"))}]},{id:"bulamiyor",w:()=>1,who:()=>Fi("normal"),title:["\xD6zel Olay!","Special Event!"],say:()=>{let i=zi.slice(2+v.up.variety);if(i.length&&Math.random()<.6){let t=Un(i);return x.evMiss=t,C(`Bu markette neden ${t.e} yok?!`,`Why is there no ${t.e} in this store?!`)}x.evMiss=null;let e=Un(wl());return C(`${e.e} nerede? Bulam\u0131yorum!`,`Where is the ${e.e}? I can't find it!`)},ch:()=>x.evMiss?[{t:C("Yak\u0131nda gelecek!","Coming soon!"),s:"-1 \u{1F60A}",c:"g",f:()=>(v.sat-=1,C("Y\xFCkseltmelerden yeni reyon a\xE7abilirsin.","Unlock new departments in Upgrades."))},{t:C("\xD6z\xFCr Dile","Apologize"),s:"-3 \u{1F60A}",c:"b",f:()=>(v.sat-=3,C("Pek memnun de\u011Fil.","Not too happy."))}]:[{t:C("Yerini G\xF6ster","Show the Way"),s:"+4 \u{1F60A}",c:"g",f:()=>(v.sat+=4,C("Te\u015Fekk\xFCr etti!","Thanks a lot!"))},{t:C("\xD6z\xFCr Dile","Apologize"),s:"-2 \u{1F60A}",c:"b",f:()=>(v.sat-=2,C("Kendisi arad\u0131...","Searched alone..."))}]},{id:"telefon",w:()=>.8,who:()=>Fi("funny"),title:["Komik Olay!","Funny Event!"],say:()=>C("Telefonumu kasada unuttum! Hemen bul getir!","I left my phone at checkout! Bring it now!"),ch:()=>[{t:C("Tamam","Okay"),s:"+15 \u{1FA99}  +5 \u{1F60A}",c:"g",f:()=>(Xi(15),v.sat+=5,C("Bah\u015Fi\u015F b\u0131rakt\u0131!","Left a tip!"))},{t:C("Reddet","Refuse"),s:"-5 \u{1F60A}",c:"r",f:()=>(v.sat-=5,C("Kendisi buldu, ama k\u0131r\u0131ld\u0131.","Found it, but offended."))}]},{id:"cocuk",w:()=>v.lvl>=3?1.2:0,who:()=>Fi("child"),title:["Kaos An\u0131!","Chaos Moment!"],say:()=>C("Uppss! \xDCr\xFCnleri devirdim!","Oops! I knocked things over!"),ch:()=>[{t:C("Temizleyece\u011Fim!","I'll clean it!"),s:C("Yerdeki pislikleri temizle","Clean the floor"),c:"g",f:()=>{if(!x.chaos)for(let i=0;i<3;i++)cs(vt(1,x.W-2),vt(1,x.H-2));return null}}]},{id:"bos",w:()=>1,who:()=>Fi("impatient"),title:["Kaos An\u0131!","Chaos Moment!"],say:()=>C("Bu raf bombo\u015F! Ne bi\xE7im market buras\u0131?!","This shelf is empty! What kind of store is this?!"),ch:()=>[{t:C("Hemen dolduruyorum!","Restocking now!"),s:C("Raf\u0131 doldur","Restock the shelf"),c:"g",f:()=>{let i=x.shelves.filter(e=>e.stock>0);if(i.length){let e=Un(i);e.stock=0,jt(e.c+.5,e.r+.5,"\u2757","#e0392a"),x.chaos&&(x.chaos.obj=e)}return null}}]},{id:"araba",w:()=>1,who:()=>Fi("elderly"),title:["Kaos An\u0131!","Chaos Moment!"],say:()=>C("Arabam\u0131 koridorda b\u0131rakt\u0131m, kimse ge\xE7emiyor!","I left my cart in the aisle, nobody can pass!"),ch:()=>[{t:C("Kald\u0131raca\u011F\u0131m","I'll move it"),s:C("Arabaya dokun","Tap the cart"),c:"g",f:()=>{let i=x.carts.length;return $b(),x.chaos&&x.carts.length>i&&(x.chaos.obj=x.carts[x.carts.length-1]),null}}]},{id:"akin",w:()=>v.lvl>=4?1:0,who:()=>Fi("rich"),title:["\xD6zel Olay!","Special Event!"],say:()=>C("Otob\xFCs dolusu turist geliyor! Haz\u0131r m\u0131s\u0131n?","A busload of tourists is coming! Ready?"),ch:()=>[{t:C("Haz\u0131r\u0131m!","Ready!"),s:C("20 sn m\xFC\u015Fteri ak\u0131n\u0131","20 s rush"),c:"g",f:()=>(x.rushT=20,null)}]},{id:"keci",w:()=>v.lvl>=5?1:0,who:null,title:["Kaos An\u0131!","Chaos Moment!"],say:()=>C("Marketin i\xE7ine bir ke\xE7i girdi!","A goat got into the store!"),ch:()=>[{t:C("Ke\xE7iyi Yakala!","Catch the Goat!"),s:C("Blok patlat, ke\xE7iyi indir","Pop blocks, bring it down"),c:"y",f:()=>(setTimeout(Gf,60),null)}]},{id:"dustu",w:()=>1,who:()=>Fi("normal"),title:["Kaos An\u0131!","Chaos Moment!"],say:()=>C("Raftaki \xFCr\xFCnler yere d\xFC\u015Ft\xFC!","Products fell on the floor!"),ch:()=>[{t:C("Toplar\u0131m!","I'll pick them up!"),s:C("Yerdekileri temizle","Clean the floor"),c:"g",f:()=>{if(!x.chaos){let i=Un(x.shelves);i.stock=Math.max(0,i.stock-2),cs(i.acc.c+.5,i.acc.r+.5),cs(i.acc.c+.5,i.acc.r+.5)}return null}}]}],zm=null;function gg(){let i=mg.filter(s=>s.id!==zm&&s.w()>0),e=i.reduce((s,r)=>s+r.w(),0),t=Math.random()*e,n=i[0];for(let s of i)if(t-=s.w(),t<=0){n=s;break}if(zm=n.id,Km(3),n.title[0]==="Kaos An\u0131!")return yg(n);he.event(),Ht(1),Gg(n)}var Bb={iade:["K\u0131zg\u0131n m\xFC\u015Fteri kasaya dayand\u0131!","An angry customer stormed the till!"],cocuk:["Bir \xE7ocuk \xFCr\xFCnleri devirdi!","A kid knocked the products over!"],bos:["Raf bombo\u015F, m\xFC\u015Fteriler isyanda!","Empty shelf, customers riot!"],araba:["Koridor arabayla t\u0131kand\u0131!","The aisle is blocked by a cart!"],keci:["Marketin i\xE7ine bir ke\xE7i girdi!","A goat got into the store!"],dustu:["Raftaki \xFCr\xFCnler yere d\xFC\u015Ft\xFC!","Products fell off the shelves!"]},zb={cocuk:["Yerleri temizle!","Clean the floor!"],dustu:["Yerleri temizle!","Clean the floor!"],bos:["Bo\u015F raf\u0131 doldur!","Restock the empty shelf!"],araba:["Arabay\u0131 kald\u0131r!","Move the cart!"],keci:["Ke\xE7iyi yakala!","Catch the goat!"]};function Hb(){for(let i=0;i<3;i++)Ve(740,.22,"sawtooth",.05,i*.46,1.25),Ve(988,.22,"sawtooth",.05,i*.46+.23,.8);as(.5,.08,300,0,null,.5)}function Gb(i,e){let t=x.shelves.slice().sort(()=>Math.random()-.5).slice(0,Math.max(1,Math.min(3,i/4|0))),n=[];for(let s=0;s<i;s++){let r=t[s%t.length],a=Math.random()*Math.PI*2,o=vt(1.2,2.6);x.spill.push({x:r.c+.5+vt(-.3,.3),y:r.r+.5+vt(-.2,.2),h:.9,vx:Math.cos(a)*o,vy:Math.sin(a)*o,vh:vt(2.2,3.6),e:r.dept.e,rot:vt(0,6),vr:vt(-12,12),life:22}),s%3===0&&(r.stock=Math.max(0,r.stock-1))}if(e)for(let s=0;s<e;s++){let r=t[s%t.length],a=cs(r.acc.c+.5+vt(-1,1),r.acc.r+.5+vt(-.5,.5));a&&n.push(a)}return n}function Vb(){for(let i of x.cust)i.state==="leave"||i.dead||(Dt(i,Un(["\u{1F631}","\u{1F628}","Aaa!",C("\u0130mdat!","Help!"),C("Ka\xE7\u0131n!","Run!")]),2.4),i.panicT||(i.sp0=i.sp,i.sp*=1.6),i.panicT=3.5)}function yg(i){let e=i.id;x.chaos={ev:i,id:e,t:0,T:e==="keci"?25:e==="iade"?0:30,phase:"intro",obj:null,list:null},document.body.classList.add("chaos"),ye("chB").hidden=!1,ye("chT").textContent=C("Kaos An\u0131!","Chaos Moment!"),ye("chS").textContent=C(...Bb[e]),ye("chTm").hidden=!0,Hb(),Ht(2),mi=Math.max(mi,.85),Vb();let t=e==="cocuk"||e==="dustu",n=Gb(t?16:e==="keci"?10:6,t?3:0);if(t&&(x.chaos.list=n),e==="keci")Mf(),x.chaos.phase="task",Hm();else{let s=()=>{if(!(!x||!x.chaos||x.chaos.ev!==i)){if(Wr.classList.contains("on")||xi)return setTimeout(s,700);he.event(),Gg(i),Ll=()=>{!x||!x.chaos||(x.chaos.T>0?(x.chaos.phase="task",Hm()):yl(!0,!0))}}};setTimeout(s,1500)}}ye("chAct").onclick=()=>{!x||!x.chaos||x.chaos.id!=="keci"||(he.click(),ye("chAct").hidden=!0,Gf())};function Hm(){let i=x.chaos;Gi("chaos","\u26A0\uFE0F","Kaos an\u0131! S\xFCre bitmeden \xFCstteki g\xF6revi yap, bonus jeton kazan. S\xFCre biterse memnuniyet d\xFC\u015Fer.","Chaos moment! Finish the task before time runs out for bonus coins."),ye("chTm").hidden=!1,ye("chS").textContent=C(...zb[i.id]);let e=ye("chAct");i.id==="keci"&&(e.hidden=!1,e.textContent="\u{1F410} "+C("Ke\xE7iyi Yakala!","Catch the Goat!"))}function Wb(){let i=x.chaos;return i.id==="keci"?!x.goat:i.list?!i.list.some(e=>x.messes.includes(e)):i.id==="bos"?!i.obj||i.obj.stock>0:i.id==="araba"?!i.obj||!x.carts.includes(i.obj):!0}function yl(i,e){if(x.chaos&&(x.chaos=null,document.body.classList.remove("chaos"),ye("chB").hidden=!0,ye("chAct").hidden=!0,!e))if(i){let n=15+v.lvl*2;Xi(n),v.sat=Math.min(100,v.sat+3),mt(C(`\u2705 Kaos \xE7\xF6z\xFCld\xFC! +${n} \u{1FA99}`,`\u2705 Chaos solved! +${n} \u{1FA99}`)),he.level(),yn(30),Ht(1);let s=x.player;kl(...En(s.x,s.y,zr),5)}else v.sat=Math.max(0,v.sat-6),mt(C("\u23F0 S\xFCre doldu! M\xFC\u015Fteriler memnun de\u011Fil \u{1F620}","\u23F0 Time up! Customers are unhappy \u{1F620}")),he.angry()}function Xb(i){for(let n of x.spill)n.life-=i,(n.h>0||n.vh>0)&&(n.x+=n.vx*i,n.y+=n.vy*i,n.vh-=9.8*i,n.h+=n.vh*i,n.rot+=n.vr*i,n.h<=0&&(n.h=0,n.vh=n.vh<-1.5?-n.vh*.3:0,n.vx*=.45,n.vy*=.45,n.vr*=.3),n.x=Math.max(0,Math.min(x.W,n.x)),n.y=Math.max(0,Math.min(x.H,n.y)));if(!x.chaos)for(let n of x.spill)n.life>4&&(n.life=4);x.spill=x.spill.filter(n=>n.life>0);for(let n of x.cust)n.panicT>0&&(n.panicT-=i)<=0&&(n.sp=n.sp0||n.sp,n.panicT=0);let e=x.chaos;if(!e||(e.t+=i,e.phase!=="task"))return;if(Wb())return yl(!0);let t=Math.max(0,e.T-(e.t-(e.t0??(e.t0=e.t))));ye("chTm").textContent="\u23F1 "+String(Math.floor(t/60)).padStart(2,"0")+":"+String(Math.ceil(t)%60).padStart(2,"0"),ye("chTm").classList.toggle("lo",t<8),t<=0&&(e.id==="keci"?(yl(!1,!0),mt(C("Ke\xE7i markette dola\u015F\u0131yor! Dokun ve yakala!","The goat roams the store! Tap to catch it!"))):yl(!1))}function $b(){let i=[];for(let e=0;e<x.H;e++)for(let t=0;t<x.W;t++)!yi(t,e)&&!x.res[Al(t,e)]&&!(e===x.H-1&&t<3)&&i.push({c:t,r:e});for(let e=0;e<20&&i.length;e++){let t=i.splice(Math.random()*i.length|0,1)[0];if(x.carts.push(t),[x.storAcc,x.cash,x.serve,x.door,...x.shelves.map(s=>s.acc)].every(s=>lg(x.door.c,x.door.r,s.c,s.r)!==null))return;x.carts.pop()}}var ml=[{e:"\u{1F34E}",a:"#ff6b6b",b:"#d63031"},{e:"\u{1F95B}",a:"#74c0fc",b:"#1c7ed6"},{e:"\u{1F35E}",a:"#ffc078",b:"#e8590c"},{e:"\u{1F96C}",a:"#8ce99a",b:"#2f9e44"},{e:"\u{1F347}",a:"#d0a2ff",b:"#7048e8"}],xi=!1;function Gf(){let t=v.lvl>=12?5:4,s=Math.max(8,12-Math.floor(Math.max(0,v.lvl-5)/4)),r=!1,a=!1,o=null,c=[],l=[],h=[],u=0,f=()=>({t:Math.random()*t|0,dy:0,v:0});for(let S=0;S<8;S++){c[S]=[];for(let _=0;_<7;_++)c[S][_]=f()}let d=Math.random()*5+1|0;c[0][d]={t:"goat",dy:0,v:0};let y=innerWidth>innerHeight,g=Math.max(28,Math.min(56,Math.floor(Math.min((Math.min(innerWidth*.92,460)-28)/7,(innerHeight-(y?120:250))/(8+.5)))));xi=!0;let m=7*g,p=8*g,M=`<div class="rib y">\u{1F410} ${C("Ke\xE7iyi Yakala!","Catch the Goat!")}</div>
 <div class="mgw"><div class="mgi"><div class="mgc"><b id="gMv">${s}</b><span>${C("hamle","moves")}</span></div>
 <p>${C("Ayn\u0131 renkten <b>2+</b> biti\u015Fik blo\u011Fa dokun, patlat. Ke\xE7iyi <b>en alt s\u0131raya</b> indir!","Tap <b>2+</b> touching blocks of one colour. Bring the goat to the <b>bottom row</b>!")}</p>
 <p class="mgs">\u{1F4A3} ${C("5+ blok = bomba","5+ blocks = bomb")}</p><button class="btn r" id="gQ">${C("Vazge\xE7","Give up")}</button></div>
 <canvas id="gC" style="width:${m}px;height:${p+g*.5}px;touch-action:none"></canvas></div>`;$t(M,S=>{let _=S.querySelector("#gC"),R=Math.min(2,devicePixelRatio||1);_.width=m*R,_.height=(p+g*.5)*R;let A=_.getContext("2d");A.scale(R,R);let P=S.querySelector("#gMv");S.querySelector("#gQ").onclick=()=>{he.click(),ie(!1)};let D=(j,re)=>j>=0&&j<8&&re>=0&&re<7?c[j][re]:null;function T(j,re){let ve=c[j][re].t,G=new Set([j*7+re]),X=[[j,re]],ue=[];for(;X.length;){let[se,Se]=X.pop();ue.push([se,Se]);for(let[Ne,Be]of[[1,0],[-1,0],[0,1],[0,-1]]){let yt=D(se+Ne,Se+Be),je=(se+Ne)*7+Se+Be;yt&&yt.t===ve&&!G.has(je)&&(G.add(je),X.push([se+Ne,Se+Be]))}}return ue}function b(){for(let j=0;j<8;j++)for(let re=0;re<7;re++){let ve=c[j][re].t;if(ve==="bomb")return!0;if(ve!=="goat"&&((D(j,re+1)||{}).t===ve||(D(j+1,re)||{}).t===ve))return!0}return!1}function k(){let j=[];for(let ve=0;ve<8;ve++)for(let G=0;G<7;G++)typeof c[ve][G].t=="number"&&j.push(c[ve][G].t);j.sort(()=>Math.random()-.5);let re=0;for(let ve=0;ve<8;ve++)for(let G=0;G<7;G++)typeof c[ve][G].t=="number"&&(c[ve][G].t=j[re++]);b()||k()}function F(j,re,ve){for(let G=0;G<6;G++)l.push({x:(re+.5)*g,y:(j+.5)*g,vx:(Math.random()-.5)*260,vy:-Math.random()*260-40,l:.6,col:ve})}function U(j){for(let[re,ve]of j){let G=c[re][ve];!G||G.t==="goat"||(F(re,ve,typeof G.t=="number"?ml[G.t].b:"#555"),h.push({r:re,c:ve,t:G.t,a:0}),c[re][ve]=null)}}function O(){for(let j=0;j<7;j++){let re=7;for(let G=7;G>=0;G--){let X=c[G][j];X&&(re!==G&&(X.dy-=(re-G)*g,c[re][j]=X,c[G][j]=null),re--)}let ve=1;for(let G=re;G>=0;G--){let X=f();X.dy=-(re-G+ve)*g-g*.3,c[G][j]=X}}}function J(){for(let j=0;j<8;j++)for(let re=0;re<7;re++)if(c[j][re]&&c[j][re].t==="goat")return[j,re];return[0,0]}function Y(j,re){if(r||a)return;let ve=Math.floor(j/g),G=Math.floor(re/g),X=D(G,ve);if(!(!X||X.dy)){if(X.t==="goat"){he.goat(),u=.3;return}if(X.t==="bomb"){let ue=[];for(let se=-1;se<=1;se++)for(let Se=-1;Se<=1;Se++)D(G+se,ve+Se)&&ue.push([G+se,ve+Se]);U(ue),Ve(120,.3,"sawtooth",.12,0,.4),as(.3,.12,200,0,null,.6),u=.25,Ht(1)}else{let ue=T(G,ve);if(ue.length<2){Ve(160,.08,"square",.05),X.dy=-4;return}U(ue),Ve(420+Math.min(ue.length,10)*45,.12,"triangle",.1),ue.length>=5&&(c[G][ve]={t:"bomb",dy:0,v:0},h=h.filter(se=>!(se.r===G&&se.c===ve)),Ve(880,.15,"sine",.08,.08))}s--,P.textContent=s,O(),r=!0}}_.addEventListener("pointerdown",j=>{j.preventDefault();let re=_.getBoundingClientRect();Y((j.clientX-re.left)*m/re.width,(j.clientY-re.top)*(p+g*.5)/re.height-g*.5)});function ee(j,re,ve,G=1){let X=g*.92*G,ue=(g-X)/2;A.save(),A.translate(j+ue,re+ue);let se,Se,Ne;ve==="goat"?(se="#fffaf0",Se="#d9c9a8",Ne="\u{1F410}"):ve==="bomb"?(se="#6c757d",Se="#343a40",Ne="\u{1F4A3}"):(se=ml[ve].a,Se=ml[ve].b,Ne=ml[ve].e);let Be=A.createLinearGradient(0,0,0,X);Be.addColorStop(0,se),Be.addColorStop(1,Se),A.fillStyle="rgba(0,0,0,.18)",A.beginPath(),A.roundRect(0,X*.06,X,X,X*.22),A.fill(),A.fillStyle=Be,A.beginPath(),A.roundRect(0,0,X,X,X*.22),A.fill(),A.fillStyle="rgba(255,255,255,.35)",A.beginPath(),A.roundRect(X*.1,X*.07,X*.8,X*.25,X*.12),A.fill(),A.font=`${Math.round(X*.6)}px sans-serif`,A.textAlign="center",A.textBaseline="middle",A.fillText(Ne,X/2,X*.55),A.restore()}let V=performance.now();function ce(j){if(!Wr.classList.contains("on")||!S.contains(_))return;let re=Math.min(.05,(j-V)/1e3);V=j,A.clearRect(0,0,m,p+g*.5),A.save(),u>0&&(u-=re,A.translate((Math.random()-.5)*6,0)),A.translate(0,g*.5),A.fillStyle="#2b3a55",A.beginPath(),A.roundRect(-2,-2,m+4,p+4,14),A.fill(),A.fillStyle="#3d5a80",A.globalAlpha=.55,A.beginPath(),A.roundRect(0,7*g,m,g,10),A.fill(),A.globalAlpha=1,A.font=`${g*.36}px sans-serif`,A.textAlign="center",A.fillText("\u{1F3C1}",m-g*.3,(8-.5)*g+g*.13);let ve=!1;for(let X=0;X<8;X++)for(let ue=0;ue<7;ue++){let se=c[X][ue];if(!se)continue;se.dy<0&&(se.v+=2600*re,se.dy=Math.min(0,se.dy+se.v*re),ve=!0,se.dy===0&&(se.v=0));let Se=se.t==="goat"?Math.sin(j/160)*.05:0;A.save(),A.translate((ue+.5)*g,(X+.5)*g+se.dy),A.rotate(Se),ee(-g/2,-g/2,se.t),A.restore()}for(let X of h)X.a+=re*5,X.a<1&&ee(X.c*g,X.r*g,X.t,1+X.a*.4);h=h.filter(X=>X.a<1);for(let X of l)X.l-=re,X.vy+=900*re,X.x+=X.vx*re,X.y+=X.vy*re,A.globalAlpha=Math.max(0,X.l/.6),A.fillStyle=X.col,A.fillRect(X.x-4,X.y-4,8,8);A.globalAlpha=1,l=l.filter(X=>X.l>0);let[G]=J();if(A.restore(),A.fillStyle="#5a3d1e",A.font=`800 ${g*.34}px 'Baloo 2',sans-serif`,A.textAlign="left",A.fillText(`\u{1F410} ${7-G} ${C("s\u0131ra kald\u0131","rows to go")}`,4,g*.36),r&&!ve){r=!1;let[X]=J();X===7?ie(!0):s<=0?ie(!1):b()||(k(),mt(C("Kar\u0131\u015Ft\u0131r\u0131ld\u0131!","Shuffled!")))}o&&(A.fillStyle="rgba(20,30,50,.6)",A.fillRect(0,0,m,p+g*.5),A.fillStyle="#fff",A.textAlign="center",A.font=`800 ${g*.6}px 'Baloo 2',sans-serif`,A.fillText(o,m/2,(p+g*.5)/2)),requestAnimationFrame(ce)}requestAnimationFrame(ce),window.__km&&(window.__km.mg={grid:c,C:7,R:8,cell:g,cv:_,busy:()=>r,moves:()=>s});function ie(j){a||(a=!0,o=j?C("Yakaland\u0131! \u{1F410}","Caught! \u{1F410}"):C("Ka\xE7t\u0131! \u{1F4A8}","Escaped! \u{1F4A8}"),j?(he.coin(),Ve(660,.12,"triangle",.1,.1),Ve(880,.2,"triangle",.1,.22),Ht(2),yn(40)):(he.goat(),Ht(1)),setTimeout(()=>{if(ti(),j){x.goat=null;let re=30+s*4;Xi(re),v.c.goat++,v.st.goats++,v.sat=Math.min(100,v.sat+3),mt(C(`Ke\xE7i yakaland\u0131! +${re} \u{1FA99}`,`Goat caught! +${re} \u{1FA99}`))}else Mf(),mt(C("Ke\xE7i markete ka\xE7t\u0131! Dokun ve yakala!","The goat ran into the store! Tap to catch it!"));ei()},1100))}},()=>{xi=!1,a||(a=!0,Mf())})}function xg(i,e,t){let n=i.querySelector("canvas"),s=Math.min(2,devicePixelRatio||1);n.width=e*s,n.height=t*s;let r=n.getContext("2d");return r.scale(s,s),[n,r]}function _g(){return innerWidth>innerHeight?[Math.min(440,innerWidth-300),Math.min(250,innerHeight-120)]:[Math.min(400,innerWidth*.86),Math.min(320,innerHeight*.42)]}function vg(){let i=Math.min(zi.length,2+v.up.variety),e=zi.slice(0,i);for(;e.length<3;)e.push(zi[e.length]);return e}function Mg(i,e,t,n){i.fillStyle="rgba(20,30,50,.62)",i.fillRect(0,0,e,t),i.fillStyle="#fff",i.textAlign="center",i.textBaseline="middle",i.font=`800 ${Math.min(40,e/9)}px 'Baloo 2',sans-serif`,i.fillText(n,e/2,t/2)}function bg(){let[i,e]=_g(),t=20,n=vg(),s=["\u{1F9F8}","\u{1F438}","\u{1F9E6}"],r=t,a=3,o=0,c=0,l=0,h=[],u=.6,f=i*.38,d=!1,y=null,g=0,m="",p=[];xi=!0;let M=`<div class="rib y">\u26A1 ${C("Turbo Kasa!","Turbo Checkout!")}</div><div class="mgw"><div class="mgi"><div class="mgc"><b id="sT">${t}</b><span>${C("sn","s")}</span></div>
 <p>${C("\xDCr\xFCn <b>ye\u015Fil okuyucuya</b> gelince ekrana dokun! Oyuncaklar\u0131 (\u{1F9F8}\u{1F438}\u{1F9E6}) <b>okutma</b>.","Tap when a product is in the <b>green scanner</b>! <b>Don't</b> scan toys (\u{1F9F8}\u{1F438}\u{1F9E6}).")}</p><p class="mgs" id="sL">\u2764\uFE0F\u2764\uFE0F\u2764\uFE0F</p><button class="btn r" id="sQ">${C("Bitir","Stop")}</button></div><canvas style="width:${i}px;height:${e}px;touch-action:none"></canvas></div>`;$t(M,S=>{let[_,R]=xg(S,i,e),A=i*.66,P=Math.max(56,i*.15),D=e*.58,T=S.querySelector("#sT"),b=S.querySelector("#sL");S.querySelector("#sQ").onclick=()=>{he.click(),Y()};let k=(ee,V,ce)=>{for(let ie=0;ie<8;ie++)p.push({x:ee,y:V,vx:(Math.random()-.5)*300,vy:-Math.random()*260,l:.5,c:ce})};function F(){if(d)return;let ee=-1,V=1e9;if(h.forEach((ie,j)=>{let re=Math.abs(ie.x-A);re<P/2+14&&re<V&&(V=re,ee=j)}),ee<0){c=0,g=.25,m="#e0392a",Ve(170,.1,"square",.06);return}let ce=h.splice(ee,1)[0];ce.bad?(a--,c=0,g=.35,m="#e0392a",Ve(140,.25,"sawtooth",.08),Ht(1),b.textContent="\u2764\uFE0F".repeat(Math.max(0,a))+"\u{1F5A4}".repeat(3-Math.max(0,a)),a<=0&&Y()):(o++,c++,l=Math.max(l,c),g=.2,m="#3fbf3a",Ve(1500+Math.min(c,10)*60,.06,"square",.05),k(ce.x,D-22,"#7be05a"))}_.addEventListener("pointerdown",ee=>{ee.preventDefault(),F()});let U=performance.now(),O=.2;function J(ee){if(!Wr.classList.contains("on")||!S.contains(_))return;let V=Math.min(.05,(ee-U)/1e3);if(U=ee,!d){if(r-=V,T.textContent=Math.max(0,Math.ceil(r)),r<=0&&Y(),f+=V*i*.012,u=Math.max(.34,u-V*.012),(O-=V)<=0){O=u*(.7+Math.random()*.6);let j=Math.random()<.17;h.push({x:-30,e:j?s[Math.random()*3|0]:n[Math.random()*n.length|0].e,bad:j})}for(let j of h)j.x+=f*V;h.filter(j=>j.x>i+30).some(j=>!j.bad)&&(c=0),h=h.filter(j=>j.x<=i+30)}R.clearRect(0,0,i,e),R.fillStyle="#2b3a55",R.beginPath(),R.roundRect(0,0,i,e,14),R.fill(),R.fillStyle="#1d2433",R.fillRect(0,D-4,i,40),R.strokeStyle="#3a4458",R.lineWidth=3;let ce=ee/1e3*f%26;for(let ie=-1;ie<i/26+1;ie++)R.beginPath(),R.moveTo(ie*26+ce,D),R.lineTo(ie*26+ce-8,D+32),R.stroke();R.fillStyle=g>0?m:"rgba(63,191,58,.35)",R.globalAlpha=g>0?.6:1,R.fillRect(A-P/2,D-70,P,106),R.globalAlpha=1,R.strokeStyle="#7be05a",R.lineWidth=3,R.strokeRect(A-P/2,D-70,P,106),R.strokeStyle="#ff4d4d",R.lineWidth=2,R.beginPath(),R.moveTo(A,D-66),R.lineTo(A,D+32),R.stroke(),g>0&&(g-=V),R.textAlign="center",R.textBaseline="middle",R.fillStyle="#000",R.font=`${Math.round(Math.min(44,e*.17))}px sans-serif`;for(let ie of h)R.fillText(ie.e,ie.x,D-20);for(let ie of p)ie.l-=V,ie.vy+=900*V,ie.x+=ie.vx*V,ie.y+=ie.vy*V,R.globalAlpha=Math.max(0,ie.l/.5),R.fillStyle=ie.c,R.fillRect(ie.x-3,ie.y-3,6,6);R.globalAlpha=1,p=p.filter(ie=>ie.l>0),R.fillStyle="#fff",R.font=`800 ${Math.round(e*.1)}px 'Baloo 2',sans-serif`,R.textAlign="left",R.fillText("\u{1F9FE} "+o,12,e*.12),c>=3&&(R.textAlign="right",R.fillStyle="#ffcf2e",R.fillText("\u{1F525}x"+c,i-12,e*.12)),y&&Mg(R,i,e,y),requestAnimationFrame(J)}requestAnimationFrame(J),window.__km&&(window.__km.mg={tap:F,items:()=>h,zx:A,zw:P,sc:()=>o});function Y(){if(d)return;d=!0;let ee=o>=8;y=ee?C(`S\xFCper! ${o} \xFCr\xFCn \u{1F9FE}`,`Great! ${o} items \u{1F9FE}`):C(`${o} \xFCr\xFCn okuttun`,`${o} items scanned`),ee?(he.coin(),Ht(2),yn(30)):he.err(),setTimeout(()=>{ti();let V=o*2+l+v.lvl,ce=Math.min(25,8+Math.round(o*.6));o>0&&Xi(V),x.turboT=o>0?ce:0,v.st.mg=(v.st.mg||0)+1,mt(o>0?C(`+${V} \u{1FA99} \xB7 \u26A1 Kasa ${ce} sn turbo!`,`+${V} \u{1FA99} \xB7 \u26A1 ${ce}s turbo checkout!`):C("Bir dahaki sefere!","Next time!")),ei()},1200)}},()=>{xi=!1,d=!0})}function Sg(){let[i,e]=_g(),t=25,n=vg().sort(()=>Math.random()-.5).slice(0,3),s=t,r=3,a=0,o=!1,c=null,l=null,h=[],u=e*.22,f=[],d=[0,0,0];xi=!0;let y=`<div class="rib g">\u{1F4E6} ${C("Raflar\u0131 Diz!","Stock the Shelves!")}</div><div class="mgw"><div class="mgi"><div class="mgc"><b id="oT">${t}</b><span>${C("sn","s")}</span></div>
 <p>${C("D\xFC\u015Fen \xFCr\xFCn hangi rafa aitse <b>o rafa dokun</b>! Yere d\xFC\u015Ferse k\u0131r\u0131l\u0131r.","Tap the <b>matching shelf</b> for the falling item! Don't let it drop.")}</p><p class="mgs" id="oL">\u2764\uFE0F\u2764\uFE0F\u2764\uFE0F</p><button class="btn r" id="oQ">${C("Bitir","Stop")}</button></div><canvas style="width:${i}px;height:${e}px;touch-action:none"></canvas></div>`;$t(y,g=>{let[m,p]=xg(g,i,e),M=i/3,S=e*.74,_=g.querySelector("#oT"),R=g.querySelector("#oL");g.querySelector("#oQ").onclick=()=>{he.click(),k()};let A=()=>{let F=Math.random()*3|0;l={k:F,e:n[F].e,x:i/2,y:-20}};A();let P=()=>{r--,Ht(1),Ve(140,.25,"sawtooth",.08),R.textContent="\u2764\uFE0F".repeat(Math.max(0,r))+"\u{1F5A4}".repeat(3-Math.max(0,r)),r<=0&&k()};function D(F){if(o||!l)return;let U=Math.max(0,Math.min(2,Math.floor(F/M))),O=U===l.k;if(h.push({e:l.e,x:l.x,y:l.y,tx:(U+.5)*M,ty:S+10,a:0,ok:O}),d[U]=O?.3:-.3,O){a++,Ve(700+Math.min(a,12)*40,.08,"triangle",.08);for(let J=0;J<8;J++)f.push({x:(U+.5)*M,y:S,vx:(Math.random()-.5)*260,vy:-Math.random()*240,l:.5})}else P();u+=e*.012,A()}m.addEventListener("pointerdown",F=>{F.preventDefault();let U=m.getBoundingClientRect();D((F.clientX-U.left)*i/U.width)});let T=performance.now();function b(F){if(!Wr.classList.contains("on")||!g.contains(m))return;let U=Math.min(.05,(F-T)/1e3);T=F,o||(s-=U,_.textContent=Math.max(0,Math.ceil(s)),s<=0&&k(),l&&(l.y+=u*U,l.x=i/2+Math.sin(F/300)*i*.06,l.y>S-10&&(h.push({e:"\u{1F4A5}",x:l.x,y:S-10,tx:l.x,ty:S-10,a:0,ok:!1}),P(),A()))),p.clearRect(0,0,i,e),p.fillStyle="#2b3a55",p.beginPath(),p.roundRect(0,0,i,e,14),p.fill();for(let O=0;O<3;O++){let J=n[O],Y=J.col||"#59657a";p.fillStyle=d[O]>0?"#3fbf3a":d[O]<0?"#e0392a":Y,p.globalAlpha=d[O]?.85:.9,p.beginPath(),p.roundRect(O*M+5,S,M-10,e-S-5,10),p.fill(),p.globalAlpha=1,d[O]&&(d[O]+=d[O]>0?-U:U,Math.abs(d[O])<.02&&(d[O]=0)),p.fillStyle="rgba(255,255,255,.18)",p.fillRect(O*M+5,S-3,M-10,4),p.textAlign="center",p.textBaseline="middle",p.fillStyle="#000",p.font=`${Math.round((e-S)*.55)}px sans-serif`,p.fillText(J.e,(O+.5)*M,S+(e-S)/2),O&&(p.fillStyle="rgba(255,255,255,.08)",p.fillRect(O*M-1,0,2,S))}p.fillStyle="#000",p.font=`${Math.round(e*.15)}px sans-serif`,l&&p.fillText(l.e,l.x,l.y);for(let O of h){O.a+=U*5;let J=Math.min(1,O.a);p.globalAlpha=1-Math.max(0,O.a-1),p.fillText(O.e,O.x+(O.tx-O.x)*J,O.y+(O.ty-O.y)*J),p.globalAlpha=1}h=h.filter(O=>O.a<1.6);for(let O of f)O.l-=U,O.vy+=900*U,O.x+=O.vx*U,O.y+=O.vy*U,p.globalAlpha=Math.max(0,O.l/.5),p.fillStyle="#ffcf2e",p.fillRect(O.x-3,O.y-3,6,6);p.globalAlpha=1,f=f.filter(O=>O.l>0),p.fillStyle="#fff",p.font=`800 ${Math.round(e*.08)}px 'Baloo 2',sans-serif`,p.textAlign="left",p.fillText("\u{1F4E6} "+a,10,e*.08),c&&Mg(p,i,e,c),requestAnimationFrame(b)}requestAnimationFrame(b),window.__km&&(window.__km.mg={tap:D,cur:()=>l,lw:M,sc:()=>a});function k(){if(o)return;o=!0;let F=a>=10;c=F?C(`Harika! ${a} \xFCr\xFCn \u{1F4E6}`,`Awesome! ${a} items \u{1F4E6}`):C(`${a} \xFCr\xFCn dizdin`,`${a} items stocked`),F?(he.coin(),Ht(2),yn(30)):he.err(),setTimeout(()=>{ti();let U=a*2+v.lvl,O=Vi(v.up.cap),J=0;for(let Y=0;Y<a;Y++){let ee=x.shelves.filter(V=>V.dept.id===n[Y%3].id&&V.stock<O).sort((V,ce)=>V.stock-ce.stock)[0];ee&&(ee.stock++,J++)}a>0&&Xi(U),v.st.mg=(v.st.mg||0)+1,mt(a>0?J?C(`+${U} \u{1FA99} \xB7 ${J} \xFCr\xFCn raflara dizildi!`,`+${U} \u{1FA99} \xB7 ${J} items shelved!`):`+${U} \u{1FA99}`:C("Bir dahaki sefere!","Next time!")),ei()},1200)}},()=>{xi=!1,o=!0})}function Cl(i){if(x.mgOff||x.chaos||xi)return;x.mgOff={k:i,t:12};let e=ye("mgA");e.textContent=i==="scan"?C("\u26A1 Turbo Kasa!","\u26A1 Turbo Checkout!"):C("\u{1F4E6} H\u0131zl\u0131 Diz!","\u{1F4E6} Quick Stock!"),e.hidden=!1,he.event()}function qb(i){x.turboT>0&&(x.turboT-=i);let e=ye("mgA");if(x.mgOff){((x.mgOff.t-=i)<=0||x.chaos)&&(x.mgOff=null,e.hidden=!0,x.mgCd=30);return}if(!((x.mgCd=(x.mgCd??25)-i)>0||x.chaos||xi||v.tut<3)){if(v.lvl>=3&&x.queue.length>=4){Cl("scan");return}v.lvl>=4&&x.shelves.some(t=>t.stock===0)&&Math.random()<i*.15&&Cl("sort")}}function Mf(){x.goat=Bl({role:"goat",x:x.door.c+.5,y:x.door.r+.5,sp:2.3,t:0}),x.goatT=0}function Yb(i){let e=x.goat;if(e.t+=i,Gr(e,i)){let t=eo(0,x.W-1),n=eo(0,x.H-1);yi(t,n)||kt(e,t,n)}if((x.goatT-=i)<=0){x.goatT=vt(3,6),he.goat(),Math.random()<.6&&cs(e.x,e.y);for(let t of x.shelves)if(Math.abs(t.acc.c+.5-e.x)+Math.abs(t.acc.r+.5-e.y)<1.2&&t.stock>0){t.stock--;break}}}function Tg(i){x.goat&&(jt(x.goat.x,x.goat.y,"+20","#b9770f",!0),Xi(20),v.c.goat++,v.st.goats++,v.c.event++,v.st.events++,v.sat+=3,x.goat=null,he.coin(),mt(C("Ke\xE7i yakaland\u0131! \u{1F410}","Goat caught! \u{1F410}")))}function Il(i){let[e,t]=i,n=0;return["serve","earn","restock","clean","event","upgrade"].includes(e)?n=v.c[e]-v.lb[e]:e==="hire"?n=Object.values(v.emp).filter(s=>s>0).length:e==="dept"?n=2+v.up.variety:e==="size"?n=v.up.size:e==="sat"&&(n=Math.round(v.sat)),[Math.min(n,t),t]}function Eg(){if(v.lvl<=Yu.length)return Yu[v.lvl-1];let i=v.lvl-Yu.length;return[["serve",100+i*30],["earn",3e3+i*1200]]}function Kb(i){let[e]=i,[t,n]=Il(i),s={serve:[`${n} m\xFC\u015Fteriye hizmet et`,`Serve ${n} customers`],earn:[`${Jt(n)} jeton kazan`,`Earn ${Jt(n)} coins`],restock:[`${n} kez raf doldur`,`Restock ${n} times`],clean:[`${n} pislik/araba temizle`,`Clean ${n} messes/carts`],event:[`${n} kaos olay\u0131n\u0131 \xE7\xF6z`,`Resolve ${n} chaos events`],upgrade:[`${n} y\xFCkseltme al`,`Buy ${n} upgrades`],hire:[`${n} \xE7al\u0131\u015Fan i\u015Fe al`,`Hire ${n} staff`],dept:[`${n} reyon a\xE7`,`Open ${n} departments`],size:[`Marketi b\xFCy\xFCt (${n}. seviye)`,`Expand store (lv ${n})`],sat:[`Memnuniyet %${n} olsun`,`Reach ${n}% satisfaction`]}[e];return`${C(...s)} (${e==="earn"?Jt(t):t}/${e==="earn"?Jt(n):n})`}function Zb(){Eg().every(e=>{let[t,n]=Il(e);return t>=n})&&Xg()}var Gm=0;function wg(i){let e=i/1e3,t=Math.min(.05,e-(Gm||e));if(Gm=e,Qn&&!Fn&&x)for(let n=0;n<(window.__ff||1)&&!Fn;n++)iS(t);x&&Qn&&(Sb(t),Fn||cS(t)),YM(t),x&&KM(),requestAnimationFrame(wg)}var Vf=5;function Ag(){let i=[...new Map(x.shelves.map(o=>[o.dept.id,o.dept])).values()];if(!i.length)return;let e=Math.min(i.length,1+Math.floor(Math.random()*Math.min(3,i.length))),n=i.sort(()=>Math.random()-.5).slice(0,e).map(o=>({d:o,n:1+Math.floor(Math.random()*(v.lvl>=12?3:2)),h:0})),s=n.reduce((o,c)=>o+c.n,0),a=Math.round(35+s*10)+(sg().time||0);x.ord={it:n,T:a,t:a,val:Math.round(n.reduce((o,c)=>o+c.n*c.d.p,0)*1.6+v.lvl)},x.ordH="",[0,.18,.5,.68].forEach(o=>Ve(1320,.12,"sine",.07,o)),mt(C("\u{1F4F1} Yeni sipari\u015F geldi!","\u{1F4F1} New order!")),Gi("ord","\u{1F6F5}","Sipari\u015F geldi! Listedeki \xFCr\xFCnlerin raf\u0131na git, po\u015Fete topla. Hepsi tamam olunca kuryeye g\xF6t\xFCr. H\u0131zl\u0131 olursan bah\u015Fi\u015F!","Order in! Walk to the shelves on the list to pack items, then take the bag to the courier. Be quick for a tip!")}function ao(){return x.ord&&x.ord.it.every(i=>i.h>=i.n)}function Vm(i){if(!x.ord)return 0;let e=x.ord.it.find(n=>n.d.id===i.dept.id&&n.h<n.n);if(!e||i.stock<=0)return 0;let t=Math.min(e.n-e.h,i.stock);return i.stock-=t,e.h+=t,he.box(),jt(i.c+.5,i.r+.5,"\u{1F6CD}\uFE0F +"+t+" "+i.dept.e,"#7a2ea0"),ao()&&(he.happy(),mt(C("Sipari\u015F haz\u0131r! Kuryeye g\xF6t\xFCr \u{1F6F5}","Order ready! Take it to the courier \u{1F6F5}"))),t}function Rg(){let i=x.player;!x.ord||!ao()||(i.task={k:"ord"},i.work=0,kt(i,x.door.c,x.door.r)||kt(i,x.serve.c,x.serve.r))}function Jb(){let i=x.ord,e=sg(),t=Math.round(i.val*.6*i.t/i.T*(1+(e.tip||0)));Xi(i.val+t),v.st.ord=(v.st.ord||0)+1,e.sat&&(v.sat=Math.min(100,v.sat+e.sat)),x.courO&&(x.courO.t=0),setTimeout(gb,1200),x.ord=null,x.ordT=vt(40,70),x.ordH="",he.coin(),yn(24),Ht(1);let n=ye("ord").getBoundingClientRect();kl(n.left+n.width/2,n.top+20,6),mt(t>0?C(`Teslim edildi! +${i.val} \u{1FA99}  Bah\u015Fi\u015F +${t} \u{1F381}`,`Delivered! +${i.val} \u{1FA99}  Tip +${t} \u{1F381}`):C(`Teslim edildi! +${i.val} \u{1FA99}`,`Delivered! +${i.val} \u{1FA99}`))}function jb(i){if(!(v.lvl<Vf||v.tut<3)){if(!x.ord){if(x.chaos)return;(x.ordT=(x.ordT??20)-i)<=0&&Ag();return}(x.ord.t-=i)<=0&&(x.ord=null,x.ordT=vt(50,80),x.ordH="",v.sat-=4,he.angry(),mt(C("Kurye bekleyemedi, sipari\u015F iptal \u{1F61E}","Courier left, order cancelled \u{1F61E}")))}}function Qb(){let i=ye("ord");if(!x||!x.ord){i.hidden||(i.hidden=!0,i.innerHTML="");return}i.hidden=!1;let e=ye("goal").getBoundingClientRect();i.style.top=(e.height?e.bottom+8:56)+"px";let t=x.ord,n=ao(),s=Math.max(0,Math.ceil(t.t)),r=`<div class="oh">\u{1F6F5} ${C("Sipari\u015F","Order")}<b class="${s<=10?"late":""}">${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</b></div><div class="obar"><i style="width:${(t.t/t.T*100).toFixed(0)}%"></i></div><div class="oit">${t.it.map(a=>`<span class="${a.h>=a.n?"ok":""}">${a.d.e} ${a.h}/${a.n}</span>`).join("")}</div>`+(n?`<button class="og">${C("Kuryeye g\xF6t\xFCr","Deliver")} \u279C</button>`:"");if(r!==x.ordH){x.ordH=r,i.innerHTML=r;let a=i.querySelector(".og");a&&(a.onclick=o=>{o.stopPropagation(),he.click(),Rg()})}}var Cg=7,Ig=[{e:"\u{1F4E6}",n:30,c:45,tr:"K\xFC\xE7\xFCk koli",en:"Small load"},{e:"\u{1F5C3}\uFE0F",n:80,c:110,tr:"Orta y\xFCk",en:"Medium load"},{e:"\u{1F69B}",n:180,c:230,tr:"B\xFCy\xFCk y\xFCk",en:"Big load"}],Pg=60,Lg=15,Dg=1.6,Vr=()=>v.dep!=null;function kg(i){if(!Vr())return i;let e=Math.min(i,v.dep);return v.dep-=e,e}function eS(){let i=new Ze;Ie(1.25,.62,.62,"#f4f1ea",-.2,.5,0,i),Ie(1.26,.12,.63,"#e0392a",-.2,.62,0,i),Ie(.46,.5,.6,"#ff8a1c",.66,.42,0,i),Ie(.08,.22,.5,"#9fd8ff",.9,.52,0,i);for(let e of[-.6,.1,.66])for(let t of[.29,-.29])Ie(.24,.24,.08,"#26262c",e,.13,t,i);return i.scale.setScalar(1.25),i}function tS(){let i=v.trk,e=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib">\u{1F69A} ${C("Toptanc\u0131","Wholesaler")}</div><p class="note" style="margin-top:0">${C(`Depoda <b>${v.dep}</b> \xFCr\xFCn var.`,`<b>${v.dep}</b> items in stock room.`)}${i?" \xB7 "+C(`\u{1F69A} Kamyon yolda (${Math.ceil(i.t)} sn)`,`\u{1F69A} Truck on the way (${Math.ceil(i.t)}s)`):""}</p><div class="cards">`+Ig.map((t,n)=>{let s=Math.round(t.c*Dg);return`<div class="cd"><div class="ic">${t.e}</div><b>${C(t.tr,t.en)}</b><small>${t.n} ${C("\xFCr\xFCn","items")}</small><div class="sbr"><button class="buy tb" data-t="${n}" data-f="0" ${i||v.coins<t.c?"disabled":""}>${t.c} \u{1FA99}<small>\u{1F422} ${Pg} ${C("sn","s")}</small></button><button class="buy tb" data-t="${n}" data-f="1" ${i||v.coins<s?"disabled":""} style="background:linear-gradient(#ffb02e,#f07a12);box-shadow:0 3px 0 #a84f00">${s} \u{1FA99}<small>\u26A1 ${Lg} ${C("sn","s")}</small></button></div></div>`}).join("")+`</div><p class="note">${C("\u{1F422} Ekonomik: ucuz ama yava\u015F. \u26A1 H\u0131zl\u0131: pahal\u0131 ama hemen gelir.","\u{1F422} Economy: cheap but slow. \u26A1 Express: pricey but fast.")}</p>`;$t(e,t=>t.querySelectorAll("[data-t]").forEach(n=>n.addEventListener("click",()=>{Ng(+n.dataset.t,n.dataset.f==="1"),ti()})))}function Ng(i,e){let t=Ig[i],n=e?Math.round(t.c*Dg):t.c;if(v.trk||v.coins<n)return;v.coins-=n;let s=e?Lg:Pg;v.trk={n:t.n,t:s,T:s},v.st.trk=(v.st.trk||0)+1,he.coin(),mt(C(`\u{1F69A} Sipari\u015F verildi! ${s} sn i\xE7inde gelir`,`\u{1F69A} Ordered! Arrives in ${s}s`)),Ct()}function nS(i){v.lvl>=Cg&&!Vr()&&(v.dep=60),Vr()&&v.dep<20&&!v.trk&&Gi("depL","\u{1F69A}","Depo azal\u0131yor! \u{1F69A} Toptanc\u0131dan yeni mal sipari\u015F et, yoksa raflar bo\u015F kal\u0131r.","Stock room running low! Order more from the \u{1F69A} Wholesaler.");let e=v.trk,t=x.stor.c+.6,n=x.H+2.85;if(!e&&x.trkO&&x.trkO.ph!=="leave"&&(x.trkO=null),x.trkO){let s=x.trkO;s.m.parent!==We&&We.add(s.m),s.ph==="leave"&&(s.m.position.x+=i*4,s.m.position.x>x.W+14&&(We.remove(s.m),x.trkO=null))}if(e){if(e.t-=i,e.t<6&&!x.trkO){let s=eS();s.position.set(-16,0,n),We.add(s),x.trkO={m:s,ph:"in"}}if(x.trkO&&x.trkO.ph==="in"){let s=Math.max(0,Math.min(1,1-e.t/6)),r=1-Math.pow(1-s,2.2);x.trkO.m.position.set(-16+(t+16)*r,0,n)}if(e.t<=0){v.dep+=e.n,v.trk=null,x.trkO&&(x.trkO.ph="leave"),he.box(),setTimeout(()=>he.stock(),180),Ht(1);for(let s=0;s<5;s++)jt(x.stor.c+.5+vt(-.3,.3),x.stor.r+.3,"\u{1F4E6}","#8a5a2b");mt(C(`\u{1F69A} Toptanc\u0131 geldi! +${e.n} \xFCr\xFCn depoda`,`\u{1F69A} Delivery! +${e.n} items in stock`)),Ct(),setTimeout(()=>Cl("sort"),1500)}}}function iS(i){v.st.play+=i,v.sat=Math.max(0,Math.min(100,v.sat));let e=df(v.up.cust),t=x.cust.filter(n=>n.state!=="leave").length;if((x.spawnT-=i)<=0){let n=7.5/(1+.22*v.up.cust)*(1.35-v.sat/100*.6);x.spawnT=x.rushT>0?.9:Math.max(1.6,n)*vt(.7,1.3),t<e+(x.rushT>0?4:0)&&(v.tut>=1||t<1)&&_f()}x.rushT>0&&(x.rushT-=i);for(let n of x.cust)if(n.state!=="queue")Db(n,i);else{n.say&&(n.sayT-=i)<=0&&(n.say=null);let s=(x.emps.some(r=>r.role==="assistant")?.8:1)*pg()*(x.emps.some(r=>r.role==="cashier"&&gt(r,"guler"))?.85:1);n.pat-=i*n.pm*s*(n.type==="angry"?1.2:1)*Tl(),n.pat<=0&&Hf(n,!0)}kb(i),x.cust=x.cust.filter(n=>!n.dead),Ub(i);for(let n of x.emps)Ob(n,i);x.goat&&Yb(i);for(let n of x.fx)n.a+=i;if(x.fx=x.fx.filter(n=>n.a<1.2),x.cmbT>0&&(x.cmbT-=i)<=0&&(x.cmb=0),Xb(i),jb(i),nS(i),qb(i),xb(i),x.ring&&(x.ring.t-=i)<=0&&(x.ring=null),v.lvl>=3&&v.tut>=3&&(x.evT-=i)<=0){x.evT=vt(45,80),gg();return}(x.lvT-=i)<=0&&(x.lvT=.5,Zb(),ei()),(x.saveT-=i)<=0&&(x.saveT=5,_i())}function _i(){x&&(v.stock=x.shelves.map(i=>i.stock)),(Qn||!v.last)&&(v.last=Date.now()),Ct()}var sS=[{k:"top",lv:Cg,btn:"bTop",ic:"\u{1F69A}",t:["Toptanc\u0131 a\xE7\u0131ld\u0131! Depodaki mal art\u0131k s\u0131n\u0131rl\u0131. Bitince kamyonla sipari\u015F ver: ekonomik ya da h\u0131zl\u0131.","Wholesaler unlocked! Stock room is now limited. Order by truck: economy or express."]},{k:"up",lv:4,btn:"bUp",ic:"\u2B06\uFE0F",t:["Y\xFCkseltmeler a\xE7\u0131ld\u0131! Raf, kasa ve ta\u015F\u0131ma kapasiteni buradan b\xFCy\xFCt.","Upgrades unlocked! Grow shelves, till speed and carrying here."]},{k:"staff",lv:6,btn:"bStaff",ic:"\u{1F465}",t:['\xC7al\u0131\u015Fan alabilirsin! Her aday\u0131n bir art\u0131s\u0131 bir eksisi var: "h\u0131zl\u0131 ama sakar" gibi. Dikkatli se\xE7!','You can hire staff! Each candidate has a plus and a minus, like "fast but clumsy". Choose wisely!']},{k:"prod",lv:8,btn:"bProd",ic:"\u{1F6D2}",t:["Fiyatlar\u0131 ayarlayabilirsin. Pahal\u0131 = daha \xE7ok jeton ama k\u0131zg\u0131n m\xFC\u015Fteri!","You can set prices. Expensive = more coins but angrier customers!"]}];function Ug(){document.documentElement.lang=v.lang;for(let i of sS){let e=v.lvl>=i.lv,t=ye(i.btn);t.hidden=!e,t.classList.toggle("new",e&&!v.seen[i.k]),e&&!v.seen["c_"+i.k]&&Qn&&!Fn&&(v.seen["c_"+i.k]=1,Og(i.ic,C(...i.t)))}}function Hl(i){v.seen[i]||(v.seen[i]=1,Ct(),Ug())}var Wm=0;function Og(i,e){let t=ye("coach");t.querySelector(".ci").textContent=i,t.querySelector(".ct").textContent=e,t.querySelector("button").textContent=C("Anlad\u0131m \u{1F44D}","Got it \u{1F44D}"),t.hidden=!1,t.classList.remove("in"),t.offsetWidth,t.classList.add("in"),clearTimeout(Wm),Wm=setTimeout(()=>t.hidden=!0,9e3)}function Gi(i,e,t,n){v.seen[i]||(v.seen[i]=1,Ct(),Og(e,C(t,n)))}var rS=240;function aS(){let i=v.emp;return(2+v.lvl)*(.25+(i.cashier?.3:0)+(i.stocker?.15:0)+(i.cleaner?.1:0)+(i.assistant?.1:0))*(1+.1*v.up.cust)}function Xm(i){i=Math.round(i);let e=i/60|0,t=i%60;return e?C(`${e} sa ${t} dk`,`${e}h ${t}m`):C(`${t} dk`,`${t} min`)}function Fg(){let i=Date.now(),e=v.last||i;if(v.last=i,Ct(),v.tut<3)return;let t=Math.min(rS,(i-e)/6e4);if(t<2)return;let n=Math.round(t*aS());if(n<1)return;let s=v.emp.cashier>0,r=v.lvl>=6&&!s?C("\u{1F4A1} Kasiyer i\u015Fe al\u0131rsan sen yokken \xE7ok daha fazla kazan\u0131rs\u0131n!","\u{1F4A1} Hire a cashier to earn much more while away!"):C("\u{1F4A1} Seviye atlad\u0131k\xE7a ve \xE7al\u0131\u015Fan ald\u0131k\xE7a bu kazan\xE7 b\xFCy\xFCr.","\u{1F4A1} This grows as you level up and hire staff.");$t(`<div class="rib y">\u{1F319} ${C("Ho\u015F geldin patron!","Welcome back, boss!")}</div><p class="note" style="font-size:17px;font-weight:700">${C(`Sen yokken (${Xm(t)}) marketin \xE7al\u0131\u015Fmaya devam etti:`,`While you were away (${Xm(t)}) your store kept working:`)}</p><div class="rw"><span>${ls}+${Jt(n)}</span></div><p class="note">${r}<br>${C("En fazla 4 saatlik kazan\xE7 birikir.","Up to 4 hours of earnings are stored.")}</p><div class="btns">${window.KaosAds?`<button class="btn y" id="offAd">\u{1F4FA} ${C("2 Kat Topla","Collect 2x")}</button>`:""}<button class="btn g" id="offOk">${C("Topla","Collect")}</button></div>`,a=>{let o=l=>{v.coins+=n*l,v.st.earned+=n*l,Ct(),ti(),he.coin(),yn(25),kl(innerWidth/2,innerHeight/2,7),ei()};a.querySelector("#offOk").onclick=()=>o(1);let c=a.querySelector("#offAd");c&&(c.onclick=()=>Wg(()=>o(2)))})}var Bg=2,Pl=60,bf=0,xl=0,Sf=!1;function Gl(i){jn.shadowMap.enabled=!i,gi.castShadow=!i,Bg=i?1.25:2,Bn.traverse(e=>{e.material&&[].concat(e.material).forEach(t=>t.needsUpdate=!0)}),Nl()}function oS(){Gl(v.gfx==="low")}function cS(i){i<=0||(Pl=Pl*.95+1/i*.05,!(!Sf||v.gfx!=="auto")&&(xl+=i,bf++,xl>=6&&(Sf=!1,bf/xl<28&&jn.shadowMap.enabled&&(Gl(!0),mt(C("Telefonun i\xE7in grafik ayar\u0131 hafifletildi \u2699\uFE0F","Graphics lightened for your phone \u2699\uFE0F"))))))}function lS(){let i=v.st.play||0,e=1+Math.floor(i/180),t=8*60+Math.floor(i%180/180*14*60);return C("G\xFCn","Day")+" "+e+" \xB7 "+String(t/60|0).padStart(2,"0")+":"+String(Math.floor(t%60/10)*10).padStart(2,"0")}function ei(){ye("clk").textContent="\u{1F552} "+lS(),Ug(),v.lvl>=Vf&&!v.seen.cour&&(ye("bUp").classList.add("new"),Qn&&!Fn&&v.seen.c_up&&(v.st.ord||0)>0&&Gi("c_cour","\u{1F6F5}","Kuryeler! \u2B06\uFE0F Y\xFCkselt men\xFCs\xFCndeki \u{1F6F5} Kuryeler ile sipari\u015Fleri getiren kuryeyi se\xE7. Teslimat yapt\u0131k\xE7a yeni kost\xFCmler a\xE7\u0131l\u0131r.","Couriers! Pick your courier from \u2B06\uFE0F Upgrade \u2192 \u{1F6F5} Couriers. More deliveries unlock new costumes.")),v.lvl>=ng&&!v.seen.dec2&&(ye("bUp").classList.add("new"),Qn&&!Fn&&v.seen.c_up&&Gi("c_dec2","\u{1F3A8}","Dekorasyon a\xE7\u0131ld\u0131! \u2B06\uFE0F Y\xFCkselt d\xFC\u011Fmesine bas, en \xFCstteki \u{1F3A8} Dekorasyon ile marketini s\xFCsle. Her s\xFCs m\xFC\u015Fterileri daha sab\u0131rl\u0131 yapar.","Decorating unlocked! Tap \u2B06\uFE0F Upgrade, then \u{1F3A8} Decorate at the top. Each decor makes customers more patient.")),Qb(),ye("topDot").hidden=!(Vr()&&v.dep<20&&!v.trk),ye("coins").textContent=Jt(v.coins),ye("gems").textContent=Jt(v.gems),ye("lvN").textContent=v.lvl;let i=Eg(),e=0,t=0;i.forEach(o=>{let[c,l]=Il(o);e+=l,t+=c}),ye("lvB").style.width=(t/e*100).toFixed(0)+"%";let n=Math.round(v.sat);ye("sat").textContent=n+"%",ye("satE").textContent=n>=75?"\u{1F604}":n>=50?"\u{1F642}":n>=30?"\u{1F610}":"\u{1F620}",ye("goal").innerHTML=`<h4>${C("G\xF6revler","Goals")} \xB7 ${C("Seviye","Level")} ${v.lvl}</h4>`+i.map(o=>{let[c,l]=Il(o);return`<div class="${c>=l?"ok":""}"><i>${c>=l?"\u2713":""}</i><span>${Kb(o)}</span></div>`}).join("");let s=x?x.player.carry:0;ye("carry").hidden=!s,ye("carryN").textContent=s,ye("upDot").hidden=!hf.some(o=>hS(o));let r=ye("hint"),a=[C("Depoya dokun, koli al \u{1F4E6}","Tap storage to grab a box \u{1F4E6}"),C("Bo\u015F rafa dokun, doldur","Tap an empty shelf to restock"),C("Kasaya dokun, m\xFC\u015Fterilere hizmet et","Tap the register to serve customers")];r.hidden=v.tut>=3,v.tut<3&&(r.textContent=a[v.tut]),ye("lUp").textContent=C("Y\xFCkselt","Upgrade"),ye("lStaff").textContent=C("\xC7al\u0131\u015Fan","Staff"),ye("lProd").textContent=C("\xDCr\xFCnler","Products"),ye("lTop").textContent=C("Toptanc\u0131","Wholesale")}function Tf(i,e){return Math.round(i.base*Math.pow(i.mult||1.6,e)/10)*10}function hS(i){let e=v.up[i.id];return e>=i.max||i.req&&v.lvl<i.req[e]?!1:v.coins>=Tf(i,e)}var _l=ye("box"),Wr=ye("mod"),Ll=null;function $t(i,e,t){_l.innerHTML=i,Wr.classList.add("on"),Fn=!0,Ll=t||null,e&&e(_l);let n=_l.querySelector(".x");n&&n.addEventListener("click",()=>{he.click(),ti()})}function ti(){Wr.classList.remove("on"),_l.innerHTML="",Fn=!1;let i=Ll;Ll=null,i&&i(),x&&ei()}function zg(){let i=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib g">\u2B06\uFE0F ${C("Marketini Geli\u015Ftir!","Upgrade Your Store!")}</div><div class="toprow">${v.lvl>=ng?`<button class="btn p${v.seen.dec2?"":" new"}" id="goDec">\u{1F3A8} ${C("Dekorasyon","Decorate")}</button>`:""}${v.lvl>=Vf?`<button class="btn y${v.seen.cour?"":" new"}" id="goCour">\u{1F6F5} ${C("Kuryeler","Couriers")}</button>`:""}</div><div class="cards">`+hf.map(e=>{let t=v.up[e.id],n=t>=e.max,s=n?0:Tf(e,t),r=!n&&e.req&&v.lvl<e.req[t];return`<div class="cd${r?" lock":""}"><div class="ic">${e.ic}</div><b>${Hi(e)}</b><span class="lv">${C("Seviye","Level")} ${t}/${e.max}</span><small>${e.eff(t)}${n?"":" \u2192 <b>"+e.eff(t+1)+"</b>"}</small>
 <button class="buy" data-u="${e.id}" ${n||r||v.coins<s?"disabled":""}>${n?C("Maks","Max"):r?"\u{1F512} "+C("Seviye","Level")+" "+e.req[t]:ls+Jt(s)}</button></div>`}).join("")+`</div><p class="note">${C("Jeton: ","Coins: ")}<b>${Jt(v.coins)}</b></p>`;$t(i,e=>e.querySelectorAll("[data-u]").forEach(t=>t.addEventListener("click",()=>{let n=hf.find(o=>o.id===t.dataset.u),s=v.up[n.id],r=Tf(n,s);if(v.coins<r)return;let a=gf();v.coins-=r,v.up[n.id]++,n.id==="cap"&&gf()!==a&&(Hr(),setTimeout(()=>{yn(50),Ht(2),mt(C("Raflar b\xFCy\xFCd\xFC! Daha \xE7ok \xFCr\xFCn s\u0131\u011F\u0131yor \u{1F389}","Shelves grew! More products fit \u{1F389}"))},300)),v.c.upgrade++,he.level(),n.id==="size"&&(_i(),og(),mt(C("Market b\xFCy\xFCd\xFC! \u{1F3EA}","Store expanded! \u{1F3EA}"))),n.id==="variety"&&(cg(),Hr(),mt(C("Yeni reyon a\xE7\u0131ld\u0131: ","New department: ")+zi[1+v.up.variety].e)),_i(),zg()})))}function io(){let i=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib p">\u{1F465} ${C("\xC7al\u0131\u015Fanlar","Staff")}</div><div class="cards st">`+Fr.map(e=>{let t=v.emp[e.id],n=v.staff[e.id],s=Math.round(e.hire*Math.pow(1.8,t)/10)*10,r=t>=5;return!t||!n?`<div class="cd"><div class="ic">${e.ic}</div><b>${Hi(e)}</b><span class="lv">${C("Bo\u015F kadro","Open position")}</span><small>${C(...e.d)}</small><button class="buy" data-hire="${e.id}">${C("Aday Se\xE7","See Candidates")} \u{1F440}</button></div>`:`<div class="cd"><canvas class="pt" width="200" height="220" data-pt="${e.id}"></canvas><b>${n.n}</b><span class="lv">${e.ic} ${Hi(e)} \xB7 ${C("Sv","Lv")} ${t}/5</span>${uf(n.tr)}
 <div class="moodb" title="${C("Moral","Mood")}"><span>${qm(n.mood)}</span><i><u style="width:${Math.round(n.mood)}%;background:${n.mood>45?"#40c057":n.mood>22?"#fab005":"#fa5252"}"></u></i></div>
 <div class="sbr"><button class="buy" data-up="${e.id}" ${r||v.coins<s?"disabled":""}>${r?C("Maks","Max"):"\u2B06\uFE0F "+ls+Jt(s)}</button><button class="buy y" data-cof="${e.id}" ${v.coins<15||n.mood>95?"disabled":""}>\u2615 ${ls}15</button>${v.lvl>=10?`<button class="buy b" data-rep="${e.id}" aria-label="${C("De\u011Fi\u015Ftir","Replace")}">\u{1F504}</button>`:""}</div></div>`}).join("")+`</div><p class="note">${C("Her \xE7al\u0131\u015Fan\u0131n kendi karakteri var. Moralleri d\xFC\u015F\xFCnce yava\u015Flarlar: oyunda \xFCstlerine dokun ya da kahve \u0131smarla! \u2615","Each worker has a personality. Low mood slows them: tap them in the store or buy coffee! \u2615")}</p>`;$t(i,e=>{e.querySelectorAll("[data-pt]").forEach(t=>{let n=v.staff[t.dataset.pt];n&&ro(n.m,t,{anim:gt(n,"tembel")?"idle":gt(n,"guler")?"emote-yes":"idle",t:.5,yaw:.35})}),e.querySelectorAll("[data-hire]").forEach(t=>t.onclick=()=>{he.click(),Ef(t.dataset.hire,!1)}),e.querySelectorAll("[data-rep]").forEach(t=>t.onclick=()=>{he.click(),Ef(t.dataset.rep,!0)}),e.querySelectorAll("[data-cof]").forEach(t=>t.onclick=()=>{let n=v.staff[t.dataset.cof];if(v.coins<15)return;v.coins-=15,n.mood=Math.min(100,n.mood+40);let s=x.emps.find(r=>r.role===t.dataset.cof);s&&(jt(s.x,s.y,"\u2615\u2764\uFE0F","#e03131"),Dt(s,C("Kahve i\xE7in sa\u011F ol! \u2615","Thanks for the coffee! \u2615"),2)),he.coin(),_i(),ei(),io()}),e.querySelectorAll("[data-up]").forEach(t=>t.onclick=()=>{let n=Fr.find(a=>a.id===t.dataset.up),s=v.emp[n.id],r=Math.round(n.hire*Math.pow(1.8,s)/10)*10;v.coins<r||s>=5||(v.coins-=r,v.emp[n.id]++,he.level(),_i(),ei(),io())})})}function Ef(i,e){let t=Fr.find(a=>a.id===i);v.cand[i]||(v.cand[i]=vm());let n=v.cand[i],s=e?v.staff[i]:null,r=`<div class="rib p">${t.ic} ${Hi(t)} ${C("Adaylar\u0131","Candidates")}</div>${e&&s?`<p class="note">${C("\u015Eu anki","Current")}: <b>${s.n}</b> ${uf(s.tr)}${C("Seviye korunur.","Level is kept.")}</p>`:""}<div class="cards cand">`+n.map((a,o)=>{let c=Mm(i,a,e);return`<div class="cd"><canvas class="pt" width="200" height="220" data-ci="${o}"></canvas><b>${a.n}</b>${uf(a.tr,!0)}<button class="buy" data-take="${o}" ${v.coins<c?"disabled":""}>${C("\u0130\u015Fe Al","Hire")} ${ls}${Jt(c)}</button></div>`}).join("")+`</div>
 <div class="btns cn"><button class="btn" id="cBack">\u2190 ${C("Geri","Back")}</button><button class="btn y" id="cNew" ${v.coins<10?"disabled":""}>\u{1F504} ${C("Yeni Adaylar","New Candidates")}<small>${ls}10</small></button></div>`;$t(r,a=>{a.querySelectorAll("[data-ci]").forEach(o=>{let c=n[+o.dataset.ci];ro(c.m,o,{anim:gt(c,"guler")?"emote-yes":gt(c,"asik")?"emote-no":"idle",t:.45,yaw:.35})}),a.querySelector("#cBack").onclick=()=>{he.click(),io()},a.querySelector("#cNew").onclick=()=>{v.coins<10||(v.coins-=10,v.cand[i]=vm(),he.click(),ei(),Ef(i,e))},a.querySelectorAll("[data-take]").forEach(o=>o.onclick=()=>{let c=n[+o.dataset.take],l=Mm(i,c,e);if(v.coins<l)return;v.coins-=l;let h=x.emps.findIndex(u=>u.role===i);h>=0&&x.emps.splice(h,1),v.emp[i]||(v.emp[i]=1),v.staff[i]={...c,mood:90},v.cand[i]=null,x.emps.push(dg(i)),he.level(),mt(C(`${c.n} i\u015Fe ba\u015Flad\u0131! (${Hi(t)})`,`${c.n} hired! (${Hi(t)})`)),_i(),ei(),io()})})}function Hg(){let i=2+v.up.variety,e=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib">\u{1F6D2} ${C("\xDCr\xFCn Y\xF6netimi","Products")}</div>`+zi.map((t,n)=>{let s=n<i,r=v.price[t.id]==null?1:v.price[t.id],a=s?x.shelves.filter(o=>o.dept===t).reduce((o,c)=>o+c.stock,0):0;return`<div class="row2${s?"":" lock"}"><span style="font-size:30px">${t.e}</span><span style="flex:1">${Hi(t)}<br><small style="font-weight:500;color:#6a5a3a">${s?C(`Stok: ${a} \xB7 Fiyat: ${Math.round(t.p*Ka[r].m)} jeton`,`Stock: ${a} \xB7 Price: ${Math.round(t.p*Ka[r].m)} coins`):C('Kilitli: Y\xFCkseltmelerden "\xDCr\xFCn \xC7e\u015Fidi" al','Locked: buy "Product Variety"')}</small></span>${s?`<span class="seg">${Ka.map((o,c)=>`<button data-d="${t.id}" data-p="${c}" aria-pressed="${c===r}">${Hi(o)}</button>`).join("")}</span>`:"\u{1F512}"}</div>`}).join("")+`<p class="note">${C("Pahal\u0131 fiyat daha \xE7ok kazand\u0131r\u0131r ama m\xFC\u015Fteriler daha \xE7abuk sinirlenir ve \u015Fikayet eder.","Higher prices earn more, but customers get angry faster and complain.")}</p>`;$t(e,t=>t.querySelectorAll("[data-d]").forEach(n=>n.addEventListener("click",()=>{v.price[n.dataset.d]=+n.dataset.p,he.click(),Ct(),Hg()})))}function uS(i,e){if(!i){Fl(ag(),e,{zoom:1.15});return}ro(i.model,e,{anim:"emote-no",t:.35,yaw:.5,zoom:1.08})}function Gg(i){let e=i.who?i.who():null,t=i.say(),n=i.ch(),s=`<div class="rib">\u2B50 ${C(...i.title)} \u2B50</div><div class="ev"><canvas width="300" height="340" id="evc"></canvas><div class="bub">${t}</div></div><div class="btns">`+n.map((r,a)=>`<button class="btn ${r.c}" data-i="${a}">${r.t}<small>${r.s}</small></button>`).join("")+"</div>";$t(s,r=>{uS(e,r.querySelector("#evc")),r.querySelectorAll("[data-i]").forEach(a=>a.addEventListener("click",()=>{he.click();let o=n[+a.dataset.i].f();v.c.event++,v.st.events++,ti(),o&&mt(o)}))})}function Dl(){let i=`<div class="rib b">\u275A\u275A ${C("Duraklat\u0131ld\u0131","Paused")}</div><div class="btns col"><button class="btn g" id="pRes">\u25B6 ${C("Devam Et","Resume")}</button><button class="btn" id="pSet">\u2699\uFE0F ${C("Ayarlar","Settings")}</button><button class="btn y" id="pSkin">\u{1F455} ${C("Kost\xFCmler","Outfits")}</button><button class="btn r" id="pMenu">\u{1F3E0} ${C("Ana Men\xFC","Main Menu")}</button></div>`;$t(i,e=>{e.querySelector("#pRes").onclick=()=>{he.click(),ti()},e.querySelector("#pSet").onclick=()=>{he.click(),Vs(Dl)},e.querySelector("#pSkin").onclick=()=>{he.click(),Wf(Dl)},e.querySelector("#pMenu").onclick=()=>{he.click(),ti(),$g()}})}function Vs(i){let e=(n,s,r)=>`<div class="row2"><span>${r}</span><button class="tg${s?"":" off"}" id="${n}">${s?C("A\xE7\u0131k","On"):C("Kapal\u0131","Off")}</button></div>`,t=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib b">\u2699\uFE0F ${C("Ayarlar","Settings")}</div>${e("sSnd",v.snd,"\u{1F50A} "+C("Ses","Sound"))}${e("sMus",v.mus,"\u{1F3B5} "+C("M\xFCzik","Music"))}${e("sVib",v.vib!==!1,"\u{1F4F3} "+C("Titre\u015Fim","Vibration"))}
 <div class="row2"><span>\u{1F5BC}\uFE0F ${C("Grafik","Graphics")}</span><span class="seg">${[["auto",C("Otomatik","Auto")],["high",C("Y\xFCksek","High")],["low",C("D\xFC\u015F\xFCk","Low")]].map(([n,s])=>`<button data-g="${n}" aria-pressed="${v.gfx===n}">${s}</button>`).join("")}</span></div>
 <div class="row2 tinfo"><span>\u2139\uFE0F ${C("Test bilgisi","Test info")}</span><small>v3.0 \xB7 ${Math.round(Pl)} FPS \xB7 ${jn.shadowMap.enabled?C("Y\xFCksek","High"):C("D\xFC\u015F\xFCk","Low")} \xB7 ${innerWidth}\xD7${innerHeight}</small></div>
 <div class="row2"><span>\u{1F310} ${C("Dil","Language")}</span><span class="seg"><button data-l="tr" aria-pressed="${v.lang==="tr"}">T\xFCrk\xE7e</button><button data-l="en" aria-pressed="${v.lang==="en"}">English</button></span></div>
 <div class="row2"><span>\u{1F5D1}\uFE0F ${C("\u0130lerlemeyi s\u0131f\u0131rla","Reset progress")}</span><button class="tg off" id="sRst">${C("S\u0131f\u0131rla","Reset")}</button></div>`;$t(t,n=>{n.querySelector("#sSnd").onclick=()=>{v.snd=!v.snd,Ct(),he.click(),Vs(i)},n.querySelector("#sMus").onclick=()=>{v.mus=!v.mus,Ct(),he.click(),Vs(i)},n.querySelectorAll("[data-g]").forEach(r=>r.onclick=()=>{v.gfx=r.dataset.g,Ct(),he.click(),v.gfx==="auto"?Gl(!1):oS(),Vs(i)}),n.querySelector("#sVib").onclick=()=>{v.vib=v.vib===!1,Ct(),he.click(),Ht(1),Vs(i)},n.querySelectorAll("[data-l]").forEach(r=>r.onclick=()=>{v.lang=r.dataset.l,Ct(),Xr(),Vs(i)});let s=0;n.querySelector("#sRst").onclick=r=>{if(s++,s===1){r.target.textContent=C("Emin misin?","Sure?");return}localStorage.removeItem(wf),v=Ym(),Ct(),x=null,We&&(Bn.remove(We),We=null);for(let[a,o]of Wi)Bn.remove(o.w||o);Wi.clear(),ti(),$g(),mt(C("S\u0131f\u0131rland\u0131","Reset done"))}},i)}function Wf(i){let e=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib p">\u{1F455} ${C("Karakter Kost\xFCmleri","Outfits")}</div><div class="cards">`+Za.map(t=>{let n=v.skins.includes(t.id),s=v.skin===t.id;return`<div class="cd"><canvas width="160" height="190" data-sk="${t.id}" style="width:80px;height:95px"></canvas><b>${Hi(t)}</b><button class="buy" data-k="${t.id}" ${s||!n&&v.gems<t.g?"disabled":""}>${s?C("Giyildi \u2713","Worn \u2713"):n?C("Giy","Wear"):Af+t.g}</button></div>`}).join("")+`</div><p class="note">${C("Elmas: ","Gems: ")}<b>${v.gems}</b> \xB7 ${C("Elmaslar\u0131 seviye atlayarak ve g\xFCnl\xFCk \xF6d\xFClle kazan\u0131rs\u0131n.","Earn gems by leveling up and daily rewards.")}</p>`;$t(e,t=>{t.querySelectorAll("[data-sk]").forEach(n=>{let s=Za.find(r=>r.id===n.dataset.sk);ro(s.m,n,{anim:"idle",t:.3})}),t.querySelectorAll("[data-k]").forEach(n=>n.onclick=()=>{let s=Za.find(r=>r.id===n.dataset.k);if(!v.skins.includes(s.id)){if(v.gems<s.g)return;v.gems-=s.g,v.skins.push(s.id)}if(v.skin=s.id,he.coin(),Ct(),x){let r=Wi.get(x.player);r&&(Bn.remove(r.w),Wi.delete(x.player)),x.player.model=Nf()}Vl(),Wf(i)})},i)}function Vg(){return v.daily.last!==$m()}function Xf(i){let e=v.daily.last===_m()?v.daily.streak%7:0,t=!Vg(),n=t?(v.daily.streak-1)%7:e,s=`<button class="x" aria-label="Kapat">\u2715</button><div class="rib g">\u{1F381} ${C("G\xFCnl\xFCk \xD6d\xFCl","Daily Reward")}</div><div class="days">`+Sm.map((r,a)=>`<div class="day${a<n||t&&a===n?" done":""}${!t&&a===n?" now":""}">${C("G\xFCn","Day")} ${a+1}${r.c?ls+r.c:""}${r.g?Af+r.g:""}</div>`).join("")+`</div><div class="btns"><button class="btn g" id="dCl" ${t?"disabled":""}>${t?C("Yar\u0131n yine gel!","Come back tomorrow!"):C("\xD6d\xFCl\xFC Al","Claim")}</button>${window.KaosAds?`<button class="btn y" id="dAd">${C("Reklam izle: +100","Watch ad: +100")}</button>`:""}</div>`;$t(s,r=>{let a=r.querySelector("#dCl");t||(a.onclick=()=>{let c=Sm[e];v.coins+=c.c||0,v.gems+=c.g||0,v.daily.streak=(v.daily.last===_m()?v.daily.streak:0)+1,v.daily.last=$m(),he.level(),Ct(),Xr(),Xf(i),mt(C("\xD6d\xFCl al\u0131nd\u0131!","Reward claimed!"))});let o=r.querySelector("#dAd");o&&(o.onclick=()=>Wg(()=>{v.coins+=100,Ct(),mt("+100")}))},i)}function Wg(i){try{window.KaosAds&&window.KaosAds.show(i)}catch{}}function fS(i){let e=v.st,t=Math.floor(e.play/60),n=[[C("Hizmet edilen m\xFC\u015Fteri","Customers served"),Jt(e.served)],[C("Toplam kazan\xE7","Total earned"),Jt(e.earned)+" \u{1FA99}"],[C("Sinirlenip giden","Left angry"),Jt(e.angry)],[C("\xC7\xF6z\xFClen kaos olay\u0131","Chaos events"),Jt(e.events)],[C("Yakalanan ke\xE7i","Goats caught"),Jt(e.goats)],[C("En y\xFCksek memnuniyet","Best satisfaction"),e.best+"%"],[C("Seviye","Level"),v.lvl],[C("Oyun s\xFCresi","Play time"),`${Math.floor(t/60)}${C("sa","h")} ${t%60}${C("dk","m")}`]];$t(`<button class="x" aria-label="Kapat">\u2715</button><div class="rib b">\u{1F4CA} ${C("\u0130statistikler","Statistics")}</div><table class="tbl">${n.map(s=>`<tr><td>${s[0]}</td><td>${s[1]}</td></tr>`).join("")}</table>`,null,i)}function Xg(){let i=v.sat,e=i>=80?3:i>=60?2:1,t=40+v.lvl*25,n=2+e;v.coins+=t,v.gems+=n;let s=XM[v.lvl+1];v.lvl++,v.lb={...v.c},Km(2.5),he.level(),Ht(2),yn(70),_i(),$t(`<div class="rib g">\u{1F3C6} ${C("Seviye Tamam!","Level Complete!")}</div><div class="stars">${[1,2,3].map(r=>r<=e?HM:GM).join("")}</div><div class="rw"><span>${ls}+${t}</span><span>${Af}+${n}</span></div>${s?`<p class="note" style="font-size:17px;font-weight:700">\u{1F513} ${C(...s)}</p>`:""}<p class="note">${C("Y\u0131ld\u0131zlar memnuniyete g\xF6re verilir.","Stars depend on satisfaction.")}</p><div class="btns"><button class="btn g" id="lvOk">${C("Devam Et","Continue")}</button></div>`,r=>r.querySelector("#lvOk").onclick=()=>{he.click(),ti()})}function Xr(){ye("rot").textContent="\u{1F4F1}\u21BB "+C("Daha iyi oyun i\xE7in telefonu yan \xE7evir","Rotate your phone for the best experience"),ye("mbtns").innerHTML=`<button class="mb play" id="mPlay" ${Qa?"":"disabled"}>${Qa?"\u25B6 "+C("OYNA","PLAY"):C("Y\xFCkleniyor","Loading")}</button><div class="mrow"><button class="mb b" id="mSet">\u2699\uFE0F ${C("Ayarlar","Settings")}</button><button class="mb b" id="mStat">\u{1F4CA} ${C("\u0130statistik","Stats")}</button></div><div class="mrow"><button class="mb y" id="mDaily">\u{1F381} ${C("G\xFCnl\xFCk \xD6d\xFCl","Daily")}${Vg()?'<i class="dot"></i>':""}</button><button class="mb p" id="mSkin">\u{1F455} ${C("Kost\xFCm","Outfits")}</button></div>`,ye("mPlay").onclick=()=>{Qa&&(he.click(),dS())},ye("mSet").onclick=()=>{he.click(),Vs()},ye("mStat").onclick=()=>{he.click(),fS()},ye("mDaily").onclick=()=>{he.click(),Xf(Xr)},ye("mSkin").onclick=()=>{he.click(),Wf()}}function Vl(){if(!Qa)return;let i=ye("mcv");ro(Nf(),i,{anim:"emote-no",t:.45,yaw:.45,zoom:1.05});let e=i.getContext("2d");e.font="96px sans-serif",e.textAlign="center",e.fillText("\u{1F631}",420,110)}function dS(){so();try{let i=document.documentElement;i.requestFullscreen&&!document.fullscreenElement&&matchMedia("(pointer:coarse)").matches&&i.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})).catch(()=>{})}catch{}ye("menu").hidden=!0;for(let i of["hud","goal","side"])ye(i).hidden=!1;x||og(),Qn=!0,Fn=!1,Nl(),ei(),v.gfx==="low"&&jn.shadowMap.enabled&&Gl(!0),xl=0,bf=0,setTimeout(()=>{Sf=!0},1500),Fg(),v.tut===0&&mt(C("Ho\u015F geldin patron! Marketi a\xE7al\u0131m \u{1F6D2}","Welcome boss! Let's open the store \u{1F6D2}"))}function $g(){_i(),Qn=!1,ye("menu").hidden=!1;for(let i of["hud","goal","side","carry","hint"])ye(i).hidden=!0;Xr(),Vl()}var fn=null,$f=!1;$s.addEventListener("pointerdown",i=>{i.preventDefault(),fn={x:i.clientX,y:i.clientY,drag:!1,id:i.pointerId};try{$s.setPointerCapture(i.pointerId)}catch{}});$s.addEventListener("pointermove",i=>{if(!fn||i.pointerId!==fn.id)return;let e=i.clientX-fn.x,t=i.clientY-fn.y;!fn.drag&&ja>1&&e*e+t*t>100&&(fn.drag=!0),fn.drag&&Vt&&(Vt.x-=e/Wt,Vt.y+=t/Wt,$f=!0,fn.x=i.clientX,fn.y=i.clientY,Cf(0))});var pS=i=>{if(!fn||i.pointerId!==fn.id)return;let e=fn.drag;fn=null,e||($f=!1,Pb(i.clientX,i.clientY))};$s.addEventListener("pointerup",pS);$s.addEventListener("pointercancel",i=>{fn=null});ye("bPause").onclick=()=>{he.click(),Dl()};ye("cPlus").onclick=ye("gPlus").onclick=i=>{i.stopPropagation(),he.click(),Xf()};ye("bUp").onclick=()=>{he.click(),Hl("up"),zg()};ye("bStaff").onclick=()=>{he.click(),Hl("staff"),io()};ye("bProd").onclick=()=>{he.click(),Hl("prod"),Hg()};ye("mgA").onclick=()=>{if(!x||!x.mgOff)return;he.click();let i=x.mgOff.k;x.mgOff=null,ye("mgA").hidden=!0,x.mgCd=45,i==="scan"?bg():Sg()};document.addEventListener("click",i=>{i.target.closest&&(i.target.closest("#goDec")?(he.click(),Uf()):i.target.closest("#goCour")&&(he.click(),rg()))});ye("bTop").onclick=()=>{he.click(),Hl("top"),tS()};ye("coach").querySelector("button").onclick=()=>{he.click(),ye("coach").hidden=!0};document.addEventListener("visibilitychange",()=>{document.hidden&&(_i(),Qn&&!Fn&&Dl())});addEventListener("pagehide",_i);Xr();Nl();requestAnimationFrame(wg);jM(i=>{let e=ye("mPlay");e&&(e.innerHTML=C("Y\xFCkleniyor","Loading")+" %"+Math.round(i*100))}).then(()=>{Qa=!0,Xr(),Vl()}).catch(i=>{console.error(i);let e=ye("mPlay");e&&(e.textContent=C("Y\xFCkleme hatas\u0131, sayfay\u0131 yenile","Load error, reload"))});location.hash==="#test"&&(window.__km={bw:()=>Hr(),cour:(i,e)=>{let t=Of(qs[i]);return t.rotation.y=window.__cy??.6,Fl(t,e,{zoom:1.35}),qs[i].tr},dec:()=>Uf(),sg:()=>bg(),so:()=>Sg(),mo:i=>Cl(i),top:(i,e)=>Ng(i,e),on:()=>Ag(),og:()=>Rg(),S:()=>v,G:()=>x,P:(i,e)=>En(i,e),TW:()=>to,ev:()=>gg(),gg:()=>Gf(),lv:()=>Xg(),ch:i=>yg(mg.find(e=>e.id===i)),sp:()=>_f(),off:()=>Fg(),q:()=>({sh:jn.shadowMap.enabled,dpr:Ws,fps:Pl}),dy:()=>[...Wi].filter(([i,e])=>e.bk).map(([i,e])=>i.state+":"+i.items+":"+e.bk.visible+":"+e.cart),fk:i=>{_f();let e=x.cust[x.cust.length-1];i&&(e.gold=1),e.bag=10,x.queue.unshift(e),fg(e)}});document.fonts&&document.fonts.ready.then(()=>{Vl(),We&&Hr()});
/*! Bundled license information:

three/build/three.core.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
