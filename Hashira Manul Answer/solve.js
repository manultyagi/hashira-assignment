const f = require('fs');

function a(g) {
  if (g >= '0' && g <= '9') return g.charCodeAt(0) - 48;
  let h = g.toLowerCase();
  if (h >= 'a' && h <= 'z') return h.charCodeAt(0) - 97 + 10;
  throw new Error('Invalid digit: ' + g);
}

function b(i, j) {
  if (!i || i.length === 0) return 0n;
  let k = BigInt(j);
  let l = 0n;
  for (let m of i) {
    if (m === '_' || m === ' ') continue;
    const n = BigInt(a(m));
    if (n >= k) throw new Error(`Digit '${m}' >= base ${j}`);
    l = l * k + n;
  }
  return l;
}

function c(o) { return o < 0n ? -o : o; }
function d(p, q) {
  p = c(p); q = c(q);
  while (q !== 0n) {
    let r = p % q;
    p = q;
    q = r;
  }
  return p;
}
function e(s, t) {
  if (t === 0n) throw new Error('zero denominator');
  if (t < 0n) { s = -s; t = -t; }
  const u = d(s, t);
  if (u > 1n) { s /= u; t /= u; }
  return [s, t];
}
function v(w, x) {
  let [y, z] = w, [aa, ab] = x;
  let ac = y * ab + aa * z;
  let ad = z * ab;
  return e(ac, ad);
}
function ae(af, ag) {
  let [ah, ai] = af, [aj, ak] = ag;
  return e(ah * aj, ai * ak);
}

function al(am) {
  const an = am.length;
  let ao = [0n, 1n];
  for (let ap = 0; ap < an; ++ap) {
    let aq = 1n;
    let ar = 1n;
    const as = am[ap].x;
    for (let at = 0; at < an; ++at) {
      if (at === ap) continue;
      const au = am[at].x;
      aq *= -au;
      ar *= (as - au);
      const av = d(aq, ar);
      if (av > 1n) { aq /= av; ar /= av; }
    }
    aq *= am[ap].y;
    const aw = e(aq, ar);
    ao = v(ao, aw);
  }
  return e(ao[0], ao[1]);
}

function ax(ay, az) {
  const ba = [];
  const bb = [];
  function bc(bd, be) {
    if (be === 0) {
      ba.push(bb.slice());
      return;
    }
    for (let bf = bd; bf <= ay - be; ++bf) {
      bb.push(bf);
      bc(bf + 1, be - 1);
      bb.pop();
    }
  }
  bc(0, az);
  return ba;
}

(function () {
  const bg = process.argv.slice(2);
  const bh = bg[0] || 'input.json';
  const bi = bg.includes('--verify');

  const bj = f.readFileSync(bh, 'utf8');
  const bk = JSON.parse(bj);

  const bl = bk.keys && bk.keys.n ? Number(bk.keys.n) : 0;
  const bm = bk.keys && bk.keys.k ? Number(bk.keys.k) : 0;
  if (!bl || !bm) {
    console.error('Missing keys.n or keys.k');
    process.exit(1);
  }

  const bn = [];
  for (const bo of Object.keys(bk).sort((bp, bq) => {
    if (bp === 'keys') return 1;
    if (bq === 'keys') return -1;
    const br = Number(bp), bs = Number(bq);
    return br - bs;
  })) {
    if (bo === 'keys') continue;
    const bt = bk[bo];
    const bu = BigInt(bo);
    const bv = Number(bt.base);
    const bw = b(bt.value, bv);
    bn.push({ x: bu, y: bw });
  }

  if (bn.length < bm) {
    console.error(`Not enough points: have ${bn.length}, need ${bm}`);
    process.exit(1);
  }

  const bx = bn.slice(0, bm);
  const by = al(bx);
  let bz = (by[1] === 1n) ? by[0].toString() : `${by[0].toString()}/${by[1].toString()}`;

  console.log('Computed P(0) from first k points =>', bz);

  if (bn.length > bm) {
    function ca(cb, cc) {
      let cd = 1n;
      cc = Math.min(cc, cb - cc);
      for (let ce = 0; ce < cc; ++ce) {
        cd = cd * BigInt(cb - ce) / BigInt(ce + 1);
      }
      return cd;
    }

    const cf = Number(ca(bn.length, bm));
    console.log(`Found n=${bn.length}, k=${bm}, combination count = ${cf}`);

    const cg = 20000;
    if (cf <= cg || bi) {
      const ch = ax(bn.length, bm);
      const ci = new Map();
      for (const cj of ch) {
        const ck = cj.map(cl => bn[cl]);
        const cm = al(ck);
        const cn = (cm[1] === 1n) ? cm[0].toString() : cm[0].toString() + '/' + cm[1].toString();
        ci.set(cn, (ci.get(cn) || 0) + 1);
      }
      let co = null, cp = 0;
      for (const [cq, cr] of ci.entries()) {
        if (cr > cp) { cp = cr; co = cq; }
      }
      console.log('Consensus P(0):', co, '(frequency:', cp + '/', cf + ')');
      f.writeFileSync('answer.txt', `P(0) = ${co}\nfrequency = ${cp}/${cf}\n`);
      console.log('Wrote answer.txt');
    } else {
      console.log(`Combination count ${cf} > ${cg}. Use --verify to force.`);
      f.writeFileSync('answer.txt', `P(0) from first k points = ${bz}\n`);
      console.log('Wrote answer.txt (from first k points).');
    }
  } else {
    f.writeFileSync('answer.txt', `P(0) = ${bz}\n`);
    console.log('Wrote answer.txt');
  }
})();
