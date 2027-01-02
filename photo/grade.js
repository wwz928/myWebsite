const clip=x=>x<0?0:x>1?1:x
function table(points){
 const t=new Float32Array(1025),p=[0,...points.map((x,i)=>(x+25*(i+1))/100),1]
 for(let i=0;i<1024;i++){let j=i>>8,f=(i&255)/256;t[i]=p[j]*(1-f)+p[j+1]*f}
 t[1024]=1;return t
}
function hue(h){return clip(Math.abs((h+6)%6-3)-1)}
function wheel([x,y]){
 const a=Math.atan2(y,x)*3/Math.PI,m=Math.hypot(x,y)*.36
 return [0,4,2].map(o=>m*(hue(a+o)-.5))
}
function grade({image,s,lut,y0=0,height}){
 const d=image.data,k=2**(s.exp/50),sat=1+s.sat/100,c=1+s.con/100,t=s.temp*.0016,g=s.tint*.0013,
 curves=s.curves.map(table),wheels=s.wheels.map(wheel),hsl=s.hsl,centers=[0,30,60,120,180,240,275,315,360],
 useHsl=hsl.some(row=>row.some(Boolean)),fx=s.grain||s.vignette||s.glow||s.sharp,
 n=lut?.size,L=lut?.data,mix=s.mix/100
 const original=fx?d.slice():null

 let R,G,B
 function cube(r,g,b){
  const x=r*(n-1),y=g*(n-1),z=b*(n-1),i=Math.min(n-2,x|0),j=Math.min(n-2,y|0),l=Math.min(n-2,z|0)
  let u=x-i,v=y-j,w=z-l,idx=(i+n*(j+n*l))*3,dy=n*3,dz=dy*n
  for(let a=0;a<3;a++,idx++){
   let p=(1-v)*((1-u)*L[idx]+u*L[idx+3])+v*((1-u)*L[idx+dy]+u*L[idx+dy+3])
   let q=idx+dz
   let val=(1-w)*p+w*((1-v)*((1-u)*L[q]+u*L[q+3])+v*((1-u)*L[q+dy]+u*L[q+dy+3]))
   if(a===0)R=val;else if(a===1)G=val;else B=val
  }
 }
 const W=image.width,H=image.height,scale=W/1000,step=Math.max(1,Math.round(scale*4)),radius=Math.max(1,Math.round(scale))
 function blur(x,y,h){
  const l=Math.max(0,x-h),r=Math.min(W-1,x+h),a=Math.max(0,y-h),b=Math.min(H-1,y+h)
  return (original[(l+y*W)*4+1]+original[(r+y*W)*4+1]+original[(x+a*W)*4+1]+original[(x+b*W)*4+1])/1020
 }
 for(let i=0;i<d.length;i+=4){
  let r=d[i]/255,v=d[i+1]/255,b=d[i+2]/255,Y=.2126*r+.7152*v+.0722*b
  const lo=(1-Y)**2,hi=Y*Y,mid=2*Y*(1-Y),delta=s.bright*.002+lo*(s.shadow*.002+s.black*.002*(1-Y)**4)+hi*(s.high*.002+s.white*.002*Y**4)
  let add=.5*(1-c)+delta,fac=k*c
  if(fx){
   const x=i/4%W,y=Math.floor(i/4/W),py=y+y0
   if(s.grain)add+=s.grain*.0014*(Math.sin(x*12.9898+py*78.233)*43758.5453%1)
   if(s.vignette)fac*=1-s.vignette*.005*((x/W*2-1)**2+(py/height*2-1)**2)
   if(s.sharp)add+=s.sharp*.018*(v-blur(x,y,radius))
   if(s.glow)add+=s.glow*.004*Math.max(0,blur(x,y,step)-.55)
  }
  r=clip(fac*r+add+t+g*.5+lo*wheels[0][0]+mid*wheels[1][0]+hi*wheels[2][0])
  v=clip(fac*v+add-g+lo*wheels[0][1]+mid*wheels[1][1]+hi*wheels[2][1])
  b=clip(fac*b+add-t+g*.5+lo*wheels[0][2]+mid*wheels[1][2]+hi*wheels[2][2])
  if(useHsl){
   let max=Math.max(r,v,b),min=Math.min(r,v,b),diff=max-min
   if(diff>1e-6){
    let h=60*((max===r?(v-b)/diff:max===v?2+(b-r)/diff:4+(r-v)/diff)+6)%360,l=(max+min)*.5,ss=diff/(1-Math.abs(2*l-1))
    let j=0;while(j<7&&h>=centers[j+1])j++
    let f=(h-centers[j])/(centers[j+1]-centers[j]),p=hsl[j],q=hsl[(j+1)%8]
    h=(h+p[0]*(1-f)+q[0]*f)/60
    ss=clip(ss*(1+(p[1]*(1-f)+q[1]*f)/100))
    l=clip(l+(p[2]*(1-f)+q[2]*f)*.003*Math.min(1,diff*8))
    let m=(1-Math.abs(2*l-1))*ss,a=l-.5*m
    r=a+m*hue(h);v=a+m*hue(h+4);b=a+m*hue(h+2)
   }
  }
  Y=.2126*r+.7152*v+.0722*b
  r=curves[1][Math.round(1024*curves[0][Math.round(1024*clip(Y+(r-Y)*sat))])]
  v=curves[2][Math.round(1024*curves[0][Math.round(1024*clip(Y+(v-Y)*sat))])]
  b=curves[3][Math.round(1024*curves[0][Math.round(1024*clip(Y+(b-Y)*sat))])]
  if(n&&mix){cube(r,v,b);r+=(R-r)*mix;v+=(G-v)*mix;b+=(B-b)*mix}
  d[i]=r*255;d[i+1]=v*255;d[i+2]=b*255
 }
 return image
}
let lut
onmessage=e=>{
 if('lut' in e.data){lut=e.data.lut;return}
 try{const image=grade({...e.data,lut});postMessage({image},[image.data.buffer])}catch(err){postMessage({error:err.message})}
}

