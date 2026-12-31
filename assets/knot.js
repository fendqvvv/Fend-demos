// Trefoil tube with a fluted surface. Each ring has a local tangent frame.
(() => {
  const canvas=document.querySelector('canvas'), rotate=document.querySelector('.rotate')
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true})
  const {sin,cos,hypot,PI}=Math
  const path=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.11*sin(3*t)]
  const normal=v=>v.map(x=>x/hypot(...v))
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
  const sub=(p,q)=>p.map((x,i)=>x-q[i])
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let angle=0, tilt=0, goal=0, goalY=0, visible=false, running=false, last=0
  if(!gl){
    // Retain a vector version if hardware acceleration is unavailable.
    const ctx=canvas.getContext('2d')
    canvas.width=canvas.height=720
    for(let i=0;i<720;i++){
      const [x,y,z]=path(i*PI/360)
      ctx.fillStyle='hsl(227 95% '+(45+z*13)+'%)'
      ctx.beginPath();ctx.arc(360+87*x,395-87*y,75,0,PI*2);ctx.fill()
    }
    canvas.style.objectFit='contain'
    rotate.onclick=()=>canvas.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:motion.matches?0:800})
    return
  }
  const program=gl.createProgram()
  function shader(type,src){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 pos,norm,tan;
    attribute vec2 uv;
    uniform vec2 size,rotation;
    varying vec3 N,T;
    varying vec2 U;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 spin(vec3 p){
      p.xz=rot(rotation.x)*p.xz;
      p.yz=rot(rotation.y)*p.yz;
      p.xy=rot(0.35)*p.xy;
      return p;
    }
    void main(){
      vec3 p=spin(pos);
      gl_Position=vec4((p.xy+vec2(.04,.04))*size,-p.z*.2,1.);
      N=spin(norm);T=spin(tan);U=uv;
    }`)
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 N,T;
    varying vec2 U;
    float spec(vec3 n,vec3 l,float k){return pow(max(dot(n,normalize(l)),0.),k);}
    void main(){
      float f=U.x;
      float c=cos(f);
      vec3 t=normalize(T);
      vec3 n=normalize(N+0.68*sin(f)*t);
      float ao=U.y*(.8+.2*c);
      float light=.48+.52*dot(n,normalize(vec3(-.35,.8,.55)));
      vec3 col=mix(vec3(.002,.018,.22),vec3(.055,.25,1.4),light);
      col+=vec3(.15,.38,.99)*spec(n,vec3(1.,.4,.4),7.);
      col+=vec3(.45,.65,1.)*spec(n,vec3(-.45,.65,1.),13.);
      col+=vec3(.78,.89,1.)*spec(n,vec3(-.45,.65,1.),62.);
      col+=vec3(.4,.55,1.)*spec(n,vec3(.2,-.8,.3),22.);
      col+=vec3(.2,.45,.95)*pow(1.-abs(normalize(N).z),4.);
      gl_FragColor=vec4(col*ao,1.);
    }`)
  gl.linkProgram(program);gl.useProgram(program)
  const verts=[],indices=[],rings=780,sides=48
  const samples=Array.from({length:60},(_,i)=>path(PI*i/30))
  for(let i=0;i<=rings;i++){
    const t=i/rings*PI*2,p=path(t),T=normal(sub(path(t+.001),path(t-.001)))
    const B=normal(cross(T,[0,0,1])),A=cross(T,B)
    const phase=t*156
    for(let j=0;j<sides;j++){
      const a=j/sides*2*PI
      const N=A.map((x,k)=>x*cos(a)+B[k]*sin(a))
      const q=p.map((x,k)=>x+N[k]*(.82+.016*cos(phase)))
      let ao=1
      for(const s of samples){
        const x=s[0]-q[0],y=s[1]-q[1],z=s[2]-q[2],d=x*x+y*y+z*z
        ao-=.32*Math.max(0,x*N[0]+y*N[1]+z*N[2])/(d*d+.5)
      }
      verts.push(...q,...N,...T,phase,Math.max(.26,ao))
      if(i){
        const h=i*sides+j,l=i*sides+(j+1)%sides
        indices.push(h-sides,l-sides,l,l,h,h-sides)
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
  for(const [k,count,offset] of [['pos',3,0],['norm',3,3],['tan',3,6],['uv',2,9]]){
    const id=gl.getAttribLocation(program,k)
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id,count,gl.FLOAT,false,44,offset*4)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
  const size=gl.getUniformLocation(program,'size'),rotation=gl.getUniformLocation(program,'rotation')
  gl.enable(gl.DEPTH_TEST)
  function draw(now){
    running=false
    if(!visible)return
    if(now-last<32){start();return}
    last=now
    const bob=motion.matches?0:sin(now*.00055)*.12
    angle+=(goal-angle)*(motion.matches?1:.11)
    tilt+=(goalY-tilt)*(motion.matches?1:.11)
    gl.uniform2f(rotation,.16+angle+bob,.16+tilt-bob*.35)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    if(!motion.matches)start()
  }
  function start(){if(!running){running=true;requestAnimationFrame(draw)}}
  new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,1.65)
    const w=canvas.width=canvas.clientWidth*dpr,h=canvas.height=canvas.clientHeight*dpr
    gl.viewport(0,0,w,h)
    const scale=Math.min(w,h)/3.96
    gl.uniform2f(size,scale/w,scale/h)
    start()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas)
  motion.onchange=start
  rotate.onclick=()=>{goal+=PI;start()}
  let drag
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY,goal,goalY]
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    goal=drag[2]+(drag[0]-e.clientX)*.012
    goalY=drag[3]+(drag[1]-e.clientY)*.012
    start()
  }
  canvas.onlostpointercapture=()=>drag=null
})()
