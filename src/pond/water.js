// The water surface: a small WebGL shader drawing woodblock-style light lines and ripple rings.
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
uniform vec2 size; uniform float time; uniform float scale;
uniform vec3 drops[8]; // x, y (css px), age in seconds (<0 = unused)
vec2 hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.xx+p.yx)*p.yx*vec2(17.3,29.7));}
float web(vec2 p,float t){
  vec2 c=floor(p),f=fract(p);float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(float(x),float(y));
    vec2 o=.5+.42*sin(t+6.283*hash(c+g));
    float d=length(g+o-f);
    if(d<a){b=a;a=d;}else if(d<b){b=d;}
  }
  return b-a;
}
void main(){
  vec2 px=gl_FragCoord.xy/scale; px.y=size.y-px.y;
  float ring=0.; vec2 push=vec2(0.);
  for(int i=0;i<8;i++){
    vec3 d=drops[i]; if(d.z<0.) continue;
    vec2 v=px-d.xy; float r=length(v)+.001; float front=d.z*105.;
    float env=exp(-pow((r-front)/26.,2.))*exp(-d.z*1.15);
    float w=sin((r-front)*.2);
    push+=v/r*w*env*16.; ring+=smoothstep(.35,.75,w*env);
  }
  vec2 q=(px+push)/190.;
  q+=.16*vec2(sin(q.y*2.1+time*.35),cos(q.x*1.9-time*.3));
  float l=web(q,time*.42);
  float line=1.-smoothstep(.015,.075,l);
  float glow=1.-smoothstep(.0,.34,l);
  float depth=smoothstep(0.,1.,px.y/size.y*.7+px.x/size.x*.3);
  vec3 col=mix(vec3(.70,.885,.895),vec3(.485,.765,.815),depth);
  col+=glow*.045+line*vec3(.13,.095,.085)+min(ring,1.)*vec3(.2,.12,.1);
  gl_FragColor=vec4(col,1.);
}`;

export function createWater(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null; // The CSS gradient behind the canvas stands in.
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn('Pond shader:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (name) => gl.getUniformLocation(program, name);
  const uniforms = { size: u('size'), time: u('time'), scale: u('scale'), drops: u('drops[0]') };
  const data = new Float32Array(24);
  let scale = 1;

  return {
    resize(w, h) {
      scale = w < 700 ? 0.8 : 0.5; // Soft light lines survive a low resolution.
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, w, h);
      gl.uniform1f(uniforms.scale, scale);
    },
    draw(time, drops) {
      data.fill(-1);
      drops.forEach((d, i) => data.set([d.x, d.y, time - d.born], i * 3));
      gl.uniform3fv(uniforms.drops, data);
      gl.uniform1f(uniforms.time, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
