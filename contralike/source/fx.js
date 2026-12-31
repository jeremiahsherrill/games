// Pooled effects: bullets, sparks and explosions are drawn in a few instanced batches.
import {THREE,V,NOISE,limb,glowT} from './kit.js';
const PI2=Math.PI/2,o=new THREE.Object3D(),c=new THREE.Color();
class Batch{constructor(scene,geo,mat,n,order){this.m=new THREE.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.m.renderOrder=order;this.m.setColorAt(0,c);this.n=n;this.k=0;scene.add(this.m)}
  begin(){this.k=0}put(x,y,z,sx,sy,rot,r,g,b){if(this.k>=this.n)return;o.position.set(x,y,z);o.rotation.z=rot;o.scale.set(sx,sy,sy);o.updateMatrix();this.m.setMatrixAt(this.k,o.matrix);this.m.setColorAt(this.k++,c.setRGB(r,g,b))}
  end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}}
export class FXs{constructor(scene){const t=new THREE.Group(),b=limb(t,new THREE.MeshBasicMaterial(),V(-.5,0),V(.42,0),.35,1,0);b.updateMatrix();const g=b.geometry.clone().applyMatrix4(b.matrix);
    // unit length along x, unit radius across
    {const p=g.attributes.position;let a=1e9,z=-1e9;for(let i=0;i<p.count;i++){a=Math.min(a,p.getX(i));z=Math.max(z,p.getX(i))}for(let i=0;i<p.count;i++)p.setX(i,(p.getX(i)-a)/(z-a)-.5)}
    this.glow=new Batch(scene,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false}),900,11);
    this.core=new Batch(scene,g,new THREE.MeshBasicMaterial({depthTest:false,transparent:true,fog:false}),400,12);
    this.parts=[];this.booms=[];this.lights=[0,1,2].map(()=>{const l=new THREE.PointLight('#ff8a40',0,9,1.7);l.position.z=1.6;l.t=0;scene.add(l);return l});
    for(let i=0;i<12;i++){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{t:{value:0},s:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float t,s;'+NOISE+`void main(){vec2 q=vUv-.5;float r=length(q)*2.;float n=fbm(vec3(q*6.,s+t*1.4));
      float sm=smoothstep(.95,.35,r+(n-.5)*1.4)*smoothstep(1.,.35,t)*smoothstep(0.,.12,t);vec3 col=mix(vec3(.05,.035,.05),vec3(.32,.13,.09),n*n*1.6);
      float v=1.1-r*1.35-(n-.5)*1.7-t*1.9;float a=smoothstep(.0,.2,v);vec3 f=mix(vec3(.75,.07,.02),vec3(1.9,.55,.06),smoothstep(.1,.45,v));f=mix(f,vec3(2.8,2.,.9),smoothstep(.55,1.,v));
      gl_FragColor=vec4(mix(col,f,a),max(a,sm*.8));}`});const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);p.visible=false;p.renderOrder=10;scene.add(p);this.booms.push({p,m,t:1,d:1,size:1})}}
  spark(x,y,n,col,sp=6,life=.35,size=.13,grav=9){for(let i=0;i<n&&this.parts.length<500;i++){const a=Math.random()*6.283,v=sp*(.3+Math.random());this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+1,t:0,d:life*(.5+Math.random()*.8),col,size,grav,streak:sp>4})}}
  dust(x,y,n=5){for(let i=0;i<n;i++)this.parts.push({x:x+(Math.random()-.5)*.4,y:y+.05,vx:(Math.random()-.5)*2.4,vy:Math.random()*.9,t:0,d:.35,col:[.3,.27,.22],size:.4,grav:0})}
  light(x,y,p,col='#ff8a40'){const l=this.lights.reduce((a,b)=>a.t<b.t?a:b);l.position.x=x;l.position.y=y+.3;l.p=p;l.t=1;l.color.set(col)}
  boom(x,y,size=1){const b=this.booms.reduce((a,c)=>a.t/a.d>c.t/c.d?a:c);b.t=0;b.d=.65+size*.12;b.size=size;b.m.uniforms.s.value=Math.random()*50;b.p.position.set(x,y,.6);b.p.rotation.z=Math.random()*6;this.spark(x,y,Math.round(12*size),[3,1.3,.3],9*size**.5,.5);this.light(x,y,26*size)}
  update(dt){for(const b of this.booms){b.t+=dt;b.p.visible=b.t<b.d;const k=b.t/b.d;b.m.uniforms.t.value=k;b.p.scale.setScalar(b.size*2.2*(.55+.6*Math.sqrt(Math.min(1,k))))}
    for(const l of this.lights){l.t=Math.max(0,l.t-dt*5);l.intensity=(l.p||0)*l.t*l.t}
    let j=0;for(const p of this.parts){p.t+=dt;if(p.t>=p.d)continue;p.vy-=p.grav*dt;p.vx*=1-dt*2;p.x+=p.vx*dt;p.y+=p.vy*dt;this.parts[j++]=p}this.parts.length=j}
  draw(bullets,cam,time,beams=[],jets=[]){const G=this.glow,C=this.core;G.begin();C.begin();
    for(let i=0;i<44;i++){const w=26,x=cam.x+((((i*7.31+time*(.2+i%5*.09)-cam.x)%w)+w)%w)-w/2,y=(cam.y??2.4)-3.9+((i*3.77+time*(.15+i%3*.12))%8),a=.35+.35*Math.sin(time*2+i);const q=i%3?[1,.6,.35]:[1,.35,.7];G.put(x,y,0,.17,.17,0,q[0]*a,q[1]*a,q[2]*a)}
    for(const p of this.parts){const k=1-p.t/p.d,s=p.size*(.5+k);if(p.streak){const v=Math.hypot(p.vx,p.vy);G.put(p.x,p.y,.5,s*(1+v*.16),s*.7,Math.atan2(p.vy,p.vx),p.col[0]*k,p.col[1]*k,p.col[2]*k)}else G.put(p.x,p.y,.5,s*1.6,s*1.6,0,p.col[0]*k*.6,p.col[1]*k*.6,p.col[2]*k*.6)}
    for(const[x,y,h,on,zap]of jets){if(!on)continue;if(zap){if(on<1){if(Math.sin(time*50)>0)G.put(x,y+.35,.3,1.3,1,0,.2,.6,1.1);continue}let px=x,py=y+.2;const f=Math.floor(time*30);G.put(x,y+h/2,.3,h*1.5,1.7,PI2,.15,.45,.95);for(let i=1;i<9;i++){const nx=x+Math.sin(f*7.3+i*12.9)*.3,ny=y+.2+h*i/8,dx=nx-px,dy=ny-py,l=Math.hypot(dx,dy);C.put((px+nx)/2,(py+ny)/2,.35,l*1.1,.035,Math.atan2(dy,dx),2,3.2,4.2);px=nx;py=ny}G.put(x,y+.3,.3,2.2,1.4,0,.4,.9,1.6);continue}const n=on===1?11:3,H=h*(on===1?1:.16);for(let i=0;i<n;i++){const k=((i/n+time*(on===1?2.6:1.4))%1),s=(.35+k*.75)*(on===1?1:.5),j=Math.sin(time*31+i*2.4)*.09*k;G.put(x+j,y+.1+k*H,.3,s*1.5,s*1.9,0,1.5*(1-k*.6),.62*(1-k)**1.3+.07,.16*(1-k)**3);if(k<.6&&on===1)C.put(x+j*.5,y+.1+k*H,.3,.5,.09*(1-k),PI2,3.6,2.1*(1-k*.6),.8*(1-k))}}
    for(const b of beams){if(b.x0!==undefined){const m=(b.x0+b.x1)/2,l=b.x1-b.x0,j=.85+.15*Math.sin(time*60);if(l<=0)continue;if(b.on){G.put(m,b.y,.5,l*1.25,b.w*8*j,0,1,.2,.55);G.put(b.x1,b.y,.5,2.4,1.7*j,0,1.2,.3,.6);C.put(m,b.y,.5,l,b.w*j,0,3.2,1.3,2.4)}else C.put(m,b.y,.5,l,.016+.01*Math.sin(time*30),0,2,.25,.7);continue}const m=(b.y0+b.y1)/2,l=b.y0-b.y1,j=.85+.15*Math.sin(time*60);if(b.on){G.put(b.x,m,.5,l*1.25,b.w*7*j,PI2,1,.2,.55);G.put(b.x,b.y1,.5,3.2*j,2.2,0,1.2,.3,.6);C.put(b.x,m,.5,l,b.w*j,PI2,3.2,1.3,2.4)}else C.put(b.x,m,.5,l,.02+.015*Math.sin(time*40),PI2,2,.25,1)}
    for(const b of bullets){const a=Math.atan2(b.vy,b.vx),q=b.col,f=b.flame?Math.max(.05,1-b.t/b.life):1;
      if(b.flame){const s=b.r*(1.6+4*(1-f));G.put(b.x,b.y,.4,s*2.2,s*2.2,0,q[0]*f*.55,q[1]*f*.5*f,q[2]*f*f*.5);if(f>.55)C.put(b.x,b.y,.4,.28,.05,a,4,2.4,1);continue}
      G.put(b.x,b.y,.4,b.enemy?b.r*7:b.len*2.4,b.enemy?b.r*7:b.r*11,a,q[0]*.6,q[1]*.6,q[2]*.6);b.enemy?C.put(b.x,b.y,.45,b.r*2.1,b.r,a,2,.35,1.1):C.put(b.x,b.y,.45,b.len,b.r,a,1.3+q[0]*2.2,1.3+q[1]*2.2,1.3+q[2]*2.2)}
    G.end();C.end()}}
