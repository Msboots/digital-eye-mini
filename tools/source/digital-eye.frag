precision highp float;
uniform vec2 size;
uniform float time;

        uniform sampler2D font;
        uniform vec2 look;
        uniform float open;
        uniform float dil;
        uniform vec4 redc;
        uniform vec2 eyeAt;

        float h21(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 x) {
          vec2 i = floor(x); vec2 f = fract(x); f = f * f * (3.0 - 2.0 * f);
          float a = h21(i); float b = h21(i + vec2(1.0, 0.0));
          float c = h21(i + vec2(0.0, 1.0)); float d = h21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm(vec2 x) {
          float v = 0.0; float a = 0.5;
          for (int i = 0; i < 4; i++) { v += a * vnoise(x); x = x * 2.03 + 17.0; a *= 0.5; }
          return v;
        }

        // one glyph of the atlas in a cell, changing now and then
        float glyph(vec2 cell, vec2 lu, float rate) {
          float k = floor(time * rate * (0.2 + h21(cell + 3.1)) + h21(cell) * 10.0);
          float gi = floor(h21(cell + k * 1.37) * 16.0);
          vec2 g = (lu - 0.5) * vec2(1.12, 1.06) + 0.5;
          if (g.x < 0.0 || g.x > 1.0 || g.y < 0.0 || g.y > 1.0) { return 0.0; }
          return texture2D(font, vec2((gi + g.x) / 16.0, g.y)).r;
        }

        // the eye at q (eye widths from its middle): brightness, how red, how much the eye decides here
        vec3 eye(vec2 q) {
          float x2 = q.x * q.x;
          float w = max(0.0, 1.0 - x2);
          float yU = -0.56 * pow(w, 0.75) * open;
          float yL = 0.40 * pow(w, 1.1) * open;
          float fold = -0.72 * pow(w, 0.6) - 0.06;
          float near = 1.0 - smoothstep(0.95, 1.35, length(q * vec2(0.85, 1.3)));
          float b; float red = 0.0;
          if (x2 < 1.0 && q.y > yU && q.y < yL) {
            // the white, shaded under the upper lid and toward the corners
            b = 0.98 * (0.45 + 0.55 * smoothstep(yU, yU + 0.22, q.y)) * (1.0 - 0.55 * x2 * x2);
            vec2 c = vec2(look.x * 0.42, look.y * 0.12 + 0.02);
            float r = length(q - c);
            float ri = 0.36;
            float rp = 0.13 + 0.06 * dil;
            if (r < ri) {
              float ang = atan(q.y - c.y, q.x - c.x);
              float streak = 0.55 + 0.45 * sin(ang * 23.0 + 2.0 * sin(ang * 7.0));
              float ring = smoothstep(ri, ri * 0.78, r);
              b = (0.3 + 0.6 * streak) * mix(0.35, 1.0, ring) * (0.55 + 0.45 * smoothstep(yU, yU + 0.2, q.y));
              red = 1.0;
              if (r < rp) { b = 0.03; red = 0.0; }
            }
            if (length((q - c - vec2(0.11, -0.12)) * vec2(1.0, 0.8)) < 0.095) { b = 1.0; red = 0.0; }
            // the rim of the eye: lash line on top, a thinner one below
            b *= smoothstep(yU, yU + 0.05, q.y) * smoothstep(yL, yL - 0.03, q.y);
          } else if (q.y <= yU && x2 < 1.2) {
            // upper lid, the fold and the skin up to the brow
            float lid = smoothstep(yU - 0.02, yU - 0.06, q.y);
            float crease = 1.0 - 0.8 * exp(-pow((q.y - fold) / 0.035, 2.0));
            b = (0.09 + 0.25 * lid * smoothstep(fold - 0.3, fold, q.y) + 0.12 * exp(-pow((q.y - fold + 0.12) / 0.08, 2.0)) * w) * crease;
            // upper lashes: strands from the lid's edge, longest in the middle, curling outward toward the corners
            float du = yU - q.y;
            float lenU = 0.30 * sqrt(w) + 0.03;
            if (du < lenU && x2 < 0.92) {
              float s = q.x + q.x * 1.6 * du + sign(q.x) * 2.5 * du * du;
              if (fract(s * 13.0) < 0.5) { b = max(b, 1.0 - 0.6 * du / lenU); }
            }
          } else {
            // the lower lid, a bright edge, then shadow
            float edgeL = exp(-pow((q.y - yL - 0.06) / 0.04, 2.0));
            b = 0.08 + 0.3 * edgeL * w + 0.05 * smoothstep(0.9, 0.3, abs(q.y - 0.55));
            // lower lashes, short and sparse
            float dl = q.y - yL;
            float lenL = 0.12 * sqrt(w);
            if (dl > 0.015 && dl < lenL + 0.015 && x2 < 0.8) {
              float s2 = q.x + q.x * 1.2 * dl;
              if (fract(s2 * 16.0) < 0.4) { b = max(b, 0.7 * (1.0 - 0.5 * dl / (lenL + 0.015))); }
            }
          }
          return vec3(b, red, near);
        }

        vec4 eyeMain(vec2 p) {
          vec2 E = eyeAt * size;
          float EW = min(size.x, size.y) * 0.32;
          float n = fbm(p / size.x * 2.4 + vec2(0.0, -time * 0.04));
          float redbg = smoothstep(0.56, 0.66, n);

          // the fine grid of small digits, the eye drawn in it
          float cw = min(size.x, size.y) / 66.0; vec2 cs = vec2(cw, cw * 1.45);
          vec2 cell = floor(p / cs);
          vec2 lu = fract(p / cs);
          vec2 cc = (cell + 0.5) * cs;
          vec3 e = eye((cc - E) / EW);
          float colh = h21(vec2(cell.x, 7.0));
          float rows = size.y / cs.y;
          float head = fract(time * (0.04 + 0.07 * colh) + colh * 3.0) * (rows + 40.0) - 20.0;
          float dy = head - cell.y;
          float trail = dy >= 0.0 ? exp(-dy / (5.0 + 12.0 * colh)) : 0.0;
          float bg = 0.06 + 0.6 * trail + 0.1 * h21(cell + 9.0);
          float b = mix(bg, e.x, e.z);
          float r = mix(redbg, e.y, e.z);
          float g1 = glyph(cell, lu, 0.7);
          vec3 col = mix(vec3(0.9), redc.rgb, r) * b * g1;
          col += mix(vec3(0.9), redc.rgb, r) * e.z * smoothstep(0.45, 1.0, b) * 0.22;

          // big digits behind, away from the eye
          vec2 cs2 = cs * 3.0;
          vec2 cell2 = floor(p / cs2);
          vec2 lu2 = fract(p / cs2);
          float c2h = h21(vec2(cell2.x, 3.0));
          float rows2 = size.y / cs2.y;
          float head2 = fract(time * (0.05 + 0.06 * c2h) + c2h * 5.0) * (rows2 + 16.0) - 8.0;
          float d2 = head2 - cell2.y;
          float tr2 = d2 >= 0.0 ? exp(-d2 / (3.0 + 5.0 * c2h)) : 0.0;
          float far = 1.0 - e.z;
          float b2 = (0.08 + 0.55 * tr2) * far * step(0.35, h21(cell2 + 1.7));
          float r2 = smoothstep(0.54, 0.64, fbm(cell2 * cs2 / size.x * 2.4 + vec2(0.0, -time * 0.04)));
          float g2 = glyph(cell2 + 100.0, lu2, 0.4);
          vec3 col2 = mix(vec3(0.75), redc.rgb, r2) * b2 * g2;

          // a glow of the head of each fine column
          col += mix(vec3(1.0), redc.rgb, r) * far * smoothstep(0.85, 1.0, trail) * 0.35 * g1;
          // Green falling columns; retain the red iris and white eye.
          float matrixColumn = step(0.43, colh);
          float matrixTrail = far * matrixColumn * smoothstep(0.04, 0.24, trail);
          vec3 matrixGreen = vec3(0.035, 0.96, 0.22);
          vec3 greenGlyph = matrixGreen * (0.15 + 0.95 * trail) * g1;
          greenGlyph += vec3(0.24, 1.0, 0.42) * smoothstep(0.80, 1.0, trail) * 0.38 * g1;
          col = mix(col, greenGlyph, matrixTrail);
          float matrixLarge = far * step(0.62,c2h) * smoothstep(0.05, 0.3,tr2);
          col2 = mix(col2, matrixGreen * (0.12 + 0.7*tr2) * g2, matrixLarge);
          return vec4(max(col, col2 * (1.0 - 0.7 * g1)), 1.0);
        }

void main(){gl_FragColor=eyeMain(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y));}
