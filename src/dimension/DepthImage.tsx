import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {H, View, W} from './lib';

/**
 * ILLUSTRATION 2.5D — parallaxe par carte de profondeur (WebGL2, rendu logiciel SwiftShader).
 * Chaque pixel est déplacé selon sa profondeur (Depth Anything V2) : la caméra « entre » dans l'illustration
 * sans découpe en calques (pas de halo). Inversion du déplacement par point fixe (10 itérations).
 * Déterministe : l'image ne dépend que de la vue passée en props.
 */
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D img; uniform sampler2D dep;
uniform vec2 res; uniform vec2 c; uniform float zoom; uniform vec2 par; uniform float dolly; uniform float focus;
uniform float dim; uniform vec3 navy;
out vec4 o;
void main(){
  vec2 q = vec2(gl_FragCoord.x / res.x, 1.0 - gl_FragCoord.y / res.y);
  vec2 pt = c + (q - 0.5) / zoom;
  vec2 s = pt;
  for (int i = 0; i < 10; i++) {
    float d = texture(dep, s).r - focus;
    s = c + (pt - c - par * d) / (1.0 + dolly * d);
  }
  vec3 col = texture(img, clamp(s, vec2(0.0005), vec2(0.9995))).rgb;
  o = vec4(mix(col, navy, dim), 1.0);
}`;

const cache = new Map<string, Promise<HTMLImageElement>>();
const load = (src: string) => {
  if (!cache.has(src))
    cache.set(
      src,
      new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error('Image introuvable : ' + src));
        im.src = src;
      }),
    );
  return cache.get(src)!;
};

type GLState = {gl: WebGL2RenderingContext; prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null>};

const setup = (canvas: HTMLCanvasElement, im: HTMLImageElement, dm: HTMLImageElement): GLState => {
  const gl = canvas.getContext('webgl2', {preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false})!;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = (unit: number, el: HTMLImageElement, mip: boolean) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  tex(0, im, true);
  tex(1, dm, false);
  const u: GLState['u'] = {};
  for (const k of ['img', 'dep', 'res', 'c', 'zoom', 'par', 'dolly', 'focus', 'dim', 'navy']) u[k] = gl.getUniformLocation(prog, k);
  gl.uniform1i(u.img, 0);
  gl.uniform1i(u.dep, 1);
  gl.uniform2f(u.res, W, H);
  gl.uniform3f(u.navy, 8 / 255, 20 / 255, 38 / 255);
  return {gl, prog, u};
};

const draw = (s: GLState, v: View) => {
  const {gl, u} = s;
  gl.viewport(0, 0, W, H);
  gl.uniform2f(u.c, v.cx, v.cy);
  gl.uniform1f(u.zoom, v.zoom);
  gl.uniform2f(u.par, v.px ?? 0, v.py ?? 0);
  gl.uniform1f(u.dolly, v.dolly ?? 0);
  gl.uniform1f(u.focus, v.focus ?? 0.5);
  gl.uniform1f(u.dim, v.dim ?? 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.finish();
};

export const DepthImage: React.FC<{slug: string; view: View; style?: React.CSSProperties}> = ({slug, view, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<GLState | null>(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const [handle] = useState(() => delayRender(`Illustration 2.5D ${slug}`, {timeoutInMilliseconds: 60000}));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([load(staticFile(`assets/dimension/img/${slug}.jpg`)), load(staticFile(`assets/dimension/depth/${slug}.png`))])
      .then(([im, dm]) => {
        if (!live || !ref.current) return;
        st.current = setup(ref.current, im, dm);
        draw(st.current, viewRef.current); // dessin AVANT de libérer la frame
        setReady(true);
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
    return () => {
      live = false;
      st.current?.gl.getExtension('WEBGL_lose_context')?.loseContext();
      st.current = null;
    };
  }, [slug, handle]);

  useLayoutEffect(() => {
    if (ready && st.current) draw(st.current, view);
  });

  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}} />;
};
