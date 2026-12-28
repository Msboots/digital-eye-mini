#!/usr/bin/python3
# Digital Eye by daniil43ru, MIT; glyphs JetBrains Mono ExtraBold (SIL OFL).
import gi,os,re,base64,io,ctypes
gi.require_version('Gtk','3.0')
from gi.repository import Gtk,GLib
from OpenGL import GL as gl
from OpenGL.GL.shaders import compileShader,compileProgram
from pathlib import Path
from PIL import Image
import numpy as np
base=Path(os.environ["EYE_BASE"]); dest=Path(os.environ["EYE_DEST"])/"frames-clean"; dest.mkdir(parents=True,exist_ok=True)
src=(base/'digital-eye.frag').read_text().replace('precision highp float;','').replace('texture2D(','texture(').replace('gl_FragColor=','outColor=')
src=src.replace('return vec4(max(col, col2 * (1.0 - 0.7 * g1)), 1.0);','return vec4(max(col, col2 * (1.0 - 0.7 * g1)), 1.0);')
src=src.replace('outColor=eyeMain(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y));','vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);vec2 q=px/size;float xx=(q.x-0.5)/0.49;float limit=0.32*pow(max(0.0,1.0-xx*xx),0.82);float edge=smoothstep(0.0,0.075,limit-abs(q.y-0.42));outColor=vec4(eyeMain(px).rgb*edge,edge);')
src=src.replace('return vec4(max(col, col2 * (1.0 - 0.7 * g1)), 1.0);','vec3 tone=mix(vec3(0.95),redc.rgb,e.y); vec3 clean=tone*e.x*g1*e.z + tone*e.z*smoothstep(0.40,1.0,e.x)*0.22; return vec4(clean,1.0);')
src='#version 330 core\nout vec4 outColor;\n'+src
atlas=Image.open(io.BytesIO(base64.b64decode(re.search(r'asset atlas = base64"([^"]+)"',(base/'wallpaper-digital-eye.owl').read_text())[1]))).convert('RGBA')
sz=192
def draw(area,ctx):
 try:
  pr=compileProgram(compileShader('#version 330 core\nlayout(location=0) in vec2 pos;void main(){gl_Position=vec4(pos,0,1);}',gl.GL_VERTEX_SHADER),compileShader(src,gl.GL_FRAGMENT_SHADER))
  gl.glUseProgram(pr);vao=gl.glGenVertexArrays(1);gl.glBindVertexArray(vao);vbo=gl.glGenBuffers(1);gl.glBindBuffer(gl.GL_ARRAY_BUFFER,vbo);v=np.array([-1,-1,1,-1,-1,1,1,1],np.float32);gl.glBufferData(gl.GL_ARRAY_BUFFER,v.nbytes,v,gl.GL_STATIC_DRAW);gl.glEnableVertexAttribArray(0);gl.glVertexAttribPointer(0,2,gl.GL_FLOAT,False,0,ctypes.c_void_p(0))
  tex=gl.glGenTextures(1);gl.glBindTexture(gl.GL_TEXTURE_2D,tex)
  for key in [gl.GL_TEXTURE_MIN_FILTER,gl.GL_TEXTURE_MAG_FILTER]:gl.glTexParameteri(gl.GL_TEXTURE_2D,key,gl.GL_LINEAR)
  for key in [gl.GL_TEXTURE_WRAP_S,gl.GL_TEXTURE_WRAP_T]:gl.glTexParameteri(gl.GL_TEXTURE_2D,key,gl.GL_CLAMP_TO_EDGE)
  gl.glTexImage2D(gl.GL_TEXTURE_2D,0,gl.GL_RGBA,atlas.width,atlas.height,0,gl.GL_RGBA,gl.GL_UNSIGNED_BYTE,atlas.tobytes())
  u={k:gl.glGetUniformLocation(pr,k) for k in ['font','size','time','look','open','dil','redc','eyeAt']}
  gl.glViewport(0,0,sz,sz);gl.glUniform1i(u['font'],0);gl.glUniform2f(u['size'],sz,sz);gl.glUniform4f(u['redc'],227/255,18/255,42/255,1);gl.glUniform2f(u['eyeAt'],.5,.46);gl.glUniform1f(u['dil'],0)
  directions=[(0,0),(-.85,0),(.85,0),(0,-.8),(0,.8),(-.7,-.65),(.7,-.65),(-.7,.65),(.7,.65)]
  yy,xx=np.indices((sz,sz)); qx=(xx+.5)/sz;qy=(yy+.5)/sz;limit=.32*np.maximum(0,1-((qx-.5)/.49)**2)**.82
  alpha=(np.clip((limit-np.abs(qy-.42))/.075,0,1)*255).astype('uint8')
  def frame(index,phase,x,y,op):
   gl.glUniform1f(u['time'],6+phase*.15);gl.glUniform2f(u['look'],x,y);gl.glUniform1f(u['open'],op);gl.glDrawArrays(gl.GL_TRIANGLE_STRIP,0,4)
   img=Image.frombytes('RGBA',(sz,sz),gl.glReadPixels(0,0,sz,sz,gl.GL_RGBA,gl.GL_UNSIGNED_BYTE)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
   img.putalpha(Image.fromarray(alpha,'L'));img.save(dest/f'{index}-{phase}.png')
  for i,(x,y) in enumerate(directions):
   for phase in range(9):frame(i,phase,x,y,1)
  for phase in range(9):frame(9,phase,0,0,0)
  print('Rendered 90 clean mini frames',flush=True)
 finally:GLib.idle_add(lambda:(Gtk.main_quit(),False)[1])
 return True
win=Gtk.Window();win.set_default_size(sz,sz);area=Gtk.GLArea();area.set_required_version(3,3);area.set_auto_render(False);area.connect('render',draw);win.add(area);win.show_all();area.queue_render();Gtk.main()
