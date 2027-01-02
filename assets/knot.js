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
  let elapsed=0, paused=motion.matches, drag, render
  if(!gl){
    // Project the same path into a depth-sorted stack of circles without WebGL.
    const ctx=canvas.getContext('2d')
    const dots=Array.from({length:360},(_,i)=>path(i*PI/180))
    render=(a,b,c)=>{
      const w=canvas.width,h=canvas.height,scale=Math.min(w,h)/7.65
      ctx.clearRect(0,0,w,h)
      const points=dots.map(([x,y,z])=>{
        const X=x*cos(a)-z*sin(a),Z=z*cos(a)+x*sin(a)
        const Y=y*cos(b)-Z*sin(b)
        return [X*cos(c)-Y*sin(c),Y*cos(c)+X*sin(c),Z*cos(b)+y*sin(b)]
      })
      for(const [x,y,z] of points.sort((a,b)=>a[2]-b[2])){
        ctx.fillStyle='hsl(227 95% '+(49+z*6)+'%)'
        ctx.beginPath();ctx.arc(w/2+x*scale,h/2-y*scale,.52*scale,0,PI*2);ctx.fill()
      }
    }
  }else{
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
      uniform vec2 size; uniform vec3 rotation;
      varying vec3 N,T;
      varying vec2 U;
      mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      vec3 spin(vec3 p){
        p.xz=rot(rotation.x)*p.xz;
        p.yz=rot(rotation.y)*p.yz;
        p.xy=rot(rotation.z)*p.xy;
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
    const verts=[],indices=[],rings=780,sides=36
    const samples=Array.from({length:60},(_,i)=>path(PI*i/30))
    for(let i=0;i<=rings;i++){
      const t=i/rings*PI*2,p=path(t),T=normal(sub(path(t+.001),path(t-.001)))
      const B=normal(cross(T,[0,0,1])),A=cross(T,B)
      const phase=t*156
      for(let j=0;j<sides;j++){
        const a=j/sides*2*PI
        const N=A.map((x,k)=>x*cos(a)+B[k]*sin(a))
        const q=p.map((x,k)=>x+N[k]*(.52+.013*cos(phase)))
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
    render=(x,y,z)=>{
      const scale=Math.min(canvas.width,canvas.height)/3.83
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(size,scale/canvas.width,scale/canvas.height)
      gl.uniform3f(rotation,x,y,z)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }
  function draw(now){
    running=false
    if(!visible)return
    if(now-last<30){start();return}
    const dt=Math.min(65,now-last)/1000
    last=now
    if(!paused&&!drag)elapsed+=dt
    const ease=motion.matches?1:1-Math.exp(-14*dt)
    angle+=(goal-angle)*ease
    tilt+=(goalY-tilt)*ease
    render(.16+angle+elapsed*.31, .16+tilt+elapsed*.21, .35+elapsed*.13)
    if((!paused&&!drag)||Math.abs(goal-angle)+Math.abs(goalY-tilt)>.001)start()
  }
  function start(){if(!running){running=true;requestAnimationFrame(draw)}}
  new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,1.65)
    canvas.width=canvas.clientWidth*dpr
    canvas.height=canvas.clientHeight*dpr
    start()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas)
  function playback(stop){
    paused=stop
    rotate.title=paused?'Запустить вращение':'Остановить вращение'
    rotate.setAttribute('aria-label',rotate.title)
    rotate.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(paused?'M7 4L20 12 7 20Z':'M8 5v14M16 5v14')+'"/></svg>'
    start()
  }
  motion.onchange=()=>playback(motion.matches)
  rotate.onclick=()=>playback(!paused)
  playback(paused)
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY,goal,goalY,e.pointerId]
  }
  canvas.onpointermove=e=>{
    if(!drag||drag[4]!==e.pointerId)return
    goal=drag[2]+(drag[0]-e.clientX)*.013
    goalY=drag[3]+(drag[1]-e.clientY)*.013
    start()
  }
  canvas.onlostpointercapture=()=>{drag=null;start()}
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    goal+=({ArrowRight:-.3,ArrowLeft:.3}[e.key]||0)
    goalY+=({ArrowDown:-.3,ArrowUp:.3}[e.key]||0)
    start()
  }
})()
