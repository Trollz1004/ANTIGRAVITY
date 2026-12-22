/* Scene for this page. Includes three.js, copyright 2010-2026 three.js authors, MIT License: https://github.com/mrdoob/three.js/blob/dev/LICENSE */
var Circuit = (() => {
  var jo = Object.defineProperty;
  var Bu = Object.getOwnPropertyDescriptor;
  var zu = Object.getOwnPropertyNames;
  var Gu = Object.prototype.hasOwnProperty;
  var ku = (i, t) => {
      for (var e in t) jo(i, e, { get: t[e], enumerable: !0 });
    },
    Vu = (i, t, e, n) => {
      if ((t && typeof t == 'object') || typeof t == 'function')
        for (let s of zu(t))
          !Gu.call(i, s) && s !== e && jo(i, s, { get: () => t[s], enumerable: !(n = Bu(t, s)) || n.enumerable });
      return i;
    };
  var Hu = (i) => Vu(jo({}, '__esModule', { value: !0 }), i);
  var O0 = {};
  ku(O0, { start: () => F0 });
  var Or = () => crypto.getRandomValues(new Uint32Array(1))[0] | 0;
  var ph = 0,
    Pl = 1,
    mh = 2;
  var Sr = 1,
    gh = 2,
    As = 3,
    _i = 0,
    tn = 1,
    yn = 2,
    Ni = 0,
    xi = 1,
    Ui = 2,
    Il = 3,
    Ll = 4,
    _h = 5;
  var Fi = 100,
    xh = 101,
    vh = 102,
    yh = 103,
    Sh = 104,
    Mh = 200,
    bh = 201,
    Eh = 202,
    Th = 203,
    Dl = 204,
    Nl = 205,
    wh = 206,
    Ah = 207,
    Rh = 208,
    Ch = 209,
    Ph = 210,
    Ih = 211,
    Lh = 212,
    Dh = 213,
    Nh = 214,
    xa = 0,
    va = 1,
    ya = 2,
    ps = 3,
    Sa = 4,
    Ma = 5,
    ba = 6,
    Ea = 7,
    Ul = 0,
    Uh = 1,
    Fh = 2,
    Fn = 0,
    Fl = 1,
    Ol = 2,
    Bl = 3,
    zl = 4,
    Gl = 5,
    kl = 6,
    Vl = 7;
  var Hl = 300,
    Oi = 301,
    Rs = 302,
    Ka = 303,
    Qa = 304,
    Ta = 1e3,
    Ln = 1001,
    wa = 1002,
    Pe = 1003,
    Oh = 1004;
  var Mr = 1005;
  var $e = 1006,
    ja = 1007;
  var jn = 1008;
  var gn = 1009,
    Wl = 1010,
    Xl = 1011,
    Cs = 1012,
    to = 1013,
    An = 1014,
    Sn = 1015,
    Rn = 1016,
    eo = 1017,
    no = 1018,
    Bi = 1020,
    ql = 35902,
    Yl = 35899,
    Zl = 1021,
    Jl = 1022,
    Cn = 1023,
    Kn = 1026,
    ti = 1027,
    io = 1028,
    so = 1029,
    vi = 1030,
    ro = 1031;
  var ao = 1033,
    br = 33776,
    Er = 33777,
    Tr = 33778,
    wr = 33779,
    oo = 35840,
    lo = 35841,
    co = 35842,
    ho = 35843,
    uo = 36196,
    fo = 37492,
    po = 37496,
    mo = 37488,
    go = 37489,
    Ar = 37490,
    _o = 37491,
    xo = 37808,
    vo = 37809,
    yo = 37810,
    So = 37811,
    Mo = 37812,
    bo = 37813,
    Eo = 37814,
    To = 37815,
    wo = 37816,
    Ao = 37817,
    Ro = 37818,
    Co = 37819,
    Po = 37820,
    Io = 37821,
    Lo = 36492,
    Do = 36494,
    No = 36495,
    Uo = 36283,
    Fo = 36284,
    Rr = 36285,
    Oo = 36286;
  var Zs = 2300,
    Aa = 2301,
    ga = 2302,
    bl = 2303,
    El = 2400,
    Tl = 2401,
    wl = 2402;
  var Bh = 3200;
  var $l = 0,
    zh = 1,
    ei = '',
    dn = 'srgb',
    Js = 'srgb-linear',
    $s = 'linear',
    se = 'srgb';
  var _a = 7680;
  var Gh = 519,
    kh = 512,
    Vh = 513,
    Hh = 514,
    Kl = 515,
    Wh = 516,
    Xh = 517,
    Ql = 518,
    jl = 519,
    tc = 35044;
  var ec = '300 es',
    vn = 2e3,
    Ks = 2001;
  function Wu(i) {
    for (let t = i.length - 1; t >= 0; --t) if (i[t] >= 65535) return !0;
    return !1;
  }
  function Xu(i) {
    return ArrayBuffer.isView(i) && !(i instanceof DataView);
  }
  function Qs(i) {
    return document.createElementNS('http://www.w3.org/1999/xhtml', i);
  }
  function qh() {
    let i = Qs('canvas');
    return ((i.style.display = 'block'), i);
  }
  var Dc = {},
    ms = null;
  function js(...i) {
    let t = 'THREE.' + i.shift();
    ms ? ms('log', t, ...i) : console.log(t, ...i);
  }
  function Yh(i) {
    let t = i[0];
    if (typeof t == 'string' && t.startsWith('TSL:')) {
      let e = i[1];
      e && e.isStackTrace
        ? (i[0] += ' ' + e.getLocation())
        : (i[1] = 'Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.');
    }
    return i;
  }
  function Dt(...i) {
    i = Yh(i);
    let t = 'THREE.' + i.shift();
    if (ms) ms('warn', t, ...i);
    else {
      let e = i[0];
      e && e.isStackTrace ? console.warn(e.getError(t)) : console.warn(t, ...i);
    }
  }
  function Ft(...i) {
    i = Yh(i);
    let t = 'THREE.' + i.shift();
    if (ms) ms('error', t, ...i);
    else {
      let e = i[0];
      e && e.isStackTrace ? console.error(e.getError(t)) : console.error(t, ...i);
    }
  }
  function qs(...i) {
    let t = i.join(' ');
    t in Dc || ((Dc[t] = !0), Dt(...i));
  }
  function Zh(i, t, e) {
    return new Promise(function (n, s) {
      function r() {
        switch (i.clientWaitSync(t, i.SYNC_FLUSH_COMMANDS_BIT, 0)) {
          case i.WAIT_FAILED:
            s();
            break;
          case i.TIMEOUT_EXPIRED:
            setTimeout(r, e);
            break;
          default:
            n();
        }
      }
      setTimeout(r, e);
    });
  }
  var Jh = { [xa]: xa, [ya]: ba, [Sa]: Sa, [ps]: Ma, [va]: va, [ba]: ya, [Ea]: Ea, [Ma]: ps },
    Dn = class {
      addEventListener(t, e) {
        this._listeners === void 0 && (this._listeners = {});
        let n = this._listeners;
        (n[t] === void 0 && (n[t] = []), n[t].indexOf(e) === -1 && n[t].push(e));
      }
      hasEventListener(t, e) {
        let n = this._listeners;
        return n === void 0 ? !1 : n[t] !== void 0 && n[t].indexOf(e) !== -1;
      }
      removeEventListener(t, e) {
        let n = this._listeners;
        if (n === void 0) return;
        let s = n[t];
        if (s !== void 0) {
          let r = s.indexOf(e);
          r !== -1 && s.splice(r, 1);
        }
      }
      dispatchEvent(t) {
        let e = this._listeners;
        if (e === void 0) return;
        let n = e[t.type];
        if (n !== void 0) {
          t.target = this;
          let s = n.slice(0);
          for (let r = 0, a = s.length; r < a; r++) s[r].call(this, t);
          t.target = null;
        }
      }
    },
    ke = [
      '00',
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
      '08',
      '09',
      '0a',
      '0b',
      '0c',
      '0d',
      '0e',
      '0f',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '1a',
      '1b',
      '1c',
      '1d',
      '1e',
      '1f',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '2a',
      '2b',
      '2c',
      '2d',
      '2e',
      '2f',
      '30',
      '31',
      '32',
      '33',
      '34',
      '35',
      '36',
      '37',
      '38',
      '39',
      '3a',
      '3b',
      '3c',
      '3d',
      '3e',
      '3f',
      '40',
      '41',
      '42',
      '43',
      '44',
      '45',
      '46',
      '47',
      '48',
      '49',
      '4a',
      '4b',
      '4c',
      '4d',
      '4e',
      '4f',
      '50',
      '51',
      '52',
      '53',
      '54',
      '55',
      '56',
      '57',
      '58',
      '59',
      '5a',
      '5b',
      '5c',
      '5d',
      '5e',
      '5f',
      '60',
      '61',
      '62',
      '63',
      '64',
      '65',
      '66',
      '67',
      '68',
      '69',
      '6a',
      '6b',
      '6c',
      '6d',
      '6e',
      '6f',
      '70',
      '71',
      '72',
      '73',
      '74',
      '75',
      '76',
      '77',
      '78',
      '79',
      '7a',
      '7b',
      '7c',
      '7d',
      '7e',
      '7f',
      '80',
      '81',
      '82',
      '83',
      '84',
      '85',
      '86',
      '87',
      '88',
      '89',
      '8a',
      '8b',
      '8c',
      '8d',
      '8e',
      '8f',
      '90',
      '91',
      '92',
      '93',
      '94',
      '95',
      '96',
      '97',
      '98',
      '99',
      '9a',
      '9b',
      '9c',
      '9d',
      '9e',
      '9f',
      'a0',
      'a1',
      'a2',
      'a3',
      'a4',
      'a5',
      'a6',
      'a7',
      'a8',
      'a9',
      'aa',
      'ab',
      'ac',
      'ad',
      'ae',
      'af',
      'b0',
      'b1',
      'b2',
      'b3',
      'b4',
      'b5',
      'b6',
      'b7',
      'b8',
      'b9',
      'ba',
      'bb',
      'bc',
      'bd',
      'be',
      'bf',
      'c0',
      'c1',
      'c2',
      'c3',
      'c4',
      'c5',
      'c6',
      'c7',
      'c8',
      'c9',
      'ca',
      'cb',
      'cc',
      'cd',
      'ce',
      'cf',
      'd0',
      'd1',
      'd2',
      'd3',
      'd4',
      'd5',
      'd6',
      'd7',
      'd8',
      'd9',
      'da',
      'db',
      'dc',
      'dd',
      'de',
      'df',
      'e0',
      'e1',
      'e2',
      'e3',
      'e4',
      'e5',
      'e6',
      'e7',
      'e8',
      'e9',
      'ea',
      'eb',
      'ec',
      'ed',
      'ee',
      'ef',
      'f0',
      'f1',
      'f2',
      'f3',
      'f4',
      'f5',
      'f6',
      'f7',
      'f8',
      'f9',
      'fa',
      'fb',
      'fc',
      'fd',
      'fe',
      'ff',
    ],
    Nc = 1234567,
    ds = Math.PI / 180,
    gs = 180 / Math.PI;
  function yi() {
    let i = Or(),
      t = Or(),
      e = Or(),
      n = Or();
    return (
      ke[i & 255] +
      ke[(i >> 8) & 255] +
      ke[(i >> 16) & 255] +
      ke[(i >> 24) & 255] +
      '-' +
      ke[t & 255] +
      ke[(t >> 8) & 255] +
      '-' +
      ke[((t >> 16) & 15) | 64] +
      ke[(t >> 24) & 255] +
      '-' +
      ke[(e & 63) | 128] +
      ke[(e >> 8) & 255] +
      '-' +
      ke[(e >> 16) & 255] +
      ke[(e >> 24) & 255] +
      ke[n & 255] +
      ke[(n >> 8) & 255] +
      ke[(n >> 16) & 255] +
      ke[(n >> 24) & 255]
    ).toLowerCase();
  }
  function Vt(i, t, e) {
    return Math.max(t, Math.min(e, i));
  }
  function nc(i, t) {
    return ((i % t) + t) % t;
  }
  function qu(i, t, e, n, s) {
    return n + ((i - t) * (s - n)) / (e - t);
  }
  function Yu(i, t, e) {
    return i !== t ? (e - i) / (t - i) : 0;
  }
  function Ys(i, t, e) {
    return (1 - e) * i + e * t;
  }
  function Zu(i, t, e, n) {
    return Ys(i, t, 1 - Math.exp(-e * n));
  }
  function Ju(i, t = 1) {
    return t - Math.abs(nc(i, t * 2) - t);
  }
  function $u(i, t, e) {
    return i <= t ? 0 : i >= e ? 1 : ((i = (i - t) / (e - t)), i * i * (3 - 2 * i));
  }
  function Ku(i, t, e) {
    return i <= t ? 0 : i >= e ? 1 : ((i = (i - t) / (e - t)), i * i * i * (i * (i * 6 - 15) + 10));
  }
  function Qu(i, t) {
    return i + Math.floor(Math.random() * (t - i + 1));
  }
  function ju(i, t) {
    return i + Math.random() * (t - i);
  }
  function td(i) {
    return i * (0.5 - Math.random());
  }
  function ed(i) {
    i !== void 0 && (Nc = i);
    let t = (Nc += 1831565813);
    return (
      (t = Math.imul(t ^ (t >>> 15), t | 1)),
      (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  }
  function nd(i) {
    return i * ds;
  }
  function id(i) {
    return i * gs;
  }
  function sd(i) {
    return i > 0 && Number.isInteger(i) && 2 ** Math.round(Math.log2(i)) === i;
  }
  function rd(i) {
    return Math.pow(2, Math.ceil(Math.log(i) / Math.LN2));
  }
  function ic(i) {
    return Math.pow(2, Math.floor(Math.log(i) / Math.LN2));
  }
  function ad(i, t, e, n, s) {
    let r = Math.cos,
      a = Math.sin,
      o = r(e / 2),
      l = a(e / 2),
      c = r((t + n) / 2),
      h = a((t + n) / 2),
      f = r((t - n) / 2),
      u = a((t - n) / 2),
      m = r((n - t) / 2),
      _ = a((n - t) / 2);
    switch (s) {
      case 'XYX':
        i.set(o * h, l * f, l * u, o * c);
        break;
      case 'YZY':
        i.set(l * u, o * h, l * f, o * c);
        break;
      case 'ZXZ':
        i.set(l * f, l * u, o * h, o * c);
        break;
      case 'XZX':
        i.set(o * h, l * _, l * m, o * c);
        break;
      case 'YXY':
        i.set(l * m, o * h, l * _, o * c);
        break;
      case 'ZYZ':
        i.set(l * _, l * m, o * h, o * c);
        break;
      default:
        Dt('MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: ' + s);
    }
  }
  function Bo(i) {
    switch (i.constructor) {
      case Uint32Array:
        return 4294967295;
      case Uint16Array:
        return 65535;
      case Uint8Array:
      case Uint8ClampedArray:
        return 255;
      case Int32Array:
        return 2147483647;
      case Int16Array:
        return 32767;
      case Int8Array:
        return 127;
      default:
        return;
    }
  }
  function sc(i, t) {
    if (t.constructor === Float32Array) return i;
    let e = Bo(t);
    if (e === void 0) throw new Error('THREE.MathUtils: Invalid component type.');
    return Math.max(i / e, -1);
  }
  function rc(i, t) {
    if (t.constructor === Float32Array) return i;
    let e = Bo(t);
    if (e === void 0) throw new Error('THREE.MathUtils: Invalid component type.');
    return Math.round(i * e);
  }
  var ac = {
      DEG2RAD: ds,
      RAD2DEG: gs,
      generateUUID: yi,
      clamp: Vt,
      euclideanModulo: nc,
      mapLinear: qu,
      inverseLerp: Yu,
      lerp: Ys,
      damp: Zu,
      pingpong: Ju,
      smoothstep: $u,
      smootherstep: Ku,
      randInt: Qu,
      randFloat: ju,
      randFloatSpread: td,
      seededRandom: ed,
      degToRad: nd,
      radToDeg: id,
      isPowerOfTwo: sd,
      ceilPowerOfTwo: rd,
      floorPowerOfTwo: ic,
      setQuaternionFromProperEuler: ad,
      normalize: rc,
      denormalize: sc,
    },
    uc = class uc {
      constructor(t = 0, e = 0) {
        ((this.x = t), (this.y = e));
      }
      get width() {
        return this.x;
      }
      set width(t) {
        this.x = t;
      }
      get height() {
        return this.y;
      }
      set height(t) {
        this.y = t;
      }
      set(t, e) {
        return ((this.x = t), (this.y = e), this);
      }
      setScalar(t) {
        return ((this.x = t), (this.y = t), this);
      }
      setX(t) {
        return ((this.x = t), this);
      }
      setY(t) {
        return ((this.y = t), this);
      }
      setComponent(t, e) {
        switch (t) {
          case 0:
            this.x = e;
            break;
          case 1:
            this.y = e;
            break;
          default:
            throw new Error('THREE.Vector2: index is out of range: ' + t);
        }
        return this;
      }
      getComponent(t) {
        switch (t) {
          case 0:
            return this.x;
          case 1:
            return this.y;
          default:
            throw new Error('THREE.Vector2: index is out of range: ' + t);
        }
      }
      clone() {
        return new this.constructor(this.x, this.y);
      }
      copy(t) {
        return ((this.x = t.x), (this.y = t.y), this);
      }
      add(t) {
        return ((this.x += t.x), (this.y += t.y), this);
      }
      addScalar(t) {
        return ((this.x += t), (this.y += t), this);
      }
      addVectors(t, e) {
        return ((this.x = t.x + e.x), (this.y = t.y + e.y), this);
      }
      addScaledVector(t, e) {
        return ((this.x += t.x * e), (this.y += t.y * e), this);
      }
      sub(t) {
        return ((this.x -= t.x), (this.y -= t.y), this);
      }
      subScalar(t) {
        return ((this.x -= t), (this.y -= t), this);
      }
      subVectors(t, e) {
        return ((this.x = t.x - e.x), (this.y = t.y - e.y), this);
      }
      multiply(t) {
        return ((this.x *= t.x), (this.y *= t.y), this);
      }
      multiplyScalar(t) {
        return ((this.x *= t), (this.y *= t), this);
      }
      divide(t) {
        return ((this.x /= t.x), (this.y /= t.y), this);
      }
      divideScalar(t) {
        return this.multiplyScalar(1 / t);
      }
      applyMatrix3(t) {
        let e = this.x,
          n = this.y,
          s = t.elements;
        return ((this.x = s[0] * e + s[3] * n + s[6]), (this.y = s[1] * e + s[4] * n + s[7]), this);
      }
      min(t) {
        return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), this);
      }
      max(t) {
        return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), this);
      }
      clamp(t, e) {
        return ((this.x = Vt(this.x, t.x, e.x)), (this.y = Vt(this.y, t.y, e.y)), this);
      }
      clampScalar(t, e) {
        return ((this.x = Vt(this.x, t, e)), (this.y = Vt(this.y, t, e)), this);
      }
      clampLength(t, e) {
        let n = this.length();
        return this.divideScalar(n || 1).multiplyScalar(Vt(n, t, e));
      }
      floor() {
        return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), this);
      }
      ceil() {
        return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), this);
      }
      round() {
        return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), this);
      }
      roundToZero() {
        return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), this);
      }
      negate() {
        return ((this.x = -this.x), (this.y = -this.y), this);
      }
      dot(t) {
        return this.x * t.x + this.y * t.y;
      }
      cross(t) {
        return this.x * t.y - this.y * t.x;
      }
      lengthSq() {
        return this.x * this.x + this.y * this.y;
      }
      length() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
      }
      manhattanLength() {
        return Math.abs(this.x) + Math.abs(this.y);
      }
      normalize() {
        return this.divideScalar(this.length() || 1);
      }
      angle() {
        return Math.atan2(-this.y, -this.x) + Math.PI;
      }
      angleTo(t) {
        let e = Math.sqrt(this.lengthSq() * t.lengthSq());
        if (e === 0) return Math.PI / 2;
        let n = this.dot(t) / e;
        return Math.acos(Vt(n, -1, 1));
      }
      distanceTo(t) {
        return Math.sqrt(this.distanceToSquared(t));
      }
      distanceToSquared(t) {
        let e = this.x - t.x,
          n = this.y - t.y;
        return e * e + n * n;
      }
      manhattanDistanceTo(t) {
        return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
      }
      setLength(t) {
        return this.normalize().multiplyScalar(t);
      }
      lerp(t, e) {
        return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), this);
      }
      lerpVectors(t, e, n) {
        return ((this.x = t.x + (e.x - t.x) * n), (this.y = t.y + (e.y - t.y) * n), this);
      }
      equals(t) {
        return t.x === this.x && t.y === this.y;
      }
      fromArray(t, e = 0) {
        return ((this.x = t[e]), (this.y = t[e + 1]), this);
      }
      toArray(t = [], e = 0) {
        return ((t[e] = this.x), (t[e + 1] = this.y), t);
      }
      fromBufferAttribute(t, e) {
        return ((this.x = t.getX(e)), (this.y = t.getY(e)), this);
      }
      rotateAround(t, e) {
        let n = Math.cos(e),
          s = Math.sin(e),
          r = this.x - t.x,
          a = this.y - t.y;
        return ((this.x = r * n - a * s + t.x), (this.y = r * s + a * n + t.y), this);
      }
      random() {
        return ((this.x = Math.random()), (this.y = Math.random()), this);
      }
      *[Symbol.iterator]() {
        (yield this.x, yield this.y);
      }
    };
  uc.prototype.isVector2 = !0;
  var Ht = uc,
    Nn = class {
      constructor(t = 0, e = 0, n = 0, s = 1) {
        ((this.isQuaternion = !0), (this._x = t), (this._y = e), (this._z = n), (this._w = s));
      }
      static slerpFlat(t, e, n, s, r, a, o) {
        let l = n[s + 0],
          c = n[s + 1],
          h = n[s + 2],
          f = n[s + 3],
          u = r[a + 0],
          m = r[a + 1],
          _ = r[a + 2],
          y = r[a + 3];
        if (f !== y || l !== u || c !== m || h !== _) {
          let p = l * u + c * m + h * _ + f * y;
          p < 0 && ((u = -u), (m = -m), (_ = -_), (y = -y), (p = -p));
          let d = 1 - o;
          if (p < 0.9995) {
            let M = Math.acos(p),
              A = Math.sin(M);
            ((d = Math.sin(d * M) / A),
              (o = Math.sin(o * M) / A),
              (l = l * d + u * o),
              (c = c * d + m * o),
              (h = h * d + _ * o),
              (f = f * d + y * o));
          } else {
            ((l = l * d + u * o), (c = c * d + m * o), (h = h * d + _ * o), (f = f * d + y * o));
            let M = 1 / Math.sqrt(l * l + c * c + h * h + f * f);
            ((l *= M), (c *= M), (h *= M), (f *= M));
          }
        }
        ((t[e] = l), (t[e + 1] = c), (t[e + 2] = h), (t[e + 3] = f));
      }
      static multiplyQuaternionsFlat(t, e, n, s, r, a) {
        let o = n[s],
          l = n[s + 1],
          c = n[s + 2],
          h = n[s + 3],
          f = r[a],
          u = r[a + 1],
          m = r[a + 2],
          _ = r[a + 3];
        return (
          (t[e] = o * _ + h * f + l * m - c * u),
          (t[e + 1] = l * _ + h * u + c * f - o * m),
          (t[e + 2] = c * _ + h * m + o * u - l * f),
          (t[e + 3] = h * _ - o * f - l * u - c * m),
          t
        );
      }
      get x() {
        return this._x;
      }
      set x(t) {
        ((this._x = t), this._onChangeCallback());
      }
      get y() {
        return this._y;
      }
      set y(t) {
        ((this._y = t), this._onChangeCallback());
      }
      get z() {
        return this._z;
      }
      set z(t) {
        ((this._z = t), this._onChangeCallback());
      }
      get w() {
        return this._w;
      }
      set w(t) {
        ((this._w = t), this._onChangeCallback());
      }
      set(t, e, n, s) {
        return ((this._x = t), (this._y = e), (this._z = n), (this._w = s), this._onChangeCallback(), this);
      }
      clone() {
        return new this.constructor(this._x, this._y, this._z, this._w);
      }
      copy(t) {
        return ((this._x = t.x), (this._y = t.y), (this._z = t.z), (this._w = t.w), this._onChangeCallback(), this);
      }
      setFromEuler(t, e = !0) {
        let n = t._x,
          s = t._y,
          r = t._z,
          a = t._order,
          o = Math.cos,
          l = Math.sin,
          c = o(n / 2),
          h = o(s / 2),
          f = o(r / 2),
          u = l(n / 2),
          m = l(s / 2),
          _ = l(r / 2);
        switch (a) {
          case 'XYZ':
            ((this._x = u * h * f + c * m * _),
              (this._y = c * m * f - u * h * _),
              (this._z = c * h * _ + u * m * f),
              (this._w = c * h * f - u * m * _));
            break;
          case 'YXZ':
            ((this._x = u * h * f + c * m * _),
              (this._y = c * m * f - u * h * _),
              (this._z = c * h * _ - u * m * f),
              (this._w = c * h * f + u * m * _));
            break;
          case 'ZXY':
            ((this._x = u * h * f - c * m * _),
              (this._y = c * m * f + u * h * _),
              (this._z = c * h * _ + u * m * f),
              (this._w = c * h * f - u * m * _));
            break;
          case 'ZYX':
            ((this._x = u * h * f - c * m * _),
              (this._y = c * m * f + u * h * _),
              (this._z = c * h * _ - u * m * f),
              (this._w = c * h * f + u * m * _));
            break;
          case 'YZX':
            ((this._x = u * h * f + c * m * _),
              (this._y = c * m * f + u * h * _),
              (this._z = c * h * _ - u * m * f),
              (this._w = c * h * f - u * m * _));
            break;
          case 'XZY':
            ((this._x = u * h * f - c * m * _),
              (this._y = c * m * f - u * h * _),
              (this._z = c * h * _ + u * m * f),
              (this._w = c * h * f + u * m * _));
            break;
          default:
            Dt('Quaternion: .setFromEuler() encountered an unknown order: ' + a);
        }
        return (e === !0 && this._onChangeCallback(), this);
      }
      setFromAxisAngle(t, e) {
        let n = e / 2,
          s = Math.sin(n);
        return (
          (this._x = t.x * s),
          (this._y = t.y * s),
          (this._z = t.z * s),
          (this._w = Math.cos(n)),
          this._onChangeCallback(),
          this
        );
      }
      setFromRotationMatrix(t) {
        let e = t.elements,
          n = e[0],
          s = e[4],
          r = e[8],
          a = e[1],
          o = e[5],
          l = e[9],
          c = e[2],
          h = e[6],
          f = e[10],
          u = n + o + f;
        if (u > 0) {
          let m = 0.5 / Math.sqrt(u + 1);
          ((this._w = 0.25 / m), (this._x = (h - l) * m), (this._y = (r - c) * m), (this._z = (a - s) * m));
        } else if (n > o && n > f) {
          let m = 2 * Math.sqrt(1 + n - o - f);
          ((this._w = (h - l) / m), (this._x = 0.25 * m), (this._y = (s + a) / m), (this._z = (r + c) / m));
        } else if (o > f) {
          let m = 2 * Math.sqrt(1 + o - n - f);
          ((this._w = (r - c) / m), (this._x = (s + a) / m), (this._y = 0.25 * m), (this._z = (l + h) / m));
        } else {
          let m = 2 * Math.sqrt(1 + f - n - o);
          ((this._w = (a - s) / m), (this._x = (r + c) / m), (this._y = (l + h) / m), (this._z = 0.25 * m));
        }
        return (this._onChangeCallback(), this);
      }
      setFromUnitVectors(t, e) {
        let n = t.dot(e) + 1;
        return (
          n < 1e-8
            ? ((n = 0),
              Math.abs(t.x) > Math.abs(t.z)
                ? ((this._x = -t.y), (this._y = t.x), (this._z = 0), (this._w = n))
                : ((this._x = 0), (this._y = -t.z), (this._z = t.y), (this._w = n)))
            : ((this._x = t.y * e.z - t.z * e.y),
              (this._y = t.z * e.x - t.x * e.z),
              (this._z = t.x * e.y - t.y * e.x),
              (this._w = n)),
          this.normalize()
        );
      }
      angleTo(t) {
        return 2 * Math.acos(Math.abs(Vt(this.dot(t), -1, 1)));
      }
      rotateTowards(t, e) {
        let n = this.angleTo(t);
        if (n === 0) return this;
        let s = Math.min(1, e / n);
        return (this.slerp(t, s), this);
      }
      identity() {
        return this.set(0, 0, 0, 1);
      }
      invert() {
        return this.conjugate();
      }
      conjugate() {
        return ((this._x *= -1), (this._y *= -1), (this._z *= -1), this._onChangeCallback(), this);
      }
      dot(t) {
        return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
      }
      lengthSq() {
        return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
      }
      length() {
        return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
      }
      normalize() {
        let t = this.length();
        return (
          t === 0
            ? ((this._x = 0), (this._y = 0), (this._z = 0), (this._w = 1))
            : ((t = 1 / t),
              (this._x = this._x * t),
              (this._y = this._y * t),
              (this._z = this._z * t),
              (this._w = this._w * t)),
          this._onChangeCallback(),
          this
        );
      }
      multiply(t) {
        return this.multiplyQuaternions(this, t);
      }
      premultiply(t) {
        return this.multiplyQuaternions(t, this);
      }
      multiplyQuaternions(t, e) {
        let n = t._x,
          s = t._y,
          r = t._z,
          a = t._w,
          o = e._x,
          l = e._y,
          c = e._z,
          h = e._w;
        return (
          (this._x = n * h + a * o + s * c - r * l),
          (this._y = s * h + a * l + r * o - n * c),
          (this._z = r * h + a * c + n * l - s * o),
          (this._w = a * h - n * o - s * l - r * c),
          this._onChangeCallback(),
          this
        );
      }
      slerp(t, e) {
        let n = t._x,
          s = t._y,
          r = t._z,
          a = t._w,
          o = this.dot(t);
        o < 0 && ((n = -n), (s = -s), (r = -r), (a = -a), (o = -o));
        let l = 1 - e;
        if (o < 0.9995) {
          let c = Math.acos(o),
            h = Math.sin(c);
          ((l = Math.sin(l * c) / h),
            (e = Math.sin(e * c) / h),
            (this._x = this._x * l + n * e),
            (this._y = this._y * l + s * e),
            (this._z = this._z * l + r * e),
            (this._w = this._w * l + a * e),
            this._onChangeCallback());
        } else
          ((this._x = this._x * l + n * e),
            (this._y = this._y * l + s * e),
            (this._z = this._z * l + r * e),
            (this._w = this._w * l + a * e),
            this.normalize());
        return this;
      }
      slerpQuaternions(t, e, n) {
        return this.copy(t).slerp(e, n);
      }
      random() {
        let t = 2 * Math.PI * Math.random(),
          e = 2 * Math.PI * Math.random(),
          n = Math.random(),
          s = Math.sqrt(1 - n),
          r = Math.sqrt(n);
        return this.set(s * Math.sin(t), s * Math.cos(t), r * Math.sin(e), r * Math.cos(e));
      }
      equals(t) {
        return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
      }
      fromArray(t, e = 0) {
        return (
          (this._x = t[e]),
          (this._y = t[e + 1]),
          (this._z = t[e + 2]),
          (this._w = t[e + 3]),
          this._onChangeCallback(),
          this
        );
      }
      toArray(t = [], e = 0) {
        return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._w), t);
      }
      fromBufferAttribute(t, e) {
        return (
          (this._x = t.getX(e)),
          (this._y = t.getY(e)),
          (this._z = t.getZ(e)),
          (this._w = t.getW(e)),
          this._onChangeCallback(),
          this
        );
      }
      toJSON() {
        return this.toArray();
      }
      _onChange(t) {
        return ((this._onChangeCallback = t), this);
      }
      _onChangeCallback() {}
      *[Symbol.iterator]() {
        (yield this._x, yield this._y, yield this._z, yield this._w);
      }
    },
    dc = class dc {
      constructor(t = 0, e = 0, n = 0) {
        ((this.x = t), (this.y = e), (this.z = n));
      }
      set(t, e, n) {
        return (n === void 0 && (n = this.z), (this.x = t), (this.y = e), (this.z = n), this);
      }
      setScalar(t) {
        return ((this.x = t), (this.y = t), (this.z = t), this);
      }
      setX(t) {
        return ((this.x = t), this);
      }
      setY(t) {
        return ((this.y = t), this);
      }
      setZ(t) {
        return ((this.z = t), this);
      }
      setComponent(t, e) {
        switch (t) {
          case 0:
            this.x = e;
            break;
          case 1:
            this.y = e;
            break;
          case 2:
            this.z = e;
            break;
          default:
            throw new Error('THREE.Vector3: index is out of range: ' + t);
        }
        return this;
      }
      getComponent(t) {
        switch (t) {
          case 0:
            return this.x;
          case 1:
            return this.y;
          case 2:
            return this.z;
          default:
            throw new Error('THREE.Vector3: index is out of range: ' + t);
        }
      }
      clone() {
        return new this.constructor(this.x, this.y, this.z);
      }
      copy(t) {
        return ((this.x = t.x), (this.y = t.y), (this.z = t.z), this);
      }
      add(t) {
        return ((this.x += t.x), (this.y += t.y), (this.z += t.z), this);
      }
      addScalar(t) {
        return ((this.x += t), (this.y += t), (this.z += t), this);
      }
      addVectors(t, e) {
        return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), this);
      }
      addScaledVector(t, e) {
        return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), this);
      }
      sub(t) {
        return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), this);
      }
      subScalar(t) {
        return ((this.x -= t), (this.y -= t), (this.z -= t), this);
      }
      subVectors(t, e) {
        return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), this);
      }
      multiply(t) {
        return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), this);
      }
      multiplyScalar(t) {
        return ((this.x *= t), (this.y *= t), (this.z *= t), this);
      }
      multiplyVectors(t, e) {
        return ((this.x = t.x * e.x), (this.y = t.y * e.y), (this.z = t.z * e.z), this);
      }
      applyEuler(t) {
        return this.applyQuaternion(Uc.setFromEuler(t));
      }
      applyAxisAngle(t, e) {
        return this.applyQuaternion(Uc.setFromAxisAngle(t, e));
      }
      applyMatrix3(t) {
        let e = this.x,
          n = this.y,
          s = this.z,
          r = t.elements;
        return (
          (this.x = r[0] * e + r[3] * n + r[6] * s),
          (this.y = r[1] * e + r[4] * n + r[7] * s),
          (this.z = r[2] * e + r[5] * n + r[8] * s),
          this
        );
      }
      applyNormalMatrix(t) {
        return this.applyMatrix3(t).normalize();
      }
      applyMatrix4(t) {
        let e = this.x,
          n = this.y,
          s = this.z,
          r = t.elements,
          a = 1 / (r[3] * e + r[7] * n + r[11] * s + r[15]);
        return (
          (this.x = (r[0] * e + r[4] * n + r[8] * s + r[12]) * a),
          (this.y = (r[1] * e + r[5] * n + r[9] * s + r[13]) * a),
          (this.z = (r[2] * e + r[6] * n + r[10] * s + r[14]) * a),
          this
        );
      }
      applyQuaternion(t) {
        let e = this.x,
          n = this.y,
          s = this.z,
          r = t.x,
          a = t.y,
          o = t.z,
          l = t.w,
          c = 2 * (a * s - o * n),
          h = 2 * (o * e - r * s),
          f = 2 * (r * n - a * e);
        return (
          (this.x = e + l * c + a * f - o * h),
          (this.y = n + l * h + o * c - r * f),
          (this.z = s + l * f + r * h - a * c),
          this
        );
      }
      project(t) {
        return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
      }
      unproject(t) {
        return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
      }
      transformDirection(t) {
        let e = this.x,
          n = this.y,
          s = this.z,
          r = t.elements;
        return (
          (this.x = r[0] * e + r[4] * n + r[8] * s),
          (this.y = r[1] * e + r[5] * n + r[9] * s),
          (this.z = r[2] * e + r[6] * n + r[10] * s),
          this.normalize()
        );
      }
      divide(t) {
        return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), this);
      }
      divideScalar(t) {
        return this.multiplyScalar(1 / t);
      }
      min(t) {
        return (
          (this.x = Math.min(this.x, t.x)),
          (this.y = Math.min(this.y, t.y)),
          (this.z = Math.min(this.z, t.z)),
          this
        );
      }
      max(t) {
        return (
          (this.x = Math.max(this.x, t.x)),
          (this.y = Math.max(this.y, t.y)),
          (this.z = Math.max(this.z, t.z)),
          this
        );
      }
      clamp(t, e) {
        return (
          (this.x = Vt(this.x, t.x, e.x)),
          (this.y = Vt(this.y, t.y, e.y)),
          (this.z = Vt(this.z, t.z, e.z)),
          this
        );
      }
      clampScalar(t, e) {
        return ((this.x = Vt(this.x, t, e)), (this.y = Vt(this.y, t, e)), (this.z = Vt(this.z, t, e)), this);
      }
      clampLength(t, e) {
        let n = this.length();
        return this.divideScalar(n || 1).multiplyScalar(Vt(n, t, e));
      }
      floor() {
        return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), (this.z = Math.floor(this.z)), this);
      }
      ceil() {
        return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), (this.z = Math.ceil(this.z)), this);
      }
      round() {
        return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), (this.z = Math.round(this.z)), this);
      }
      roundToZero() {
        return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), (this.z = Math.trunc(this.z)), this);
      }
      negate() {
        return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), this);
      }
      dot(t) {
        return this.x * t.x + this.y * t.y + this.z * t.z;
      }
      lengthSq() {
        return this.x * this.x + this.y * this.y + this.z * this.z;
      }
      length() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
      }
      manhattanLength() {
        return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
      }
      normalize() {
        return this.divideScalar(this.length() || 1);
      }
      setLength(t) {
        return this.normalize().multiplyScalar(t);
      }
      lerp(t, e) {
        return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), (this.z += (t.z - this.z) * e), this);
      }
      lerpVectors(t, e, n) {
        return (
          (this.x = t.x + (e.x - t.x) * n),
          (this.y = t.y + (e.y - t.y) * n),
          (this.z = t.z + (e.z - t.z) * n),
          this
        );
      }
      cross(t) {
        return this.crossVectors(this, t);
      }
      crossVectors(t, e) {
        let n = t.x,
          s = t.y,
          r = t.z,
          a = e.x,
          o = e.y,
          l = e.z;
        return ((this.x = s * l - r * o), (this.y = r * a - n * l), (this.z = n * o - s * a), this);
      }
      projectOnVector(t) {
        let e = t.lengthSq();
        if (e === 0) return this.set(0, 0, 0);
        let n = t.dot(this) / e;
        return this.copy(t).multiplyScalar(n);
      }
      projectOnPlane(t) {
        return (tl.copy(this).projectOnVector(t), this.sub(tl));
      }
      reflect(t) {
        return this.sub(tl.copy(t).multiplyScalar(2 * this.dot(t)));
      }
      angleTo(t) {
        let e = Math.sqrt(this.lengthSq() * t.lengthSq());
        if (e === 0) return Math.PI / 2;
        let n = this.dot(t) / e;
        return Math.acos(Vt(n, -1, 1));
      }
      distanceTo(t) {
        return Math.sqrt(this.distanceToSquared(t));
      }
      distanceToSquared(t) {
        let e = this.x - t.x,
          n = this.y - t.y,
          s = this.z - t.z;
        return e * e + n * n + s * s;
      }
      manhattanDistanceTo(t) {
        return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
      }
      setFromSpherical(t) {
        return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
      }
      setFromSphericalCoords(t, e, n) {
        let s = Math.sin(e) * t;
        return ((this.x = s * Math.sin(n)), (this.y = Math.cos(e) * t), (this.z = s * Math.cos(n)), this);
      }
      setFromCylindrical(t) {
        return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
      }
      setFromCylindricalCoords(t, e, n) {
        return ((this.x = t * Math.sin(e)), (this.y = n), (this.z = t * Math.cos(e)), this);
      }
      setFromMatrixPosition(t) {
        let e = t.elements;
        return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), this);
      }
      setFromMatrixScale(t) {
        let e = this.setFromMatrixColumn(t, 0).length(),
          n = this.setFromMatrixColumn(t, 1).length(),
          s = this.setFromMatrixColumn(t, 2).length();
        return ((this.x = e), (this.y = n), (this.z = s), this);
      }
      setFromMatrixColumn(t, e) {
        return this.fromArray(t.elements, e * 4);
      }
      setFromMatrix3Column(t, e) {
        return this.fromArray(t.elements, e * 3);
      }
      setFromEuler(t) {
        return ((this.x = t._x), (this.y = t._y), (this.z = t._z), this);
      }
      setFromColor(t) {
        return ((this.x = t.r), (this.y = t.g), (this.z = t.b), this);
      }
      equals(t) {
        return t.x === this.x && t.y === this.y && t.z === this.z;
      }
      fromArray(t, e = 0) {
        return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), this);
      }
      toArray(t = [], e = 0) {
        return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), t);
      }
      fromBufferAttribute(t, e) {
        return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), this);
      }
      random() {
        return ((this.x = Math.random()), (this.y = Math.random()), (this.z = Math.random()), this);
      }
      randomDirection() {
        let t = Math.random() * Math.PI * 2,
          e = Math.random() * 2 - 1,
          n = Math.sqrt(1 - e * e);
        return ((this.x = n * Math.cos(t)), (this.y = e), (this.z = n * Math.sin(t)), this);
      }
      *[Symbol.iterator]() {
        (yield this.x, yield this.y, yield this.z);
      }
    };
  dc.prototype.isVector3 = !0;
  var L = dc,
    tl = new L(),
    Uc = new Nn(),
    fc = class fc {
      constructor(t, e, n, s, r, a, o, l, c) {
        ((this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]), t !== void 0 && this.set(t, e, n, s, r, a, o, l, c));
      }
      set(t, e, n, s, r, a, o, l, c) {
        let h = this.elements;
        return (
          (h[0] = t),
          (h[1] = s),
          (h[2] = o),
          (h[3] = e),
          (h[4] = r),
          (h[5] = l),
          (h[6] = n),
          (h[7] = a),
          (h[8] = c),
          this
        );
      }
      identity() {
        return (this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this);
      }
      copy(t) {
        let e = this.elements,
          n = t.elements;
        return (
          (e[0] = n[0]),
          (e[1] = n[1]),
          (e[2] = n[2]),
          (e[3] = n[3]),
          (e[4] = n[4]),
          (e[5] = n[5]),
          (e[6] = n[6]),
          (e[7] = n[7]),
          (e[8] = n[8]),
          this
        );
      }
      extractBasis(t, e, n) {
        return (
          t.setFromMatrix3Column(this, 0),
          e.setFromMatrix3Column(this, 1),
          n.setFromMatrix3Column(this, 2),
          this
        );
      }
      setFromMatrix4(t) {
        let e = t.elements;
        return (this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this);
      }
      multiply(t) {
        return this.multiplyMatrices(this, t);
      }
      premultiply(t) {
        return this.multiplyMatrices(t, this);
      }
      multiplyMatrices(t, e) {
        let n = t.elements,
          s = e.elements,
          r = this.elements,
          a = n[0],
          o = n[3],
          l = n[6],
          c = n[1],
          h = n[4],
          f = n[7],
          u = n[2],
          m = n[5],
          _ = n[8],
          y = s[0],
          p = s[3],
          d = s[6],
          M = s[1],
          A = s[4],
          b = s[7],
          w = s[2],
          T = s[5],
          g = s[8];
        return (
          (r[0] = a * y + o * M + l * w),
          (r[3] = a * p + o * A + l * T),
          (r[6] = a * d + o * b + l * g),
          (r[1] = c * y + h * M + f * w),
          (r[4] = c * p + h * A + f * T),
          (r[7] = c * d + h * b + f * g),
          (r[2] = u * y + m * M + _ * w),
          (r[5] = u * p + m * A + _ * T),
          (r[8] = u * d + m * b + _ * g),
          this
        );
      }
      multiplyScalar(t) {
        let e = this.elements;
        return (
          (e[0] *= t),
          (e[3] *= t),
          (e[6] *= t),
          (e[1] *= t),
          (e[4] *= t),
          (e[7] *= t),
          (e[2] *= t),
          (e[5] *= t),
          (e[8] *= t),
          this
        );
      }
      determinant() {
        let t = this.elements,
          e = t[0],
          n = t[1],
          s = t[2],
          r = t[3],
          a = t[4],
          o = t[5],
          l = t[6],
          c = t[7],
          h = t[8];
        return e * a * h - e * o * c - n * r * h + n * o * l + s * r * c - s * a * l;
      }
      invert() {
        let t = this.elements,
          e = t[0],
          n = t[1],
          s = t[2],
          r = t[3],
          a = t[4],
          o = t[5],
          l = t[6],
          c = t[7],
          h = t[8],
          f = h * a - o * c,
          u = o * l - h * r,
          m = c * r - a * l,
          _ = e * f + n * u + s * m;
        if (_ === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
        let y = 1 / _;
        return (
          (t[0] = f * y),
          (t[1] = (s * c - h * n) * y),
          (t[2] = (o * n - s * a) * y),
          (t[3] = u * y),
          (t[4] = (h * e - s * l) * y),
          (t[5] = (s * r - o * e) * y),
          (t[6] = m * y),
          (t[7] = (n * l - c * e) * y),
          (t[8] = (a * e - n * r) * y),
          this
        );
      }
      transpose() {
        let t,
          e = this.elements;
        return (
          (t = e[1]),
          (e[1] = e[3]),
          (e[3] = t),
          (t = e[2]),
          (e[2] = e[6]),
          (e[6] = t),
          (t = e[5]),
          (e[5] = e[7]),
          (e[7] = t),
          this
        );
      }
      getNormalMatrix(t) {
        return this.setFromMatrix4(t).invert().transpose();
      }
      transposeIntoArray(t) {
        let e = this.elements;
        return (
          (t[0] = e[0]),
          (t[1] = e[3]),
          (t[2] = e[6]),
          (t[3] = e[1]),
          (t[4] = e[4]),
          (t[5] = e[7]),
          (t[6] = e[2]),
          (t[7] = e[5]),
          (t[8] = e[8]),
          this
        );
      }
      setUvTransform(t, e, n, s, r, a, o) {
        let l = Math.cos(r),
          c = Math.sin(r);
        return (
          this.set(n * l, n * c, -n * (l * a + c * o) + a + t, -s * c, s * l, -s * (-c * a + l * o) + o + e, 0, 0, 1),
          this
        );
      }
      scale(t, e) {
        return (
          qs('Matrix3: .scale() is deprecated. Use .makeScale() instead.'),
          this.premultiply(el.makeScale(t, e)),
          this
        );
      }
      rotate(t) {
        return (
          qs('Matrix3: .rotate() is deprecated. Use .makeRotation() instead.'),
          this.premultiply(el.makeRotation(-t)),
          this
        );
      }
      translate(t, e) {
        return (
          qs('Matrix3: .translate() is deprecated. Use .makeTranslation() instead.'),
          this.premultiply(el.makeTranslation(t, e)),
          this
        );
      }
      makeTranslation(t, e) {
        return (t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this);
      }
      makeRotation(t) {
        let e = Math.cos(t),
          n = Math.sin(t);
        return (this.set(e, -n, 0, n, e, 0, 0, 0, 1), this);
      }
      makeScale(t, e) {
        return (this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this);
      }
      equals(t) {
        let e = this.elements,
          n = t.elements;
        for (let s = 0; s < 9; s++) if (e[s] !== n[s]) return !1;
        return !0;
      }
      fromArray(t, e = 0) {
        for (let n = 0; n < 9; n++) this.elements[n] = t[n + e];
        return this;
      }
      toArray(t = [], e = 0) {
        let n = this.elements;
        return (
          (t[e] = n[0]),
          (t[e + 1] = n[1]),
          (t[e + 2] = n[2]),
          (t[e + 3] = n[3]),
          (t[e + 4] = n[4]),
          (t[e + 5] = n[5]),
          (t[e + 6] = n[6]),
          (t[e + 7] = n[7]),
          (t[e + 8] = n[8]),
          t
        );
      }
      clone() {
        return new this.constructor().fromArray(this.elements);
      }
    };
  fc.prototype.isMatrix3 = !0;
  var Gt = fc,
    el = new Gt(),
    Fc = new Gt().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322),
    Oc = new Gt().set(
      3.2409699,
      -1.5373832,
      -0.4986108,
      -0.9692436,
      1.8759675,
      0.0415551,
      0.0556301,
      -0.203977,
      1.0569715,
    );
  function od() {
    let i = {
        enabled: !0,
        workingColorSpace: Js,
        spaces: {},
        convert: function (s, r, a) {
          return (
            this.enabled === !1 ||
              r === a ||
              !r ||
              !a ||
              (this.spaces[r].transfer === se && ((s.r = $n(s.r)), (s.g = $n(s.g)), (s.b = $n(s.b))),
              this.spaces[r].primaries !== this.spaces[a].primaries &&
                (s.applyMatrix3(this.spaces[r].toXYZ), s.applyMatrix3(this.spaces[a].fromXYZ)),
              this.spaces[a].transfer === se && ((s.r = fs(s.r)), (s.g = fs(s.g)), (s.b = fs(s.b)))),
            s
          );
        },
        workingToColorSpace: function (s, r) {
          return this.convert(s, this.workingColorSpace, r);
        },
        colorSpaceToWorking: function (s, r) {
          return this.convert(s, r, this.workingColorSpace);
        },
        getPrimaries: function (s) {
          return this.spaces[s].primaries;
        },
        getTransfer: function (s) {
          return s === ei ? $s : this.spaces[s].transfer;
        },
        getToneMappingMode: function (s) {
          return this.spaces[s].outputColorSpaceConfig.toneMappingMode || 'standard';
        },
        getLuminanceCoefficients: function (s, r = this.workingColorSpace) {
          return s.fromArray(this.spaces[r].luminanceCoefficients);
        },
        define: function (s) {
          Object.assign(this.spaces, s);
        },
        _getMatrix: function (s, r, a) {
          return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ);
        },
        _getDrawingBufferColorSpace: function (s) {
          return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
        },
        _getUnpackColorSpace: function (s = this.workingColorSpace) {
          return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
        },
      },
      t = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06],
      e = [0.2126, 0.7152, 0.0722],
      n = [0.3127, 0.329];
    return (
      i.define({
        [Js]: {
          primaries: t,
          whitePoint: n,
          transfer: $s,
          toXYZ: Fc,
          fromXYZ: Oc,
          luminanceCoefficients: e,
          workingColorSpaceConfig: { unpackColorSpace: dn },
          outputColorSpaceConfig: { drawingBufferColorSpace: dn },
        },
        [dn]: {
          primaries: t,
          whitePoint: n,
          transfer: se,
          toXYZ: Fc,
          fromXYZ: Oc,
          luminanceCoefficients: e,
          outputColorSpaceConfig: { drawingBufferColorSpace: dn },
        },
      }),
      i
    );
  }
  var $t = od();
  function $n(i) {
    return i < 0.04045 ? i * 0.0773993808 : Math.pow(i * 0.9478672986 + 0.0521327014, 2.4);
  }
  function fs(i) {
    return i < 0.0031308 ? i * 12.92 : 1.055 * Math.pow(i, 0.41666) - 0.055;
  }
  var qi,
    Ra = class {
      static getDataURL(t, e = 'image/png') {
        if (/^data:/i.test(t.src) || typeof HTMLCanvasElement == 'undefined') return t.src;
        let n;
        if (t instanceof HTMLCanvasElement) n = t;
        else {
          (qi === void 0 && (qi = Qs('canvas')), (qi.width = t.width), (qi.height = t.height));
          let s = qi.getContext('2d');
          (t instanceof ImageData ? s.putImageData(t, 0, 0) : s.drawImage(t, 0, 0, t.width, t.height), (n = qi));
        }
        return n.toDataURL(e);
      }
      static sRGBToLinear(t) {
        if (
          (typeof HTMLImageElement != 'undefined' && t instanceof HTMLImageElement) ||
          (typeof HTMLCanvasElement != 'undefined' && t instanceof HTMLCanvasElement) ||
          (typeof ImageBitmap != 'undefined' && t instanceof ImageBitmap)
        ) {
          let e = Qs('canvas');
          ((e.width = t.width), (e.height = t.height));
          let n = e.getContext('2d');
          n.drawImage(t, 0, 0, t.width, t.height);
          let s = n.getImageData(0, 0, t.width, t.height),
            r = s.data;
          for (let a = 0; a < r.length; a++) r[a] = $n(r[a] / 255) * 255;
          return (n.putImageData(s, 0, 0), e);
        } else if (t.data) {
          let e = t.data.slice(0);
          for (let n = 0; n < e.length; n++)
            e instanceof Uint8Array || e instanceof Uint8ClampedArray
              ? (e[n] = Math.floor($n(e[n] / 255) * 255))
              : (e[n] = $n(e[n]));
          return { data: e, width: t.width, height: t.height };
        } else return (Dt('ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.'), t);
      }
    },
    ld = 0,
    _s = class {
      constructor(t = null) {
        ((this.isTextureSource = !0),
          Object.defineProperty(this, 'id', { value: ld++ }),
          (this.uuid = yi()),
          (this.data = t),
          (this.dataReady = !0),
          (this.version = 0));
      }
      getSize(t) {
        let e = this.data;
        return (
          typeof HTMLVideoElement != 'undefined' && e instanceof HTMLVideoElement
            ? t.set(e.videoWidth, e.videoHeight, 0)
            : typeof VideoFrame != 'undefined' && e instanceof VideoFrame
              ? t.set(e.displayWidth, e.displayHeight, 0)
              : e !== null
                ? t.set(e.width || 0, e.height || 0, e.depth || 0)
                : t.set(0, 0, 0),
          t
        );
      }
      set needsUpdate(t) {
        t === !0 && this.version++;
      }
      toJSON(t) {
        let e = t === void 0 || typeof t == 'string';
        if (!e && t.images[this.uuid] !== void 0) return t.images[this.uuid];
        let n = { uuid: this.uuid, url: '' },
          s = this.data;
        if (s !== null) {
          let r;
          if (Array.isArray(s)) {
            r = [];
            for (let a = 0, o = s.length; a < o; a++) s[a].isDataTexture ? r.push(nl(s[a].image)) : r.push(nl(s[a]));
          } else r = nl(s);
          n.url = r;
        }
        return (e || (t.images[this.uuid] = n), n);
      }
    };
  function nl(i) {
    return (typeof HTMLImageElement != 'undefined' && i instanceof HTMLImageElement) ||
      (typeof HTMLCanvasElement != 'undefined' && i instanceof HTMLCanvasElement) ||
      (typeof ImageBitmap != 'undefined' && i instanceof ImageBitmap)
      ? Ra.getDataURL(i)
      : i.data
        ? { data: Array.from(i.data), width: i.width, height: i.height, type: i.data.constructor.name }
        : (Dt('Texture: Unable to serialize Texture.'), {});
  }
  var cd = 0,
    il = new L(),
    Ke = class i extends Dn {
      constructor(
        t = i.DEFAULT_IMAGE,
        e = i.DEFAULT_MAPPING,
        n = Ln,
        s = Ln,
        r = $e,
        a = jn,
        o = Cn,
        l = gn,
        c = i.DEFAULT_ANISOTROPY,
        h = ei,
      ) {
        (super(),
          (this.isTexture = !0),
          Object.defineProperty(this, 'id', { value: cd++ }),
          (this.uuid = yi()),
          (this.name = ''),
          (this.source = new _s(t)),
          (this.mipmaps = []),
          (this.mapping = e),
          (this.channel = 0),
          (this.wrapS = n),
          (this.wrapT = s),
          (this.magFilter = r),
          (this.minFilter = a),
          (this.anisotropy = c),
          (this.format = o),
          (this.internalFormat = null),
          (this.type = l),
          (this.offset = new Ht(0, 0)),
          (this.repeat = new Ht(1, 1)),
          (this.center = new Ht(0, 0)),
          (this.rotation = 0),
          (this.matrixAutoUpdate = !0),
          (this.matrix = new Gt()),
          (this.generateMipmaps = !0),
          (this.mipmapsAutoUpdate = !0),
          (this.premultiplyAlpha = !1),
          (this.flipY = !0),
          (this.unpackAlignment = 4),
          (this.colorSpace = h),
          (this.userData = {}),
          (this.updateRanges = []),
          (this.version = 0),
          (this.onUpdate = null),
          (this.renderTarget = null),
          (this.isRenderTargetTexture = !1),
          (this.isArrayTexture = !!(t && t.depth && t.depth > 1)),
          (this.pmremVersion = 0),
          (this.isPMREMTexture = !1),
          (this.normalized = !1));
      }
      get width() {
        return this.source.getSize(il).x;
      }
      get height() {
        return this.source.getSize(il).y;
      }
      get depth() {
        return this.source.getSize(il).z;
      }
      get image() {
        return this.source.data;
      }
      set image(t) {
        this.source.data = t;
      }
      updateMatrix() {
        this.matrix.setUvTransform(
          this.offset.x,
          this.offset.y,
          this.repeat.x,
          this.repeat.y,
          this.rotation,
          this.center.x,
          this.center.y,
        );
      }
      addUpdateRange(t, e) {
        this.updateRanges.push({ start: t, count: e });
      }
      clearUpdateRanges() {
        this.updateRanges.length = 0;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(t) {
        return (
          (this.name = t.name),
          (this.source = t.source),
          (this.mipmaps = t.mipmaps.slice(0)),
          (this.mapping = t.mapping),
          (this.channel = t.channel),
          (this.wrapS = t.wrapS),
          (this.wrapT = t.wrapT),
          (this.magFilter = t.magFilter),
          (this.minFilter = t.minFilter),
          (this.anisotropy = t.anisotropy),
          (this.format = t.format),
          (this.internalFormat = t.internalFormat),
          (this.type = t.type),
          (this.normalized = t.normalized),
          this.offset.copy(t.offset),
          this.repeat.copy(t.repeat),
          this.center.copy(t.center),
          (this.rotation = t.rotation),
          (this.matrixAutoUpdate = t.matrixAutoUpdate),
          this.matrix.copy(t.matrix),
          (this.generateMipmaps = t.generateMipmaps),
          (this.mipmapsAutoUpdate = t.mipmapsAutoUpdate),
          (this.premultiplyAlpha = t.premultiplyAlpha),
          (this.flipY = t.flipY),
          (this.unpackAlignment = t.unpackAlignment),
          (this.colorSpace = t.colorSpace),
          (this.renderTarget = t.renderTarget),
          (this.isRenderTargetTexture = t.isRenderTargetTexture),
          (this.isPMREMTexture = t.isPMREMTexture),
          (this.isArrayTexture = t.isArrayTexture),
          (this.userData = JSON.parse(JSON.stringify(t.userData))),
          (this.needsUpdate = !0),
          this
        );
      }
      setValues(t) {
        for (let e in t) {
          let n = t[e];
          if (n === void 0) {
            Dt(`Texture.setValues(): parameter '${e}' has value of undefined.`);
            continue;
          }
          let s = this[e];
          if (s === void 0) {
            Dt(`Texture.setValues(): property '${e}' does not exist.`);
            continue;
          }
          (s && n && s.isVector2 && n.isVector2) ||
          (s && n && s.isVector3 && n.isVector3) ||
          (s && n && s.isMatrix3 && n.isMatrix3)
            ? s.copy(n)
            : (this[e] = n);
        }
      }
      toJSON(t) {
        let e = t === void 0 || typeof t == 'string';
        if (!e && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
        let n = {
          metadata: { version: 4.7, type: 'Texture', generator: 'Texture.toJSON' },
          uuid: this.uuid,
          name: this.name,
          image: this.source.toJSON(t).uuid,
          mapping: this.mapping,
          channel: this.channel,
          repeat: [this.repeat.x, this.repeat.y],
          offset: [this.offset.x, this.offset.y],
          center: [this.center.x, this.center.y],
          rotation: this.rotation,
          wrap: [this.wrapS, this.wrapT],
          format: this.format,
          internalFormat: this.internalFormat,
          type: this.type,
          normalized: this.normalized,
          colorSpace: this.colorSpace,
          minFilter: this.minFilter,
          magFilter: this.magFilter,
          anisotropy: this.anisotropy,
          flipY: this.flipY,
          generateMipmaps: this.generateMipmaps,
          mipmapsAutoUpdate: this.mipmapsAutoUpdate,
          premultiplyAlpha: this.premultiplyAlpha,
          unpackAlignment: this.unpackAlignment,
        };
        return (
          Object.keys(this.userData).length > 0 && (n.userData = this.userData),
          e || (t.textures[this.uuid] = n),
          n
        );
      }
      dispose() {
        this.dispatchEvent({ type: 'dispose' });
      }
      transformUv(t) {
        if (this.mapping !== Hl) return t;
        if ((t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1))
          switch (this.wrapS) {
            case Ta:
              t.x = t.x - Math.floor(t.x);
              break;
            case Ln:
              t.x = t.x < 0 ? 0 : 1;
              break;
            case wa:
              Math.abs(Math.floor(t.x) % 2) === 1 ? (t.x = Math.ceil(t.x) - t.x) : (t.x = t.x - Math.floor(t.x));
              break;
          }
        if (t.y < 0 || t.y > 1)
          switch (this.wrapT) {
            case Ta:
              t.y = t.y - Math.floor(t.y);
              break;
            case Ln:
              t.y = t.y < 0 ? 0 : 1;
              break;
            case wa:
              Math.abs(Math.floor(t.y) % 2) === 1 ? (t.y = Math.ceil(t.y) - t.y) : (t.y = t.y - Math.floor(t.y));
              break;
          }
        return (this.flipY && (t.y = 1 - t.y), t);
      }
      set needsUpdate(t) {
        t === !0 && (this.version++, (this.source.needsUpdate = !0));
      }
      set needsPMREMUpdate(t) {
        t === !0 && this.pmremVersion++;
      }
    };
  Ke.DEFAULT_IMAGE = null;
  Ke.DEFAULT_MAPPING = Hl;
  Ke.DEFAULT_ANISOTROPY = 1;
  var pc = class pc {
    constructor(t = 0, e = 0, n = 0, s = 1) {
      ((this.x = t), (this.y = e), (this.z = n), (this.w = s));
    }
    get width() {
      return this.z;
    }
    set width(t) {
      this.z = t;
    }
    get height() {
      return this.w;
    }
    set height(t) {
      this.w = t;
    }
    set(t, e, n, s) {
      return ((this.x = t), (this.y = e), (this.z = n), (this.w = s), this);
    }
    setScalar(t) {
      return ((this.x = t), (this.y = t), (this.z = t), (this.w = t), this);
    }
    setX(t) {
      return ((this.x = t), this);
    }
    setY(t) {
      return ((this.y = t), this);
    }
    setZ(t) {
      return ((this.z = t), this);
    }
    setW(t) {
      return ((this.w = t), this);
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        case 3:
          this.w = e;
          break;
        default:
          throw new Error('THREE.Vector4: index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error('THREE.Vector4: index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t) {
      return ((this.x = t.x), (this.y = t.y), (this.z = t.z), (this.w = t.w !== void 0 ? t.w : 1), this);
    }
    add(t) {
      return ((this.x += t.x), (this.y += t.y), (this.z += t.z), (this.w += t.w), this);
    }
    addScalar(t) {
      return ((this.x += t), (this.y += t), (this.z += t), (this.w += t), this);
    }
    addVectors(t, e) {
      return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), (this.w = t.w + e.w), this);
    }
    addScaledVector(t, e) {
      return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), (this.w += t.w * e), this);
    }
    sub(t) {
      return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), (this.w -= t.w), this);
    }
    subScalar(t) {
      return ((this.x -= t), (this.y -= t), (this.z -= t), (this.w -= t), this);
    }
    subVectors(t, e) {
      return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), (this.w = t.w - e.w), this);
    }
    multiply(t) {
      return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), (this.w *= t.w), this);
    }
    multiplyScalar(t) {
      return ((this.x *= t), (this.y *= t), (this.z *= t), (this.w *= t), this);
    }
    applyMatrix4(t) {
      let e = this.x,
        n = this.y,
        s = this.z,
        r = this.w,
        a = t.elements;
      return (
        (this.x = a[0] * e + a[4] * n + a[8] * s + a[12] * r),
        (this.y = a[1] * e + a[5] * n + a[9] * s + a[13] * r),
        (this.z = a[2] * e + a[6] * n + a[10] * s + a[14] * r),
        (this.w = a[3] * e + a[7] * n + a[11] * s + a[15] * r),
        this
      );
    }
    divide(t) {
      return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), (this.w /= t.w), this);
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    setAxisAngleFromQuaternion(t) {
      this.w = 2 * Math.acos(t.w);
      let e = Math.sqrt(1 - t.w * t.w);
      return (
        e < 1e-4
          ? ((this.x = 1), (this.y = 0), (this.z = 0))
          : ((this.x = t.x / e), (this.y = t.y / e), (this.z = t.z / e)),
        this
      );
    }
    setAxisAngleFromRotationMatrix(t) {
      let e,
        n,
        s,
        r,
        l = t.elements,
        c = l[0],
        h = l[4],
        f = l[8],
        u = l[1],
        m = l[5],
        _ = l[9],
        y = l[2],
        p = l[6],
        d = l[10];
      if (Math.abs(h - u) < 0.01 && Math.abs(f - y) < 0.01 && Math.abs(_ - p) < 0.01) {
        if (Math.abs(h + u) < 0.1 && Math.abs(f + y) < 0.1 && Math.abs(_ + p) < 0.1 && Math.abs(c + m + d - 3) < 0.1)
          return (this.set(1, 0, 0, 0), this);
        e = Math.PI;
        let A = (c + 1) / 2,
          b = (m + 1) / 2,
          w = (d + 1) / 2,
          T = (h + u) / 4,
          g = (f + y) / 4,
          S = (_ + p) / 4;
        return (
          A > b && A > w
            ? A < 0.01
              ? ((n = 0), (s = 0.707106781), (r = 0.707106781))
              : ((n = Math.sqrt(A)), (s = T / n), (r = g / n))
            : b > w
              ? b < 0.01
                ? ((n = 0.707106781), (s = 0), (r = 0.707106781))
                : ((s = Math.sqrt(b)), (n = T / s), (r = S / s))
              : w < 0.01
                ? ((n = 0.707106781), (s = 0.707106781), (r = 0))
                : ((r = Math.sqrt(w)), (n = g / r), (s = S / r)),
          this.set(n, s, r, e),
          this
        );
      }
      let M = Math.sqrt((p - _) * (p - _) + (f - y) * (f - y) + (u - h) * (u - h));
      return (
        Math.abs(M) < 0.001 && (M = 1),
        (this.x = (p - _) / M),
        (this.y = (f - y) / M),
        (this.z = (u - h) / M),
        (this.w = Math.acos((c + m + d - 1) / 2)),
        this
      );
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), (this.w = e[15]), this);
    }
    min(t) {
      return (
        (this.x = Math.min(this.x, t.x)),
        (this.y = Math.min(this.y, t.y)),
        (this.z = Math.min(this.z, t.z)),
        (this.w = Math.min(this.w, t.w)),
        this
      );
    }
    max(t) {
      return (
        (this.x = Math.max(this.x, t.x)),
        (this.y = Math.max(this.y, t.y)),
        (this.z = Math.max(this.z, t.z)),
        (this.w = Math.max(this.w, t.w)),
        this
      );
    }
    clamp(t, e) {
      return (
        (this.x = Vt(this.x, t.x, e.x)),
        (this.y = Vt(this.y, t.y, e.y)),
        (this.z = Vt(this.z, t.z, e.z)),
        (this.w = Vt(this.w, t.w, e.w)),
        this
      );
    }
    clampScalar(t, e) {
      return (
        (this.x = Vt(this.x, t, e)),
        (this.y = Vt(this.y, t, e)),
        (this.z = Vt(this.z, t, e)),
        (this.w = Vt(this.w, t, e)),
        this
      );
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Vt(n, t, e));
    }
    floor() {
      return (
        (this.x = Math.floor(this.x)),
        (this.y = Math.floor(this.y)),
        (this.z = Math.floor(this.z)),
        (this.w = Math.floor(this.w)),
        this
      );
    }
    ceil() {
      return (
        (this.x = Math.ceil(this.x)),
        (this.y = Math.ceil(this.y)),
        (this.z = Math.ceil(this.z)),
        (this.w = Math.ceil(this.w)),
        this
      );
    }
    round() {
      return (
        (this.x = Math.round(this.x)),
        (this.y = Math.round(this.y)),
        (this.z = Math.round(this.z)),
        (this.w = Math.round(this.w)),
        this
      );
    }
    roundToZero() {
      return (
        (this.x = Math.trunc(this.x)),
        (this.y = Math.trunc(this.y)),
        (this.z = Math.trunc(this.z)),
        (this.w = Math.trunc(this.w)),
        this
      );
    }
    negate() {
      return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), (this.w = -this.w), this);
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return (
        (this.x += (t.x - this.x) * e),
        (this.y += (t.y - this.y) * e),
        (this.z += (t.z - this.z) * e),
        (this.w += (t.w - this.w) * e),
        this
      );
    }
    lerpVectors(t, e, n) {
      return (
        (this.x = t.x + (e.x - t.x) * n),
        (this.y = t.y + (e.y - t.y) * n),
        (this.z = t.z + (e.z - t.z) * n),
        (this.w = t.w + (e.w - t.w) * n),
        this
      );
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
    }
    fromArray(t, e = 0) {
      return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), (this.w = t[e + 3]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), (t[e + 3] = this.w), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), (this.w = t.getW(e)), this);
    }
    random() {
      return (
        (this.x = Math.random()),
        (this.y = Math.random()),
        (this.z = Math.random()),
        (this.w = Math.random()),
        this
      );
    }
    *[Symbol.iterator]() {
      (yield this.x, yield this.y, yield this.z, yield this.w);
    }
  };
  pc.prototype.isVector4 = !0;
  var Kt = pc,
    Ca = class extends Dn {
      constructor(t = 1, e = 1, n = {}) {
        (super(),
          (n = Object.assign(
            {
              generateMipmaps: !1,
              internalFormat: null,
              minFilter: $e,
              depthBuffer: !0,
              stencilBuffer: !1,
              resolveColorBuffer: !0,
              resolveDepthBuffer: !0,
              resolveStencilBuffer: !0,
              storeMultisampledColorBuffer: !0,
              storeMultisampledDepthBuffer: !0,
              storeMultisampledStencilBuffer: !0,
              depthTexture: null,
              samples: 0,
              count: 1,
              depth: 1,
              multiview: !1,
              useArrayDepthTexture: !1,
            },
            n,
          )),
          (this.isRenderTarget = !0),
          (this.width = t),
          (this.height = e),
          (this.depth = n.depth),
          (this.scissor = new Kt(0, 0, t, e)),
          (this.scissorTest = !1),
          (this.viewport = new Kt(0, 0, t, e)),
          (this.textures = []));
        let s = n.count;
        for (let r = 0; r < s; r++)
          ((this.textures[r] = new Ke({ width: t, height: e, depth: n.depth })),
            (this.textures[r].isRenderTargetTexture = !0),
            (this.textures[r].renderTarget = this));
        (this._setTextureOptions(n),
          (this.depthBuffer = n.depthBuffer),
          (this.stencilBuffer = n.stencilBuffer),
          (this.resolveColorBuffer = n.resolveColorBuffer),
          (this.resolveDepthBuffer = n.resolveDepthBuffer),
          (this.resolveStencilBuffer = n.resolveStencilBuffer),
          (this.storeMultisampledColorBuffer = n.storeMultisampledColorBuffer),
          (this.storeMultisampledDepthBuffer = n.storeMultisampledDepthBuffer),
          (this.storeMultisampledStencilBuffer = n.storeMultisampledStencilBuffer),
          (this._depthTexture = null),
          (this.depthTexture = n.depthTexture),
          (this.samples = n.samples),
          (this.multiview = n.multiview),
          (this.useArrayDepthTexture = n.useArrayDepthTexture));
      }
      _setTextureOptions(t = {}) {
        let e = { minFilter: $e, generateMipmaps: !1, flipY: !1, internalFormat: null };
        (t.mapping !== void 0 && (e.mapping = t.mapping),
          t.wrapS !== void 0 && (e.wrapS = t.wrapS),
          t.wrapT !== void 0 && (e.wrapT = t.wrapT),
          t.wrapR !== void 0 && (e.wrapR = t.wrapR),
          t.magFilter !== void 0 && (e.magFilter = t.magFilter),
          t.minFilter !== void 0 && (e.minFilter = t.minFilter),
          t.format !== void 0 && (e.format = t.format),
          t.type !== void 0 && (e.type = t.type),
          t.anisotropy !== void 0 && (e.anisotropy = t.anisotropy),
          t.colorSpace !== void 0 && (e.colorSpace = t.colorSpace),
          t.flipY !== void 0 && (e.flipY = t.flipY),
          t.generateMipmaps !== void 0 && (e.generateMipmaps = t.generateMipmaps),
          t.mipmapsAutoUpdate !== void 0 && (e.mipmapsAutoUpdate = t.mipmapsAutoUpdate),
          t.internalFormat !== void 0 && (e.internalFormat = t.internalFormat));
        for (let n = 0; n < this.textures.length; n++) this.textures[n].setValues(e);
      }
      get texture() {
        return this.textures[0];
      }
      set texture(t) {
        this.textures[0] = t;
      }
      set depthTexture(t) {
        (this._depthTexture !== null &&
          this._depthTexture.renderTarget === this &&
          (this._depthTexture.renderTarget = null),
          t !== null && t.renderTarget === null && (t.renderTarget = this),
          (this._depthTexture = t));
      }
      get depthTexture() {
        return this._depthTexture;
      }
      setSize(t, e, n = 1) {
        if (this.width !== t || this.height !== e || this.depth !== n) {
          ((this.width = t), (this.height = e), (this.depth = n));
          for (let s = 0, r = this.textures.length; s < r; s++)
            ((this.textures[s].image.width = t),
              (this.textures[s].image.height = e),
              (this.textures[s].image.depth = n),
              this.textures[s].isData3DTexture !== !0 &&
                (this.textures[s].isArrayTexture = this.textures[s].image.depth > 1));
          this.dispose();
        }
        (this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e));
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(t) {
        ((this.width = t.width),
          (this.height = t.height),
          (this.depth = t.depth),
          this.scissor.copy(t.scissor),
          (this.scissorTest = t.scissorTest),
          this.viewport.copy(t.viewport),
          (this.textures.length = 0));
        for (let e = 0, n = t.textures.length; e < n; e++) {
          ((this.textures[e] = t.textures[e].clone()),
            (this.textures[e].isRenderTargetTexture = !0),
            (this.textures[e].renderTarget = this));
          let s = Object.assign({}, t.textures[e].image);
          this.textures[e].source = new _s(s);
        }
        if (
          ((this.depthBuffer = t.depthBuffer),
          (this.stencilBuffer = t.stencilBuffer),
          (this.resolveColorBuffer = t.resolveColorBuffer),
          (this.resolveDepthBuffer = t.resolveDepthBuffer),
          (this.resolveStencilBuffer = t.resolveStencilBuffer),
          (this.storeMultisampledColorBuffer = t.storeMultisampledColorBuffer),
          (this.storeMultisampledDepthBuffer = t.storeMultisampledDepthBuffer),
          (this.storeMultisampledStencilBuffer = t.storeMultisampledStencilBuffer),
          t.depthTexture !== null)
        )
          if (t.depthTexture.renderTarget === t) {
            let e = t.depthTexture.clone();
            ((e.renderTarget = null), (this.depthTexture = e));
          } else this.depthTexture = t.depthTexture;
        else this.depthTexture = null;
        return (
          (this.samples = t.samples),
          (this.multiview = t.multiview),
          (this.useArrayDepthTexture = t.useArrayDepthTexture),
          this
        );
      }
      dispose() {
        this.dispatchEvent({ type: 'dispose' });
      }
    },
    fn = class extends Ca {
      constructor(t = 1, e = 1, n = {}) {
        (super(t, e, n), (this.isWebGLRenderTarget = !0));
      }
    },
    tr = class extends Ke {
      constructor(t = null, e = 1, n = 1, s = 1) {
        (super(null),
          (this.isDataArrayTexture = !0),
          (this.image = { data: t, width: e, height: n, depth: s }),
          (this.magFilter = Pe),
          (this.minFilter = Pe),
          (this.wrapR = Ln),
          (this.generateMipmaps = !1),
          (this.flipY = !1),
          (this.unpackAlignment = 1),
          (this.layerUpdates = new Set()));
      }
      copy(t) {
        return (super.copy(t), (this.wrapR = t.wrapR), this);
      }
      addLayerUpdate(t) {
        this.layerUpdates.add(t);
      }
      clearLayerUpdates() {
        this.layerUpdates.clear();
      }
    };
  var Pa = class extends Ke {
    constructor(t = null, e = 1, n = 1, s = 1) {
      (super(null),
        (this.isData3DTexture = !0),
        (this.image = { data: t, width: e, height: n, depth: s }),
        (this.magFilter = Pe),
        (this.minFilter = Pe),
        (this.wrapR = Ln),
        (this.generateMipmaps = !1),
        (this.flipY = !1),
        (this.unpackAlignment = 1));
    }
    copy(t) {
      return (super.copy(t), (this.wrapR = t.wrapR), this);
    }
  };
  var $a = class $a {
    constructor(t, e, n, s, r, a, o, l, c, h, f, u, m, _, y, p) {
      ((this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
        t !== void 0 && this.set(t, e, n, s, r, a, o, l, c, h, f, u, m, _, y, p));
    }
    set(t, e, n, s, r, a, o, l, c, h, f, u, m, _, y, p) {
      let d = this.elements;
      return (
        (d[0] = t),
        (d[4] = e),
        (d[8] = n),
        (d[12] = s),
        (d[1] = r),
        (d[5] = a),
        (d[9] = o),
        (d[13] = l),
        (d[2] = c),
        (d[6] = h),
        (d[10] = f),
        (d[14] = u),
        (d[3] = m),
        (d[7] = _),
        (d[11] = y),
        (d[15] = p),
        this
      );
    }
    identity() {
      return (this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
    }
    clone() {
      return new $a().fromArray(this.elements);
    }
    copy(t) {
      let e = this.elements,
        n = t.elements;
      return (
        (e[0] = n[0]),
        (e[1] = n[1]),
        (e[2] = n[2]),
        (e[3] = n[3]),
        (e[4] = n[4]),
        (e[5] = n[5]),
        (e[6] = n[6]),
        (e[7] = n[7]),
        (e[8] = n[8]),
        (e[9] = n[9]),
        (e[10] = n[10]),
        (e[11] = n[11]),
        (e[12] = n[12]),
        (e[13] = n[13]),
        (e[14] = n[14]),
        (e[15] = n[15]),
        this
      );
    }
    copyPosition(t) {
      let e = this.elements,
        n = t.elements;
      return ((e[12] = n[12]), (e[13] = n[13]), (e[14] = n[14]), this);
    }
    setFromMatrix3(t) {
      let e = t.elements;
      return (this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this);
    }
    extractBasis(t, e, n) {
      return this.determinantAffine() === 0
        ? (t.set(1, 0, 0), e.set(0, 1, 0), n.set(0, 0, 1), this)
        : (t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
    }
    makeBasis(t, e, n) {
      return (this.set(t.x, e.x, n.x, 0, t.y, e.y, n.y, 0, t.z, e.z, n.z, 0, 0, 0, 0, 1), this);
    }
    extractRotation(t) {
      if (t.determinantAffine() === 0) return this.identity();
      let e = this.elements,
        n = t.elements,
        s = 1 / Yi.setFromMatrixColumn(t, 0).length(),
        r = 1 / Yi.setFromMatrixColumn(t, 1).length(),
        a = 1 / Yi.setFromMatrixColumn(t, 2).length();
      return (
        (e[0] = n[0] * s),
        (e[1] = n[1] * s),
        (e[2] = n[2] * s),
        (e[3] = 0),
        (e[4] = n[4] * r),
        (e[5] = n[5] * r),
        (e[6] = n[6] * r),
        (e[7] = 0),
        (e[8] = n[8] * a),
        (e[9] = n[9] * a),
        (e[10] = n[10] * a),
        (e[11] = 0),
        (e[12] = 0),
        (e[13] = 0),
        (e[14] = 0),
        (e[15] = 1),
        this
      );
    }
    makeRotationFromEuler(t) {
      let e = this.elements,
        n = t.x,
        s = t.y,
        r = t.z,
        a = Math.cos(n),
        o = Math.sin(n),
        l = Math.cos(s),
        c = Math.sin(s),
        h = Math.cos(r),
        f = Math.sin(r);
      if (t.order === 'XYZ') {
        let u = a * h,
          m = a * f,
          _ = o * h,
          y = o * f;
        ((e[0] = l * h),
          (e[4] = -l * f),
          (e[8] = c),
          (e[1] = m + _ * c),
          (e[5] = u - y * c),
          (e[9] = -o * l),
          (e[2] = y - u * c),
          (e[6] = _ + m * c),
          (e[10] = a * l));
      } else if (t.order === 'YXZ') {
        let u = l * h,
          m = l * f,
          _ = c * h,
          y = c * f;
        ((e[0] = u + y * o),
          (e[4] = _ * o - m),
          (e[8] = a * c),
          (e[1] = a * f),
          (e[5] = a * h),
          (e[9] = -o),
          (e[2] = m * o - _),
          (e[6] = y + u * o),
          (e[10] = a * l));
      } else if (t.order === 'ZXY') {
        let u = l * h,
          m = l * f,
          _ = c * h,
          y = c * f;
        ((e[0] = u - y * o),
          (e[4] = -a * f),
          (e[8] = _ + m * o),
          (e[1] = m + _ * o),
          (e[5] = a * h),
          (e[9] = y - u * o),
          (e[2] = -a * c),
          (e[6] = o),
          (e[10] = a * l));
      } else if (t.order === 'ZYX') {
        let u = a * h,
          m = a * f,
          _ = o * h,
          y = o * f;
        ((e[0] = l * h),
          (e[4] = _ * c - m),
          (e[8] = u * c + y),
          (e[1] = l * f),
          (e[5] = y * c + u),
          (e[9] = m * c - _),
          (e[2] = -c),
          (e[6] = o * l),
          (e[10] = a * l));
      } else if (t.order === 'YZX') {
        let u = a * l,
          m = a * c,
          _ = o * l,
          y = o * c;
        ((e[0] = l * h),
          (e[4] = y - u * f),
          (e[8] = _ * f + m),
          (e[1] = f),
          (e[5] = a * h),
          (e[9] = -o * h),
          (e[2] = -c * h),
          (e[6] = m * f + _),
          (e[10] = u - y * f));
      } else if (t.order === 'XZY') {
        let u = a * l,
          m = a * c,
          _ = o * l,
          y = o * c;
        ((e[0] = l * h),
          (e[4] = -f),
          (e[8] = c * h),
          (e[1] = u * f + y),
          (e[5] = a * h),
          (e[9] = m * f - _),
          (e[2] = _ * f - m),
          (e[6] = o * h),
          (e[10] = y * f + u));
      }
      return ((e[3] = 0), (e[7] = 0), (e[11] = 0), (e[12] = 0), (e[13] = 0), (e[14] = 0), (e[15] = 1), this);
    }
    makeRotationFromQuaternion(t) {
      return this.compose(hd, t, ud);
    }
    lookAt(t, e, n) {
      let s = this.elements;
      return (
        hn.subVectors(t, e),
        hn.lengthSq() === 0 && (hn.z = 1),
        hn.normalize(),
        si.crossVectors(n, hn),
        si.lengthSq() === 0 &&
          (Math.abs(n.z) === 1 ? (hn.x += 1e-4) : (hn.z += 1e-4), hn.normalize(), si.crossVectors(n, hn)),
        si.normalize(),
        Br.crossVectors(hn, si),
        (s[0] = si.x),
        (s[4] = Br.x),
        (s[8] = hn.x),
        (s[1] = si.y),
        (s[5] = Br.y),
        (s[9] = hn.y),
        (s[2] = si.z),
        (s[6] = Br.z),
        (s[10] = hn.z),
        this
      );
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let n = t.elements,
        s = e.elements,
        r = this.elements,
        a = n[0],
        o = n[4],
        l = n[8],
        c = n[12],
        h = n[1],
        f = n[5],
        u = n[9],
        m = n[13],
        _ = n[2],
        y = n[6],
        p = n[10],
        d = n[14],
        M = n[3],
        A = n[7],
        b = n[11],
        w = n[15],
        T = s[0],
        g = s[4],
        S = s[8],
        U = s[12],
        I = s[1],
        N = s[5],
        O = s[9],
        W = s[13],
        C = s[2],
        H = s[6],
        J = s[10],
        k = s[14],
        it = s[3],
        q = s[7],
        j = s[11],
        tt = s[15];
      return (
        (r[0] = a * T + o * I + l * C + c * it),
        (r[4] = a * g + o * N + l * H + c * q),
        (r[8] = a * S + o * O + l * J + c * j),
        (r[12] = a * U + o * W + l * k + c * tt),
        (r[1] = h * T + f * I + u * C + m * it),
        (r[5] = h * g + f * N + u * H + m * q),
        (r[9] = h * S + f * O + u * J + m * j),
        (r[13] = h * U + f * W + u * k + m * tt),
        (r[2] = _ * T + y * I + p * C + d * it),
        (r[6] = _ * g + y * N + p * H + d * q),
        (r[10] = _ * S + y * O + p * J + d * j),
        (r[14] = _ * U + y * W + p * k + d * tt),
        (r[3] = M * T + A * I + b * C + w * it),
        (r[7] = M * g + A * N + b * H + w * q),
        (r[11] = M * S + A * O + b * J + w * j),
        (r[15] = M * U + A * W + b * k + w * tt),
        this
      );
    }
    multiplyScalar(t) {
      let e = this.elements;
      return (
        (e[0] *= t),
        (e[4] *= t),
        (e[8] *= t),
        (e[12] *= t),
        (e[1] *= t),
        (e[5] *= t),
        (e[9] *= t),
        (e[13] *= t),
        (e[2] *= t),
        (e[6] *= t),
        (e[10] *= t),
        (e[14] *= t),
        (e[3] *= t),
        (e[7] *= t),
        (e[11] *= t),
        (e[15] *= t),
        this
      );
    }
    determinant() {
      let t = this.elements,
        e = t[0],
        n = t[4],
        s = t[8],
        r = t[12],
        a = t[1],
        o = t[5],
        l = t[9],
        c = t[13],
        h = t[2],
        f = t[6],
        u = t[10],
        m = t[14],
        _ = t[3],
        y = t[7],
        p = t[11],
        d = t[15],
        M = l * m - c * u,
        A = o * m - c * f,
        b = o * u - l * f,
        w = a * m - c * h,
        T = a * u - l * h,
        g = a * f - o * h;
      return (
        e * (y * M - p * A + d * b) -
        n * (_ * M - p * w + d * T) +
        s * (_ * A - y * w + d * g) -
        r * (_ * b - y * T + p * g)
      );
    }
    determinantAffine() {
      let t = this.elements,
        e = t[0],
        n = t[4],
        s = t[8],
        r = t[1],
        a = t[5],
        o = t[9],
        l = t[2],
        c = t[6],
        h = t[10];
      return e * (a * h - o * c) - n * (r * h - o * l) + s * (r * c - a * l);
    }
    transpose() {
      let t = this.elements,
        e;
      return (
        (e = t[1]),
        (t[1] = t[4]),
        (t[4] = e),
        (e = t[2]),
        (t[2] = t[8]),
        (t[8] = e),
        (e = t[6]),
        (t[6] = t[9]),
        (t[9] = e),
        (e = t[3]),
        (t[3] = t[12]),
        (t[12] = e),
        (e = t[7]),
        (t[7] = t[13]),
        (t[13] = e),
        (e = t[11]),
        (t[11] = t[14]),
        (t[14] = e),
        this
      );
    }
    setPosition(t, e, n) {
      let s = this.elements;
      return (
        t.isVector3 ? ((s[12] = t.x), (s[13] = t.y), (s[14] = t.z)) : ((s[12] = t), (s[13] = e), (s[14] = n)),
        this
      );
    }
    invert() {
      let t = this.elements,
        e = t[0],
        n = t[1],
        s = t[2],
        r = t[3],
        a = t[4],
        o = t[5],
        l = t[6],
        c = t[7],
        h = t[8],
        f = t[9],
        u = t[10],
        m = t[11],
        _ = t[12],
        y = t[13],
        p = t[14],
        d = t[15],
        M = e * o - n * a,
        A = e * l - s * a,
        b = e * c - r * a,
        w = n * l - s * o,
        T = n * c - r * o,
        g = s * c - r * l,
        S = h * y - f * _,
        U = h * p - u * _,
        I = h * d - m * _,
        N = f * p - u * y,
        O = f * d - m * y,
        W = u * d - m * p,
        C = M * W - A * O + b * N + w * I - T * U + g * S;
      if (C === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      let H = 1 / C;
      return (
        (t[0] = (o * W - l * O + c * N) * H),
        (t[1] = (s * O - n * W - r * N) * H),
        (t[2] = (y * g - p * T + d * w) * H),
        (t[3] = (u * T - f * g - m * w) * H),
        (t[4] = (l * I - a * W - c * U) * H),
        (t[5] = (e * W - s * I + r * U) * H),
        (t[6] = (p * b - _ * g - d * A) * H),
        (t[7] = (h * g - u * b + m * A) * H),
        (t[8] = (a * O - o * I + c * S) * H),
        (t[9] = (n * I - e * O - r * S) * H),
        (t[10] = (_ * T - y * b + d * M) * H),
        (t[11] = (f * b - h * T - m * M) * H),
        (t[12] = (o * U - a * N - l * S) * H),
        (t[13] = (e * N - n * U + s * S) * H),
        (t[14] = (y * A - _ * w - p * M) * H),
        (t[15] = (h * w - f * A + u * M) * H),
        this
      );
    }
    scale(t) {
      let e = this.elements,
        n = t.x,
        s = t.y,
        r = t.z;
      return (
        (e[0] *= n),
        (e[4] *= s),
        (e[8] *= r),
        (e[1] *= n),
        (e[5] *= s),
        (e[9] *= r),
        (e[2] *= n),
        (e[6] *= s),
        (e[10] *= r),
        (e[3] *= n),
        (e[7] *= s),
        (e[11] *= r),
        this
      );
    }
    getMaxScaleOnAxis() {
      let t = this.elements,
        e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2],
        n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6],
        s = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(e, n, s));
    }
    makeTranslation(t, e, n) {
      return (
        t.isVector3
          ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1)
          : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, n, 0, 0, 0, 1),
        this
      );
    }
    makeRotationX(t) {
      let e = Math.cos(t),
        n = Math.sin(t);
      return (this.set(1, 0, 0, 0, 0, e, -n, 0, 0, n, e, 0, 0, 0, 0, 1), this);
    }
    makeRotationY(t) {
      let e = Math.cos(t),
        n = Math.sin(t);
      return (this.set(e, 0, n, 0, 0, 1, 0, 0, -n, 0, e, 0, 0, 0, 0, 1), this);
    }
    makeRotationZ(t) {
      let e = Math.cos(t),
        n = Math.sin(t);
      return (this.set(e, -n, 0, 0, n, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
    }
    makeRotationAxis(t, e) {
      let n = Math.cos(e),
        s = Math.sin(e),
        r = 1 - n,
        a = t.x,
        o = t.y,
        l = t.z,
        c = r * a,
        h = r * o;
      return (
        this.set(
          c * a + n,
          c * o - s * l,
          c * l + s * o,
          0,
          c * o + s * l,
          h * o + n,
          h * l - s * a,
          0,
          c * l - s * o,
          h * l + s * a,
          r * l * l + n,
          0,
          0,
          0,
          0,
          1,
        ),
        this
      );
    }
    makeScale(t, e, n) {
      return (this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this);
    }
    makeShear(t, e, n, s, r, a) {
      return (this.set(1, n, r, 0, t, 1, a, 0, e, s, 1, 0, 0, 0, 0, 1), this);
    }
    compose(t, e, n) {
      let s = this.elements,
        r = e._x,
        a = e._y,
        o = e._z,
        l = e._w,
        c = r + r,
        h = a + a,
        f = o + o,
        u = r * c,
        m = r * h,
        _ = r * f,
        y = a * h,
        p = a * f,
        d = o * f,
        M = l * c,
        A = l * h,
        b = l * f,
        w = n.x,
        T = n.y,
        g = n.z;
      return (
        (s[0] = (1 - (y + d)) * w),
        (s[1] = (m + b) * w),
        (s[2] = (_ - A) * w),
        (s[3] = 0),
        (s[4] = (m - b) * T),
        (s[5] = (1 - (u + d)) * T),
        (s[6] = (p + M) * T),
        (s[7] = 0),
        (s[8] = (_ + A) * g),
        (s[9] = (p - M) * g),
        (s[10] = (1 - (u + y)) * g),
        (s[11] = 0),
        (s[12] = t.x),
        (s[13] = t.y),
        (s[14] = t.z),
        (s[15] = 1),
        this
      );
    }
    decompose(t, e, n) {
      let s = this.elements;
      ((t.x = s[12]), (t.y = s[13]), (t.z = s[14]));
      let r = this.determinantAffine();
      if (r === 0) return (n.set(1, 1, 1), e.identity(), this);
      let a = Yi.set(s[0], s[1], s[2]).length(),
        o = Yi.set(s[4], s[5], s[6]).length(),
        l = Yi.set(s[8], s[9], s[10]).length();
      (r < 0 && (a = -a), bn.copy(this));
      let c = 1 / a,
        h = 1 / o,
        f = 1 / l;
      return (
        (bn.elements[0] *= c),
        (bn.elements[1] *= c),
        (bn.elements[2] *= c),
        (bn.elements[4] *= h),
        (bn.elements[5] *= h),
        (bn.elements[6] *= h),
        (bn.elements[8] *= f),
        (bn.elements[9] *= f),
        (bn.elements[10] *= f),
        e.setFromRotationMatrix(bn),
        (n.x = a),
        (n.y = o),
        (n.z = l),
        this
      );
    }
    makePerspective(t, e, n, s, r, a, o = vn, l = !1) {
      let c = this.elements,
        h = (2 * r) / (e - t),
        f = (2 * r) / (n - s),
        u = (e + t) / (e - t),
        m = (n + s) / (n - s),
        _,
        y;
      if (l) ((_ = r / (a - r)), (y = (a * r) / (a - r)));
      else if (o === vn) ((_ = -(a + r) / (a - r)), (y = (-2 * a * r) / (a - r)));
      else if (o === Ks) ((_ = -a / (a - r)), (y = (-a * r) / (a - r)));
      else throw new Error('THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + o);
      return (
        (c[0] = h),
        (c[4] = 0),
        (c[8] = u),
        (c[12] = 0),
        (c[1] = 0),
        (c[5] = f),
        (c[9] = m),
        (c[13] = 0),
        (c[2] = 0),
        (c[6] = 0),
        (c[10] = _),
        (c[14] = y),
        (c[3] = 0),
        (c[7] = 0),
        (c[11] = -1),
        (c[15] = 0),
        this
      );
    }
    makeOrthographic(t, e, n, s, r, a, o = vn, l = !1) {
      let c = this.elements,
        h = 2 / (e - t),
        f = 2 / (n - s),
        u = -(e + t) / (e - t),
        m = -(n + s) / (n - s),
        _,
        y;
      if (l) ((_ = 1 / (a - r)), (y = a / (a - r)));
      else if (o === vn) ((_ = -2 / (a - r)), (y = -(a + r) / (a - r)));
      else if (o === Ks) ((_ = -1 / (a - r)), (y = -r / (a - r)));
      else throw new Error('THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + o);
      return (
        (c[0] = h),
        (c[4] = 0),
        (c[8] = 0),
        (c[12] = u),
        (c[1] = 0),
        (c[5] = f),
        (c[9] = 0),
        (c[13] = m),
        (c[2] = 0),
        (c[6] = 0),
        (c[10] = _),
        (c[14] = y),
        (c[3] = 0),
        (c[7] = 0),
        (c[11] = 0),
        (c[15] = 1),
        this
      );
    }
    equals(t) {
      let e = this.elements,
        n = t.elements;
      for (let s = 0; s < 16; s++) if (e[s] !== n[s]) return !1;
      return !0;
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 16; n++) this.elements[n] = t[n + e];
      return this;
    }
    toArray(t = [], e = 0) {
      let n = this.elements;
      return (
        (t[e] = n[0]),
        (t[e + 1] = n[1]),
        (t[e + 2] = n[2]),
        (t[e + 3] = n[3]),
        (t[e + 4] = n[4]),
        (t[e + 5] = n[5]),
        (t[e + 6] = n[6]),
        (t[e + 7] = n[7]),
        (t[e + 8] = n[8]),
        (t[e + 9] = n[9]),
        (t[e + 10] = n[10]),
        (t[e + 11] = n[11]),
        (t[e + 12] = n[12]),
        (t[e + 13] = n[13]),
        (t[e + 14] = n[14]),
        (t[e + 15] = n[15]),
        t
      );
    }
  };
  $a.prototype.isMatrix4 = !0;
  var jt = $a,
    Yi = new L(),
    bn = new jt(),
    hd = new L(0, 0, 0),
    ud = new L(1, 1, 1),
    si = new L(),
    Br = new L(),
    hn = new L(),
    Bc = new jt(),
    zc = new Nn(),
    ci = class i {
      constructor(t = 0, e = 0, n = 0, s = i.DEFAULT_ORDER) {
        ((this.isEuler = !0), (this._x = t), (this._y = e), (this._z = n), (this._order = s));
      }
      get x() {
        return this._x;
      }
      set x(t) {
        ((this._x = t), this._onChangeCallback());
      }
      get y() {
        return this._y;
      }
      set y(t) {
        ((this._y = t), this._onChangeCallback());
      }
      get z() {
        return this._z;
      }
      set z(t) {
        ((this._z = t), this._onChangeCallback());
      }
      get order() {
        return this._order;
      }
      set order(t) {
        ((this._order = t), this._onChangeCallback());
      }
      set(t, e, n, s = this._order) {
        return ((this._x = t), (this._y = e), (this._z = n), (this._order = s), this._onChangeCallback(), this);
      }
      clone() {
        return new this.constructor(this._x, this._y, this._z, this._order);
      }
      copy(t) {
        return (
          (this._x = t._x),
          (this._y = t._y),
          (this._z = t._z),
          (this._order = t._order),
          this._onChangeCallback(),
          this
        );
      }
      setFromRotationMatrix(t, e = this._order, n = !0) {
        let s = t.elements,
          r = s[0],
          a = s[4],
          o = s[8],
          l = s[1],
          c = s[5],
          h = s[9],
          f = s[2],
          u = s[6],
          m = s[10];
        switch (e) {
          case 'XYZ':
            ((this._y = Math.asin(Vt(o, -1, 1))),
              Math.abs(o) < 0.9999999
                ? ((this._x = Math.atan2(-h, m)), (this._z = Math.atan2(-a, r)))
                : ((this._x = Math.atan2(u, c)), (this._z = 0)));
            break;
          case 'YXZ':
            ((this._x = Math.asin(-Vt(h, -1, 1))),
              Math.abs(h) < 0.9999999
                ? ((this._y = Math.atan2(o, m)), (this._z = Math.atan2(l, c)))
                : ((this._y = Math.atan2(-f, r)), (this._z = 0)));
            break;
          case 'ZXY':
            ((this._x = Math.asin(Vt(u, -1, 1))),
              Math.abs(u) < 0.9999999
                ? ((this._y = Math.atan2(-f, m)), (this._z = Math.atan2(-a, c)))
                : ((this._y = 0), (this._z = Math.atan2(l, r))));
            break;
          case 'ZYX':
            ((this._y = Math.asin(-Vt(f, -1, 1))),
              Math.abs(f) < 0.9999999
                ? ((this._x = Math.atan2(u, m)), (this._z = Math.atan2(l, r)))
                : ((this._x = 0), (this._z = Math.atan2(-a, c))));
            break;
          case 'YZX':
            ((this._z = Math.asin(Vt(l, -1, 1))),
              Math.abs(l) < 0.9999999
                ? ((this._x = Math.atan2(-h, c)), (this._y = Math.atan2(-f, r)))
                : ((this._x = 0), (this._y = Math.atan2(o, m))));
            break;
          case 'XZY':
            ((this._z = Math.asin(-Vt(a, -1, 1))),
              Math.abs(a) < 0.9999999
                ? ((this._x = Math.atan2(u, c)), (this._y = Math.atan2(o, r)))
                : ((this._x = Math.atan2(-h, m)), (this._y = 0)));
            break;
          default:
            Dt('Euler: .setFromRotationMatrix() encountered an unknown order: ' + e);
        }
        return ((this._order = e), n === !0 && this._onChangeCallback(), this);
      }
      setFromQuaternion(t, e, n) {
        return (Bc.makeRotationFromQuaternion(t), this.setFromRotationMatrix(Bc, e, n));
      }
      setFromVector3(t, e = this._order) {
        return this.set(t.x, t.y, t.z, e);
      }
      reorder(t) {
        return (zc.setFromEuler(this), this.setFromQuaternion(zc, t));
      }
      equals(t) {
        return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
      }
      fromArray(t) {
        return (
          (this._x = t[0]),
          (this._y = t[1]),
          (this._z = t[2]),
          t[3] !== void 0 && (this._order = t[3]),
          this._onChangeCallback(),
          this
        );
      }
      toArray(t = [], e = 0) {
        return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._order), t);
      }
      _onChange(t) {
        return ((this._onChangeCallback = t), this);
      }
      _onChangeCallback() {}
      *[Symbol.iterator]() {
        (yield this._x, yield this._y, yield this._z, yield this._order);
      }
    };
  ci.DEFAULT_ORDER = 'XYZ';
  var er = class {
      constructor() {
        this.mask = 1;
      }
      set(t) {
        this.mask = ((1 << t) | 0) >>> 0;
      }
      enable(t) {
        this.mask |= (1 << t) | 0;
      }
      enableAll() {
        this.mask = -1;
      }
      toggle(t) {
        this.mask ^= (1 << t) | 0;
      }
      disable(t) {
        this.mask &= ~((1 << t) | 0);
      }
      disableAll() {
        this.mask = 0;
      }
      test(t) {
        return (this.mask & t.mask) !== 0;
      }
      isEnabled(t) {
        return (this.mask & ((1 << t) | 0)) !== 0;
      }
    },
    dd = 0,
    Gc = new L(),
    Zi = new Nn(),
    Xn = new jt(),
    zr = new L(),
    Fs = new L(),
    fd = new L(),
    pd = new Nn(),
    kc = new L(1, 0, 0),
    Vc = new L(0, 1, 0),
    Hc = new L(0, 0, 1),
    Wc = { type: 'added' },
    md = { type: 'removed' },
    Ji = { type: 'childadded', child: null },
    sl = { type: 'childremoved', child: null },
    Qe = class i extends Dn {
      constructor() {
        (super(),
          (this.isObject3D = !0),
          Object.defineProperty(this, 'id', { value: dd++ }),
          (this.uuid = yi()),
          (this.name = ''),
          (this.type = 'Object3D'),
          (this.parent = null),
          (this.children = []),
          (this.up = i.DEFAULT_UP.clone()));
        let t = new L(),
          e = new ci(),
          n = new Nn(),
          s = new L(1, 1, 1);
        function r() {
          n.setFromEuler(e, !1);
        }
        function a() {
          e.setFromQuaternion(n, void 0, !1);
        }
        (e._onChange(r),
          n._onChange(a),
          Object.defineProperties(this, {
            position: { configurable: !0, enumerable: !0, value: t },
            rotation: { configurable: !0, enumerable: !0, value: e },
            quaternion: { configurable: !0, enumerable: !0, value: n },
            scale: { configurable: !0, enumerable: !0, value: s },
            modelViewMatrix: { value: new jt() },
            normalMatrix: { value: new Gt() },
          }),
          (this.matrix = new jt()),
          (this.matrixWorld = new jt()),
          (this.matrixAutoUpdate = i.DEFAULT_MATRIX_AUTO_UPDATE),
          (this.matrixWorldAutoUpdate = i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE),
          (this.matrixWorldNeedsUpdate = !1),
          (this.layers = new er()),
          (this.visible = !0),
          (this.castShadow = !1),
          (this.receiveShadow = !1),
          (this.frustumCulled = !0),
          (this.renderOrder = 0),
          (this.animations = []),
          (this.customDepthMaterial = void 0),
          (this.customDistanceMaterial = void 0),
          (this.static = !1),
          (this.userData = {}),
          (this.pivot = null));
      }
      onBeforeShadow() {}
      onAfterShadow() {}
      onBeforeRender() {}
      onAfterRender() {}
      applyMatrix4(t) {
        (this.matrixAutoUpdate && this.updateMatrix(),
          this.matrix.premultiply(t),
          this.matrix.decompose(this.position, this.quaternion, this.scale),
          this.pivot !== null && this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot));
      }
      applyQuaternion(t) {
        return (this.quaternion.premultiply(t), this);
      }
      setRotationFromAxisAngle(t, e) {
        this.quaternion.setFromAxisAngle(t, e);
      }
      setRotationFromEuler(t) {
        this.quaternion.setFromEuler(t, !0);
      }
      setRotationFromMatrix(t) {
        this.quaternion.setFromRotationMatrix(t);
      }
      setRotationFromQuaternion(t) {
        this.quaternion.copy(t);
      }
      rotateOnAxis(t, e) {
        return (Zi.setFromAxisAngle(t, e), this.quaternion.multiply(Zi), this);
      }
      rotateOnWorldAxis(t, e) {
        return (Zi.setFromAxisAngle(t, e), this.quaternion.premultiply(Zi), this);
      }
      rotateX(t) {
        return this.rotateOnAxis(kc, t);
      }
      rotateY(t) {
        return this.rotateOnAxis(Vc, t);
      }
      rotateZ(t) {
        return this.rotateOnAxis(Hc, t);
      }
      translateOnAxis(t, e) {
        return (Gc.copy(t).applyQuaternion(this.quaternion), this.position.add(Gc.multiplyScalar(e)), this);
      }
      translateX(t) {
        return this.translateOnAxis(kc, t);
      }
      translateY(t) {
        return this.translateOnAxis(Vc, t);
      }
      translateZ(t) {
        return this.translateOnAxis(Hc, t);
      }
      localToWorld(t) {
        return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld));
      }
      worldToLocal(t) {
        return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(Xn.copy(this.matrixWorld).invert()));
      }
      lookAt(t, e, n) {
        t.isVector3 ? zr.copy(t) : zr.set(t, e, n);
        let s = this.parent;
        (this.updateWorldMatrix(!0, !1),
          Fs.setFromMatrixPosition(this.matrixWorld),
          this.isCamera || this.isLight ? Xn.lookAt(Fs, zr, this.up) : Xn.lookAt(zr, Fs, this.up),
          this.quaternion.setFromRotationMatrix(Xn),
          s &&
            (Xn.extractRotation(s.matrixWorld),
            Zi.setFromRotationMatrix(Xn),
            this.quaternion.premultiply(Zi.invert())));
      }
      add(t) {
        if (arguments.length > 1) {
          for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
          return this;
        }
        return t === this
          ? (Ft("Object3D.add: object can't be added as a child of itself.", t), this)
          : (t && t.isObject3D
              ? (t.removeFromParent(),
                (t.parent = this),
                this.children.push(t),
                t.dispatchEvent(Wc),
                (Ji.child = t),
                this.dispatchEvent(Ji),
                (Ji.child = null))
              : Ft('Object3D.add: object not an instance of THREE.Object3D.', t),
            this);
      }
      remove(t) {
        if (arguments.length > 1) {
          for (let n = 0; n < arguments.length; n++) this.remove(arguments[n]);
          return this;
        }
        let e = this.children.indexOf(t);
        return (
          e !== -1 &&
            ((t.parent = null),
            this.children.splice(e, 1),
            t.dispatchEvent(md),
            (sl.child = t),
            this.dispatchEvent(sl),
            (sl.child = null)),
          this
        );
      }
      removeFromParent() {
        let t = this.parent;
        return (t !== null && t.remove(this), this);
      }
      clear() {
        return this.remove(...this.children);
      }
      attach(t) {
        return (
          this.updateWorldMatrix(!0, !1),
          Xn.copy(this.matrixWorld).invert(),
          t.parent !== null && (t.parent.updateWorldMatrix(!0, !1), Xn.multiply(t.parent.matrixWorld)),
          t.applyMatrix4(Xn),
          t.removeFromParent(),
          (t.parent = this),
          this.children.push(t),
          t.updateWorldMatrix(!1, !0),
          t.dispatchEvent(Wc),
          (Ji.child = t),
          this.dispatchEvent(Ji),
          (Ji.child = null),
          this
        );
      }
      getObjectById(t) {
        return this.getObjectByProperty('id', t);
      }
      getObjectByName(t) {
        return this.getObjectByProperty('name', t);
      }
      getObjectByProperty(t, e) {
        if (this[t] === e) return this;
        for (let n = 0, s = this.children.length; n < s; n++) {
          let a = this.children[n].getObjectByProperty(t, e);
          if (a !== void 0) return a;
        }
      }
      getObjectsByProperty(t, e, n = []) {
        this[t] === e && n.push(this);
        let s = this.children;
        for (let r = 0, a = s.length; r < a; r++) s[r].getObjectsByProperty(t, e, n);
        return n;
      }
      getWorldPosition(t) {
        return (this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld));
      }
      getWorldQuaternion(t) {
        return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Fs, t, fd), t);
      }
      getWorldScale(t) {
        return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Fs, pd, t), t);
      }
      getWorldDirection(t) {
        this.updateWorldMatrix(!0, !1);
        let e = this.matrixWorld.elements;
        return t.set(e[8], e[9], e[10]).normalize();
      }
      raycast() {}
      intersectsFrustum() {
        return !0;
      }
      traverse(t) {
        t(this);
        let e = this.children;
        for (let n = 0, s = e.length; n < s; n++) e[n].traverse(t);
      }
      traverseVisible(t) {
        if (this.visible === !1) return;
        t(this);
        let e = this.children;
        for (let n = 0, s = e.length; n < s; n++) e[n].traverseVisible(t);
      }
      traverseAncestors(t) {
        let e = this.parent;
        e !== null && (t(e), e.traverseAncestors(t));
      }
      updateMatrix() {
        this.matrix.compose(this.position, this.quaternion, this.scale);
        let t = this.pivot;
        if (t !== null) {
          let e = t.x,
            n = t.y,
            s = t.z,
            r = this.matrix.elements;
          ((r[12] += e - r[0] * e - r[4] * n - r[8] * s),
            (r[13] += n - r[1] * e - r[5] * n - r[9] * s),
            (r[14] += s - r[2] * e - r[6] * n - r[10] * s));
        }
        this.matrixWorldNeedsUpdate = !0;
      }
      updateMatrixWorld(t) {
        (this.matrixAutoUpdate && this.updateMatrix(),
          (this.matrixWorldNeedsUpdate || t) &&
            (this.matrixWorldAutoUpdate === !0 &&
              (this.parent === null
                ? this.matrixWorld.copy(this.matrix)
                : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
            (this.matrixWorldNeedsUpdate = !1),
            (t = !0)));
        let e = this.children;
        for (let n = 0, s = e.length; n < s; n++) e[n].updateMatrixWorld(t);
      }
      updateWorldMatrix(t, e, n = !1) {
        let s = this.parent;
        if (
          (t === !0 && s !== null && s.updateWorldMatrix(!0, !1),
          this.matrixAutoUpdate && this.updateMatrix(),
          (this.matrixWorldNeedsUpdate || n) &&
            (this.matrixWorldAutoUpdate === !0 &&
              (this.parent === null
                ? this.matrixWorld.copy(this.matrix)
                : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
            (this.matrixWorldNeedsUpdate = !1),
            (n = !0)),
          e === !0)
        ) {
          let r = this.children;
          for (let a = 0, o = r.length; a < o; a++) r[a].updateWorldMatrix(!1, !0, n);
        }
      }
      toJSON(t) {
        let e = t === void 0 || typeof t == 'string',
          n = {};
        e &&
          ((t = {
            geometries: {},
            materials: {},
            textures: {},
            images: {},
            shapes: {},
            skeletons: {},
            animations: {},
            nodes: {},
          }),
          (n.metadata = { version: 4.7, type: 'Object', generator: 'Object3D.toJSON' }));
        let s = {};
        ((s.uuid = this.uuid),
          (s.type = this.type),
          (s.name = this.name),
          (s.castShadow = this.castShadow),
          (s.receiveShadow = this.receiveShadow),
          (s.visible = this.visible),
          (s.frustumCulled = this.frustumCulled),
          (s.renderOrder = this.renderOrder),
          (s.static = this.static),
          (s.matrixAutoUpdate = this.matrixAutoUpdate),
          Object.keys(this.userData).length > 0 && (s.userData = this.userData),
          (s.layers = this.layers.mask),
          (s.matrix = this.matrix.toArray()),
          (s.up = this.up.toArray()),
          this.pivot !== null && (s.pivot = this.pivot.toArray()),
          this.morphTargetDictionary !== void 0 &&
            (s.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)),
          this.morphTargetInfluences !== void 0 && (s.morphTargetInfluences = this.morphTargetInfluences.slice()),
          this.isInstancedMesh &&
            ((s.type = 'InstancedMesh'),
            (s.count = this.count),
            (s.instanceMatrix = this.instanceMatrix.toJSON()),
            this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())),
          this.isBatchedMesh &&
            ((s.type = 'BatchedMesh'),
            (s.perObjectFrustumCulled = this.perObjectFrustumCulled),
            (s.sortObjects = this.sortObjects),
            (s.drawRanges = this._drawRanges),
            (s.reservedRanges = this._reservedRanges),
            (s.geometryInfo = this._geometryInfo.map((o) => ({
              ...o,
              boundingBox: o.boundingBox ? o.boundingBox.toJSON() : void 0,
              boundingSphere: o.boundingSphere ? o.boundingSphere.toJSON() : void 0,
            }))),
            (s.instanceInfo = this._instanceInfo.map((o) => ({ ...o }))),
            (s.availableInstanceIds = this._availableInstanceIds.slice()),
            (s.availableGeometryIds = this._availableGeometryIds.slice()),
            (s.nextIndexStart = this._nextIndexStart),
            (s.nextVertexStart = this._nextVertexStart),
            (s.geometryCount = this._geometryCount),
            (s.maxInstanceCount = this._maxInstanceCount),
            (s.maxVertexCount = this._maxVertexCount),
            (s.maxIndexCount = this._maxIndexCount),
            (s.geometryInitialized = this._geometryInitialized),
            (s.matricesTexture = this._matricesTexture.toJSON(t)),
            (s.indirectTexture = this._indirectTexture.toJSON(t)),
            this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(t)),
            this.boundingSphere !== null && (s.boundingSphere = this.boundingSphere.toJSON()),
            this.boundingBox !== null && (s.boundingBox = this.boundingBox.toJSON())));
        function r(o, l) {
          return (o[l.uuid] === void 0 && (o[l.uuid] = l.toJSON(t)), l.uuid);
        }
        if (this.isScene)
          (this.background &&
            (this.background.isColor
              ? (s.background = this.background.toJSON())
              : this.background.isTexture && (s.background = this.background.toJSON(t).uuid)),
            this.environment &&
              this.environment.isTexture &&
              this.environment.isRenderTargetTexture !== !0 &&
              (s.environment = this.environment.toJSON(t).uuid));
        else if (this.isMesh || this.isLine || this.isPoints) {
          s.geometry = r(t.geometries, this.geometry);
          let o = this.geometry.parameters;
          if (o !== void 0 && o.shapes !== void 0) {
            let l = o.shapes;
            if (Array.isArray(l))
              for (let c = 0, h = l.length; c < h; c++) {
                let f = l[c];
                r(t.shapes, f);
              }
            else r(t.shapes, l);
          }
        }
        if (
          (this.isSkinnedMesh &&
            ((s.bindMode = this.bindMode),
            (s.bindMatrix = this.bindMatrix.toArray()),
            this.skeleton !== void 0 && (r(t.skeletons, this.skeleton), (s.skeleton = this.skeleton.uuid))),
          this.material !== void 0)
        )
          if (Array.isArray(this.material)) {
            let o = [];
            for (let l = 0, c = this.material.length; l < c; l++) o.push(r(t.materials, this.material[l]));
            s.material = o;
          } else s.material = r(t.materials, this.material);
        if (this.children.length > 0) {
          s.children = [];
          for (let o = 0; o < this.children.length; o++) s.children.push(this.children[o].toJSON(t).object);
        }
        if (this.animations.length > 0) {
          s.animations = [];
          for (let o = 0; o < this.animations.length; o++) {
            let l = this.animations[o];
            s.animations.push(r(t.animations, l));
          }
        }
        if (e) {
          let o = a(t.geometries),
            l = a(t.materials),
            c = a(t.textures),
            h = a(t.images),
            f = a(t.shapes),
            u = a(t.skeletons),
            m = a(t.animations),
            _ = a(t.nodes);
          (o.length > 0 && (n.geometries = o),
            l.length > 0 && (n.materials = l),
            c.length > 0 && (n.textures = c),
            h.length > 0 && (n.images = h),
            f.length > 0 && (n.shapes = f),
            u.length > 0 && (n.skeletons = u),
            m.length > 0 && (n.animations = m),
            _.length > 0 && (n.nodes = _));
        }
        return ((n.object = s), n);
        function a(o) {
          let l = [];
          for (let c in o) {
            let h = o[c];
            (delete h.metadata, l.push(h));
          }
          return l;
        }
      }
      clone(t) {
        return new this.constructor().copy(this, t);
      }
      copy(t, e = !0) {
        if (
          ((this.name = t.name),
          this.up.copy(t.up),
          this.position.copy(t.position),
          (this.rotation.order = t.rotation.order),
          this.quaternion.copy(t.quaternion),
          this.scale.copy(t.scale),
          (this.pivot = t.pivot !== null ? t.pivot.clone() : null),
          this.matrix.copy(t.matrix),
          this.matrixWorld.copy(t.matrixWorld),
          (this.matrixAutoUpdate = t.matrixAutoUpdate),
          (this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate),
          (this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate),
          (this.layers.mask = t.layers.mask),
          (this.visible = t.visible),
          (this.castShadow = t.castShadow),
          (this.receiveShadow = t.receiveShadow),
          (this.frustumCulled = t.frustumCulled),
          (this.renderOrder = t.renderOrder),
          (this.static = t.static),
          (this.animations = t.animations.slice()),
          (this.userData = JSON.parse(JSON.stringify(t.userData))),
          e === !0)
        )
          for (let n = 0; n < t.children.length; n++) {
            let s = t.children[n];
            this.add(s.clone());
          }
        return this;
      }
      dispose() {
        this.dispatchEvent({ type: 'dispose' });
      }
    };
  Qe.DEFAULT_UP = new L(0, 1, 0);
  Qe.DEFAULT_MATRIX_AUTO_UPDATE = !0;
  Qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
  var rn = class extends Qe {
      constructor() {
        (super(), (this.isGroup = !0), (this.type = 'Group'));
      }
    },
    gd = { type: 'move' },
    xs = class {
      constructor() {
        ((this._targetRay = null), (this._grip = null), (this._hand = null));
      }
      getHandSpace() {
        return (
          this._hand === null &&
            ((this._hand = new rn()),
            (this._hand.matrixAutoUpdate = !1),
            (this._hand.visible = !1),
            (this._hand.joints = {}),
            (this._hand.inputState = { pinching: !1 })),
          this._hand
        );
      }
      getTargetRaySpace() {
        return (
          this._targetRay === null &&
            ((this._targetRay = new rn()),
            (this._targetRay.matrixAutoUpdate = !1),
            (this._targetRay.visible = !1),
            (this._targetRay.hasLinearVelocity = !1),
            (this._targetRay.linearVelocity = new L()),
            (this._targetRay.hasAngularVelocity = !1),
            (this._targetRay.angularVelocity = new L())),
          this._targetRay
        );
      }
      getGripSpace() {
        return (
          this._grip === null &&
            ((this._grip = new rn()),
            (this._grip.matrixAutoUpdate = !1),
            (this._grip.visible = !1),
            (this._grip.hasLinearVelocity = !1),
            (this._grip.linearVelocity = new L()),
            (this._grip.hasAngularVelocity = !1),
            (this._grip.angularVelocity = new L()),
            (this._grip.eventsEnabled = !1)),
          this._grip
        );
      }
      dispatchEvent(t) {
        return (
          this._targetRay !== null && this._targetRay.dispatchEvent(t),
          this._grip !== null && this._grip.dispatchEvent(t),
          this._hand !== null && this._hand.dispatchEvent(t),
          this
        );
      }
      connect(t) {
        if (t && t.hand) {
          let e = this._hand;
          if (e) for (let n of t.hand.values()) this._getHandJoint(e, n);
        }
        return (this.dispatchEvent({ type: 'connected', data: t }), this);
      }
      disconnect(t) {
        return (
          this.dispatchEvent({ type: 'disconnected', data: t }),
          this._targetRay !== null && (this._targetRay.visible = !1),
          this._grip !== null && (this._grip.visible = !1),
          this._hand !== null && (this._hand.visible = !1),
          this
        );
      }
      update(t, e, n) {
        let s = null,
          r = null,
          a = null,
          o = this._targetRay,
          l = this._grip,
          c = this._hand;
        if (t && e.session.visibilityState !== 'visible-blurred') {
          if (c && t.hand) {
            a = !0;
            for (let y of t.hand.values()) {
              let p = e.getJointPose(y, n),
                d = this._getHandJoint(c, y);
              (p !== null &&
                (d.matrix.fromArray(p.transform.matrix),
                d.matrix.decompose(d.position, d.quaternion, d.scale),
                (d.matrixWorldNeedsUpdate = !0),
                (d.jointRadius = p.radius)),
                (d.visible = p !== null));
            }
            let h = c.joints['index-finger-tip'],
              f = c.joints['thumb-tip'],
              u = h.position.distanceTo(f.position),
              m = 0.02,
              _ = 0.005;
            c.inputState.pinching && u > m + _
              ? ((c.inputState.pinching = !1),
                this.dispatchEvent({ type: 'pinchend', handedness: t.handedness, target: this }))
              : !c.inputState.pinching &&
                u <= m - _ &&
                ((c.inputState.pinching = !0),
                this.dispatchEvent({ type: 'pinchstart', handedness: t.handedness, target: this }));
          } else
            l !== null &&
              t.gripSpace &&
              ((r = e.getPose(t.gripSpace, n)),
              r !== null &&
                (l.matrix.fromArray(r.transform.matrix),
                l.matrix.decompose(l.position, l.quaternion, l.scale),
                (l.matrixWorldNeedsUpdate = !0),
                r.linearVelocity
                  ? ((l.hasLinearVelocity = !0), l.linearVelocity.copy(r.linearVelocity))
                  : (l.hasLinearVelocity = !1),
                r.angularVelocity
                  ? ((l.hasAngularVelocity = !0), l.angularVelocity.copy(r.angularVelocity))
                  : (l.hasAngularVelocity = !1),
                l.eventsEnabled && l.dispatchEvent({ type: 'gripUpdated', data: t, target: this })));
          o !== null &&
            ((s = e.getPose(t.targetRaySpace, n)),
            s === null && r !== null && (s = r),
            s !== null &&
              (o.matrix.fromArray(s.transform.matrix),
              o.matrix.decompose(o.position, o.quaternion, o.scale),
              (o.matrixWorldNeedsUpdate = !0),
              s.linearVelocity
                ? ((o.hasLinearVelocity = !0), o.linearVelocity.copy(s.linearVelocity))
                : (o.hasLinearVelocity = !1),
              s.angularVelocity
                ? ((o.hasAngularVelocity = !0), o.angularVelocity.copy(s.angularVelocity))
                : (o.hasAngularVelocity = !1),
              this.dispatchEvent(gd)));
        }
        return (
          o !== null && (o.visible = s !== null),
          l !== null && (l.visible = r !== null),
          c !== null && (c.visible = a !== null),
          this
        );
      }
      _getHandJoint(t, e) {
        if (t.joints[e.jointName] === void 0) {
          let n = new rn();
          ((n.matrixAutoUpdate = !1), (n.visible = !1), (t.joints[e.jointName] = n), t.add(n));
        }
        return t.joints[e.jointName];
      }
    },
    $h = {
      aliceblue: 15792383,
      antiquewhite: 16444375,
      aqua: 65535,
      aquamarine: 8388564,
      azure: 15794175,
      beige: 16119260,
      bisque: 16770244,
      black: 0,
      blanchedalmond: 16772045,
      blue: 255,
      blueviolet: 9055202,
      brown: 10824234,
      burlywood: 14596231,
      cadetblue: 6266528,
      chartreuse: 8388352,
      chocolate: 13789470,
      coral: 16744272,
      cornflowerblue: 6591981,
      cornsilk: 16775388,
      crimson: 14423100,
      cyan: 65535,
      darkblue: 139,
      darkcyan: 35723,
      darkgoldenrod: 12092939,
      darkgray: 11119017,
      darkgreen: 25600,
      darkgrey: 11119017,
      darkkhaki: 12433259,
      darkmagenta: 9109643,
      darkolivegreen: 5597999,
      darkorange: 16747520,
      darkorchid: 10040012,
      darkred: 9109504,
      darksalmon: 15308410,
      darkseagreen: 9419919,
      darkslateblue: 4734347,
      darkslategray: 3100495,
      darkslategrey: 3100495,
      darkturquoise: 52945,
      darkviolet: 9699539,
      deeppink: 16716947,
      deepskyblue: 49151,
      dimgray: 6908265,
      dimgrey: 6908265,
      dodgerblue: 2003199,
      firebrick: 11674146,
      floralwhite: 16775920,
      forestgreen: 2263842,
      fuchsia: 16711935,
      gainsboro: 14474460,
      ghostwhite: 16316671,
      gold: 16766720,
      goldenrod: 14329120,
      gray: 8421504,
      green: 32768,
      greenyellow: 11403055,
      grey: 8421504,
      honeydew: 15794160,
      hotpink: 16738740,
      indianred: 13458524,
      indigo: 4915330,
      ivory: 16777200,
      khaki: 15787660,
      lavender: 15132410,
      lavenderblush: 16773365,
      lawngreen: 8190976,
      lemonchiffon: 16775885,
      lightblue: 11393254,
      lightcoral: 15761536,
      lightcyan: 14745599,
      lightgoldenrodyellow: 16448210,
      lightgray: 13882323,
      lightgreen: 9498256,
      lightgrey: 13882323,
      lightpink: 16758465,
      lightsalmon: 16752762,
      lightseagreen: 2142890,
      lightskyblue: 8900346,
      lightslategray: 7833753,
      lightslategrey: 7833753,
      lightsteelblue: 11584734,
      lightyellow: 16777184,
      lime: 65280,
      limegreen: 3329330,
      linen: 16445670,
      magenta: 16711935,
      maroon: 8388608,
      mediumaquamarine: 6737322,
      mediumblue: 205,
      mediumorchid: 12211667,
      mediumpurple: 9662683,
      mediumseagreen: 3978097,
      mediumslateblue: 8087790,
      mediumspringgreen: 64154,
      mediumturquoise: 4772300,
      mediumvioletred: 13047173,
      midnightblue: 1644912,
      mintcream: 16121850,
      mistyrose: 16770273,
      moccasin: 16770229,
      navajowhite: 16768685,
      navy: 128,
      oldlace: 16643558,
      olive: 8421376,
      olivedrab: 7048739,
      orange: 16753920,
      orangered: 16729344,
      orchid: 14315734,
      palegoldenrod: 15657130,
      palegreen: 10025880,
      paleturquoise: 11529966,
      palevioletred: 14381203,
      papayawhip: 16773077,
      peachpuff: 16767673,
      peru: 13468991,
      pink: 16761035,
      plum: 14524637,
      powderblue: 11591910,
      purple: 8388736,
      rebeccapurple: 6697881,
      red: 16711680,
      rosybrown: 12357519,
      royalblue: 4286945,
      saddlebrown: 9127187,
      salmon: 16416882,
      sandybrown: 16032864,
      seagreen: 3050327,
      seashell: 16774638,
      sienna: 10506797,
      silver: 12632256,
      skyblue: 8900331,
      slateblue: 6970061,
      slategray: 7372944,
      slategrey: 7372944,
      snow: 16775930,
      springgreen: 65407,
      steelblue: 4620980,
      tan: 13808780,
      teal: 32896,
      thistle: 14204888,
      tomato: 16737095,
      turquoise: 4251856,
      violet: 15631086,
      wheat: 16113331,
      white: 16777215,
      whitesmoke: 16119285,
      yellow: 16776960,
      yellowgreen: 10145074,
    },
    ri = { h: 0, s: 0, l: 0 },
    Gr = { h: 0, s: 0, l: 0 };
  function rl(i, t, e) {
    return (
      e < 0 && (e += 1),
      e > 1 && (e -= 1),
      e < 1 / 6 ? i + (t - i) * 6 * e : e < 1 / 2 ? t : e < 2 / 3 ? i + (t - i) * 6 * (2 / 3 - e) : i
    );
  }
  var qt = class {
      constructor(t, e, n) {
        return ((this.isColor = !0), (this.r = 1), (this.g = 1), (this.b = 1), this.set(t, e, n));
      }
      set(t, e, n) {
        if (e === void 0 && n === void 0) {
          let s = t;
          s && s.isColor
            ? this.copy(s)
            : typeof s == 'number'
              ? this.setHex(s)
              : typeof s == 'string' && this.setStyle(s);
        } else this.setRGB(t, e, n);
        return this;
      }
      setScalar(t) {
        return ((this.r = t), (this.g = t), (this.b = t), this);
      }
      setHex(t, e = dn) {
        return (
          (t = Math.floor(t)),
          (this.r = ((t >> 16) & 255) / 255),
          (this.g = ((t >> 8) & 255) / 255),
          (this.b = (t & 255) / 255),
          $t.colorSpaceToWorking(this, e),
          this
        );
      }
      setRGB(t, e, n, s = $t.workingColorSpace) {
        return ((this.r = t), (this.g = e), (this.b = n), $t.colorSpaceToWorking(this, s), this);
      }
      setHSL(t, e, n, s = $t.workingColorSpace) {
        if (((t = nc(t, 1)), (e = Vt(e, 0, 1)), (n = Vt(n, 0, 1)), e === 0)) this.r = this.g = this.b = n;
        else {
          let r = n <= 0.5 ? n * (1 + e) : n + e - n * e,
            a = 2 * n - r;
          ((this.r = rl(a, r, t + 1 / 3)), (this.g = rl(a, r, t)), (this.b = rl(a, r, t - 1 / 3)));
        }
        return ($t.colorSpaceToWorking(this, s), this);
      }
      setStyle(t, e = dn) {
        function n(r) {
          r !== void 0 && parseFloat(r) < 1 && Dt('Color: Alpha component of ' + t + ' will be ignored.');
        }
        let s;
        if ((s = /^(\w+)\(([^\)]*)\)/.exec(t))) {
          let r,
            a = s[1],
            o = s[2];
          switch (a) {
            case 'rgb':
            case 'rgba':
              if ((r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)))
                return (
                  n(r[4]),
                  this.setRGB(
                    Math.min(255, parseInt(r[1], 10)) / 255,
                    Math.min(255, parseInt(r[2], 10)) / 255,
                    Math.min(255, parseInt(r[3], 10)) / 255,
                    e,
                  )
                );
              if (
                (r =
                  /^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(
                    o,
                  ))
              )
                return (
                  n(r[4]),
                  this.setRGB(
                    Math.min(100, parseFloat(r[1])) / 100,
                    Math.min(100, parseFloat(r[2])) / 100,
                    Math.min(100, parseFloat(r[3])) / 100,
                    e,
                  )
                );
              break;
            case 'hsl':
            case 'hsla':
              if (
                (r =
                  /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(
                    o,
                  ))
              )
                return (
                  n(r[4]),
                  this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, e)
                );
              break;
            default:
              Dt('Color: Unknown color model ' + t);
          }
        } else if ((s = /^\#([A-Fa-f\d]+)$/.exec(t))) {
          let r = s[1],
            a = r.length;
          if (a === 3)
            return this.setRGB(
              parseInt(r.charAt(0), 16) / 15,
              parseInt(r.charAt(1), 16) / 15,
              parseInt(r.charAt(2), 16) / 15,
              e,
            );
          if (a === 6) return this.setHex(parseInt(r, 16), e);
          Dt('Color: Invalid hex color ' + t);
        } else if (t && t.length > 0) return this.setColorName(t, e);
        return this;
      }
      setColorName(t, e = dn) {
        let n = $h[t.toLowerCase()];
        return (n !== void 0 ? this.setHex(n, e) : Dt('Color: Unknown color ' + t), this);
      }
      clone() {
        return new this.constructor(this.r, this.g, this.b);
      }
      copy(t) {
        return ((this.r = t.r), (this.g = t.g), (this.b = t.b), this);
      }
      copySRGBToLinear(t) {
        return ((this.r = $n(t.r)), (this.g = $n(t.g)), (this.b = $n(t.b)), this);
      }
      copyLinearToSRGB(t) {
        return ((this.r = fs(t.r)), (this.g = fs(t.g)), (this.b = fs(t.b)), this);
      }
      convertSRGBToLinear() {
        return (this.copySRGBToLinear(this), this);
      }
      convertLinearToSRGB() {
        return (this.copyLinearToSRGB(this), this);
      }
      getHex(t = dn) {
        return (
          $t.workingToColorSpace(Ve.copy(this), t),
          Math.round(Vt(Ve.r * 255, 0, 255)) * 65536 +
            Math.round(Vt(Ve.g * 255, 0, 255)) * 256 +
            Math.round(Vt(Ve.b * 255, 0, 255))
        );
      }
      getHexString(t = dn) {
        return ('000000' + this.getHex(t).toString(16)).slice(-6);
      }
      getHSL(t, e = $t.workingColorSpace) {
        $t.workingToColorSpace(Ve.copy(this), e);
        let n = Ve.r,
          s = Ve.g,
          r = Ve.b,
          a = Math.max(n, s, r),
          o = Math.min(n, s, r),
          l,
          c,
          h = (o + a) / 2;
        if (o === a) ((l = 0), (c = 0));
        else {
          let f = a - o;
          switch (((c = h <= 0.5 ? f / (a + o) : f / (2 - a - o)), a)) {
            case n:
              l = (s - r) / f + (s < r ? 6 : 0);
              break;
            case s:
              l = (r - n) / f + 2;
              break;
            case r:
              l = (n - s) / f + 4;
              break;
          }
          l /= 6;
        }
        return ((t.h = l), (t.s = c), (t.l = h), t);
      }
      getRGB(t, e = $t.workingColorSpace) {
        return ($t.workingToColorSpace(Ve.copy(this), e), (t.r = Ve.r), (t.g = Ve.g), (t.b = Ve.b), t);
      }
      getStyle(t = dn) {
        $t.workingToColorSpace(Ve.copy(this), t);
        let e = Ve.r,
          n = Ve.g,
          s = Ve.b;
        return t !== dn
          ? `color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`
          : `rgb(${Math.round(e * 255)},${Math.round(n * 255)},${Math.round(s * 255)})`;
      }
      offsetHSL(t, e, n) {
        return (this.getHSL(ri), this.setHSL(ri.h + t, ri.s + e, ri.l + n));
      }
      add(t) {
        return ((this.r += t.r), (this.g += t.g), (this.b += t.b), this);
      }
      addColors(t, e) {
        return ((this.r = t.r + e.r), (this.g = t.g + e.g), (this.b = t.b + e.b), this);
      }
      addScalar(t) {
        return ((this.r += t), (this.g += t), (this.b += t), this);
      }
      sub(t) {
        return (
          (this.r = Math.max(0, this.r - t.r)),
          (this.g = Math.max(0, this.g - t.g)),
          (this.b = Math.max(0, this.b - t.b)),
          this
        );
      }
      multiply(t) {
        return ((this.r *= t.r), (this.g *= t.g), (this.b *= t.b), this);
      }
      multiplyScalar(t) {
        return ((this.r *= t), (this.g *= t), (this.b *= t), this);
      }
      lerp(t, e) {
        return ((this.r += (t.r - this.r) * e), (this.g += (t.g - this.g) * e), (this.b += (t.b - this.b) * e), this);
      }
      lerpColors(t, e, n) {
        return (
          (this.r = t.r + (e.r - t.r) * n),
          (this.g = t.g + (e.g - t.g) * n),
          (this.b = t.b + (e.b - t.b) * n),
          this
        );
      }
      lerpHSL(t, e) {
        (this.getHSL(ri), t.getHSL(Gr));
        let n = Ys(ri.h, Gr.h, e),
          s = Ys(ri.s, Gr.s, e),
          r = Ys(ri.l, Gr.l, e);
        return (this.setHSL(n, s, r), this);
      }
      setFromVector3(t) {
        return ((this.r = t.x), (this.g = t.y), (this.b = t.z), this);
      }
      applyMatrix3(t) {
        let e = this.r,
          n = this.g,
          s = this.b,
          r = t.elements;
        return (
          (this.r = r[0] * e + r[3] * n + r[6] * s),
          (this.g = r[1] * e + r[4] * n + r[7] * s),
          (this.b = r[2] * e + r[5] * n + r[8] * s),
          this
        );
      }
      equals(t) {
        return t.r === this.r && t.g === this.g && t.b === this.b;
      }
      fromArray(t, e = 0) {
        return ((this.r = t[e]), (this.g = t[e + 1]), (this.b = t[e + 2]), this);
      }
      toArray(t = [], e = 0) {
        return ((t[e] = this.r), (t[e + 1] = this.g), (t[e + 2] = this.b), t);
      }
      fromBufferAttribute(t, e) {
        return ((this.r = t.getX(e)), (this.g = t.getY(e)), (this.b = t.getZ(e)), this);
      }
      toJSON() {
        return this.getHex();
      }
      *[Symbol.iterator]() {
        (yield this.r, yield this.g, yield this.b);
      }
    },
    Ve = new qt();
  qt.NAMES = $h;
  var nr = class extends Qe {
      constructor() {
        (super(),
          (this.isScene = !0),
          (this.type = 'Scene'),
          (this.background = null),
          (this.environment = null),
          (this.fog = null),
          (this.backgroundBlurriness = 0),
          (this.backgroundIntensity = 1),
          (this.backgroundRotation = new ci()),
          (this.environmentIntensity = 1),
          (this.environmentRotation = new ci()),
          (this.overrideMaterial = null),
          typeof __THREE_DEVTOOLS__ != 'undefined' &&
            __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('observe', { detail: this })));
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          (this.background = t.background !== null ? t.background.clone() : null),
          (this.environment = t.environment !== null ? t.environment.clone() : null),
          (this.fog = t.fog !== null ? t.fog.clone() : null),
          (this.backgroundBlurriness = t.backgroundBlurriness),
          (this.backgroundIntensity = t.backgroundIntensity),
          this.backgroundRotation.copy(t.backgroundRotation),
          (this.environmentIntensity = t.environmentIntensity),
          this.environmentRotation.copy(t.environmentRotation),
          (this.overrideMaterial = t.overrideMaterial !== null ? t.overrideMaterial.clone() : null),
          (this.matrixAutoUpdate = t.matrixAutoUpdate),
          this
        );
      }
      toJSON(t) {
        let e = super.toJSON(t);
        return (
          this.fog !== null && (e.object.fog = this.fog.toJSON()),
          (e.object.backgroundBlurriness = this.backgroundBlurriness),
          (e.object.backgroundIntensity = this.backgroundIntensity),
          (e.object.backgroundRotation = this.backgroundRotation.toArray()),
          (e.object.environmentIntensity = this.environmentIntensity),
          (e.object.environmentRotation = this.environmentRotation.toArray()),
          e
        );
      }
    },
    En = new L(),
    qn = new L(),
    al = new L(),
    Yn = new L(),
    $i = new L(),
    Ki = new L(),
    Xc = new L(),
    ol = new L(),
    ll = new L(),
    cl = new L(),
    hl = new Kt(),
    ul = new Kt(),
    dl = new Kt(),
    In = class i {
      constructor(t = new L(), e = new L(), n = new L()) {
        ((this.a = t), (this.b = e), (this.c = n));
      }
      static getNormal(t, e, n, s) {
        (s.subVectors(n, e), En.subVectors(t, e), s.cross(En));
        let r = s.lengthSq();
        return r > 0 ? s.multiplyScalar(1 / Math.sqrt(r)) : s.set(0, 0, 0);
      }
      static getBarycoord(t, e, n, s, r) {
        (En.subVectors(s, e), qn.subVectors(n, e), al.subVectors(t, e));
        let a = En.dot(En),
          o = En.dot(qn),
          l = En.dot(al),
          c = qn.dot(qn),
          h = qn.dot(al),
          f = a * c - o * o;
        if (f === 0) return (r.set(0, 0, 0), null);
        let u = 1 / f,
          m = (c * l - o * h) * u,
          _ = (a * h - o * l) * u;
        return r.set(1 - m - _, _, m);
      }
      static containsPoint(t, e, n, s) {
        return this.getBarycoord(t, e, n, s, Yn) === null ? !1 : Yn.x >= 0 && Yn.y >= 0 && Yn.x + Yn.y <= 1;
      }
      static getInterpolation(t, e, n, s, r, a, o, l) {
        return this.getBarycoord(t, e, n, s, Yn) === null
          ? ((l.x = 0), (l.y = 0), 'z' in l && (l.z = 0), 'w' in l && (l.w = 0), null)
          : (l.setScalar(0), l.addScaledVector(r, Yn.x), l.addScaledVector(a, Yn.y), l.addScaledVector(o, Yn.z), l);
      }
      static getInterpolatedAttribute(t, e, n, s, r, a) {
        return (
          hl.setScalar(0),
          ul.setScalar(0),
          dl.setScalar(0),
          hl.fromBufferAttribute(t, e),
          ul.fromBufferAttribute(t, n),
          dl.fromBufferAttribute(t, s),
          a.setScalar(0),
          a.addScaledVector(hl, r.x),
          a.addScaledVector(ul, r.y),
          a.addScaledVector(dl, r.z),
          a
        );
      }
      static isFrontFacing(t, e, n, s) {
        return (En.subVectors(n, e), qn.subVectors(t, e), En.cross(qn).dot(s) < 0);
      }
      set(t, e, n) {
        return (this.a.copy(t), this.b.copy(e), this.c.copy(n), this);
      }
      setFromPointsAndIndices(t, e, n, s) {
        return (this.a.copy(t[e]), this.b.copy(t[n]), this.c.copy(t[s]), this);
      }
      setFromAttributeAndIndices(t, e, n, s) {
        return (
          this.a.fromBufferAttribute(t, e),
          this.b.fromBufferAttribute(t, n),
          this.c.fromBufferAttribute(t, s),
          this
        );
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(t) {
        return (this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this);
      }
      getArea() {
        return (En.subVectors(this.c, this.b), qn.subVectors(this.a, this.b), En.cross(qn).length() * 0.5);
      }
      getMidpoint(t) {
        return t
          .addVectors(this.a, this.b)
          .add(this.c)
          .multiplyScalar(1 / 3);
      }
      getNormal(t) {
        return i.getNormal(this.a, this.b, this.c, t);
      }
      getPlane(t) {
        return t.setFromCoplanarPoints(this.a, this.b, this.c);
      }
      getBarycoord(t, e) {
        return i.getBarycoord(t, this.a, this.b, this.c, e);
      }
      getInterpolation(t, e, n, s, r) {
        return i.getInterpolation(t, this.a, this.b, this.c, e, n, s, r);
      }
      containsPoint(t) {
        return i.containsPoint(t, this.a, this.b, this.c);
      }
      isFrontFacing(t) {
        return i.isFrontFacing(this.a, this.b, this.c, t);
      }
      intersectsBox(t) {
        return t.intersectsTriangle(this);
      }
      closestPointToPoint(t, e) {
        let n = this.a,
          s = this.b,
          r = this.c,
          a,
          o;
        ($i.subVectors(s, n), Ki.subVectors(r, n), ol.subVectors(t, n));
        let l = $i.dot(ol),
          c = Ki.dot(ol);
        if (l <= 0 && c <= 0) return e.copy(n);
        ll.subVectors(t, s);
        let h = $i.dot(ll),
          f = Ki.dot(ll);
        if (h >= 0 && f <= h) return e.copy(s);
        let u = l * f - h * c;
        if (u <= 0 && l >= 0 && h <= 0 && l - h > 0) return ((a = l / (l - h)), e.copy(n).addScaledVector($i, a));
        cl.subVectors(t, r);
        let m = $i.dot(cl),
          _ = Ki.dot(cl);
        if (_ >= 0 && m <= _) return e.copy(r);
        let y = m * c - l * _;
        if (y <= 0 && c >= 0 && _ <= 0) return ((o = c / (c - _)), e.copy(n).addScaledVector(Ki, o));
        let p = h * _ - m * f;
        if (p <= 0 && f - h >= 0 && m - _ >= 0)
          return (Xc.subVectors(r, s), (o = (f - h) / (f - h + (m - _))), e.copy(s).addScaledVector(Xc, o));
        let d = 1 / (p + y + u);
        return ((a = y * d), (o = u * d), e.copy(n).addScaledVector($i, a).addScaledVector(Ki, o));
      }
      equals(t) {
        return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
      }
    },
    je = class {
      constructor(t = new L(1 / 0, 1 / 0, 1 / 0), e = new L(-1 / 0, -1 / 0, -1 / 0)) {
        ((this.isBox3 = !0), (this.min = t), (this.max = e));
      }
      set(t, e) {
        return (this.min.copy(t), this.max.copy(e), this);
      }
      setFromArray(t) {
        this.makeEmpty();
        for (let e = 0, n = t.length; e < n; e += 3) this.expandByPoint(Tn.fromArray(t, e));
        return this;
      }
      setFromBufferAttribute(t) {
        this.makeEmpty();
        for (let e = 0, n = t.count; e < n; e++) this.expandByPoint(Tn.fromBufferAttribute(t, e));
        return this;
      }
      setFromPoints(t) {
        this.makeEmpty();
        for (let e = 0, n = t.length; e < n; e++) this.expandByPoint(t[e]);
        return this;
      }
      setFromCenterAndSize(t, e) {
        let n = Tn.copy(e).multiplyScalar(0.5);
        return (this.min.copy(t).sub(n), this.max.copy(t).add(n), this);
      }
      setFromObject(t, e = !1) {
        return (this.makeEmpty(), this.expandByObject(t, e));
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(t) {
        return (this.min.copy(t.min), this.max.copy(t.max), this);
      }
      makeEmpty() {
        return ((this.min.x = this.min.y = this.min.z = 1 / 0), (this.max.x = this.max.y = this.max.z = -1 / 0), this);
      }
      isEmpty() {
        return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
      }
      getCenter(t) {
        return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
      }
      getSize(t) {
        return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
      }
      expandByPoint(t) {
        return (this.min.min(t), this.max.max(t), this);
      }
      expandByVector(t) {
        return (this.min.sub(t), this.max.add(t), this);
      }
      expandByScalar(t) {
        return (this.min.addScalar(-t), this.max.addScalar(t), this);
      }
      expandByObject(t, e = !1) {
        t.updateWorldMatrix(!1, !1);
        let n = t.geometry;
        if (n !== void 0) {
          let r = n.getAttribute('position');
          if (e === !0 && r !== void 0 && t.isInstancedMesh !== !0 && t.isBatchedMesh !== !0)
            for (let a = 0, o = r.count; a < o; a++)
              (t.isMesh === !0 ? t.getVertexPosition(a, Tn) : Tn.fromBufferAttribute(r, a),
                Tn.applyMatrix4(t.matrixWorld),
                this.expandByPoint(Tn));
          else
            (t.boundingBox !== void 0
              ? (t.boundingBox === null && t.computeBoundingBox(), kr.copy(t.boundingBox))
              : (n.boundingBox === null && n.computeBoundingBox(), kr.copy(n.boundingBox)),
              kr.applyMatrix4(t.matrixWorld),
              this.union(kr));
        }
        let s = t.children;
        for (let r = 0, a = s.length; r < a; r++) this.expandByObject(s[r], e);
        return this;
      }
      containsPoint(t) {
        return (
          t.x >= this.min.x &&
          t.x <= this.max.x &&
          t.y >= this.min.y &&
          t.y <= this.max.y &&
          t.z >= this.min.z &&
          t.z <= this.max.z
        );
      }
      containsBox(t) {
        return (
          this.min.x <= t.min.x &&
          t.max.x <= this.max.x &&
          this.min.y <= t.min.y &&
          t.max.y <= this.max.y &&
          this.min.z <= t.min.z &&
          t.max.z <= this.max.z
        );
      }
      getParameter(t, e) {
        return e.set(
          (t.x - this.min.x) / (this.max.x - this.min.x),
          (t.y - this.min.y) / (this.max.y - this.min.y),
          (t.z - this.min.z) / (this.max.z - this.min.z),
        );
      }
      intersectsBox(t) {
        return (
          t.max.x >= this.min.x &&
          t.min.x <= this.max.x &&
          t.max.y >= this.min.y &&
          t.min.y <= this.max.y &&
          t.max.z >= this.min.z &&
          t.min.z <= this.max.z
        );
      }
      intersectsSphere(t) {
        return (this.clampPoint(t.center, Tn), Tn.distanceToSquared(t.center) <= t.radius * t.radius);
      }
      intersectsPlane(t) {
        let e, n;
        return (
          t.normal.x > 0
            ? ((e = t.normal.x * this.min.x), (n = t.normal.x * this.max.x))
            : ((e = t.normal.x * this.max.x), (n = t.normal.x * this.min.x)),
          t.normal.y > 0
            ? ((e += t.normal.y * this.min.y), (n += t.normal.y * this.max.y))
            : ((e += t.normal.y * this.max.y), (n += t.normal.y * this.min.y)),
          t.normal.z > 0
            ? ((e += t.normal.z * this.min.z), (n += t.normal.z * this.max.z))
            : ((e += t.normal.z * this.max.z), (n += t.normal.z * this.min.z)),
          e <= -t.constant && n >= -t.constant
        );
      }
      intersectsTriangle(t) {
        if (this.isEmpty()) return !1;
        (this.getCenter(Os),
          Vr.subVectors(this.max, Os),
          Qi.subVectors(t.a, Os),
          ji.subVectors(t.b, Os),
          ts.subVectors(t.c, Os),
          ai.subVectors(ji, Qi),
          oi.subVectors(ts, ji),
          Ri.subVectors(Qi, ts));
        let e = [
          0,
          -ai.z,
          ai.y,
          0,
          -oi.z,
          oi.y,
          0,
          -Ri.z,
          Ri.y,
          ai.z,
          0,
          -ai.x,
          oi.z,
          0,
          -oi.x,
          Ri.z,
          0,
          -Ri.x,
          -ai.y,
          ai.x,
          0,
          -oi.y,
          oi.x,
          0,
          -Ri.y,
          Ri.x,
          0,
        ];
        return !fl(e, Qi, ji, ts, Vr) || ((e = [1, 0, 0, 0, 1, 0, 0, 0, 1]), !fl(e, Qi, ji, ts, Vr))
          ? !1
          : (Hr.crossVectors(ai, oi), (e = [Hr.x, Hr.y, Hr.z]), fl(e, Qi, ji, ts, Vr));
      }
      clampPoint(t, e) {
        return e.copy(t).clamp(this.min, this.max);
      }
      distanceToPoint(t) {
        return this.clampPoint(t, Tn).distanceTo(t);
      }
      getBoundingSphere(t) {
        return (
          this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), (t.radius = this.getSize(Tn).length() * 0.5)),
          t
        );
      }
      intersect(t) {
        return (this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this);
      }
      union(t) {
        return (this.min.min(t.min), this.max.max(t.max), this);
      }
      applyMatrix4(t) {
        return this.isEmpty()
          ? this
          : (Zn[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t),
            Zn[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t),
            Zn[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t),
            Zn[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t),
            Zn[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t),
            Zn[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t),
            Zn[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t),
            Zn[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t),
            this.setFromPoints(Zn),
            this);
      }
      translate(t) {
        return (this.min.add(t), this.max.add(t), this);
      }
      equals(t) {
        return t.min.equals(this.min) && t.max.equals(this.max);
      }
      toJSON() {
        return { min: this.min.toArray(), max: this.max.toArray() };
      }
      fromJSON(t) {
        return (this.min.fromArray(t.min), this.max.fromArray(t.max), this);
      }
    },
    Zn = [new L(), new L(), new L(), new L(), new L(), new L(), new L(), new L()],
    Tn = new L(),
    kr = new je(),
    Qi = new L(),
    ji = new L(),
    ts = new L(),
    ai = new L(),
    oi = new L(),
    Ri = new L(),
    Os = new L(),
    Vr = new L(),
    Hr = new L(),
    Ci = new L();
  function fl(i, t, e, n, s) {
    for (let r = 0, a = i.length - 3; r <= a; r += 3) {
      Ci.fromArray(i, r);
      let o = s.x * Math.abs(Ci.x) + s.y * Math.abs(Ci.y) + s.z * Math.abs(Ci.z),
        l = t.dot(Ci),
        c = e.dot(Ci),
        h = n.dot(Ci);
      if (Math.max(-Math.max(l, c, h), Math.min(l, c, h)) > o) return !1;
    }
    return !0;
  }
  var Me = new L(),
    Wr = new Ht(),
    _d = 0,
    Je = class extends Dn {
      constructor(t, e, n = !1) {
        if ((super(), Array.isArray(t))) throw new TypeError('THREE.BufferAttribute: array should be a Typed Array.');
        ((this.isBufferAttribute = !0),
          Object.defineProperty(this, 'id', { value: _d++ }),
          (this.name = ''),
          (this.array = t),
          (this.itemSize = e),
          (this.count = t !== void 0 ? t.length / e : 0),
          (this.normalized = n),
          (this.usage = tc),
          (this.updateRanges = []),
          (this.gpuType = Sn),
          (this.version = 0),
          (this._normalizationScale = t !== void 0 ? Bo(t) : void 0));
      }
      onUploadCallback() {}
      set needsUpdate(t) {
        t === !0 && this.version++;
      }
      setUsage(t) {
        return ((this.usage = t), this);
      }
      addUpdateRange(t, e) {
        this.updateRanges.push({ start: t, count: e });
      }
      clearUpdateRanges() {
        this.updateRanges.length = 0;
      }
      copy(t) {
        return (
          (this.name = t.name),
          (this.array = new t.array.constructor(t.array)),
          (this.itemSize = t.itemSize),
          (this.count = t.count),
          (this.normalized = t.normalized),
          (this.usage = t.usage),
          (this.gpuType = t.gpuType),
          (this._normalizationScale = t._normalizationScale),
          this
        );
      }
      copyAt(t, e, n) {
        ((t *= this.itemSize), (n *= e.itemSize));
        for (let s = 0, r = this.itemSize; s < r; s++) this.array[t + s] = e.array[n + s];
        return this;
      }
      copyArray(t) {
        return (this.array.set(t), this);
      }
      applyMatrix3(t) {
        if (this.itemSize === 2)
          for (let e = 0, n = this.count; e < n; e++)
            (Wr.fromBufferAttribute(this, e), Wr.applyMatrix3(t), this.setXY(e, Wr.x, Wr.y));
        else if (this.itemSize === 3)
          for (let e = 0, n = this.count; e < n; e++)
            (Me.fromBufferAttribute(this, e), Me.applyMatrix3(t), this.setXYZ(e, Me.x, Me.y, Me.z));
        return this;
      }
      applyMatrix4(t) {
        for (let e = 0, n = this.count; e < n; e++)
          (Me.fromBufferAttribute(this, e), Me.applyMatrix4(t), this.setXYZ(e, Me.x, Me.y, Me.z));
        return this;
      }
      applyNormalMatrix(t) {
        for (let e = 0, n = this.count; e < n; e++)
          (Me.fromBufferAttribute(this, e), Me.applyNormalMatrix(t), this.setXYZ(e, Me.x, Me.y, Me.z));
        return this;
      }
      transformDirection(t) {
        for (let e = 0, n = this.count; e < n; e++)
          (Me.fromBufferAttribute(this, e), Me.transformDirection(t), this.setXYZ(e, Me.x, Me.y, Me.z));
        return this;
      }
      set(t, e = 0) {
        return (this.array.set(t, e), this);
      }
      getComponent(t, e) {
        let n = this.array[t * this.itemSize + e];
        return (this.normalized && (n = this._denormalize(n)), n);
      }
      setComponent(t, e, n) {
        return (this.normalized && (n = this._normalize(n)), (this.array[t * this.itemSize + e] = n), this);
      }
      getX(t) {
        let e = this.array[t * this.itemSize];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      setX(t, e) {
        return (this.normalized && (e = this._normalize(e)), (this.array[t * this.itemSize] = e), this);
      }
      getY(t) {
        let e = this.array[t * this.itemSize + 1];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      setY(t, e) {
        return (this.normalized && (e = this._normalize(e)), (this.array[t * this.itemSize + 1] = e), this);
      }
      getZ(t) {
        let e = this.array[t * this.itemSize + 2];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      setZ(t, e) {
        return (this.normalized && (e = this._normalize(e)), (this.array[t * this.itemSize + 2] = e), this);
      }
      getW(t) {
        let e = this.array[t * this.itemSize + 3];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      setW(t, e) {
        return (this.normalized && (e = this._normalize(e)), (this.array[t * this.itemSize + 3] = e), this);
      }
      setXY(t, e, n) {
        return (
          (t *= this.itemSize),
          this.normalized && ((e = this._normalize(e)), (n = this._normalize(n))),
          (this.array[t + 0] = e),
          (this.array[t + 1] = n),
          this
        );
      }
      setXYZ(t, e, n, s) {
        return (
          (t *= this.itemSize),
          this.normalized && ((e = this._normalize(e)), (n = this._normalize(n)), (s = this._normalize(s))),
          (this.array[t + 0] = e),
          (this.array[t + 1] = n),
          (this.array[t + 2] = s),
          this
        );
      }
      setXYZW(t, e, n, s, r) {
        return (
          (t *= this.itemSize),
          this.normalized &&
            ((e = this._normalize(e)), (n = this._normalize(n)), (s = this._normalize(s)), (r = this._normalize(r))),
          (this.array[t + 0] = e),
          (this.array[t + 1] = n),
          (this.array[t + 2] = s),
          (this.array[t + 3] = r),
          this
        );
      }
      onUpload(t) {
        return ((this.onUploadCallback = t), this);
      }
      clone() {
        return new this.constructor(this.array, this.itemSize).copy(this);
      }
      toJSON() {
        let t = {
          itemSize: this.itemSize,
          type: this.array.constructor.name,
          array: Array.from(this.array),
          normalized: this.normalized,
        };
        return ((t.name = this.name), (t.usage = this.usage), (t.gpuType = this.gpuType), t);
      }
      dispose() {
        this.dispatchEvent({ type: 'dispose' });
      }
      _denormalize(t) {
        let e = this._normalizationScale;
        return e !== void 0 ? Math.max(t / e, -1) : sc(t, this.array);
      }
      _normalize(t) {
        let e = this._normalizationScale;
        return e !== void 0 ? Math.round(t * e) : rc(t, this.array);
      }
    };
  var ir = class extends Je {
    constructor(t, e, n) {
      super(new Uint16Array(t), e, n);
    }
  };
  var sr = class extends Je {
    constructor(t, e, n) {
      super(new Uint32Array(t), e, n);
    }
  };
  var he = class extends Je {
      constructor(t, e, n) {
        super(new Float32Array(t), e, n);
      }
    },
    xd = new je(),
    Bs = new L(),
    pl = new L(),
    an = class {
      constructor(t = new L(), e = -1) {
        ((this.isSphere = !0), (this.center = t), (this.radius = e));
      }
      set(t, e) {
        return (this.center.copy(t), (this.radius = e), this);
      }
      setFromPoints(t, e) {
        let n = this.center;
        e !== void 0 ? n.copy(e) : xd.setFromPoints(t).getCenter(n);
        let s = 0;
        for (let r = 0, a = t.length; r < a; r++) s = Math.max(s, n.distanceToSquared(t[r]));
        return ((this.radius = Math.sqrt(s)), this);
      }
      copy(t) {
        return (this.center.copy(t.center), (this.radius = t.radius), this);
      }
      isEmpty() {
        return this.radius < 0;
      }
      makeEmpty() {
        return (this.center.set(0, 0, 0), (this.radius = -1), this);
      }
      containsPoint(t) {
        return t.distanceToSquared(this.center) <= this.radius * this.radius;
      }
      distanceToPoint(t) {
        return t.distanceTo(this.center) - this.radius;
      }
      intersectsSphere(t) {
        let e = this.radius + t.radius;
        return t.center.distanceToSquared(this.center) <= e * e;
      }
      intersectsBox(t) {
        return t.intersectsSphere(this);
      }
      intersectsPlane(t) {
        return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
      }
      clampPoint(t, e) {
        let n = this.center.distanceToSquared(t);
        return (
          e.copy(t),
          n > this.radius * this.radius &&
            (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)),
          e
        );
      }
      getBoundingBox(t) {
        return this.isEmpty()
          ? (t.makeEmpty(), t)
          : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
      }
      applyMatrix4(t) {
        return (this.center.applyMatrix4(t), (this.radius = this.radius * t.getMaxScaleOnAxis()), this);
      }
      translate(t) {
        return (this.center.add(t), this);
      }
      expandByPoint(t) {
        if (this.isEmpty()) return (this.center.copy(t), (this.radius = 0), this);
        Bs.subVectors(t, this.center);
        let e = Bs.lengthSq();
        if (e > this.radius * this.radius) {
          let n = Math.sqrt(e),
            s = (n - this.radius) * 0.5;
          (this.center.addScaledVector(Bs, s / n), (this.radius += s));
        }
        return this;
      }
      union(t) {
        return t.isEmpty()
          ? this
          : this.isEmpty()
            ? (this.copy(t), this)
            : (this.center.equals(t.center) === !0
                ? (this.radius = Math.max(this.radius, t.radius))
                : (pl.subVectors(t.center, this.center).setLength(t.radius),
                  this.expandByPoint(Bs.copy(t.center).add(pl)),
                  this.expandByPoint(Bs.copy(t.center).sub(pl))),
              this);
      }
      equals(t) {
        return t.center.equals(this.center) && t.radius === this.radius;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      toJSON() {
        return { radius: this.radius, center: this.center.toArray() };
      }
      fromJSON(t) {
        return ((this.radius = t.radius), this.center.fromArray(t.center), this);
      }
    },
    vd = 0,
    xn = new jt(),
    ml = new Qe(),
    es = new L(),
    un = new je(),
    zs = new je(),
    Ce = new L(),
    be = class i extends Dn {
      constructor() {
        (super(),
          (this.isBufferGeometry = !0),
          Object.defineProperty(this, 'id', { value: vd++ }),
          (this.uuid = yi()),
          (this.name = ''),
          (this.type = 'BufferGeometry'),
          (this.index = null),
          (this.indirect = null),
          (this.indirectOffset = 0),
          (this.attributes = {}),
          (this.morphAttributes = {}),
          (this.morphTargetsRelative = !1),
          (this.groups = []),
          (this.boundingBox = null),
          (this.boundingSphere = null),
          (this.drawRange = { start: 0, count: 1 / 0 }),
          (this.userData = {}),
          (this._transformed = !1));
      }
      getIndex() {
        return this.index;
      }
      setIndex(t) {
        return (Array.isArray(t) ? (this.index = new (Wu(t) ? sr : ir)(t, 1)) : (this.index = t), this);
      }
      setIndirect(t, e = 0) {
        return ((this.indirect = t), (this.indirectOffset = e), this);
      }
      getIndirect() {
        return this.indirect;
      }
      getAttribute(t) {
        return this.attributes[t];
      }
      setAttribute(t, e) {
        return ((this.attributes[t] = e), this);
      }
      deleteAttribute(t) {
        return (delete this.attributes[t], this);
      }
      hasAttribute(t) {
        return this.attributes[t] !== void 0;
      }
      addGroup(t, e, n = 0) {
        this.groups.push({ start: t, count: e, materialIndex: n });
      }
      clearGroups() {
        this.groups = [];
      }
      setDrawRange(t, e) {
        ((this.drawRange.start = t), (this.drawRange.count = e));
      }
      applyMatrix4(t) {
        let e = this.attributes.position;
        e !== void 0 && (e.applyMatrix4(t), (e.needsUpdate = !0));
        let n = this.attributes.normal;
        if (n !== void 0) {
          let r = new Gt().getNormalMatrix(t);
          (n.applyNormalMatrix(r), (n.needsUpdate = !0));
        }
        let s = this.attributes.tangent;
        return (
          s !== void 0 && (s.transformDirection(t), (s.needsUpdate = !0)),
          this.boundingBox !== null && this.computeBoundingBox(),
          this.boundingSphere !== null && this.computeBoundingSphere(),
          (this._transformed = !0),
          this
        );
      }
      applyQuaternion(t) {
        return (xn.makeRotationFromQuaternion(t), this.applyMatrix4(xn), this);
      }
      rotateX(t) {
        return (xn.makeRotationX(t), this.applyMatrix4(xn), this);
      }
      rotateY(t) {
        return (xn.makeRotationY(t), this.applyMatrix4(xn), this);
      }
      rotateZ(t) {
        return (xn.makeRotationZ(t), this.applyMatrix4(xn), this);
      }
      translate(t, e, n) {
        return (xn.makeTranslation(t, e, n), this.applyMatrix4(xn), this);
      }
      scale(t, e, n) {
        return (xn.makeScale(t, e, n), this.applyMatrix4(xn), this);
      }
      lookAt(t) {
        return (ml.lookAt(t), ml.updateMatrix(), this.applyMatrix4(ml.matrix), this);
      }
      center() {
        return (
          this.computeBoundingBox(),
          this.boundingBox.getCenter(es).negate(),
          this.translate(es.x, es.y, es.z),
          this
        );
      }
      setFromPoints(t) {
        let e = this.getAttribute('position');
        if (e === void 0) {
          let n = [];
          for (let s = 0, r = t.length; s < r; s++) {
            let a = t[s];
            n.push(a.x, a.y, a.z || 0);
          }
          this.setAttribute('position', new he(n, 3));
        } else {
          let n = Math.min(t.length, e.count);
          for (let s = 0; s < n; s++) {
            let r = t[s];
            e.setXYZ(s, r.x, r.y, r.z || 0);
          }
          (t.length > e.count &&
            Dt('BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.'),
            (e.needsUpdate = !0));
        }
        return this;
      }
      computeBoundingBox() {
        this.boundingBox === null && (this.boundingBox = new je());
        let t = this.attributes.position,
          e = this.morphAttributes.position;
        if (t && t.isGLBufferAttribute) {
          (Ft('BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.', this),
            this.boundingBox.set(new L(-1 / 0, -1 / 0, -1 / 0), new L(1 / 0, 1 / 0, 1 / 0)));
          return;
        }
        if (t !== void 0) {
          if ((this.boundingBox.setFromBufferAttribute(t), e))
            for (let n = 0, s = e.length; n < s; n++) {
              let r = e[n];
              (un.setFromBufferAttribute(r),
                this.morphTargetsRelative
                  ? (Ce.addVectors(this.boundingBox.min, un.min),
                    this.boundingBox.expandByPoint(Ce),
                    Ce.addVectors(this.boundingBox.max, un.max),
                    this.boundingBox.expandByPoint(Ce))
                  : (this.boundingBox.expandByPoint(un.min), this.boundingBox.expandByPoint(un.max)));
            }
        } else this.boundingBox.makeEmpty();
        (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) &&
          Ft(
            'BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',
            this,
          );
      }
      computeBoundingSphere() {
        this.boundingSphere === null && (this.boundingSphere = new an());
        let t = this.attributes.position,
          e = this.morphAttributes.position;
        if (t && t.isGLBufferAttribute) {
          (Ft('BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.', this),
            this.boundingSphere.set(new L(), 1 / 0));
          return;
        }
        if (t) {
          let n = this.boundingSphere.center;
          if ((un.setFromBufferAttribute(t), e))
            for (let r = 0, a = e.length; r < a; r++) {
              let o = e[r];
              (zs.setFromBufferAttribute(o),
                this.morphTargetsRelative
                  ? (Ce.addVectors(un.min, zs.min),
                    un.expandByPoint(Ce),
                    Ce.addVectors(un.max, zs.max),
                    un.expandByPoint(Ce))
                  : (un.expandByPoint(zs.min), un.expandByPoint(zs.max)));
            }
          un.getCenter(n);
          let s = 0;
          for (let r = 0, a = t.count; r < a; r++)
            (Ce.fromBufferAttribute(t, r), (s = Math.max(s, n.distanceToSquared(Ce))));
          if (e)
            for (let r = 0, a = e.length; r < a; r++) {
              let o = e[r],
                l = this.morphTargetsRelative;
              for (let c = 0, h = o.count; c < h; c++)
                (Ce.fromBufferAttribute(o, c),
                  l && (es.fromBufferAttribute(t, c), Ce.add(es)),
                  (s = Math.max(s, n.distanceToSquared(Ce))));
            }
          ((this.boundingSphere.radius = Math.sqrt(s)),
            isNaN(this.boundingSphere.radius) &&
              Ft(
                'BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',
                this,
              ));
        }
      }
      computeTangents() {
        let t = this.index,
          e = this.attributes;
        if (t === null || e.position === void 0 || e.normal === void 0 || e.uv === void 0) {
          Ft('BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)');
          return;
        }
        let n = e.position,
          s = e.normal,
          r = e.uv,
          a = this.getAttribute('tangent');
        (a === void 0 || a.count !== n.count) &&
          ((a = new Je(new Float32Array(4 * n.count), 4)), this.setAttribute('tangent', a));
        let o = [],
          l = [],
          c = new Uint8Array(n.count);
        for (let U = 0; U < n.count; U++) ((o[U] = new L()), (l[U] = new L()));
        let h = new L(),
          f = new L(),
          u = new L(),
          m = new Ht(),
          _ = new Ht(),
          y = new Ht(),
          p = new L(),
          d = new L();
        function M(U, I, N) {
          ((c[U] = c[I] = c[N] = 1),
            h.fromBufferAttribute(n, U),
            f.fromBufferAttribute(n, I),
            u.fromBufferAttribute(n, N),
            m.fromBufferAttribute(r, U),
            _.fromBufferAttribute(r, I),
            y.fromBufferAttribute(r, N),
            f.sub(h),
            u.sub(h),
            _.sub(m),
            y.sub(m));
          let O = 1 / (_.x * y.y - y.x * _.y);
          isFinite(O) &&
            (p.copy(f).multiplyScalar(y.y).addScaledVector(u, -_.y).multiplyScalar(O),
            d.copy(u).multiplyScalar(_.x).addScaledVector(f, -y.x).multiplyScalar(O),
            o[U].add(p),
            o[I].add(p),
            o[N].add(p),
            l[U].add(d),
            l[I].add(d),
            l[N].add(d));
        }
        let A = this.groups;
        A.length === 0 && (A = [{ start: 0, count: t.count }]);
        for (let U = 0, I = A.length; U < I; ++U) {
          let N = A[U],
            O = N.start,
            W = N.count;
          for (let C = O, H = O + W; C < H; C += 3) M(t.getX(C + 0), t.getX(C + 1), t.getX(C + 2));
        }
        let b = new L(),
          w = new L(),
          T = new L(),
          g = new L();
        function S(U) {
          (T.fromBufferAttribute(s, U), g.copy(T));
          let I = o[U];
          (b.copy(I), b.sub(T.multiplyScalar(T.dot(I))).normalize(), w.crossVectors(g, I));
          let O = w.dot(l[U]) < 0 ? -1 : 1;
          a.setXYZW(U, b.x, b.y, b.z, O);
        }
        for (let U = 0, I = n.count; U < I; ++U) c[U] && S(U);
        this._transformed = !0;
      }
      computeVertexNormals() {
        let t = this.index,
          e = this.getAttribute('position');
        if (e !== void 0) {
          let n = this.getAttribute('normal');
          if (n === void 0 || n.count !== e.count)
            ((n = new Je(new Float32Array(e.count * 3), 3)), this.setAttribute('normal', n));
          else for (let u = 0, m = n.count; u < m; u++) n.setXYZ(u, 0, 0, 0);
          let s = new L(),
            r = new L(),
            a = new L(),
            o = new L(),
            l = new L(),
            c = new L(),
            h = new L(),
            f = new L();
          if (t)
            for (let u = 0, m = t.count; u < m; u += 3) {
              let _ = t.getX(u + 0),
                y = t.getX(u + 1),
                p = t.getX(u + 2);
              (s.fromBufferAttribute(e, _),
                r.fromBufferAttribute(e, y),
                a.fromBufferAttribute(e, p),
                h.subVectors(a, r),
                f.subVectors(s, r),
                h.cross(f),
                o.fromBufferAttribute(n, _),
                l.fromBufferAttribute(n, y),
                c.fromBufferAttribute(n, p),
                o.add(h),
                l.add(h),
                c.add(h),
                n.setXYZ(_, o.x, o.y, o.z),
                n.setXYZ(y, l.x, l.y, l.z),
                n.setXYZ(p, c.x, c.y, c.z));
            }
          else
            for (let u = 0, m = e.count; u < m; u += 3)
              (s.fromBufferAttribute(e, u + 0),
                r.fromBufferAttribute(e, u + 1),
                a.fromBufferAttribute(e, u + 2),
                h.subVectors(a, r),
                f.subVectors(s, r),
                h.cross(f),
                n.setXYZ(u + 0, h.x, h.y, h.z),
                n.setXYZ(u + 1, h.x, h.y, h.z),
                n.setXYZ(u + 2, h.x, h.y, h.z));
          (this.normalizeNormals(), (n.needsUpdate = !0));
        }
      }
      normalizeNormals() {
        let t = this.attributes.normal;
        for (let e = 0, n = t.count; e < n; e++)
          (Ce.fromBufferAttribute(t, e), Ce.normalize(), t.setXYZ(e, Ce.x, Ce.y, Ce.z));
      }
      toNonIndexed() {
        function t(o, l) {
          let c = o.array,
            h = o.itemSize,
            f = o.normalized,
            u = new c.constructor(l.length * h),
            m = 0,
            _ = 0;
          for (let y = 0, p = l.length; y < p; y++) {
            o.isInterleavedBufferAttribute ? (m = l[y] * o.data.stride + o.offset) : (m = l[y] * h);
            for (let d = 0; d < h; d++) u[_++] = c[m++];
          }
          return new Je(u, h, f);
        }
        if (this.index === null)
          return (Dt('BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.'), this);
        let e = new i(),
          n = this.index.array,
          s = this.attributes;
        for (let o in s) {
          let l = s[o],
            c = t(l, n);
          e.setAttribute(o, c);
        }
        let r = this.morphAttributes;
        for (let o in r) {
          let l = [],
            c = r[o];
          for (let h = 0, f = c.length; h < f; h++) {
            let u = c[h],
              m = t(u, n);
            l.push(m);
          }
          e.morphAttributes[o] = l;
        }
        e.morphTargetsRelative = this.morphTargetsRelative;
        let a = this.groups;
        for (let o = 0, l = a.length; o < l; o++) {
          let c = a[o];
          e.addGroup(c.start, c.count, c.materialIndex);
        }
        return e;
      }
      toJSON() {
        let t = { metadata: { version: 4.7, type: 'BufferGeometry', generator: 'BufferGeometry.toJSON' } };
        if (
          ((t.uuid = this.uuid),
          (t.type = this.parameters !== void 0 && this._transformed === !0 ? 'BufferGeometry' : this.type),
          (t.name = this.name),
          Object.keys(this.userData).length > 0 && (t.userData = this.userData),
          this.parameters !== void 0 && this._transformed !== !0)
        ) {
          let l = this.parameters;
          for (let c in l) l[c] !== void 0 && (t[c] = l[c]);
          return t;
        }
        t.data = { attributes: {} };
        let e = this.index;
        e !== null && (t.data.index = { type: e.array.constructor.name, array: Array.prototype.slice.call(e.array) });
        let n = this.attributes;
        for (let l in n) {
          let c = n[l];
          t.data.attributes[l] = c.toJSON(t.data);
        }
        let s = {},
          r = !1;
        for (let l in this.morphAttributes) {
          let c = this.morphAttributes[l],
            h = [];
          for (let f = 0, u = c.length; f < u; f++) {
            let m = c[f];
            h.push(m.toJSON(t.data));
          }
          h.length > 0 && ((s[l] = h), (r = !0));
        }
        r && ((t.data.morphAttributes = s), (t.data.morphTargetsRelative = this.morphTargetsRelative));
        let a = this.groups;
        a.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(a)));
        let o = this.boundingSphere;
        return (o !== null && (t.data.boundingSphere = o.toJSON()), t);
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(t) {
        ((this.index = null),
          (this.attributes = {}),
          (this.morphAttributes = {}),
          (this.groups = []),
          (this.boundingBox = null),
          (this.boundingSphere = null));
        let e = {};
        this.name = t.name;
        let n = t.index;
        n !== null && this.setIndex(n.clone());
        let s = t.attributes;
        for (let c in s) {
          let h = s[c];
          this.setAttribute(c, h.clone(e));
        }
        let r = t.morphAttributes;
        for (let c in r) {
          let h = [],
            f = r[c];
          for (let u = 0, m = f.length; u < m; u++) h.push(f[u].clone(e));
          this.morphAttributes[c] = h;
        }
        this.morphTargetsRelative = t.morphTargetsRelative;
        let a = t.groups;
        for (let c = 0, h = a.length; c < h; c++) {
          let f = a[c];
          this.addGroup(f.start, f.count, f.materialIndex);
        }
        let o = t.boundingBox;
        o !== null && (this.boundingBox = o.clone());
        let l = t.boundingSphere;
        return (
          l !== null && (this.boundingSphere = l.clone()),
          (this.drawRange.start = t.drawRange.start),
          (this.drawRange.count = t.drawRange.count),
          (this.userData = t.userData),
          (this._transformed = t._transformed),
          this
        );
      }
      dispose() {
        this.dispatchEvent({ type: 'dispose' });
      }
    },
    rr = class {
      constructor(t, e) {
        ((this.isInterleavedBuffer = !0),
          (this.array = t),
          (this.stride = e),
          (this.count = t !== void 0 ? t.length / e : 0),
          (this.usage = tc),
          (this.updateRanges = []),
          (this.version = 0),
          (this.uuid = yi()));
      }
      onUploadCallback() {}
      set needsUpdate(t) {
        t === !0 && this.version++;
      }
      setUsage(t) {
        return ((this.usage = t), this);
      }
      addUpdateRange(t, e) {
        this.updateRanges.push({ start: t, count: e });
      }
      clearUpdateRanges() {
        this.updateRanges.length = 0;
      }
      copy(t) {
        return (
          (this.array = new t.array.constructor(t.array)),
          (this.count = t.count),
          (this.stride = t.stride),
          (this.usage = t.usage),
          this
        );
      }
      copyAt(t, e, n) {
        ((t *= this.stride), (n *= e.stride));
        for (let s = 0, r = this.stride; s < r; s++) this.array[t + s] = e.array[n + s];
        return this;
      }
      set(t, e = 0) {
        return (this.array.set(t, e), this);
      }
      clone(t) {
        t.arrayBuffers === void 0 && (t.arrayBuffers = {});
        let e = qc(this.array);
        t.arrayBuffers[e] === void 0 && (t.arrayBuffers[e] = this.array.slice(0).buffer);
        let n = new this.array.constructor(t.arrayBuffers[e]),
          s = new this.constructor(n, this.stride);
        return (s.setUsage(this.usage), s);
      }
      onUpload(t) {
        return ((this.onUploadCallback = t), this);
      }
      toJSON(t) {
        t.arrayBuffers === void 0 && (t.arrayBuffers = {});
        let e = qc(this.array);
        t.arrayBuffers[e] === void 0 && (t.arrayBuffers[e] = Array.from(new Uint32Array(this.array.slice(0).buffer)));
        let n = { uuid: this.uuid, buffer: e, type: this.array.constructor.name, stride: this.stride };
        return ((n.usage = this.usage), n);
      }
    };
  function qc(i) {
    return (
      i.buffer._uuid === void 0 && (i.buffer._uuid = yi()),
      i.byteOffset === 0 && i.byteLength === i.buffer.byteLength
        ? i.buffer._uuid
        : i.buffer._uuid + ':' + i.byteOffset + ':' + i.byteLength
    );
  }
  var Ye = new L(),
    pn = class i {
      constructor(t, e, n, s = !1) {
        ((this.isInterleavedBufferAttribute = !0),
          (this.name = ''),
          (this.data = t),
          (this.itemSize = e),
          (this.offset = n),
          (this.normalized = s),
          (this._normalizationScale = t !== void 0 ? Bo(t.array) : void 0));
      }
      get count() {
        return this.data.count;
      }
      get array() {
        return this.data.array;
      }
      set needsUpdate(t) {
        this.data.needsUpdate = t;
      }
      applyMatrix4(t) {
        for (let e = 0, n = this.data.count; e < n; e++)
          (Ye.fromBufferAttribute(this, e), Ye.applyMatrix4(t), this.setXYZ(e, Ye.x, Ye.y, Ye.z));
        return this;
      }
      applyNormalMatrix(t) {
        for (let e = 0, n = this.count; e < n; e++)
          (Ye.fromBufferAttribute(this, e), Ye.applyNormalMatrix(t), this.setXYZ(e, Ye.x, Ye.y, Ye.z));
        return this;
      }
      transformDirection(t) {
        for (let e = 0, n = this.count; e < n; e++)
          (Ye.fromBufferAttribute(this, e), Ye.transformDirection(t), this.setXYZ(e, Ye.x, Ye.y, Ye.z));
        return this;
      }
      getComponent(t, e) {
        let n = this.array[t * this.data.stride + this.offset + e];
        return (this.normalized && (n = this._denormalize(n)), n);
      }
      setComponent(t, e, n) {
        return (
          this.normalized && (n = this._normalize(n)),
          (this.data.array[t * this.data.stride + this.offset + e] = n),
          this
        );
      }
      setX(t, e) {
        return (
          this.normalized && (e = this._normalize(e)),
          (this.data.array[t * this.data.stride + this.offset] = e),
          this
        );
      }
      setY(t, e) {
        return (
          this.normalized && (e = this._normalize(e)),
          (this.data.array[t * this.data.stride + this.offset + 1] = e),
          this
        );
      }
      setZ(t, e) {
        return (
          this.normalized && (e = this._normalize(e)),
          (this.data.array[t * this.data.stride + this.offset + 2] = e),
          this
        );
      }
      setW(t, e) {
        return (
          this.normalized && (e = this._normalize(e)),
          (this.data.array[t * this.data.stride + this.offset + 3] = e),
          this
        );
      }
      getX(t) {
        let e = this.data.array[t * this.data.stride + this.offset];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      getY(t) {
        let e = this.data.array[t * this.data.stride + this.offset + 1];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      getZ(t) {
        let e = this.data.array[t * this.data.stride + this.offset + 2];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      getW(t) {
        let e = this.data.array[t * this.data.stride + this.offset + 3];
        return (this.normalized && (e = this._denormalize(e)), e);
      }
      setXY(t, e, n) {
        return (
          (t = t * this.data.stride + this.offset),
          this.normalized && ((e = this._normalize(e)), (n = this._normalize(n))),
          (this.data.array[t + 0] = e),
          (this.data.array[t + 1] = n),
          this
        );
      }
      setXYZ(t, e, n, s) {
        return (
          (t = t * this.data.stride + this.offset),
          this.normalized && ((e = this._normalize(e)), (n = this._normalize(n)), (s = this._normalize(s))),
          (this.data.array[t + 0] = e),
          (this.data.array[t + 1] = n),
          (this.data.array[t + 2] = s),
          this
        );
      }
      setXYZW(t, e, n, s, r) {
        return (
          (t = t * this.data.stride + this.offset),
          this.normalized &&
            ((e = this._normalize(e)), (n = this._normalize(n)), (s = this._normalize(s)), (r = this._normalize(r))),
          (this.data.array[t + 0] = e),
          (this.data.array[t + 1] = n),
          (this.data.array[t + 2] = s),
          (this.data.array[t + 3] = r),
          this
        );
      }
      clone(t) {
        if (t === void 0) {
          js(
            'InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.',
          );
          let e = [];
          for (let n = 0; n < this.count; n++) {
            let s = n * this.data.stride + this.offset;
            for (let r = 0; r < this.itemSize; r++) e.push(this.data.array[s + r]);
          }
          return new Je(new this.array.constructor(e), this.itemSize, this.normalized);
        } else
          return (
            t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}),
            t.interleavedBuffers[this.data.uuid] === void 0 &&
              (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)),
            new i(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized)
          );
      }
      toJSON(t) {
        if (t === void 0) {
          js(
            'InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.',
          );
          let e = [];
          for (let n = 0; n < this.count; n++) {
            let s = n * this.data.stride + this.offset;
            for (let r = 0; r < this.itemSize; r++) e.push(this.data.array[s + r]);
          }
          return { itemSize: this.itemSize, type: this.array.constructor.name, array: e, normalized: this.normalized };
        } else
          return (
            t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}),
            t.interleavedBuffers[this.data.uuid] === void 0 &&
              (t.interleavedBuffers[this.data.uuid] = this.data.toJSON(t)),
            {
              isInterleavedBufferAttribute: !0,
              itemSize: this.itemSize,
              data: this.data.uuid,
              offset: this.offset,
              normalized: this.normalized,
            }
          );
      }
      _denormalize(t) {
        let e = this._normalizationScale;
        return e !== void 0 ? Math.max(t / e, -1) : sc(t, this.data.array);
      }
      _normalize(t) {
        let e = this._normalizationScale;
        return e !== void 0 ? Math.round(t * e) : rc(t, this.data.array);
      }
    },
    gl = new L(),
    yd = new L(),
    Sd = new Gt(),
    wn = class {
      constructor(t = new L(1, 0, 0), e = 0) {
        ((this.isPlane = !0), (this.normal = t), (this.constant = e));
      }
      set(t, e) {
        return (this.normal.copy(t), (this.constant = e), this);
      }
      setComponents(t, e, n, s) {
        return (this.normal.set(t, e, n), (this.constant = s), this);
      }
      setFromNormalAndCoplanarPoint(t, e) {
        return (this.normal.copy(t), (this.constant = -e.dot(this.normal)), this);
      }
      setFromCoplanarPoints(t, e, n) {
        let s = gl.subVectors(n, e).cross(yd.subVectors(t, e)).normalize();
        return (this.setFromNormalAndCoplanarPoint(s, t), this);
      }
      copy(t) {
        return (this.normal.copy(t.normal), (this.constant = t.constant), this);
      }
      normalize() {
        let t = 1 / this.normal.length();
        return (this.normal.multiplyScalar(t), (this.constant *= t), this);
      }
      negate() {
        return ((this.constant *= -1), this.normal.negate(), this);
      }
      distanceToPoint(t) {
        return this.normal.dot(t) + this.constant;
      }
      distanceToSphere(t) {
        return this.distanceToPoint(t.center) - t.radius;
      }
      projectPoint(t, e) {
        return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
      }
      intersectLine(t, e, n = !0) {
        let s = t.delta(gl),
          r = this.normal.dot(s);
        if (r === 0) return this.distanceToPoint(t.start) === 0 ? e.copy(t.start) : null;
        let a = -(t.start.dot(this.normal) + this.constant) / r;
        return n === !0 && (a < 0 || a > 1) ? null : e.copy(t.start).addScaledVector(s, a);
      }
      intersectsLine(t) {
        let e = this.distanceToPoint(t.start),
          n = this.distanceToPoint(t.end);
        return (e < 0 && n > 0) || (n < 0 && e > 0);
      }
      intersectsBox(t) {
        return t.intersectsPlane(this);
      }
      intersectsSphere(t) {
        return t.intersectsPlane(this);
      }
      coplanarPoint(t) {
        return t.copy(this.normal).multiplyScalar(-this.constant);
      }
      applyMatrix4(t, e) {
        let n = e || Sd.getNormalMatrix(t),
          s = this.coplanarPoint(gl).applyMatrix4(t),
          r = this.normal.applyMatrix3(n).normalize();
        return ((this.constant = -s.dot(r)), this);
      }
      translate(t) {
        return ((this.constant -= t.dot(this.normal)), this);
      }
      equals(t) {
        return t.normal.equals(this.normal) && t.constant === this.constant;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      toJSON() {
        return { normal: this.normal.toArray(), constant: this.constant };
      }
      fromJSON(t) {
        return (this.normal.fromArray(t.normal), (this.constant = t.constant), this);
      }
    },
    Md = 0,
    Un = class extends Dn {
      constructor() {
        (super(),
          (this.isMaterial = !0),
          Object.defineProperty(this, 'id', { value: Md++ }),
          (this.uuid = yi()),
          (this.name = ''),
          (this.type = 'Material'),
          (this.blending = xi),
          (this.side = _i),
          (this.vertexColors = !1),
          (this.opacity = 1),
          (this.transparent = !1),
          (this.alphaHash = !1),
          (this.blendSrc = Dl),
          (this.blendDst = Nl),
          (this.blendEquation = Fi),
          (this.blendSrcAlpha = null),
          (this.blendDstAlpha = null),
          (this.blendEquationAlpha = null),
          (this.blendColor = new qt(0, 0, 0)),
          (this.blendAlpha = 0),
          (this.depthFunc = ps),
          (this.depthTest = !0),
          (this.depthWrite = !0),
          (this.stencilWriteMask = 255),
          (this.stencilFunc = Gh),
          (this.stencilRef = 0),
          (this.stencilFuncMask = 255),
          (this.stencilFail = _a),
          (this.stencilZFail = _a),
          (this.stencilZPass = _a),
          (this.stencilWrite = !1),
          (this.clippingPlanes = null),
          (this.clipIntersection = !1),
          (this.clipShadows = !1),
          (this.shadowSide = null),
          (this.colorWrite = !0),
          (this.precision = null),
          (this.polygonOffset = !1),
          (this.polygonOffsetFactor = 0),
          (this.polygonOffsetUnits = 0),
          (this.dithering = !1),
          (this.alphaToCoverage = !1),
          (this.premultipliedAlpha = !1),
          (this.forceSinglePass = !1),
          (this.allowOverride = !0),
          (this.visible = !0),
          (this.toneMapped = !0),
          (this.userData = {}),
          (this.version = 0),
          (this._alphaTest = 0));
      }
      get alphaTest() {
        return this._alphaTest;
      }
      set alphaTest(t) {
        (this._alphaTest > 0 != t > 0 && this.version++, (this._alphaTest = t));
      }
      onBeforeRender() {}
      onBeforeCompile() {}
      customProgramCacheKey() {
        return this.onBeforeCompile.toString();
      }
      setValues(t) {
        if (t !== void 0)
          for (let e in t) {
            let n = t[e];
            if (n === void 0) {
              Dt(`Material: parameter '${e}' has value of undefined.`);
              continue;
            }
            let s = this[e];
            if (s === void 0) {
              Dt(`Material: '${e}' is not a property of THREE.${this.type}.`);
              continue;
            }
            s && s.isColor
              ? s.set(n)
              : (s && s.isVector2 && n && n.isVector2) ||
                  (s && s.isEuler && n && n.isEuler) ||
                  (s && s.isVector3 && n && n.isVector3)
                ? s.copy(n)
                : (this[e] = n);
          }
      }
      toJSON(t) {
        let e = t === void 0 || typeof t == 'string';
        e && (t = { textures: {}, images: {} });
        let n = { metadata: { version: 4.7, type: 'Material', generator: 'Material.toJSON' } };
        ((n.uuid = this.uuid),
          (n.type = this.type),
          (n.blending = this.blending),
          (n.side = this.side),
          (n.shadowSide = this.shadowSide),
          (n.vertexColors = this.vertexColors),
          (n.opacity = this.opacity),
          (n.transparent = this.transparent),
          (n.blendSrc = this.blendSrc),
          (n.blendDst = this.blendDst),
          (n.blendEquation = this.blendEquation),
          (n.blendSrcAlpha = this.blendSrcAlpha),
          (n.blendDstAlpha = this.blendDstAlpha),
          (n.blendEquationAlpha = this.blendEquationAlpha),
          (n.blendColor = this.blendColor.getHex()),
          (n.blendAlpha = this.blendAlpha),
          (n.depthFunc = this.depthFunc),
          (n.depthTest = this.depthTest),
          (n.depthWrite = this.depthWrite),
          (n.colorWrite = this.colorWrite),
          (n.clipIntersection = this.clipIntersection),
          (n.clipShadows = this.clipShadows),
          (n.stencilWriteMask = this.stencilWriteMask),
          (n.stencilFunc = this.stencilFunc),
          (n.stencilRef = this.stencilRef),
          (n.stencilFuncMask = this.stencilFuncMask),
          (n.stencilFail = this.stencilFail),
          (n.stencilZFail = this.stencilZFail),
          (n.stencilZPass = this.stencilZPass),
          (n.stencilWrite = this.stencilWrite),
          (n.polygonOffset = this.polygonOffset),
          (n.polygonOffsetFactor = this.polygonOffsetFactor),
          (n.polygonOffsetUnits = this.polygonOffsetUnits),
          (n.dithering = this.dithering),
          (n.alphaTest = this.alphaTest),
          (n.alphaHash = this.alphaHash),
          (n.alphaToCoverage = this.alphaToCoverage),
          (n.premultipliedAlpha = this.premultipliedAlpha),
          (n.forceSinglePass = this.forceSinglePass),
          (n.allowOverride = this.allowOverride),
          (n.visible = this.visible),
          (n.toneMapped = this.toneMapped),
          (n.name = this.name),
          this.color && this.color.isColor && (n.color = this.color.getHex()),
          this.roughness !== void 0 && (n.roughness = this.roughness),
          this.metalness !== void 0 && (n.metalness = this.metalness),
          this.sheen !== void 0 && (n.sheen = this.sheen),
          this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()),
          this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness),
          this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()),
          this.emissiveIntensity !== void 0 && (n.emissiveIntensity = this.emissiveIntensity),
          this.specular && this.specular.isColor && (n.specular = this.specular.getHex()),
          this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity),
          this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()),
          this.shininess !== void 0 && (n.shininess = this.shininess),
          this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat),
          this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness),
          this.diffuseRoughness !== void 0 && (n.diffuseRoughness = this.diffuseRoughness),
          this.diffuseRoughnessMap &&
            this.diffuseRoughnessMap.isTexture &&
            (n.diffuseRoughnessMap = this.diffuseRoughnessMap.toJSON(t).uuid),
          this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(t).uuid),
          this.clearcoatRoughnessMap &&
            this.clearcoatRoughnessMap.isTexture &&
            (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid),
          this.clearcoatNormalMap &&
            this.clearcoatNormalMap.isTexture &&
            ((n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid),
            (n.clearcoatNormalScale = this.clearcoatNormalScale.toArray())),
          this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(t).uuid),
          this.sheenRoughnessMap &&
            this.sheenRoughnessMap.isTexture &&
            (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(t).uuid),
          this.dispersion !== void 0 && (n.dispersion = this.dispersion),
          this.retroreflectivity !== void 0 && (n.retroreflectivity = this.retroreflectivity),
          this.iridescence !== void 0 && (n.iridescence = this.iridescence),
          this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR),
          this.iridescenceThicknessMinimum !== void 0 &&
            (n.iridescenceThicknessMinimum = this.iridescenceThicknessMinimum),
          this.iridescenceThicknessMaximum !== void 0 &&
            (n.iridescenceThicknessMaximum = this.iridescenceThicknessMaximum),
          this.iridescenceMap &&
            this.iridescenceMap.isTexture &&
            (n.iridescenceMap = this.iridescenceMap.toJSON(t).uuid),
          this.iridescenceThicknessMap &&
            this.iridescenceThicknessMap.isTexture &&
            (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid),
          this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy),
          this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation),
          this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(t).uuid),
          this.map && this.map.isTexture && (n.map = this.map.toJSON(t).uuid),
          this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(t).uuid),
          this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(t).uuid),
          this.lightMap &&
            this.lightMap.isTexture &&
            ((n.lightMap = this.lightMap.toJSON(t).uuid), (n.lightMapIntensity = this.lightMapIntensity)),
          this.aoMap &&
            this.aoMap.isTexture &&
            ((n.aoMap = this.aoMap.toJSON(t).uuid), (n.aoMapIntensity = this.aoMapIntensity)),
          this.bumpMap &&
            this.bumpMap.isTexture &&
            ((n.bumpMap = this.bumpMap.toJSON(t).uuid), (n.bumpScale = this.bumpScale)),
          this.normalMap &&
            this.normalMap.isTexture &&
            ((n.normalMap = this.normalMap.toJSON(t).uuid),
            (n.normalMapType = this.normalMapType),
            (n.normalScale = this.normalScale.toArray())),
          this.displacementMap &&
            this.displacementMap.isTexture &&
            ((n.displacementMap = this.displacementMap.toJSON(t).uuid),
            (n.displacementScale = this.displacementScale),
            (n.displacementBias = this.displacementBias)),
          this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(t).uuid),
          this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(t).uuid),
          this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(t).uuid),
          this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(t).uuid),
          this.specularIntensityMap &&
            this.specularIntensityMap.isTexture &&
            (n.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid),
          this.specularColorMap &&
            this.specularColorMap.isTexture &&
            (n.specularColorMap = this.specularColorMap.toJSON(t).uuid),
          this.envMap &&
            this.envMap.isTexture &&
            ((n.envMap = this.envMap.toJSON(t).uuid), this.combine !== void 0 && (n.combine = this.combine)),
          this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()),
          this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity),
          this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity),
          this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio),
          this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(t).uuid),
          this.transmission !== void 0 && (n.transmission = this.transmission),
          this.transmissionMap &&
            this.transmissionMap.isTexture &&
            (n.transmissionMap = this.transmissionMap.toJSON(t).uuid),
          this.thickness !== void 0 && (n.thickness = this.thickness),
          this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(t).uuid),
          this.attenuationDistance !== void 0 && (n.attenuationDistance = this.attenuationDistance),
          this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()),
          this.size !== void 0 && (n.size = this.size),
          this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation),
          Array.isArray(this.clippingPlanes) &&
            this.clippingPlanes.length > 0 &&
            (n.clippingPlanes = this.clippingPlanes.map((r) => r.toJSON())),
          this.rotation !== void 0 && (n.rotation = this.rotation),
          this.depthPacking !== void 0 && (n.depthPacking = this.depthPacking),
          this.linewidth !== void 0 && (n.linewidth = this.linewidth),
          this.linecap !== void 0 && (n.linecap = this.linecap),
          this.linejoin !== void 0 && (n.linejoin = this.linejoin),
          this.dashSize !== void 0 && (n.dashSize = this.dashSize),
          this.gapSize !== void 0 && (n.gapSize = this.gapSize),
          this.scale !== void 0 && (n.scale = this.scale),
          this.wireframe !== void 0 && (n.wireframe = this.wireframe),
          this.wireframeLinewidth !== void 0 && (n.wireframeLinewidth = this.wireframeLinewidth),
          this.wireframeLinecap !== void 0 && (n.wireframeLinecap = this.wireframeLinecap),
          this.wireframeLinejoin !== void 0 && (n.wireframeLinejoin = this.wireframeLinejoin),
          this.flatShading !== void 0 && (n.flatShading = this.flatShading),
          this.fog !== void 0 && (n.fog = this.fog),
          Object.keys(this.userData).length > 0 && (n.userData = this.userData));
        function s(r) {
          let a = [];
          for (let o in r) {
            let l = r[o];
            (delete l.metadata, a.push(l));
          }
          return a;
        }
        if (e) {
          let r = s(t.textures),
            a = s(t.images);
          (r.length > 0 && (n.textures = r), a.length > 0 && (n.images = a));
        }
        return n;
      }
      fromJSON(t, e) {
        if (
          (t.uuid !== void 0 && (this.uuid = t.uuid),
          t.name !== void 0 && (this.name = t.name),
          t.color !== void 0 && this.color !== void 0 && this.color.setHex(t.color),
          t.roughness !== void 0 && (this.roughness = t.roughness),
          t.metalness !== void 0 && (this.metalness = t.metalness),
          t.sheen !== void 0 && (this.sheen = t.sheen),
          t.sheenColor !== void 0 && (this.sheenColor = new qt().setHex(t.sheenColor)),
          t.sheenRoughness !== void 0 && (this.sheenRoughness = t.sheenRoughness),
          t.emissive !== void 0 && this.emissive !== void 0 && this.emissive.setHex(t.emissive),
          t.specular !== void 0 && this.specular !== void 0 && this.specular.setHex(t.specular),
          t.specularIntensity !== void 0 && (this.specularIntensity = t.specularIntensity),
          t.specularColor !== void 0 && this.specularColor !== void 0 && this.specularColor.setHex(t.specularColor),
          t.shininess !== void 0 && (this.shininess = t.shininess),
          t.clearcoat !== void 0 && (this.clearcoat = t.clearcoat),
          t.clearcoatRoughness !== void 0 && (this.clearcoatRoughness = t.clearcoatRoughness),
          t.diffuseRoughness !== void 0 && (this.diffuseRoughness = t.diffuseRoughness),
          t.dispersion !== void 0 && (this.dispersion = t.dispersion),
          t.retroreflectivity !== void 0 && (this.retroreflectivity = t.retroreflectivity),
          t.iridescence !== void 0 && (this.iridescence = t.iridescence),
          t.iridescenceIOR !== void 0 && (this.iridescenceIOR = t.iridescenceIOR),
          t.iridescenceThicknessMinimum !== void 0 &&
            (this.iridescenceThicknessMinimum = t.iridescenceThicknessMinimum),
          t.iridescenceThicknessMaximum !== void 0 &&
            (this.iridescenceThicknessMaximum = t.iridescenceThicknessMaximum),
          t.iridescenceThicknessRange !== void 0 &&
            ((this.iridescenceThicknessMinimum = t.iridescenceThicknessRange[0]),
            (this.iridescenceThicknessMaximum = t.iridescenceThicknessRange[1])),
          t.transmission !== void 0 && (this.transmission = t.transmission),
          t.thickness !== void 0 && (this.thickness = t.thickness),
          t.attenuationDistance !== void 0 && (this.attenuationDistance = t.attenuationDistance),
          t.attenuationColor !== void 0 &&
            this.attenuationColor !== void 0 &&
            this.attenuationColor.setHex(t.attenuationColor),
          t.anisotropy !== void 0 && (this.anisotropy = t.anisotropy),
          t.anisotropyRotation !== void 0 && (this.anisotropyRotation = t.anisotropyRotation),
          t.fog !== void 0 && (this.fog = t.fog),
          t.flatShading !== void 0 && (this.flatShading = t.flatShading),
          t.blending !== void 0 && (this.blending = t.blending),
          t.combine !== void 0 && (this.combine = t.combine),
          t.side !== void 0 && (this.side = t.side),
          t.shadowSide !== void 0 && (this.shadowSide = t.shadowSide),
          t.opacity !== void 0 && (this.opacity = t.opacity),
          t.transparent !== void 0 && (this.transparent = t.transparent),
          t.alphaTest !== void 0 && (this.alphaTest = t.alphaTest),
          t.alphaHash !== void 0 && (this.alphaHash = t.alphaHash),
          t.depthFunc !== void 0 && (this.depthFunc = t.depthFunc),
          t.depthTest !== void 0 && (this.depthTest = t.depthTest),
          t.depthWrite !== void 0 && (this.depthWrite = t.depthWrite),
          t.colorWrite !== void 0 && (this.colorWrite = t.colorWrite),
          t.clippingPlanes !== void 0 && (this.clippingPlanes = t.clippingPlanes.map((n) => new wn().fromJSON(n))),
          t.clipIntersection !== void 0 && (this.clipIntersection = t.clipIntersection),
          t.clipShadows !== void 0 && (this.clipShadows = t.clipShadows),
          t.depthPacking !== void 0 && (this.depthPacking = t.depthPacking),
          t.blendSrc !== void 0 && (this.blendSrc = t.blendSrc),
          t.blendDst !== void 0 && (this.blendDst = t.blendDst),
          t.blendEquation !== void 0 && (this.blendEquation = t.blendEquation),
          t.blendSrcAlpha !== void 0 && (this.blendSrcAlpha = t.blendSrcAlpha),
          t.blendDstAlpha !== void 0 && (this.blendDstAlpha = t.blendDstAlpha),
          t.blendEquationAlpha !== void 0 && (this.blendEquationAlpha = t.blendEquationAlpha),
          t.blendColor !== void 0 && this.blendColor !== void 0 && this.blendColor.setHex(t.blendColor),
          t.blendAlpha !== void 0 && (this.blendAlpha = t.blendAlpha),
          t.stencilWriteMask !== void 0 && (this.stencilWriteMask = t.stencilWriteMask),
          t.stencilFunc !== void 0 && (this.stencilFunc = t.stencilFunc),
          t.stencilRef !== void 0 && (this.stencilRef = t.stencilRef),
          t.stencilFuncMask !== void 0 && (this.stencilFuncMask = t.stencilFuncMask),
          t.stencilFail !== void 0 && (this.stencilFail = t.stencilFail),
          t.stencilZFail !== void 0 && (this.stencilZFail = t.stencilZFail),
          t.stencilZPass !== void 0 && (this.stencilZPass = t.stencilZPass),
          t.stencilWrite !== void 0 && (this.stencilWrite = t.stencilWrite),
          t.wireframe !== void 0 && (this.wireframe = t.wireframe),
          t.wireframeLinewidth !== void 0 && (this.wireframeLinewidth = t.wireframeLinewidth),
          t.wireframeLinecap !== void 0 && (this.wireframeLinecap = t.wireframeLinecap),
          t.wireframeLinejoin !== void 0 && (this.wireframeLinejoin = t.wireframeLinejoin),
          t.rotation !== void 0 && (this.rotation = t.rotation),
          t.linewidth !== void 0 && (this.linewidth = t.linewidth),
          t.linecap !== void 0 && (this.linecap = t.linecap),
          t.linejoin !== void 0 && (this.linejoin = t.linejoin),
          t.dashSize !== void 0 && (this.dashSize = t.dashSize),
          t.gapSize !== void 0 && (this.gapSize = t.gapSize),
          t.scale !== void 0 && (this.scale = t.scale),
          t.polygonOffset !== void 0 && (this.polygonOffset = t.polygonOffset),
          t.polygonOffsetFactor !== void 0 && (this.polygonOffsetFactor = t.polygonOffsetFactor),
          t.polygonOffsetUnits !== void 0 && (this.polygonOffsetUnits = t.polygonOffsetUnits),
          t.dithering !== void 0 && (this.dithering = t.dithering),
          t.alphaToCoverage !== void 0 && (this.alphaToCoverage = t.alphaToCoverage),
          t.premultipliedAlpha !== void 0 && (this.premultipliedAlpha = t.premultipliedAlpha),
          t.forceSinglePass !== void 0 && (this.forceSinglePass = t.forceSinglePass),
          t.allowOverride !== void 0 && (this.allowOverride = t.allowOverride),
          t.visible !== void 0 && (this.visible = t.visible),
          t.toneMapped !== void 0 && (this.toneMapped = t.toneMapped),
          t.userData !== void 0 && (this.userData = t.userData),
          t.vertexColors !== void 0 &&
            (typeof t.vertexColors == 'number'
              ? (this.vertexColors = t.vertexColors > 0)
              : (this.vertexColors = t.vertexColors)),
          t.size !== void 0 && (this.size = t.size),
          t.sizeAttenuation !== void 0 && (this.sizeAttenuation = t.sizeAttenuation),
          t.map !== void 0 && (this.map = e[t.map] || null),
          t.matcap !== void 0 && (this.matcap = e[t.matcap] || null),
          t.alphaMap !== void 0 && (this.alphaMap = e[t.alphaMap] || null),
          t.bumpMap !== void 0 && (this.bumpMap = e[t.bumpMap] || null),
          t.bumpScale !== void 0 && (this.bumpScale = t.bumpScale),
          t.normalMap !== void 0 && (this.normalMap = e[t.normalMap] || null),
          t.normalMapType !== void 0 && (this.normalMapType = t.normalMapType),
          t.normalScale !== void 0)
        ) {
          let n = t.normalScale;
          (Array.isArray(n) === !1 && (n = [n, n]), (this.normalScale = new Ht().fromArray(n)));
        }
        return (
          t.displacementMap !== void 0 && (this.displacementMap = e[t.displacementMap] || null),
          t.displacementScale !== void 0 && (this.displacementScale = t.displacementScale),
          t.displacementBias !== void 0 && (this.displacementBias = t.displacementBias),
          t.roughnessMap !== void 0 && (this.roughnessMap = e[t.roughnessMap] || null),
          t.metalnessMap !== void 0 && (this.metalnessMap = e[t.metalnessMap] || null),
          t.emissiveMap !== void 0 && (this.emissiveMap = e[t.emissiveMap] || null),
          t.emissiveIntensity !== void 0 && (this.emissiveIntensity = t.emissiveIntensity),
          t.specularMap !== void 0 && (this.specularMap = e[t.specularMap] || null),
          t.specularIntensityMap !== void 0 && (this.specularIntensityMap = e[t.specularIntensityMap] || null),
          t.specularColorMap !== void 0 && (this.specularColorMap = e[t.specularColorMap] || null),
          t.envMap !== void 0 && (this.envMap = e[t.envMap] || null),
          t.envMapRotation !== void 0 && this.envMapRotation.fromArray(t.envMapRotation),
          t.envMapIntensity !== void 0 && (this.envMapIntensity = t.envMapIntensity),
          t.reflectivity !== void 0 && (this.reflectivity = t.reflectivity),
          t.refractionRatio !== void 0 && (this.refractionRatio = t.refractionRatio),
          t.lightMap !== void 0 && (this.lightMap = e[t.lightMap] || null),
          t.lightMapIntensity !== void 0 && (this.lightMapIntensity = t.lightMapIntensity),
          t.aoMap !== void 0 && (this.aoMap = e[t.aoMap] || null),
          t.aoMapIntensity !== void 0 && (this.aoMapIntensity = t.aoMapIntensity),
          t.gradientMap !== void 0 && (this.gradientMap = e[t.gradientMap] || null),
          t.clearcoatMap !== void 0 && (this.clearcoatMap = e[t.clearcoatMap] || null),
          t.clearcoatRoughnessMap !== void 0 && (this.clearcoatRoughnessMap = e[t.clearcoatRoughnessMap] || null),
          t.clearcoatNormalMap !== void 0 && (this.clearcoatNormalMap = e[t.clearcoatNormalMap] || null),
          t.clearcoatNormalScale !== void 0 && (this.clearcoatNormalScale = new Ht().fromArray(t.clearcoatNormalScale)),
          t.diffuseRoughnessMap !== void 0 && (this.diffuseRoughnessMap = e[t.diffuseRoughnessMap] || null),
          t.iridescenceMap !== void 0 && (this.iridescenceMap = e[t.iridescenceMap] || null),
          t.iridescenceThicknessMap !== void 0 && (this.iridescenceThicknessMap = e[t.iridescenceThicknessMap] || null),
          t.transmissionMap !== void 0 && (this.transmissionMap = e[t.transmissionMap] || null),
          t.thicknessMap !== void 0 && (this.thicknessMap = e[t.thicknessMap] || null),
          t.anisotropyMap !== void 0 && (this.anisotropyMap = e[t.anisotropyMap] || null),
          t.sheenColorMap !== void 0 && (this.sheenColorMap = e[t.sheenColorMap] || null),
          t.sheenRoughnessMap !== void 0 && (this.sheenRoughnessMap = e[t.sheenRoughnessMap] || null),
          this
        );
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(t) {
        ((this.name = t.name),
          (this.blending = t.blending),
          (this.side = t.side),
          (this.vertexColors = t.vertexColors),
          (this.opacity = t.opacity),
          (this.transparent = t.transparent),
          (this.blendSrc = t.blendSrc),
          (this.blendDst = t.blendDst),
          (this.blendEquation = t.blendEquation),
          (this.blendSrcAlpha = t.blendSrcAlpha),
          (this.blendDstAlpha = t.blendDstAlpha),
          (this.blendEquationAlpha = t.blendEquationAlpha),
          this.blendColor.copy(t.blendColor),
          (this.blendAlpha = t.blendAlpha),
          (this.depthFunc = t.depthFunc),
          (this.depthTest = t.depthTest),
          (this.depthWrite = t.depthWrite),
          (this.stencilWriteMask = t.stencilWriteMask),
          (this.stencilFunc = t.stencilFunc),
          (this.stencilRef = t.stencilRef),
          (this.stencilFuncMask = t.stencilFuncMask),
          (this.stencilFail = t.stencilFail),
          (this.stencilZFail = t.stencilZFail),
          (this.stencilZPass = t.stencilZPass),
          (this.stencilWrite = t.stencilWrite));
        let e = t.clippingPlanes,
          n = null;
        if (e !== null) {
          let s = e.length;
          n = new Array(s);
          for (let r = 0; r !== s; ++r) n[r] = e[r].clone();
        }
        return (
          (this.clippingPlanes = n),
          (this.clipIntersection = t.clipIntersection),
          (this.clipShadows = t.clipShadows),
          (this.shadowSide = t.shadowSide),
          (this.colorWrite = t.colorWrite),
          (this.precision = t.precision),
          (this.polygonOffset = t.polygonOffset),
          (this.polygonOffsetFactor = t.polygonOffsetFactor),
          (this.polygonOffsetUnits = t.polygonOffsetUnits),
          (this.dithering = t.dithering),
          (this.alphaTest = t.alphaTest),
          (this.alphaHash = t.alphaHash),
          (this.alphaToCoverage = t.alphaToCoverage),
          (this.premultipliedAlpha = t.premultipliedAlpha),
          (this.forceSinglePass = t.forceSinglePass),
          (this.allowOverride = t.allowOverride),
          (this.visible = t.visible),
          (this.toneMapped = t.toneMapped),
          (this.userData = JSON.parse(JSON.stringify(t.userData))),
          this
        );
      }
      dispose() {
        this.dispatchEvent({ type: 'dispose' });
      }
      set needsUpdate(t) {
        t === !0 && this.version++;
      }
    },
    vs = class extends Un {
      constructor(t) {
        (super(),
          (this.isSpriteMaterial = !0),
          (this.type = 'SpriteMaterial'),
          (this.color = new qt(16777215)),
          (this.map = null),
          (this.alphaMap = null),
          (this.rotation = 0),
          (this.sizeAttenuation = !0),
          (this.transparent = !0),
          (this.fog = !0),
          this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          this.color.copy(t.color),
          (this.map = t.map),
          (this.alphaMap = t.alphaMap),
          (this.rotation = t.rotation),
          (this.sizeAttenuation = t.sizeAttenuation),
          (this.fog = t.fog),
          this
        );
      }
    },
    ns,
    Gs = new L(),
    is = new L(),
    ss = new L(),
    rs = new Ht(),
    ks = new Ht(),
    Kh = new jt(),
    Xr = new L(),
    Vs = new L(),
    qr = new L(),
    Yc = new Ht(),
    _l = new Ht(),
    Zc = new Ht(),
    ar = class extends Qe {
      constructor(t = new vs()) {
        if ((super(), (this.isSprite = !0), (this.type = 'Sprite'), ns === void 0)) {
          ns = new be();
          let e = new Float32Array([-0.5, -0.5, 0, 0, 0, 0.5, -0.5, 0, 1, 0, 0.5, 0.5, 0, 1, 1, -0.5, 0.5, 0, 0, 1]),
            n = new rr(e, 5);
          (ns.setIndex([0, 1, 2, 0, 2, 3]),
            ns.setAttribute('position', new pn(n, 3, 0, !1)),
            ns.setAttribute('uv', new pn(n, 2, 3, !1)));
        }
        ((this.geometry = ns), (this.material = t), (this.center = new Ht(0.5, 0.5)), (this.count = 1));
      }
      intersectsFrustum(t) {
        return t.intersectsSprite(this);
      }
      raycast(t, e) {
        (t.camera === null && Ft('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),
          is.setFromMatrixScale(this.matrixWorld),
          Kh.copy(t.camera.matrixWorld),
          this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse, this.matrixWorld),
          ss.setFromMatrixPosition(this.modelViewMatrix),
          t.camera.isPerspectiveCamera && this.material.sizeAttenuation === !1 && is.multiplyScalar(-ss.z));
        let n = this.material.rotation,
          s,
          r;
        n !== 0 && ((r = Math.cos(n)), (s = Math.sin(n)));
        let a = this.center;
        (Yr(Xr.set(-0.5, -0.5, 0), ss, a, is, s, r),
          Yr(Vs.set(0.5, -0.5, 0), ss, a, is, s, r),
          Yr(qr.set(0.5, 0.5, 0), ss, a, is, s, r),
          Yc.set(0, 0),
          _l.set(1, 0),
          Zc.set(1, 1));
        let o = t.ray.intersectTriangle(Xr, Vs, qr, !1, Gs);
        if (
          o === null &&
          (Yr(Vs.set(-0.5, 0.5, 0), ss, a, is, s, r),
          _l.set(0, 1),
          (o = t.ray.intersectTriangle(Xr, qr, Vs, !1, Gs)),
          o === null)
        )
          return;
        let l = t.ray.origin.distanceTo(Gs);
        l < t.near ||
          l > t.far ||
          e.push({
            distance: l,
            point: Gs.clone(),
            uv: In.getInterpolation(Gs, Xr, Vs, qr, Yc, _l, Zc, new Ht()),
            face: null,
            object: this,
          });
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          t.center !== void 0 && this.center.copy(t.center),
          (this.material = t.material),
          this
        );
      }
      toJSON(t) {
        let e = super.toJSON(t);
        return ((e.object.center = this.center.toArray()), e);
      }
    };
  function Yr(i, t, e, n, s, r) {
    (rs.subVectors(i, e).addScalar(0.5).multiply(n),
      s !== void 0 ? ((ks.x = r * rs.x - s * rs.y), (ks.y = s * rs.x + r * rs.y)) : ks.copy(rs),
      i.copy(t),
      (i.x += ks.x),
      (i.y += ks.y),
      i.applyMatrix4(Kh));
  }
  var Jn = new L(),
    xl = new L(),
    Zr = new L(),
    Jr = new L(),
    ys = class {
      constructor(t = new L(), e = new L(0, 0, -1)) {
        ((this.origin = t), (this.direction = e));
      }
      set(t, e) {
        return (this.origin.copy(t), this.direction.copy(e), this);
      }
      copy(t) {
        return (this.origin.copy(t.origin), this.direction.copy(t.direction), this);
      }
      at(t, e) {
        return e.copy(this.origin).addScaledVector(this.direction, t);
      }
      lookAt(t) {
        return (this.direction.copy(t).sub(this.origin).normalize(), this);
      }
      recast(t) {
        return (this.origin.copy(this.at(t, Jn)), this);
      }
      closestPointToPoint(t, e) {
        e.subVectors(t, this.origin);
        let n = e.dot(this.direction);
        return n < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, n);
      }
      distanceToPoint(t) {
        return Math.sqrt(this.distanceSqToPoint(t));
      }
      distanceSqToPoint(t) {
        let e = Jn.subVectors(t, this.origin).dot(this.direction);
        return e < 0
          ? this.origin.distanceToSquared(t)
          : (Jn.copy(this.origin).addScaledVector(this.direction, e), Jn.distanceToSquared(t));
      }
      distanceSqToSegment(t, e, n, s) {
        (xl.copy(t).add(e).multiplyScalar(0.5), Zr.copy(e).sub(t).normalize(), Jr.copy(this.origin).sub(xl));
        let r = t.distanceTo(e) * 0.5,
          a = -this.direction.dot(Zr),
          o = Jr.dot(this.direction),
          l = -Jr.dot(Zr),
          c = Jr.lengthSq(),
          h = Math.abs(1 - a * a),
          f,
          u,
          m,
          _;
        if (h > 0)
          if (((f = a * l - o), (u = a * o - l), (_ = r * h), f >= 0))
            if (u >= -_)
              if (u <= _) {
                let y = 1 / h;
                ((f *= y), (u *= y), (m = f * (f + a * u + 2 * o) + u * (a * f + u + 2 * l) + c));
              } else ((u = r), (f = Math.max(0, -(a * u + o))), (m = -f * f + u * (u + 2 * l) + c));
            else ((u = -r), (f = Math.max(0, -(a * u + o))), (m = -f * f + u * (u + 2 * l) + c));
          else
            u <= -_
              ? ((f = Math.max(0, -(-a * r + o))),
                (u = f > 0 ? -r : Math.min(Math.max(-r, -l), r)),
                (m = -f * f + u * (u + 2 * l) + c))
              : u <= _
                ? ((f = 0), (u = Math.min(Math.max(-r, -l), r)), (m = u * (u + 2 * l) + c))
                : ((f = Math.max(0, -(a * r + o))),
                  (u = f > 0 ? r : Math.min(Math.max(-r, -l), r)),
                  (m = -f * f + u * (u + 2 * l) + c));
        else ((u = a > 0 ? -r : r), (f = Math.max(0, -(a * u + o))), (m = -f * f + u * (u + 2 * l) + c));
        return (n && n.copy(this.origin).addScaledVector(this.direction, f), s && s.copy(xl).addScaledVector(Zr, u), m);
      }
      intersectSphere(t, e) {
        if (t.radius < 0) return null;
        Jn.subVectors(t.center, this.origin);
        let n = Jn.dot(this.direction),
          s = Jn.dot(Jn) - n * n,
          r = t.radius * t.radius;
        if (s > r) return null;
        let a = Math.sqrt(r - s),
          o = n - a,
          l = n + a;
        return l < 0 ? null : o < 0 ? this.at(l, e) : this.at(o, e);
      }
      intersectsSphere(t) {
        return t.radius < 0 ? !1 : this.distanceSqToPoint(t.center) <= t.radius * t.radius;
      }
      distanceToPlane(t) {
        let e = t.normal.dot(this.direction);
        if (e === 0) return t.distanceToPoint(this.origin) === 0 ? 0 : null;
        let n = -(this.origin.dot(t.normal) + t.constant) / e;
        return n >= 0 ? n : null;
      }
      intersectPlane(t, e) {
        let n = this.distanceToPlane(t);
        return n === null ? null : this.at(n, e);
      }
      intersectsPlane(t) {
        let e = t.distanceToPoint(this.origin);
        return e === 0 || t.normal.dot(this.direction) * e < 0;
      }
      intersectBox(t, e) {
        let n,
          s,
          r,
          a,
          o,
          l,
          c = 1 / this.direction.x,
          h = 1 / this.direction.y,
          f = 1 / this.direction.z,
          u = this.origin;
        return (
          c >= 0
            ? ((n = (t.min.x - u.x) * c), (s = (t.max.x - u.x) * c))
            : ((n = (t.max.x - u.x) * c), (s = (t.min.x - u.x) * c)),
          h >= 0
            ? ((r = (t.min.y - u.y) * h), (a = (t.max.y - u.y) * h))
            : ((r = (t.max.y - u.y) * h), (a = (t.min.y - u.y) * h)),
          n > a ||
          r > s ||
          ((r > n || isNaN(n)) && (n = r),
          (a < s || isNaN(s)) && (s = a),
          f >= 0
            ? ((o = (t.min.z - u.z) * f), (l = (t.max.z - u.z) * f))
            : ((o = (t.max.z - u.z) * f), (l = (t.min.z - u.z) * f)),
          n > l || o > s) ||
          ((o > n || n !== n) && (n = o), (l < s || s !== s) && (s = l), s < 0)
            ? null
            : this.at(n >= 0 ? n : s, e)
        );
      }
      intersectsBox(t) {
        return this.intersectBox(t, Jn) !== null;
      }
      intersectTriangle(t, e, n, s, r) {
        let a = this.origin,
          o = this.direction,
          l = o.x,
          c = o.y,
          h = o.z,
          f = t.x - a.x,
          u = t.y - a.y,
          m = t.z - a.z,
          _ = e.x - a.x,
          y = e.y - a.y,
          p = e.z - a.z,
          d = n.x - a.x,
          M = n.y - a.y,
          A = n.z - a.z,
          b = Math.abs(l),
          w = Math.abs(c),
          T = Math.abs(h),
          g,
          S,
          U,
          I,
          N,
          O,
          W,
          C,
          H,
          J,
          k,
          it;
        if (
          (b >= w && b >= T
            ? ((U = l),
              (O = f),
              (H = _),
              (it = d),
              l >= 0
                ? ((g = c), (S = h), (I = u), (N = m), (W = y), (C = p), (J = M), (k = A))
                : ((g = h), (S = c), (I = m), (N = u), (W = p), (C = y), (J = A), (k = M)))
            : w >= T
              ? ((U = c),
                (O = u),
                (H = y),
                (it = M),
                c >= 0
                  ? ((g = h), (S = l), (I = m), (N = f), (W = p), (C = _), (J = A), (k = d))
                  : ((g = l), (S = h), (I = f), (N = m), (W = _), (C = p), (J = d), (k = A)))
              : ((U = h),
                (O = m),
                (H = p),
                (it = A),
                h >= 0
                  ? ((g = l), (S = c), (I = f), (N = u), (W = _), (C = y), (J = d), (k = M))
                  : ((g = c), (S = l), (I = u), (N = f), (W = y), (C = _), (J = M), (k = d))),
          U === 0)
        )
          return null;
        let q = g / U,
          j = S / U,
          tt = 1 / U,
          St = I - q * O,
          Bt = N - j * O,
          Q = W - q * H,
          xt = C - j * H,
          yt = J - q * it,
          Ct = k - j * it,
          gt = yt * xt - Ct * Q,
          Nt = St * Ct - Bt * yt,
          pe = Q * Bt - xt * St;
        if (s) {
          if (gt < 0 || Nt < 0 || pe < 0) return null;
        } else if ((gt < 0 || Nt < 0 || pe < 0) && (gt > 0 || Nt > 0 || pe > 0)) return null;
        let It = gt + Nt + pe;
        if (It === 0) return null;
        let te = tt * (gt * O + Nt * H + pe * it);
        return (It > 0 ? te < 0 : te > 0) ? null : this.at(te / It, r);
      }
      applyMatrix4(t) {
        return (this.origin.applyMatrix4(t), this.direction.transformDirection(t), this);
      }
      equals(t) {
        return t.origin.equals(this.origin) && t.direction.equals(this.direction);
      }
      clone() {
        return new this.constructor().copy(this);
      }
    },
    hi = class extends Un {
      constructor(t) {
        (super(),
          (this.isMeshBasicMaterial = !0),
          (this.type = 'MeshBasicMaterial'),
          (this.color = new qt(16777215)),
          (this.map = null),
          (this.lightMap = null),
          (this.lightMapIntensity = 1),
          (this.aoMap = null),
          (this.aoMapIntensity = 1),
          (this.specularMap = null),
          (this.alphaMap = null),
          (this.envMap = null),
          (this.envMapRotation = new ci()),
          (this.combine = Ul),
          (this.reflectivity = 1),
          (this.refractionRatio = 0.98),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          (this.wireframeLinecap = 'round'),
          (this.wireframeLinejoin = 'round'),
          (this.fog = !0),
          this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          this.color.copy(t.color),
          (this.map = t.map),
          (this.lightMap = t.lightMap),
          (this.lightMapIntensity = t.lightMapIntensity),
          (this.aoMap = t.aoMap),
          (this.aoMapIntensity = t.aoMapIntensity),
          (this.specularMap = t.specularMap),
          (this.alphaMap = t.alphaMap),
          (this.envMap = t.envMap),
          this.envMapRotation.copy(t.envMapRotation),
          (this.combine = t.combine),
          (this.reflectivity = t.reflectivity),
          (this.refractionRatio = t.refractionRatio),
          (this.wireframe = t.wireframe),
          (this.wireframeLinewidth = t.wireframeLinewidth),
          (this.wireframeLinecap = t.wireframeLinecap),
          (this.wireframeLinejoin = t.wireframeLinejoin),
          (this.fog = t.fog),
          this
        );
      }
    },
    Jc = new jt(),
    Pi = new ys(),
    $r = new an(),
    $c = new L(),
    Kr = new L(),
    Qr = new L(),
    jr = new L(),
    vl = new L(),
    ta = new L(),
    Kc = new L(),
    ea = new L(),
    Ie = class extends Qe {
      constructor(t = new be(), e = new hi()) {
        (super(),
          (this.isMesh = !0),
          (this.type = 'Mesh'),
          (this.geometry = t),
          (this.material = e),
          (this.morphTargetDictionary = void 0),
          (this.morphTargetInfluences = void 0),
          (this.count = 1),
          this.updateMorphTargets());
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          t.morphTargetInfluences !== void 0
            ? (this.morphTargetInfluences = t.morphTargetInfluences.slice())
            : (this.morphTargetInfluences = void 0),
          t.morphTargetDictionary !== void 0
            ? (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary))
            : (this.morphTargetDictionary = void 0),
          (this.material = Array.isArray(t.material) ? t.material.slice() : t.material),
          (this.geometry = t.geometry),
          this
        );
      }
      updateMorphTargets() {
        let e = this.geometry.morphAttributes,
          n = Object.keys(e);
        if (n.length > 0) {
          let s = e[n[0]];
          if (s !== void 0) {
            ((this.morphTargetInfluences = []), (this.morphTargetDictionary = {}));
            for (let r = 0, a = s.length; r < a; r++) {
              let o = s[r].name || String(r);
              (this.morphTargetInfluences.push(0), (this.morphTargetDictionary[o] = r));
            }
          }
        }
      }
      getVertexPosition(t, e) {
        let n = this.geometry,
          s = n.attributes.position,
          r = n.morphAttributes.position,
          a = n.morphTargetsRelative;
        e.fromBufferAttribute(s, t);
        let o = this.morphTargetInfluences;
        if (r && o) {
          ta.set(0, 0, 0);
          for (let l = 0, c = r.length; l < c; l++) {
            let h = o[l],
              f = r[l];
            h !== 0 && (vl.fromBufferAttribute(f, t), a ? ta.addScaledVector(vl, h) : ta.addScaledVector(vl.sub(e), h));
          }
          e.add(ta);
        }
        return e;
      }
      intersectsFrustum(t) {
        return t.intersectsObject(this);
      }
      raycast(t, e) {
        let n = this.geometry,
          s = this.material,
          r = this.matrixWorld;
        s !== void 0 &&
          (n.boundingSphere === null && n.computeBoundingSphere(),
          $r.copy(n.boundingSphere),
          $r.applyMatrix4(r),
          Pi.copy(t.ray).recast(t.near),
          !(
            $r.containsPoint(Pi.origin) === !1 &&
            (Pi.intersectSphere($r, $c) === null || Pi.origin.distanceToSquared($c) > (t.far - t.near) ** 2)
          ) &&
            (Jc.copy(r).invert(),
            Pi.copy(t.ray).applyMatrix4(Jc),
            !(n.boundingBox !== null && Pi.intersectsBox(n.boundingBox) === !1) &&
              this._computeIntersections(t, e, Pi)));
      }
      _computeIntersections(t, e, n) {
        let s,
          r = this.geometry,
          a = this.material,
          o = r.index,
          l = r.attributes.position,
          c = r.attributes.uv,
          h = r.attributes.uv1,
          f = r.attributes.normal,
          u = r.groups,
          m = r.drawRange;
        if (o !== null)
          if (Array.isArray(a))
            for (let _ = 0, y = u.length; _ < y; _++) {
              let p = u[_],
                d = a[p.materialIndex],
                M = Math.max(p.start, m.start),
                A = Math.min(o.count, Math.min(p.start + p.count, m.start + m.count));
              for (let b = M, w = A; b < w; b += 3) {
                let T = o.getX(b),
                  g = o.getX(b + 1),
                  S = o.getX(b + 2);
                ((s = na(this, d, t, n, c, h, f, T, g, S)),
                  s && ((s.faceIndex = Math.floor(b / 3)), (s.face.materialIndex = p.materialIndex), e.push(s)));
              }
            }
          else {
            let _ = Math.max(0, m.start),
              y = Math.min(o.count, m.start + m.count);
            for (let p = _, d = y; p < d; p += 3) {
              let M = o.getX(p),
                A = o.getX(p + 1),
                b = o.getX(p + 2);
              ((s = na(this, a, t, n, c, h, f, M, A, b)), s && ((s.faceIndex = Math.floor(p / 3)), e.push(s)));
            }
          }
        else if (l !== void 0)
          if (Array.isArray(a))
            for (let _ = 0, y = u.length; _ < y; _++) {
              let p = u[_],
                d = a[p.materialIndex],
                M = Math.max(p.start, m.start),
                A = Math.min(l.count, Math.min(p.start + p.count, m.start + m.count));
              for (let b = M, w = A; b < w; b += 3) {
                let T = b,
                  g = b + 1,
                  S = b + 2;
                ((s = na(this, d, t, n, c, h, f, T, g, S)),
                  s && ((s.faceIndex = Math.floor(b / 3)), (s.face.materialIndex = p.materialIndex), e.push(s)));
              }
            }
          else {
            let _ = Math.max(0, m.start),
              y = Math.min(l.count, m.start + m.count);
            for (let p = _, d = y; p < d; p += 3) {
              let M = p,
                A = p + 1,
                b = p + 2;
              ((s = na(this, a, t, n, c, h, f, M, A, b)), s && ((s.faceIndex = Math.floor(p / 3)), e.push(s)));
            }
          }
      }
    };
  function bd(i, t, e, n, s, r, a, o) {
    let l;
    if (
      (t.side === tn ? (l = n.intersectTriangle(a, r, s, !0, o)) : (l = n.intersectTriangle(s, r, a, t.side === _i, o)),
      l === null)
    )
      return null;
    (ea.copy(o), ea.applyMatrix4(i.matrixWorld));
    let c = e.ray.origin.distanceTo(ea);
    return c < e.near || c > e.far ? null : { distance: c, point: ea.clone(), object: i };
  }
  function na(i, t, e, n, s, r, a, o, l, c) {
    (i.getVertexPosition(o, Kr), i.getVertexPosition(l, Qr), i.getVertexPosition(c, jr));
    let h = bd(i, t, e, n, Kr, Qr, jr, Kc);
    if (h) {
      let f = new L();
      (In.getBarycoord(Kc, Kr, Qr, jr, f),
        s && (h.uv = In.getInterpolatedAttribute(s, o, l, c, f, new Ht())),
        r && (h.uv1 = In.getInterpolatedAttribute(r, o, l, c, f, new Ht())),
        a &&
          ((h.normal = In.getInterpolatedAttribute(a, o, l, c, f, new L())),
          h.normal.dot(n.direction) > 0 && h.normal.multiplyScalar(-1)));
      let u = { a: o, b: l, c, normal: new L(), materialIndex: 0 };
      (In.getNormal(Kr, Qr, jr, u.normal), (h.face = u), (h.barycoord = f));
    }
    return h;
  }
  var or = class extends Ke {
    constructor(t = null, e = 1, n = 1, s, r, a, o, l, c = Pe, h = Pe, f, u) {
      (super(null, a, o, l, c, h, s, r, f, u),
        (this.isDataTexture = !0),
        (this.image = { data: t, width: e, height: n }),
        (this.generateMipmaps = !1),
        (this.flipY = !1),
        (this.unpackAlignment = 1));
    }
  };
  var lr = class extends Je {
      constructor(t, e, n, s = 1) {
        (super(t, e, n), (this.isInstancedBufferAttribute = !0), (this.meshPerAttribute = s));
      }
      copy(t) {
        return (super.copy(t), (this.meshPerAttribute = t.meshPerAttribute), this);
      }
      toJSON() {
        let t = super.toJSON();
        return ((t.meshPerAttribute = this.meshPerAttribute), (t.isInstancedBufferAttribute = !0), t);
      }
    },
    as = new jt(),
    Qc = new jt(),
    ia = [],
    jc = new je(),
    Ed = new jt(),
    Hs = new Ie(),
    Ws = new an(),
    cr = class extends Ie {
      constructor(t, e, n) {
        (super(t, e),
          (this.isInstancedMesh = !0),
          (this.instanceMatrix = new lr(new Float32Array(n * 16), 16)),
          (this.instanceColor = null),
          (this.morphTexture = null),
          (this.count = n),
          (this.boundingBox = null),
          (this.boundingSphere = null));
        for (let s = 0; s < n; s++) this.setMatrixAt(s, Ed);
      }
      computeBoundingBox() {
        let t = this.geometry,
          e = this.count;
        (this.boundingBox === null && (this.boundingBox = new je()),
          t.boundingBox === null && t.computeBoundingBox(),
          this.boundingBox.makeEmpty());
        for (let n = 0; n < e; n++)
          (this.getMatrixAt(n, as), jc.copy(t.boundingBox).applyMatrix4(as), this.boundingBox.union(jc));
      }
      computeBoundingSphere() {
        let t = this.geometry,
          e = this.count;
        (this.boundingSphere === null && (this.boundingSphere = new an()),
          t.boundingSphere === null && t.computeBoundingSphere(),
          this.boundingSphere.makeEmpty());
        for (let n = 0; n < e; n++)
          (this.getMatrixAt(n, as), Ws.copy(t.boundingSphere).applyMatrix4(as), this.boundingSphere.union(Ws));
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          this.instanceMatrix.copy(t.instanceMatrix),
          (this.morphTexture = t.morphTexture !== null ? t.morphTexture.clone() : null),
          (this.instanceColor = t.instanceColor !== null ? t.instanceColor.clone() : null),
          (this.count = t.count),
          (this.boundingBox = t.boundingBox !== null ? t.boundingBox.clone() : null),
          (this.boundingSphere = t.boundingSphere !== null ? t.boundingSphere.clone() : null),
          this
        );
      }
      getColorAt(t, e) {
        return this.instanceColor === null ? e.setRGB(1, 1, 1) : e.fromArray(this.instanceColor.array, t * 3);
      }
      getMatrixAt(t, e) {
        return e.fromArray(this.instanceMatrix.array, t * 16);
      }
      getMorphAt(t, e) {
        let n = e.morphTargetInfluences,
          s = this.morphTexture.source.data.data,
          r = n.length + 1,
          a = t * r + 1;
        for (let o = 0; o < n.length; o++) n[o] = s[a + o];
      }
      raycast(t, e) {
        let n = this.matrixWorld,
          s = this.count;
        if (
          ((Hs.geometry = this.geometry),
          (Hs.material = this.material),
          Hs.material !== void 0 &&
            (this.boundingSphere === null && this.computeBoundingSphere(),
            Ws.copy(this.boundingSphere),
            Ws.applyMatrix4(n),
            t.ray.intersectsSphere(Ws) !== !1))
        )
          for (let r = 0; r < s; r++) {
            (this.getMatrixAt(r, as), Qc.multiplyMatrices(n, as), (Hs.matrixWorld = Qc), Hs.raycast(t, ia));
            for (let a = 0, o = ia.length; a < o; a++) {
              let l = ia[a];
              ((l.instanceId = r), (l.object = this), e.push(l));
            }
            ia.length = 0;
          }
      }
      setColorAt(t, e) {
        return (
          this.instanceColor === null &&
            (this.instanceColor = new lr(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)),
          e.toArray(this.instanceColor.array, t * 3),
          this
        );
      }
      setMatrixAt(t, e) {
        return (e.toArray(this.instanceMatrix.array, t * 16), this);
      }
      setMorphAt(t, e) {
        let n = e.morphTargetInfluences,
          s = n.length + 1;
        this.morphTexture === null &&
          (this.morphTexture = new or(new Float32Array(s * this.count), s, this.count, io, Sn));
        let r = this.morphTexture.source.data.data,
          a = 0;
        for (let c = 0; c < n.length; c++) a += n[c];
        let o = this.geometry.morphTargetsRelative ? 1 : 1 - a,
          l = s * t;
        return ((r[l] = o), r.set(n, l + 1), this);
      }
      updateMorphTargets() {}
      dispose() {
        (super.dispose(),
          this.instanceMatrix.dispose(),
          this.instanceColor !== null && this.instanceColor.dispose(),
          this.morphTexture !== null && (this.morphTexture.dispose(), (this.morphTexture = null)));
      }
    },
    Ii = new an(),
    Td = new Ht(0.5, 0.5),
    sa = new L(),
    Li = class {
      constructor(t = new wn(), e = new wn(), n = new wn(), s = new wn(), r = new wn(), a = new wn()) {
        this.planes = [t, e, n, s, r, a];
      }
      set(t, e, n, s, r, a) {
        let o = this.planes;
        return (o[0].copy(t), o[1].copy(e), o[2].copy(n), o[3].copy(s), o[4].copy(r), o[5].copy(a), this);
      }
      copy(t) {
        let e = this.planes;
        for (let n = 0; n < 6; n++) e[n].copy(t.planes[n]);
        return this;
      }
      setFromProjectionMatrix(t, e = vn, n = !1) {
        let s = this.planes,
          r = t.elements,
          a = r[0],
          o = r[1],
          l = r[2],
          c = r[3],
          h = r[4],
          f = r[5],
          u = r[6],
          m = r[7],
          _ = r[8],
          y = r[9],
          p = r[10],
          d = r[11],
          M = r[12],
          A = r[13],
          b = r[14],
          w = r[15];
        if (
          (s[0].setComponents(c - a, m - h, d - _, w - M).normalize(),
          s[1].setComponents(c + a, m + h, d + _, w + M).normalize(),
          s[2].setComponents(c + o, m + f, d + y, w + A).normalize(),
          s[3].setComponents(c - o, m - f, d - y, w - A).normalize(),
          n)
        )
          (s[4].setComponents(l, u, p, b).normalize(), s[5].setComponents(c - l, m - u, d - p, w - b).normalize());
        else if ((s[4].setComponents(c - l, m - u, d - p, w - b).normalize(), e === vn))
          s[5].setComponents(c + l, m + u, d + p, w + b).normalize();
        else if (e === Ks) s[5].setComponents(l, u, p, b).normalize();
        else throw new Error('THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: ' + e);
        return this;
      }
      intersectsObject(t) {
        if (t.boundingSphere !== void 0)
          (t.boundingSphere === null && t.computeBoundingSphere(),
            Ii.copy(t.boundingSphere).applyMatrix4(t.matrixWorld));
        else {
          let e = t.geometry;
          (e.boundingSphere === null && e.computeBoundingSphere(),
            Ii.copy(e.boundingSphere).applyMatrix4(t.matrixWorld));
        }
        return this.intersectsSphere(Ii);
      }
      intersectsSprite(t) {
        Ii.center.set(0, 0, 0);
        let e = Td.distanceTo(t.center);
        return ((Ii.radius = 0.7071067811865476 + e), Ii.applyMatrix4(t.matrixWorld), this.intersectsSphere(Ii));
      }
      intersectsSphere(t) {
        let e = this.planes,
          n = t.center,
          s = -t.radius;
        for (let r = 0; r < 6; r++) if (e[r].distanceToPoint(n) < s) return !1;
        return !0;
      }
      intersectsBox(t) {
        let e = this.planes;
        for (let n = 0; n < 6; n++) {
          let s = e[n];
          if (
            ((sa.x = s.normal.x > 0 ? t.max.x : t.min.x),
            (sa.y = s.normal.y > 0 ? t.max.y : t.min.y),
            (sa.z = s.normal.z > 0 ? t.max.z : t.min.z),
            s.distanceToPoint(sa) < 0)
          )
            return !1;
        }
        return !0;
      }
      containsPoint(t) {
        let e = this.planes;
        for (let n = 0; n < 6; n++) if (e[n].distanceToPoint(t) < 0) return !1;
        return !0;
      }
      clone() {
        return new this.constructor().copy(this);
      }
    },
    th = new jt(),
    Ia = class i {
      constructor() {
        ((this.coordinateSystem = vn), (this._frustums = []), (this._count = 0));
      }
      setFromArrayCamera(t) {
        let e = t.cameras,
          n = this._frustums;
        for (let s = 0; s < e.length; s++) {
          let r = e[s];
          (th.multiplyMatrices(r.projectionMatrix, r.matrixWorldInverse),
            n[s] === void 0 && (n[s] = new Li()),
            n[s].setFromProjectionMatrix(th, r.coordinateSystem, r.reversedDepth));
        }
        return ((this._count = e.length), this);
      }
      getFrustum(t) {
        return this._frustums[t];
      }
      intersectsObject(t) {
        let e = this._frustums;
        for (let n = 0; n < this._count; n++) if (e[n].intersectsObject(t)) return !0;
        return !1;
      }
      intersectsSprite(t) {
        let e = this._frustums;
        for (let n = 0; n < this._count; n++) if (e[n].intersectsSprite(t)) return !0;
        return !1;
      }
      intersectsSphere(t) {
        let e = this._frustums;
        for (let n = 0; n < this._count; n++) if (e[n].intersectsSphere(t)) return !0;
        return !1;
      }
      intersectsBox(t) {
        let e = this._frustums;
        for (let n = 0; n < this._count; n++) if (e[n].intersectsBox(t)) return !0;
        return !1;
      }
      containsPoint(t) {
        let e = this._frustums;
        for (let n = 0; n < this._count; n++) if (e[n].containsPoint(t)) return !0;
        return !1;
      }
      copy(t) {
        this.coordinateSystem = t.coordinateSystem;
        let e = this._frustums,
          n = t._frustums;
        for (let s = 0; s < t._count; s++) (e[s] === void 0 && (e[s] = new Li()), e[s].copy(n[s]));
        return ((this._count = t._count), this);
      }
      clone() {
        return new i().copy(this);
      }
    };
  var Di = class extends Un {
      constructor(t) {
        (super(),
          (this.isLineBasicMaterial = !0),
          (this.type = 'LineBasicMaterial'),
          (this.color = new qt(16777215)),
          (this.map = null),
          (this.linewidth = 1),
          (this.linecap = 'round'),
          (this.linejoin = 'round'),
          (this.fog = !0),
          this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          this.color.copy(t.color),
          (this.map = t.map),
          (this.linewidth = t.linewidth),
          (this.linecap = t.linecap),
          (this.linejoin = t.linejoin),
          (this.fog = t.fog),
          this
        );
      }
    },
    La = new L(),
    Da = new L(),
    eh = new jt(),
    Xs = new ys(),
    ra = new an(),
    yl = new L(),
    nh = new L(),
    Ss = class extends Qe {
      constructor(t = new be(), e = new Di()) {
        (super(),
          (this.isLine = !0),
          (this.type = 'Line'),
          (this.geometry = t),
          (this.material = e),
          (this.morphTargetDictionary = void 0),
          (this.morphTargetInfluences = void 0),
          this.updateMorphTargets());
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          t.morphTargetInfluences !== void 0
            ? (this.morphTargetInfluences = t.morphTargetInfluences.slice())
            : (this.morphTargetInfluences = void 0),
          t.morphTargetDictionary !== void 0
            ? (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary))
            : (this.morphTargetDictionary = void 0),
          (this.material = Array.isArray(t.material) ? t.material.slice() : t.material),
          (this.geometry = t.geometry),
          this
        );
      }
      computeLineDistances() {
        let t = this.geometry;
        if (t.index === null) {
          let e = t.attributes.position,
            n = [0];
          for (let s = 1, r = e.count; s < r; s++)
            (La.fromBufferAttribute(e, s - 1),
              Da.fromBufferAttribute(e, s),
              (n[s] = n[s - 1]),
              (n[s] += La.distanceTo(Da)));
          t.setAttribute('lineDistance', new he(n, 1));
        } else Dt('Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.');
        return this;
      }
      intersectsFrustum(t) {
        return t.intersectsObject(this);
      }
      raycast(t, e) {
        let n = this.geometry,
          s = this.matrixWorld,
          r = t.params.Line.threshold,
          a = n.drawRange;
        if (
          (n.boundingSphere === null && n.computeBoundingSphere(),
          ra.copy(n.boundingSphere),
          ra.applyMatrix4(s),
          (ra.radius += r),
          t.ray.intersectsSphere(ra) === !1)
        )
          return;
        (eh.copy(s).invert(), Xs.copy(t.ray).applyMatrix4(eh));
        let o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3),
          l = o * o,
          c = this.isLineSegments ? 2 : 1,
          h = n.index,
          u = n.attributes.position;
        if (h !== null) {
          let m = Math.max(0, a.start),
            _ = Math.min(h.count, a.start + a.count);
          for (let y = m, p = _ - 1; y < p; y += c) {
            let d = h.getX(y),
              M = h.getX(y + 1),
              A = aa(this, t, Xs, l, d, M, y);
            A && e.push(A);
          }
          if (this.isLineLoop) {
            let y = h.getX(_ - 1),
              p = h.getX(m),
              d = aa(this, t, Xs, l, y, p, _ - 1);
            d && e.push(d);
          }
        } else {
          let m = Math.max(0, a.start),
            _ = Math.min(u.count, a.start + a.count);
          for (let y = m, p = _ - 1; y < p; y += c) {
            let d = aa(this, t, Xs, l, y, y + 1, y);
            d && e.push(d);
          }
          if (this.isLineLoop) {
            let y = aa(this, t, Xs, l, _ - 1, m, _ - 1);
            y && e.push(y);
          }
        }
      }
      updateMorphTargets() {
        let e = this.geometry.morphAttributes,
          n = Object.keys(e);
        if (n.length > 0) {
          let s = e[n[0]];
          if (s !== void 0) {
            ((this.morphTargetInfluences = []), (this.morphTargetDictionary = {}));
            for (let r = 0, a = s.length; r < a; r++) {
              let o = s[r].name || String(r);
              (this.morphTargetInfluences.push(0), (this.morphTargetDictionary[o] = r));
            }
          }
        }
      }
    };
  function aa(i, t, e, n, s, r, a) {
    let o = i.geometry.attributes.position;
    if ((La.fromBufferAttribute(o, s), Da.fromBufferAttribute(o, r), e.distanceSqToSegment(La, Da, yl, nh) > n)) return;
    yl.applyMatrix4(i.matrixWorld);
    let c = t.ray.origin.distanceTo(yl);
    if (!(c < t.near || c > t.far))
      return {
        distance: c,
        point: nh.clone().applyMatrix4(i.matrixWorld),
        index: a,
        face: null,
        faceIndex: null,
        barycoord: null,
        object: i,
      };
  }
  var ih = new L(),
    sh = new L(),
    hr = class extends Ss {
      constructor(t, e) {
        (super(t, e), (this.isLineSegments = !0), (this.type = 'LineSegments'));
      }
      computeLineDistances() {
        let t = this.geometry;
        if (t.index === null) {
          let e = t.attributes.position,
            n = [];
          for (let s = 0, r = e.count; s < r; s += 2)
            (ih.fromBufferAttribute(e, s),
              sh.fromBufferAttribute(e, s + 1),
              (n[s] = s === 0 ? 0 : n[s - 1]),
              (n[s + 1] = n[s] + ih.distanceTo(sh)));
          t.setAttribute('lineDistance', new he(n, 1));
        } else Dt('LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.');
        return this;
      }
    };
  var Ms = class extends Un {
      constructor(t) {
        (super(),
          (this.isPointsMaterial = !0),
          (this.type = 'PointsMaterial'),
          (this.color = new qt(16777215)),
          (this.map = null),
          (this.alphaMap = null),
          (this.size = 1),
          (this.sizeAttenuation = !0),
          (this.fog = !0),
          this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          this.color.copy(t.color),
          (this.map = t.map),
          (this.alphaMap = t.alphaMap),
          (this.size = t.size),
          (this.sizeAttenuation = t.sizeAttenuation),
          (this.fog = t.fog),
          this
        );
      }
    },
    rh = new jt(),
    Al = new ys(),
    oa = new an(),
    la = new L(),
    ur = class extends Qe {
      constructor(t = new be(), e = new Ms()) {
        (super(),
          (this.isPoints = !0),
          (this.type = 'Points'),
          (this.geometry = t),
          (this.material = e),
          (this.morphTargetDictionary = void 0),
          (this.morphTargetInfluences = void 0),
          this.updateMorphTargets());
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          t.morphTargetInfluences !== void 0
            ? (this.morphTargetInfluences = t.morphTargetInfluences.slice())
            : (this.morphTargetInfluences = void 0),
          t.morphTargetDictionary !== void 0
            ? (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary))
            : (this.morphTargetDictionary = void 0),
          (this.material = Array.isArray(t.material) ? t.material.slice() : t.material),
          (this.geometry = t.geometry),
          this
        );
      }
      intersectsFrustum(t) {
        return t.intersectsObject(this);
      }
      raycast(t, e) {
        let n = this.geometry,
          s = this.matrixWorld,
          r = t.params.Points.threshold,
          a = n.drawRange;
        if (
          (n.boundingSphere === null && n.computeBoundingSphere(),
          oa.copy(n.boundingSphere),
          oa.applyMatrix4(s),
          (oa.radius += r),
          t.ray.intersectsSphere(oa) === !1)
        )
          return;
        (rh.copy(s).invert(), Al.copy(t.ray).applyMatrix4(rh));
        let o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3),
          l = o * o,
          c = n.index,
          f = n.attributes.position;
        if (c !== null) {
          let u = Math.max(0, a.start),
            m = Math.min(c.count, a.start + a.count);
          for (let _ = u, y = m; _ < y; _++) {
            let p = c.getX(_);
            (la.fromBufferAttribute(f, p), ah(la, p, l, s, t, e, this));
          }
        } else {
          let u = Math.max(0, a.start),
            m = Math.min(f.count, a.start + a.count);
          for (let _ = u, y = m; _ < y; _++) (la.fromBufferAttribute(f, _), ah(la, _, l, s, t, e, this));
        }
      }
      updateMorphTargets() {
        let e = this.geometry.morphAttributes,
          n = Object.keys(e);
        if (n.length > 0) {
          let s = e[n[0]];
          if (s !== void 0) {
            ((this.morphTargetInfluences = []), (this.morphTargetDictionary = {}));
            for (let r = 0, a = s.length; r < a; r++) {
              let o = s[r].name || String(r);
              (this.morphTargetInfluences.push(0), (this.morphTargetDictionary[o] = r));
            }
          }
        }
      }
    };
  function ah(i, t, e, n, s, r, a) {
    let o = Al.distanceSqToPoint(i);
    if (o < e) {
      let l = new L();
      (Al.closestPointToPoint(i, l), l.applyMatrix4(n));
      let c = s.ray.origin.distanceTo(l);
      if (c < s.near || c > s.far) return;
      r.push({
        distance: c,
        distanceToRay: Math.sqrt(o),
        point: l,
        index: t,
        face: null,
        faceIndex: null,
        barycoord: null,
        object: a,
      });
    }
  }
  var dr = class extends Ke {
      constructor(t = [], e = Oi, n, s, r, a, o, l, c, h) {
        (super(t, e, n, s, r, a, o, l, c, h), (this.isCubeTexture = !0), (this.flipY = !1));
      }
      get images() {
        return this.image;
      }
      set images(t) {
        this.image = t;
      }
    },
    bs = class extends Ke {
      constructor(t, e, n, s, r, a, o, l, c) {
        (super(t, e, n, s, r, a, o, l, c), (this.isCanvasTexture = !0), (this.needsUpdate = !0));
      }
    };
  var Qn = class extends Ke {
      constructor(t, e, n = An, s, r, a, o = Pe, l = Pe, c, h = Kn, f = 1) {
        if (h !== Kn && h !== ti)
          throw new Error('THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat');
        let u = { width: t, height: e, depth: f };
        (super(u, s, r, a, o, l, h, n, c),
          (this.isDepthTexture = !0),
          (this.flipY = !1),
          (this.generateMipmaps = !1),
          (this.compareFunction = null));
      }
      copy(t) {
        return (
          super.copy(t),
          (this.source = new _s(Object.assign({}, t.image))),
          (this.compareFunction = t.compareFunction),
          this
        );
      }
      toJSON(t) {
        let e = super.toJSON(t);
        return ((e.compareFunction = this.compareFunction), e);
      }
    },
    fr = class extends Qn {
      constructor(t, e = An, n = Oi, s, r, a = Pe, o = Pe, l, c = Kn) {
        let h = { width: t, height: t, depth: 1 },
          f = [h, h, h, h, h, h];
        (super(t, t, e, n, s, r, a, o, l, c),
          (this.image = f),
          (this.isCubeDepthTexture = !0),
          (this.isCubeTexture = !0));
      }
      get images() {
        return this.image;
      }
      set images(t) {
        this.image = t;
      }
    },
    pr = class extends Ke {
      constructor(t = null) {
        (super(), (this.sourceTexture = t), (this.isExternalTexture = !0));
      }
      copy(t) {
        return (super.copy(t), (this.sourceTexture = t.sourceTexture), this);
      }
    },
    ui = class i extends be {
      constructor(t = 1, e = 1, n = 1, s = 1, r = 1, a = 1) {
        (super(),
          (this.type = 'BoxGeometry'),
          (this.parameters = { width: t, height: e, depth: n, widthSegments: s, heightSegments: r, depthSegments: a }));
        let o = this;
        ((s = Math.floor(s)), (r = Math.floor(r)), (a = Math.floor(a)));
        let l = [],
          c = [],
          h = [],
          f = [],
          u = 0,
          m = 0;
        (_('z', 'y', 'x', -1, -1, n, e, t, a, r, 0),
          _('z', 'y', 'x', 1, -1, n, e, -t, a, r, 1),
          _('x', 'z', 'y', 1, 1, t, n, e, s, a, 2),
          _('x', 'z', 'y', 1, -1, t, n, -e, s, a, 3),
          _('x', 'y', 'z', 1, -1, t, e, n, s, r, 4),
          _('x', 'y', 'z', -1, -1, t, e, -n, s, r, 5),
          this.setIndex(l),
          this.setAttribute('position', new he(c, 3)),
          this.setAttribute('normal', new he(h, 3)),
          this.setAttribute('uv', new he(f, 2)));
        function _(y, p, d, M, A, b, w, T, g, S, U) {
          let I = b / g,
            N = w / S,
            O = b / 2,
            W = w / 2,
            C = T / 2,
            H = g + 1,
            J = S + 1,
            k = 0,
            it = 0,
            q = new L();
          for (let j = 0; j < J; j++) {
            let tt = j * N - W;
            for (let St = 0; St < H; St++) {
              let Bt = St * I - O;
              ((q[y] = Bt * M),
                (q[p] = tt * A),
                (q[d] = C),
                c.push(q.x, q.y, q.z),
                (q[y] = 0),
                (q[p] = 0),
                (q[d] = T > 0 ? 1 : -1),
                h.push(q.x, q.y, q.z),
                f.push(St / g),
                f.push(1 - j / S),
                (k += 1));
            }
          }
          for (let j = 0; j < S; j++)
            for (let tt = 0; tt < g; tt++) {
              let St = u + tt + H * j,
                Bt = u + tt + H * (j + 1),
                Q = u + (tt + 1) + H * (j + 1),
                xt = u + (tt + 1) + H * j;
              (l.push(St, Bt, xt), l.push(Bt, Q, xt), (it += 6));
            }
          (o.addGroup(m, it, U), (m += it), (u += k));
        }
      }
      copy(t) {
        return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
      }
      static fromJSON(t) {
        return new i(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
      }
    };
  var Na = class i extends be {
      constructor(t = 1, e = 1, n = 1, s = 32, r = 1, a = !1, o = 0, l = Math.PI * 2) {
        (super(),
          (this.type = 'CylinderGeometry'),
          (this.parameters = {
            radiusTop: t,
            radiusBottom: e,
            height: n,
            radialSegments: s,
            heightSegments: r,
            openEnded: a,
            thetaStart: o,
            thetaLength: l,
          }));
        let c = this;
        ((s = Math.floor(s)), (r = Math.floor(r)));
        let h = [],
          f = [],
          u = [],
          m = [],
          _ = 0,
          y = [],
          p = n / 2,
          d = 0;
        (M(),
          a === !1 && (t > 0 && A(!0), e > 0 && A(!1)),
          this.setIndex(h),
          this.setAttribute('position', new he(f, 3)),
          this.setAttribute('normal', new he(u, 3)),
          this.setAttribute('uv', new he(m, 2)));
        function M() {
          let b = new L(),
            w = new L(),
            T = 0,
            g = (e - t) / n;
          for (let S = 0; S <= r; S++) {
            let U = [],
              I = S / r,
              N = I * (e - t) + t;
            for (let O = 0; O <= s; O++) {
              let W = O / s,
                C = W * l + o,
                H = Math.sin(C),
                J = Math.cos(C);
              ((w.x = N * H),
                (w.y = -I * n + p),
                (w.z = N * J),
                f.push(w.x, w.y, w.z),
                b.set(H, g, J).normalize(),
                u.push(b.x, b.y, b.z),
                m.push(W, 1 - I),
                U.push(_++));
            }
            y.push(U);
          }
          for (let S = 0; S < s; S++)
            for (let U = 0; U < r; U++) {
              let I = y[U][S],
                N = y[U + 1][S],
                O = y[U + 1][S + 1],
                W = y[U][S + 1];
              ((t > 0 || U !== 0) && (h.push(I, N, W), (T += 3)),
                (e > 0 || U !== r - 1) && (h.push(N, O, W), (T += 3)));
            }
          (c.addGroup(d, T, 0), (d += T));
        }
        function A(b) {
          let w = _,
            T = new Ht(),
            g = new L(),
            S = 0,
            U = b === !0 ? t : e,
            I = b === !0 ? 1 : -1;
          for (let O = 1; O <= s; O++) (f.push(0, p * I, 0), u.push(0, I, 0), m.push(0.5, 0.5), _++);
          let N = _;
          for (let O = 0; O <= s; O++) {
            let C = (O / s) * l + o,
              H = Math.cos(C),
              J = Math.sin(C);
            ((g.x = U * J),
              (g.y = p * I),
              (g.z = U * H),
              f.push(g.x, g.y, g.z),
              u.push(0, I, 0),
              (T.x = H * 0.5 + 0.5),
              (T.y = J * 0.5 * I + 0.5),
              m.push(T.x, T.y),
              _++);
          }
          for (let O = 0; O < s; O++) {
            let W = w + O,
              C = N + O;
            (b === !0 ? h.push(C, C + 1, W) : h.push(C + 1, C, W), (S += 3));
          }
          (c.addGroup(d, S, b === !0 ? 1 : 2), (d += S));
        }
      }
      copy(t) {
        return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
      }
      static fromJSON(t) {
        return new i(
          t.radiusTop,
          t.radiusBottom,
          t.height,
          t.radialSegments,
          t.heightSegments,
          t.openEnded,
          t.thetaStart,
          t.thetaLength,
        );
      }
    },
    mr = class i extends Na {
      constructor(t = 1, e = 1, n = 32, s = 1, r = !1, a = 0, o = Math.PI * 2) {
        (super(0, t, e, n, s, r, a, o),
          (this.type = 'ConeGeometry'),
          (this.parameters = {
            radius: t,
            height: e,
            radialSegments: n,
            heightSegments: s,
            openEnded: r,
            thetaStart: a,
            thetaLength: o,
          }));
      }
      static fromJSON(t) {
        return new i(t.radius, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
      }
    };
  var ca = new L(),
    ha = new L(),
    Sl = new L(),
    ua = new In(),
    Es = class extends be {
      constructor(t = null, e = 1) {
        if (
          (super(), (this.type = 'EdgesGeometry'), (this.parameters = { geometry: t, thresholdAngle: e }), t !== null)
        ) {
          let s = Math.pow(10, 4),
            r = Math.cos(ds * e),
            a = t.getIndex(),
            o = t.getAttribute('position'),
            l = a ? a.count : o.count,
            c = [0, 0, 0],
            h = ['a', 'b', 'c'],
            f = new Array(3),
            u = new Map(),
            m = [];
          for (let _ = 0; _ < l; _ += 3) {
            a
              ? ((c[0] = a.getX(_)), (c[1] = a.getX(_ + 1)), (c[2] = a.getX(_ + 2)))
              : ((c[0] = _), (c[1] = _ + 1), (c[2] = _ + 2));
            let { a: y, b: p, c: d } = ua;
            if (
              (y.fromBufferAttribute(o, c[0]),
              p.fromBufferAttribute(o, c[1]),
              d.fromBufferAttribute(o, c[2]),
              ua.getNormal(Sl),
              (f[0] = `${Math.round(y.x * s)},${Math.round(y.y * s)},${Math.round(y.z * s)}`),
              (f[1] = `${Math.round(p.x * s)},${Math.round(p.y * s)},${Math.round(p.z * s)}`),
              (f[2] = `${Math.round(d.x * s)},${Math.round(d.y * s)},${Math.round(d.z * s)}`),
              !(f[0] === f[1] || f[1] === f[2] || f[2] === f[0]))
            )
              for (let M = 0; M < 3; M++) {
                let A = (M + 1) % 3,
                  b = f[M],
                  w = f[A],
                  T = ua[h[M]],
                  g = ua[h[A]],
                  S = `${b}_${w}`,
                  U = `${w}_${b}`,
                  I = u.get(U);
                I
                  ? (Sl.dot(I.normal) <= r && (m.push(T.x, T.y, T.z), m.push(g.x, g.y, g.z)), u.set(U, null))
                  : u.has(S) || u.set(S, { index0: c[M], index1: c[A], normal: Sl.clone() });
              }
          }
          for (let _ of u.values())
            if (_) {
              let { index0: y, index1: p } = _;
              (ca.fromBufferAttribute(o, y),
                ha.fromBufferAttribute(o, p),
                m.push(ca.x, ca.y, ca.z),
                m.push(ha.x, ha.y, ha.z));
            }
          this.setAttribute('position', new he(m, 3));
        }
      }
      copy(t) {
        return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
      }
    };
  var di = class i extends be {
    constructor(t = 1, e = 1, n = 1, s = 1) {
      (super(),
        (this.type = 'PlaneGeometry'),
        (this.parameters = { width: t, height: e, widthSegments: n, heightSegments: s }));
      let r = t / 2,
        a = e / 2,
        o = Math.floor(n),
        l = Math.floor(s),
        c = o + 1,
        h = l + 1,
        f = t / o,
        u = e / l,
        m = [],
        _ = [],
        y = [],
        p = [];
      for (let d = 0; d < h; d++) {
        let M = d * u - a;
        for (let A = 0; A < c; A++) {
          let b = A * f - r;
          (_.push(b, -M, 0), y.push(0, 0, 1), p.push(A / o), p.push(1 - d / l));
        }
      }
      for (let d = 0; d < l; d++)
        for (let M = 0; M < o; M++) {
          let A = M + c * d,
            b = M + c * (d + 1),
            w = M + 1 + c * (d + 1),
            T = M + 1 + c * d;
          (m.push(A, b, T), m.push(b, w, T));
        }
      (this.setIndex(m),
        this.setAttribute('position', new he(_, 3)),
        this.setAttribute('normal', new he(y, 3)),
        this.setAttribute('uv', new he(p, 2)));
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
    static fromJSON(t) {
      return new i(t.width, t.height, t.widthSegments, t.heightSegments);
    }
  };
  var Ts = class i extends be {
    constructor(t = 1, e = 32, n = 16, s = 0, r = Math.PI * 2, a = 0, o = Math.PI) {
      (super(),
        (this.type = 'SphereGeometry'),
        (this.parameters = {
          radius: t,
          widthSegments: e,
          heightSegments: n,
          phiStart: s,
          phiLength: r,
          thetaStart: a,
          thetaLength: o,
        }),
        (e = Math.max(3, Math.floor(e))),
        (n = Math.max(2, Math.floor(n))));
      let l = Math.min(a + o, Math.PI),
        c = 0,
        h = [],
        f = new L(),
        u = new L(),
        m = [],
        _ = [],
        y = [],
        p = [];
      for (let d = 0; d <= n; d++) {
        let M = [],
          A = d / n,
          b = a + A * o,
          w = t * Math.cos(b),
          T = Math.sqrt(t * t - w * w),
          g = 0;
        d === 0 && a === 0 ? (g = 0.5 / e) : d === n && l === Math.PI && (g = -0.5 / e);
        for (let S = 0; S <= e; S++) {
          let U = S / e,
            I = s + U * r;
          ((f.x = -T * Math.cos(I)),
            (f.y = w),
            (f.z = T * Math.sin(I)),
            _.push(f.x, f.y, f.z),
            u.copy(f).normalize(),
            y.push(u.x, u.y, u.z),
            p.push(U + g, 1 - A),
            M.push(c++));
        }
        h.push(M);
      }
      for (let d = 0; d < n; d++)
        for (let M = 0; M < e; M++) {
          let A = h[d][M + 1],
            b = h[d][M],
            w = h[d + 1][M],
            T = h[d + 1][M + 1];
          ((d !== 0 || a > 0) && m.push(A, b, T), (d !== n - 1 || l < Math.PI) && m.push(b, w, T));
        }
      (this.setIndex(m),
        this.setAttribute('position', new he(_, 3)),
        this.setAttribute('normal', new he(y, 3)),
        this.setAttribute('uv', new he(p, 2)));
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
    static fromJSON(t) {
      return new i(t.radius, t.widthSegments, t.heightSegments, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength);
    }
  };
  var gr = class extends be {
    constructor(t = null) {
      if ((super(), (this.type = 'WireframeGeometry'), (this.parameters = { geometry: t }), t !== null)) {
        let e = [],
          n = new Set(),
          s = new L(),
          r = new L();
        if (t.index !== null) {
          let a = t.attributes.position,
            o = t.index,
            l = t.groups;
          l.length === 0 && (l = [{ start: 0, count: o.count, materialIndex: 0 }]);
          for (let c = 0, h = l.length; c < h; ++c) {
            let f = l[c],
              u = f.start,
              m = f.count;
            for (let _ = u, y = u + m; _ < y; _ += 3)
              for (let p = 0; p < 3; p++) {
                let d = o.getX(_ + p),
                  M = o.getX(_ + ((p + 1) % 3));
                (s.fromBufferAttribute(a, d),
                  r.fromBufferAttribute(a, M),
                  oh(s, r, n) === !0 && (e.push(s.x, s.y, s.z), e.push(r.x, r.y, r.z)));
              }
          }
        } else {
          let a = t.attributes.position;
          for (let o = 0, l = a.count / 3; o < l; o++)
            for (let c = 0; c < 3; c++) {
              let h = 3 * o + c,
                f = 3 * o + ((c + 1) % 3);
              (s.fromBufferAttribute(a, h),
                r.fromBufferAttribute(a, f),
                oh(s, r, n) === !0 && (e.push(s.x, s.y, s.z), e.push(r.x, r.y, r.z)));
            }
        }
        this.setAttribute('position', new he(e, 3));
      }
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
  };
  function oh(i, t, e) {
    let n = `${i.x},${i.y},${i.z}-${t.x},${t.y},${t.z}`,
      s = `${t.x},${t.y},${t.z}-${i.x},${i.y},${i.z}`;
    return e.has(n) === !0 || e.has(s) === !0 ? !1 : (e.add(n), e.add(s), !0);
  }
  function zi(i) {
    let t = {};
    for (let e in i) {
      t[e] = {};
      for (let n in i[e]) {
        let s = i[e][n];
        if (lh(s))
          s.isRenderTargetTexture
            ? (Dt('UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().'),
              (t[e][n] = null))
            : (t[e][n] = s.clone());
        else if (Array.isArray(s))
          if (lh(s[0])) {
            let r = [];
            for (let a = 0, o = s.length; a < o; a++) r[a] = s[a].clone();
            t[e][n] = r;
          } else t[e][n] = s.slice();
        else t[e][n] = s;
      }
    }
    return t;
  }
  function He(i) {
    let t = {};
    for (let e = 0; e < i.length; e++) {
      let n = zi(i[e]);
      for (let s in n) t[s] = n[s];
    }
    return t;
  }
  function lh(i) {
    return (
      i &&
      (i.isColor ||
        i.isMatrix3 ||
        i.isMatrix4 ||
        i.isVector2 ||
        i.isVector3 ||
        i.isVector4 ||
        i.isTexture ||
        i.isQuaternion)
    );
  }
  function wd(i) {
    let t = [];
    for (let e = 0; e < i.length; e++) t.push(i[e].clone());
    return t;
  }
  function oc(i) {
    let t = i.getRenderTarget();
    return t === null ? i.outputColorSpace : t.isXRRenderTarget === !0 ? t.texture.colorSpace : $t.workingColorSpace;
  }
  var Cr = { clone: zi, merge: He },
    Ad = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,
    Rd = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,
    on = class extends Un {
      constructor(t) {
        (super(),
          (this.isShaderMaterial = !0),
          (this.type = 'ShaderMaterial'),
          (this.defines = {}),
          (this.uniforms = {}),
          (this.uniformsGroups = []),
          (this.vertexShader = Ad),
          (this.fragmentShader = Rd),
          (this.linewidth = 1),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          (this.fog = !1),
          (this.lights = !1),
          (this.clipping = !1),
          (this.forceSinglePass = !0),
          (this.extensions = { clipCullDistance: !1, multiDraw: !1 }),
          (this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }),
          (this.index0AttributeName = void 0),
          (this.uniformsNeedUpdate = !1),
          (this.glslVersion = null),
          t !== void 0 && this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          (this.fragmentShader = t.fragmentShader),
          (this.vertexShader = t.vertexShader),
          (this.uniforms = zi(t.uniforms)),
          (this.uniformsGroups = wd(t.uniformsGroups)),
          (this.defines = Object.assign({}, t.defines)),
          (this.wireframe = t.wireframe),
          (this.wireframeLinewidth = t.wireframeLinewidth),
          (this.fog = t.fog),
          (this.lights = t.lights),
          (this.clipping = t.clipping),
          (this.extensions = Object.assign({}, t.extensions)),
          (this.glslVersion = t.glslVersion),
          (this.defaultAttributeValues = Object.assign({}, t.defaultAttributeValues)),
          (this.index0AttributeName = t.index0AttributeName),
          (this.uniformsNeedUpdate = t.uniformsNeedUpdate),
          this
        );
      }
      toJSON(t) {
        let e = super.toJSON(t);
        ((e.glslVersion = this.glslVersion), (e.uniforms = {}));
        for (let s in this.uniforms) {
          let a = this.uniforms[s].value;
          a && a.isTexture
            ? (e.uniforms[s] = { type: 't', value: a.toJSON(t).uuid })
            : a && a.isColor
              ? (e.uniforms[s] = { type: 'c', value: a.getHex() })
              : a && a.isVector2
                ? (e.uniforms[s] = { type: 'v2', value: a.toArray() })
                : a && a.isVector3
                  ? (e.uniforms[s] = { type: 'v3', value: a.toArray() })
                  : a && a.isVector4
                    ? (e.uniforms[s] = { type: 'v4', value: a.toArray() })
                    : a && a.isMatrix3
                      ? (e.uniforms[s] = { type: 'm3', value: a.toArray() })
                      : a && a.isMatrix4
                        ? (e.uniforms[s] = { type: 'm4', value: a.toArray() })
                        : (e.uniforms[s] = { value: a });
        }
        (Object.keys(this.defines).length > 0 && (e.defines = this.defines),
          (e.vertexShader = this.vertexShader),
          (e.fragmentShader = this.fragmentShader),
          (e.lights = this.lights),
          (e.clipping = this.clipping));
        let n = {};
        for (let s in this.extensions) this.extensions[s] === !0 && (n[s] = !0);
        return (Object.keys(n).length > 0 && (e.extensions = n), e);
      }
      fromJSON(t, e) {
        if ((super.fromJSON(t, e), t.uniforms !== void 0))
          for (let n in t.uniforms) {
            let s = t.uniforms[n];
            switch (((this.uniforms[n] = {}), s.type)) {
              case 't':
                this.uniforms[n].value = e[s.value] || null;
                break;
              case 'c':
                this.uniforms[n].value = new qt().setHex(s.value);
                break;
              case 'v2':
                this.uniforms[n].value = new Ht().fromArray(s.value);
                break;
              case 'v3':
                this.uniforms[n].value = new L().fromArray(s.value);
                break;
              case 'v4':
                this.uniforms[n].value = new Kt().fromArray(s.value);
                break;
              case 'm3':
                this.uniforms[n].value = new Gt().fromArray(s.value);
                break;
              case 'm4':
                this.uniforms[n].value = new jt().fromArray(s.value);
                break;
              default:
                this.uniforms[n].value = s.value;
            }
          }
        if (
          (t.defines !== void 0 && (this.defines = t.defines),
          t.vertexShader !== void 0 && (this.vertexShader = t.vertexShader),
          t.fragmentShader !== void 0 && (this.fragmentShader = t.fragmentShader),
          t.glslVersion !== void 0 && (this.glslVersion = t.glslVersion),
          t.extensions !== void 0)
        )
          for (let n in t.extensions) this.extensions[n] = t.extensions[n];
        return (
          t.lights !== void 0 && (this.lights = t.lights),
          t.clipping !== void 0 && (this.clipping = t.clipping),
          this
        );
      }
    },
    Ua = class extends on {
      constructor(t) {
        (super(t), (this.isRawShaderMaterial = !0), (this.type = 'RawShaderMaterial'));
      }
    };
  var Fa = class extends Un {
      constructor(t) {
        (super(),
          (this.isMeshDepthMaterial = !0),
          (this.type = 'MeshDepthMaterial'),
          (this.depthPacking = Bh),
          (this.map = null),
          (this.alphaMap = null),
          (this.displacementMap = null),
          (this.displacementScale = 1),
          (this.displacementBias = 0),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          (this.depthPacking = t.depthPacking),
          (this.map = t.map),
          (this.alphaMap = t.alphaMap),
          (this.displacementMap = t.displacementMap),
          (this.displacementScale = t.displacementScale),
          (this.displacementBias = t.displacementBias),
          (this.wireframe = t.wireframe),
          (this.wireframeLinewidth = t.wireframeLinewidth),
          this
        );
      }
    },
    Oa = class extends Un {
      constructor(t) {
        (super(),
          (this.isMeshDistanceMaterial = !0),
          (this.type = 'MeshDistanceMaterial'),
          (this.map = null),
          (this.alphaMap = null),
          (this.displacementMap = null),
          (this.displacementScale = 1),
          (this.displacementBias = 0),
          this.setValues(t));
      }
      copy(t) {
        return (
          super.copy(t),
          (this.map = t.map),
          (this.alphaMap = t.alphaMap),
          (this.displacementMap = t.displacementMap),
          (this.displacementScale = t.displacementScale),
          (this.displacementBias = t.displacementBias),
          this
        );
      }
    };
  function os(i, t) {
    return !i || i.constructor === t
      ? i
      : typeof t.BYTES_PER_ELEMENT == 'number'
        ? new t(i)
        : Array.prototype.slice.call(i);
  }
  function da(i) {
    return i !== void 0 && i.inTangents !== void 0 && i.outTangents !== void 0;
  }
  var fi = class {
      constructor(t, e, n, s) {
        ((this.parameterPositions = t),
          (this._cachedIndex = 0),
          (this.resultBuffer = s !== void 0 ? s : new e.constructor(n)),
          (this.sampleValues = e),
          (this.valueSize = n),
          (this.settings = null),
          (this.DefaultSettings_ = {}));
      }
      evaluate(t) {
        let e = this.parameterPositions,
          n = this._cachedIndex,
          s = e[n],
          r = e[n - 1];
        n: {
          t: {
            let a;
            e: {
              i: if (!(t < s)) {
                for (let o = n + 2; ; ) {
                  if (s === void 0) {
                    if (t < r) break i;
                    return ((n = e.length), (this._cachedIndex = n), this.copySampleValue_(n - 1));
                  }
                  if (n === o) break;
                  if (((r = s), (s = e[++n]), t < s)) break t;
                }
                a = e.length;
                break e;
              }
              if (!(t >= r)) {
                let o = e[1];
                t < o && ((n = 2), (r = o));
                for (let l = n - 2; ; ) {
                  if (r === void 0) return ((this._cachedIndex = 0), this.copySampleValue_(0));
                  if (n === l) break;
                  if (((s = r), (r = e[--n - 1]), t >= r)) break t;
                }
                ((a = n), (n = 0));
                break e;
              }
              break n;
            }
            for (; n < a; ) {
              let o = (n + a) >>> 1;
              t < e[o] ? (a = o) : (n = o + 1);
            }
            if (((s = e[n]), (r = e[n - 1]), r === void 0)) return ((this._cachedIndex = 0), this.copySampleValue_(0));
            if (s === void 0) return ((n = e.length), (this._cachedIndex = n), this.copySampleValue_(n - 1));
          }
          ((this._cachedIndex = n), this.intervalChanged_(n, r, s));
        }
        return this.interpolate_(n, r, t, s);
      }
      getSettings_() {
        return this.settings || this.DefaultSettings_;
      }
      copySampleValue_(t) {
        let e = this.resultBuffer,
          n = this.sampleValues,
          s = this.valueSize,
          r = t * s;
        for (let a = 0; a !== s; ++a) e[a] = n[r + a];
        return e;
      }
      interpolate_() {
        throw new Error('THREE.Interpolant: Call to abstract method.');
      }
      intervalChanged_() {}
    },
    Ba = class extends fi {
      constructor(t, e, n, s) {
        (super(t, e, n, s),
          (this._weightPrev = -0),
          (this._offsetPrev = -0),
          (this._weightNext = -0),
          (this._offsetNext = -0),
          (this.DefaultSettings_ = { endingStart: El, endingEnd: El }));
      }
      intervalChanged_(t, e, n) {
        let s = this.parameterPositions,
          r = t - 2,
          a = t + 1,
          o = s[r],
          l = s[a];
        if (o === void 0)
          switch (this.getSettings_().endingStart) {
            case Tl:
              ((r = t), (o = 2 * e - n));
              break;
            case wl:
              ((r = s.length - 2), (o = e + s[r] - s[r + 1]));
              break;
            default:
              ((r = t), (o = n));
          }
        if (l === void 0)
          switch (this.getSettings_().endingEnd) {
            case Tl:
              ((a = t), (l = 2 * n - e));
              break;
            case wl:
              ((a = 1), (l = n + s[1] - s[0]));
              break;
            default:
              ((a = t - 1), (l = e));
          }
        let c = (n - e) * 0.5,
          h = this.valueSize;
        ((this._weightPrev = c / (e - o)),
          (this._weightNext = c / (l - n)),
          (this._offsetPrev = r * h),
          (this._offsetNext = a * h));
      }
      interpolate_(t, e, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          l = t * o,
          c = l - o,
          h = this._offsetPrev,
          f = this._offsetNext,
          u = this._weightPrev,
          m = this._weightNext,
          _ = (n - e) / (s - e),
          y = _ * _,
          p = y * _,
          d = -u * p + 2 * u * y - u * _,
          M = (1 + u) * p + (-1.5 - 2 * u) * y + (-0.5 + u) * _ + 1,
          A = (-1 - m) * p + (1.5 + m) * y + 0.5 * _,
          b = m * p - m * y;
        for (let w = 0; w !== o; ++w) r[w] = d * a[h + w] + M * a[c + w] + A * a[l + w] + b * a[f + w];
        return r;
      }
    },
    za = class extends fi {
      constructor(t, e, n, s) {
        super(t, e, n, s);
      }
      interpolate_(t, e, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          l = t * o,
          c = l - o,
          h = (n - e) / (s - e),
          f = 1 - h;
        for (let u = 0; u !== o; ++u) r[u] = a[c + u] * f + a[l + u] * h;
        return r;
      }
    },
    Ga = class extends fi {
      constructor(t, e, n, s) {
        super(t, e, n, s);
      }
      interpolate_(t) {
        return this.copySampleValue_(t - 1);
      }
    },
    ka = class extends fi {
      interpolate_(t, e, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          l = t * o,
          c = l - o,
          h = this.inTangents,
          f = this.outTangents;
        if (!h || !f) {
          let _ = (n - e) / (s - e),
            y = 1 - _;
          for (let p = 0; p !== o; ++p) r[p] = a[c + p] * y + a[l + p] * _;
          return r;
        }
        let u = o * 2,
          m = t - 1;
        for (let _ = 0; _ !== o; ++_) {
          let y = a[c + _],
            p = a[l + _],
            d = m * u + _ * 2,
            M = f[d],
            A = f[d + 1],
            b = t * u + _ * 2,
            w = h[b],
            T = h[b + 1],
            g = Pd(n, e, M, w, s);
          r[_] = Qh(g, y, A, T, p);
        }
        return r;
      }
    };
  function Qh(i, t, e, n, s) {
    let r = 1 - i;
    return r * r * r * t + 3 * r * r * i * e + 3 * r * i * i * n + i * i * i * s;
  }
  function Cd(i, t, e, n, s) {
    let r = 1 - i;
    return 3 * r * r * (e - t) + 6 * r * i * (n - e) + 3 * i * i * (s - n);
  }
  function Pd(i, t, e, n, s) {
    let r = (i - t) / (s - t);
    for (let a = 0; a < 8; a++) {
      let o = Qh(r, t, e, n, s) - i;
      if (Math.abs(o) < 1e-10) break;
      let l = Cd(r, t, e, n, s);
      if (Math.abs(l) < 1e-10) break;
      r = Math.max(0, Math.min(1, r - o / l));
    }
    return r;
  }
  var mn = class {
    constructor(t, e, n, s) {
      if (t === void 0) throw new Error('THREE.KeyframeTrack: track name is undefined');
      if (e === void 0 || e.length === 0) throw new Error('THREE.KeyframeTrack: no keyframes in track named ' + t);
      ((this.name = t),
        (this.times = os(e, this.TimeBufferType)),
        (this.values = os(n, this.ValueBufferType)),
        this.setInterpolation(s || this.DefaultInterpolation));
    }
    static toJSON(t) {
      let e = t.constructor,
        n;
      if (e.toJSON !== this.toJSON) n = e.toJSON(t);
      else {
        n = { name: t.name, times: os(t.times, Array), values: os(t.values, Array) };
        let s = t.getInterpolation();
        (s !== t.DefaultInterpolation && (n.interpolation = s),
          da(t.settings) &&
            (n.settings = {
              inTangents: os(t.settings.inTangents, Array),
              outTangents: os(t.settings.outTangents, Array),
            }));
      }
      return ((n.type = t.ValueTypeName), n);
    }
    InterpolantFactoryMethodDiscrete(t) {
      return new Ga(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodLinear(t) {
      return new za(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodSmooth(t) {
      return new Ba(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodBezier(t) {
      let e = new ka(this.times, this.values, this.getValueSize(), t);
      return (
        this.settings && ((e.inTangents = this.settings.inTangents), (e.outTangents = this.settings.outTangents)),
        e
      );
    }
    setInterpolation(t) {
      let e;
      switch (t) {
        case Zs:
          e = this.InterpolantFactoryMethodDiscrete;
          break;
        case Aa:
          e = this.InterpolantFactoryMethodLinear;
          break;
        case ga:
          e = this.InterpolantFactoryMethodSmooth;
          break;
        case bl:
          e = this.InterpolantFactoryMethodBezier;
          break;
      }
      if (e === void 0) {
        let n = 'unsupported interpolation for ' + this.ValueTypeName + ' keyframe track named ' + this.name;
        if (this.createInterpolant === void 0)
          if (t !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
          else throw new Error(n);
        return (Dt('KeyframeTrack:', n), this);
      }
      return ((this.createInterpolant = e), this);
    }
    getInterpolation() {
      switch (this.createInterpolant) {
        case this.InterpolantFactoryMethodDiscrete:
          return Zs;
        case this.InterpolantFactoryMethodLinear:
          return Aa;
        case this.InterpolantFactoryMethodSmooth:
          return ga;
        case this.InterpolantFactoryMethodBezier:
          return bl;
      }
    }
    getValueSize() {
      return this.values.length / this.times.length;
    }
    shift(t) {
      if (t !== 0) {
        let e = this.times;
        for (let n = 0, s = e.length; n !== s; ++n) e[n] += t;
        da(this.settings) && (ch(this.settings.inTangents, t), ch(this.settings.outTangents, t));
      }
      return this;
    }
    scale(t) {
      if (t !== 1) {
        let e = this.times;
        for (let n = 0, s = e.length; n !== s; ++n) e[n] *= t;
        da(this.settings) && (hh(this.settings.inTangents, t), hh(this.settings.outTangents, t));
      }
      return this;
    }
    trim(t, e) {
      let n = this.times,
        s = n.length,
        r = 0,
        a = s - 1;
      for (; r !== s && n[r] < t; ) ++r;
      for (; a !== -1 && n[a] > e; ) --a;
      if ((++a, r !== 0 || a !== s)) {
        r >= a && ((a = Math.max(a, 1)), (r = a - 1));
        let o = this.getValueSize();
        ((this.times = n.slice(r, a)), (this.values = this.values.slice(r * o, a * o)));
      }
      return this;
    }
    validate() {
      let t = !0,
        e = this.getValueSize();
      e - Math.floor(e) !== 0 && (Ft('KeyframeTrack: Invalid value size in track.', this), (t = !1));
      let n = this.times,
        s = this.values,
        r = n.length;
      r === 0 && (Ft('KeyframeTrack: Track is empty.', this), (t = !1));
      let a = null;
      for (let o = 0; o !== r; o++) {
        let l = n[o];
        if (typeof l == 'number' && isNaN(l)) {
          (Ft('KeyframeTrack: Time is not a valid number.', this, o, l), (t = !1));
          break;
        }
        if (a !== null && a > l) {
          (Ft('KeyframeTrack: Out of order keys.', this, o, l, a), (t = !1));
          break;
        }
        a = l;
      }
      if (s !== void 0 && Xu(s))
        for (let o = 0, l = s.length; o !== l; ++o) {
          let c = s[o];
          if (isNaN(c)) {
            (Ft('KeyframeTrack: Value is not a valid number.', this, o, c), (t = !1));
            break;
          }
        }
      return t;
    }
    optimize() {
      let t = this.times.slice(),
        e = this.values.slice(),
        n = this.getValueSize(),
        s = this.getInterpolation() === ga,
        r = t.length - 1,
        a = 1;
      for (let o = 1; o < r; ++o) {
        let l = !1,
          c = t[o],
          h = t[o + 1];
        if (c !== h && (o !== 1 || c !== t[0]))
          if (s) l = !0;
          else {
            let f = o * n,
              u = f - n,
              m = f + n;
            for (let _ = 0; _ !== n; ++_) {
              let y = e[f + _];
              if (y !== e[u + _] || y !== e[m + _]) {
                l = !0;
                break;
              }
            }
          }
        if (l) {
          if (o !== a) {
            t[a] = t[o];
            let f = o * n,
              u = a * n;
            for (let m = 0; m !== n; ++m) e[u + m] = e[f + m];
          }
          ++a;
        }
      }
      if (r > 0) {
        t[a] = t[r];
        for (let o = r * n, l = a * n, c = 0; c !== n; ++c) e[l + c] = e[o + c];
        ++a;
      }
      return (
        a !== t.length
          ? ((this.times = t.slice(0, a)), (this.values = e.slice(0, a * n)))
          : ((this.times = t), (this.values = e)),
        this
      );
    }
    clone() {
      let t = this.times.slice(),
        e = this.values.slice(),
        n = this.constructor,
        s = new n(this.name, t, e);
      return (
        (s.createInterpolant = this.createInterpolant),
        da(this.settings) &&
          (s.settings = {
            inTangents: this.settings.inTangents.slice(),
            outTangents: this.settings.outTangents.slice(),
          }),
        s
      );
    }
  };
  function ch(i, t) {
    for (let e = 0, n = i.length; e !== n; e += 2) i[e] += t;
  }
  function hh(i, t) {
    for (let e = 0, n = i.length; e !== n; e += 2) i[e] *= t;
  }
  mn.prototype.ValueTypeName = '';
  mn.prototype.TimeBufferType = Float32Array;
  mn.prototype.ValueBufferType = Float32Array;
  mn.prototype.DefaultInterpolation = Aa;
  var pi = class extends mn {
    constructor(t, e, n) {
      super(t, e, n);
    }
  };
  pi.prototype.ValueTypeName = 'bool';
  pi.prototype.ValueBufferType = Array;
  pi.prototype.DefaultInterpolation = Zs;
  pi.prototype.InterpolantFactoryMethodLinear = void 0;
  pi.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Va = class extends mn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  };
  Va.prototype.ValueTypeName = 'color';
  var Ha = class extends mn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  };
  Ha.prototype.ValueTypeName = 'number';
  var Wa = class extends fi {
      constructor(t, e, n, s) {
        super(t, e, n, s);
      }
      interpolate_(t, e, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          l = (n - e) / (s - e),
          c = t * o;
        for (let h = c + o; c !== h; c += 4) Nn.slerpFlat(r, 0, a, c - o, a, c, l);
        return r;
      }
    },
    _r = class extends mn {
      constructor(t, e, n, s) {
        super(t, e, n, s);
      }
      InterpolantFactoryMethodLinear(t) {
        return new Wa(this.times, this.values, this.getValueSize(), t);
      }
    };
  _r.prototype.ValueTypeName = 'quaternion';
  _r.prototype.InterpolantFactoryMethodSmooth = void 0;
  var mi = class extends mn {
    constructor(t, e, n) {
      super(t, e, n);
    }
  };
  mi.prototype.ValueTypeName = 'string';
  mi.prototype.ValueBufferType = Array;
  mi.prototype.DefaultInterpolation = Zs;
  mi.prototype.InterpolantFactoryMethodLinear = void 0;
  mi.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Xa = class extends mn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  };
  Xa.prototype.ValueTypeName = 'vector';
  var qa = class {
      constructor(t, e, n) {
        let s = this,
          r = !1,
          a = 0,
          o = 0,
          l,
          c = [];
        ((this.onStart = void 0),
          (this.onLoad = t),
          (this.onProgress = e),
          (this.onError = n),
          (this._abortController = null),
          (this.itemStart = function (h) {
            (o++, r === !1 && s.onStart !== void 0 && s.onStart(h, a, o), (r = !0));
          }),
          (this.itemEnd = function (h) {
            (a++,
              s.onProgress !== void 0 && s.onProgress(h, a, o),
              a === o && ((r = !1), s.onLoad !== void 0 && s.onLoad()));
          }),
          (this.itemError = function (h) {
            s.onError !== void 0 && s.onError(h);
          }),
          (this.resolveURL = function (h) {
            return ((h = h.normalize('NFC')), l ? l(h) : h);
          }),
          (this.setURLModifier = function (h) {
            return ((l = h), this);
          }),
          (this.addHandler = function (h, f) {
            return (c.push(h, f), this);
          }),
          (this.removeHandler = function (h) {
            let f = c.indexOf(h);
            return (f !== -1 && c.splice(f, 2), this);
          }),
          (this.getHandler = function (h) {
            for (let f = 0, u = c.length; f < u; f += 2) {
              let m = c[f],
                _ = c[f + 1];
              if ((m.global && (m.lastIndex = 0), m.test(h))) return _;
            }
            return null;
          }),
          (this.abort = function () {
            return (this.abortController.abort(), (this._abortController = null), this);
          }));
      }
      get abortController() {
        return (this._abortController || (this._abortController = new AbortController()), this._abortController);
      }
    },
    jh = new qa(),
    Ya = class {
      constructor(t) {
        ((this.manager = t !== void 0 ? t : jh),
          (this.crossOrigin = 'anonymous'),
          (this.withCredentials = !1),
          (this.path = ''),
          (this.resourcePath = ''),
          (this.requestHeader = {}),
          (this.priority = 'auto'),
          (this.cache = 'default'),
          typeof __THREE_DEVTOOLS__ != 'undefined' &&
            __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('observe', { detail: this })));
      }
      load() {}
      loadAsync(t, e) {
        let n = this;
        return new Promise(function (s, r) {
          n.load(t, s, e, r);
        });
      }
      parse() {}
      setCrossOrigin(t) {
        return ((this.crossOrigin = t), this);
      }
      setWithCredentials(t) {
        return ((this.withCredentials = t), this);
      }
      setPath(t) {
        return ((this.path = t), this);
      }
      setResourcePath(t) {
        return ((this.resourcePath = t), this);
      }
      setRequestHeader(t) {
        return ((this.requestHeader = t), this);
      }
      setPriority(t) {
        return ((this.priority = t), this);
      }
      setCache(t) {
        return ((this.cache = t), this);
      }
      abort() {
        return this;
      }
    };
  Ya.DEFAULT_MATERIAL_NAME = '__DEFAULT';
  var fa = new L(),
    pa = new Nn(),
    Pn = new L(),
    xr = class extends Qe {
      constructor() {
        (super(),
          (this.isCamera = !0),
          (this.type = 'Camera'),
          (this.matrixWorldInverse = new jt()),
          (this.projectionMatrix = new jt()),
          (this.projectionMatrixInverse = new jt()),
          (this.coordinateSystem = vn),
          (this._reversedDepth = !1));
      }
      get reversedDepth() {
        return this._reversedDepth;
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          this.matrixWorldInverse.copy(t.matrixWorldInverse),
          this.projectionMatrix.copy(t.projectionMatrix),
          this.projectionMatrixInverse.copy(t.projectionMatrixInverse),
          (this.coordinateSystem = t.coordinateSystem),
          this
        );
      }
      getWorldDirection(t) {
        return super.getWorldDirection(t).negate();
      }
      updateMatrixWorld(t) {
        (super.updateMatrixWorld(t),
          this.matrixWorld.decompose(fa, pa, Pn),
          Pn.x === 1 && Pn.y === 1 && Pn.z === 1
            ? this.matrixWorldInverse.copy(this.matrixWorld).invert()
            : this.matrixWorldInverse.compose(fa, pa, Pn.set(1, 1, 1)).invert());
      }
      updateWorldMatrix(t, e, n = !1) {
        (super.updateWorldMatrix(t, e, n),
          this.matrixWorld.decompose(fa, pa, Pn),
          Pn.x === 1 && Pn.y === 1 && Pn.z === 1
            ? this.matrixWorldInverse.copy(this.matrixWorld).invert()
            : this.matrixWorldInverse.compose(fa, pa, Pn.set(1, 1, 1)).invert());
      }
      clone() {
        return new this.constructor().copy(this);
      }
    },
    li = new L(),
    uh = new Ht(),
    dh = new Ht(),
    Ze = class extends xr {
      constructor(t = 50, e = 1, n = 0.1, s = 2e3) {
        (super(),
          (this.isPerspectiveCamera = !0),
          (this.type = 'PerspectiveCamera'),
          (this.fov = t),
          (this.zoom = 1),
          (this.near = n),
          (this.far = s),
          (this.focus = 10),
          (this.aspect = e),
          (this.view = null),
          (this.filmGauge = 35),
          (this.filmOffset = 0),
          this.updateProjectionMatrix());
      }
      copy(t, e) {
        return (
          super.copy(t, e),
          (this.fov = t.fov),
          (this.zoom = t.zoom),
          (this.near = t.near),
          (this.far = t.far),
          (this.focus = t.focus),
          (this.aspect = t.aspect),
          (this.view = t.view === null ? null : Object.assign({}, t.view)),
          (this.filmGauge = t.filmGauge),
          (this.filmOffset = t.filmOffset),
          this
        );
      }
      setFocalLength(t) {
        let e = (0.5 * this.getFilmHeight()) / t;
        ((this.fov = gs * 2 * Math.atan(e)), this.updateProjectionMatrix());
      }
      getFocalLength() {
        let t = Math.tan(ds * 0.5 * this.fov);
        return (0.5 * this.getFilmHeight()) / t;
      }
      getEffectiveFOV() {
        return gs * 2 * Math.atan(Math.tan(ds * 0.5 * this.fov) / this.zoom);
      }
      getFilmWidth() {
        return this.filmGauge * Math.min(this.aspect, 1);
      }
      getFilmHeight() {
        return this.filmGauge / Math.max(this.aspect, 1);
      }
      getViewBounds(t, e, n) {
        (li.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse),
          e.set(li.x, li.y).multiplyScalar(-t / li.z),
          li.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse),
          n.set(li.x, li.y).multiplyScalar(-t / li.z));
      }
      getViewSize(t, e) {
        return (this.getViewBounds(t, uh, dh), e.subVectors(dh, uh));
      }
      setViewOffset(t, e, n, s, r, a) {
        ((this.aspect = t / e),
          this.view === null &&
            (this.view = { enabled: !0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }),
          (this.view.enabled = !0),
          (this.view.fullWidth = t),
          (this.view.fullHeight = e),
          (this.view.offsetX = n),
          (this.view.offsetY = s),
          (this.view.width = r),
          (this.view.height = a),
          this.updateProjectionMatrix());
      }
      clearViewOffset() {
        (this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix());
      }
      updateProjectionMatrix() {
        let t = this.near,
          e = (t * Math.tan(ds * 0.5 * this.fov)) / this.zoom,
          n = 2 * e,
          s = this.aspect * n,
          r = -0.5 * s,
          a = this.view;
        if (this.view !== null && this.view.enabled) {
          let l = a.fullWidth,
            c = a.fullHeight;
          ((r += (a.offsetX * s) / l), (e -= (a.offsetY * n) / c), (s *= a.width / l), (n *= a.height / c));
        }
        let o = this.filmOffset;
        (o !== 0 && (r += (t * o) / this.getFilmWidth()),
          this.projectionMatrix.makePerspective(
            r,
            r + s,
            e,
            e - n,
            t,
            this.far,
            this.coordinateSystem,
            this.reversedDepth,
          ),
          this.projectionMatrixInverse.copy(this.projectionMatrix).invert());
      }
      toJSON(t) {
        let e = super.toJSON(t);
        return (
          (e.object.fov = this.fov),
          (e.object.zoom = this.zoom),
          (e.object.near = this.near),
          (e.object.far = this.far),
          (e.object.focus = this.focus),
          (e.object.aspect = this.aspect),
          this.view !== null && (e.object.view = Object.assign({}, this.view)),
          (e.object.filmGauge = this.filmGauge),
          (e.object.filmOffset = this.filmOffset),
          e
        );
      }
    };
  var Za = class extends xr {
    constructor(t = -1, e = 1, n = 1, s = -1, r = 0.1, a = 2e3) {
      (super(),
        (this.isOrthographicCamera = !0),
        (this.type = 'OrthographicCamera'),
        (this.zoom = 1),
        (this.view = null),
        (this.left = t),
        (this.right = e),
        (this.top = n),
        (this.bottom = s),
        (this.near = r),
        (this.far = a),
        this.updateProjectionMatrix());
    }
    copy(t, e) {
      return (
        super.copy(t, e),
        (this.left = t.left),
        (this.right = t.right),
        (this.top = t.top),
        (this.bottom = t.bottom),
        (this.near = t.near),
        (this.far = t.far),
        (this.zoom = t.zoom),
        (this.view = t.view === null ? null : Object.assign({}, t.view)),
        this
      );
    }
    setViewOffset(t, e, n, s, r, a) {
      (this.view === null &&
        (this.view = { enabled: !0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }),
        (this.view.enabled = !0),
        (this.view.fullWidth = t),
        (this.view.fullHeight = e),
        (this.view.offsetX = n),
        (this.view.offsetY = s),
        (this.view.width = r),
        (this.view.height = a),
        this.updateProjectionMatrix());
    }
    clearViewOffset() {
      (this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix());
    }
    updateProjectionMatrix() {
      let t = (this.right - this.left) / (2 * this.zoom),
        e = (this.top - this.bottom) / (2 * this.zoom),
        n = (this.right + this.left) / 2,
        s = (this.top + this.bottom) / 2,
        r = n - t,
        a = n + t,
        o = s + e,
        l = s - e;
      if (this.view !== null && this.view.enabled) {
        let c = (this.right - this.left) / this.view.fullWidth / this.zoom,
          h = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
        ((r += c * this.view.offsetX),
          (a = r + c * this.view.width),
          (o -= h * this.view.offsetY),
          (l = o - h * this.view.height));
      }
      (this.projectionMatrix.makeOrthographic(
        r,
        a,
        o,
        l,
        this.near,
        this.far,
        this.coordinateSystem,
        this.reversedDepth,
      ),
        this.projectionMatrixInverse.copy(this.projectionMatrix).invert());
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return (
        (e.object.zoom = this.zoom),
        (e.object.left = this.left),
        (e.object.right = this.right),
        (e.object.top = this.top),
        (e.object.bottom = this.bottom),
        (e.object.near = this.near),
        (e.object.far = this.far),
        this.view !== null && (e.object.view = Object.assign({}, this.view)),
        e
      );
    }
  };
  var vr = class extends be {
    constructor() {
      (super(),
        (this.isInstancedBufferGeometry = !0),
        (this.type = 'InstancedBufferGeometry'),
        (this.instanceCount = 1 / 0));
    }
    copy(t) {
      return (super.copy(t), (this.instanceCount = t.instanceCount), this);
    }
    toJSON() {
      let t = super.toJSON();
      return ((t.instanceCount = this.instanceCount), (t.isInstancedBufferGeometry = !0), t);
    }
  };
  var ls = -90,
    cs = 1,
    ws = class extends Qe {
      constructor(t, e, n) {
        (super(),
          (this.type = 'CubeCamera'),
          (this.renderTarget = n),
          (this.coordinateSystem = null),
          (this.activeMipmapLevel = 0));
        let s = new Ze(ls, cs, t, e);
        ((s.layers = this.layers), this.add(s));
        let r = new Ze(ls, cs, t, e);
        ((r.layers = this.layers), this.add(r));
        let a = new Ze(ls, cs, t, e);
        ((a.layers = this.layers), this.add(a));
        let o = new Ze(ls, cs, t, e);
        ((o.layers = this.layers), this.add(o));
        let l = new Ze(ls, cs, t, e);
        ((l.layers = this.layers), this.add(l));
        let c = new Ze(ls, cs, t, e);
        ((c.layers = this.layers), this.add(c));
      }
      updateCoordinateSystem() {
        let t = this.coordinateSystem,
          e = this.children.concat(),
          [n, s, r, a, o, l] = e;
        for (let c of e) this.remove(c);
        if (t === vn)
          (n.up.set(0, 1, 0),
            n.lookAt(1, 0, 0),
            s.up.set(0, 1, 0),
            s.lookAt(-1, 0, 0),
            r.up.set(0, 0, -1),
            r.lookAt(0, 1, 0),
            a.up.set(0, 0, 1),
            a.lookAt(0, -1, 0),
            o.up.set(0, 1, 0),
            o.lookAt(0, 0, 1),
            l.up.set(0, 1, 0),
            l.lookAt(0, 0, -1));
        else if (t === Ks)
          (n.up.set(0, -1, 0),
            n.lookAt(-1, 0, 0),
            s.up.set(0, -1, 0),
            s.lookAt(1, 0, 0),
            r.up.set(0, 0, 1),
            r.lookAt(0, 1, 0),
            a.up.set(0, 0, -1),
            a.lookAt(0, -1, 0),
            o.up.set(0, -1, 0),
            o.lookAt(0, 0, 1),
            l.up.set(0, -1, 0),
            l.lookAt(0, 0, -1));
        else throw new Error('THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: ' + t);
        for (let c of e) (this.add(c), c.updateMatrixWorld());
      }
      update(t, e) {
        this.parent === null && this.updateMatrixWorld();
        let { renderTarget: n, activeMipmapLevel: s } = this;
        this.coordinateSystem !== t.coordinateSystem &&
          ((this.coordinateSystem = t.coordinateSystem), this.updateCoordinateSystem());
        let [r, a, o, l, c, h] = this.children,
          f = t.getRenderTarget(),
          u = t.getActiveCubeFace(),
          m = t.getActiveMipmapLevel(),
          _ = t.xr.enabled;
        t.xr.enabled = !1;
        let y = n.texture.mipmapsAutoUpdate;
        n.texture.mipmapsAutoUpdate = !1;
        let p = !1;
        (t.isWebGLRenderer === !0 ? (p = t.state.buffers.depth.getReversed()) : (p = t.reversedDepthBuffer),
          t.setRenderTarget(n, 0, s),
          p && t.autoClear === !1 && t.clearDepth(),
          t.render(e, r),
          t.setRenderTarget(n, 1, s),
          p && t.autoClear === !1 && t.clearDepth(),
          t.render(e, a),
          t.setRenderTarget(n, 2, s),
          p && t.autoClear === !1 && t.clearDepth(),
          t.render(e, o),
          t.setRenderTarget(n, 3, s),
          p && t.autoClear === !1 && t.clearDepth(),
          t.render(e, l),
          t.setRenderTarget(n, 4, s),
          p && t.autoClear === !1 && t.clearDepth(),
          t.render(e, c),
          (n.texture.mipmapsAutoUpdate = y),
          t.setRenderTarget(n, 5, s),
          p && t.autoClear === !1 && t.clearDepth(),
          t.render(e, h),
          t.setRenderTarget(f, u, m),
          (t.xr.enabled = _),
          (n.texture.needsPMREMUpdate = !0));
      }
    },
    Ja = class extends Ze {
      constructor(t = []) {
        (super(),
          (this.isArrayCamera = !0),
          (this.isMultiViewCamera = !1),
          (this.cameras = t),
          (this.perCameraFrustumCulled = !1));
      }
    };
  var lc = '\\[\\]\\.:\\/',
    Id = new RegExp('[' + lc + ']', 'g'),
    cc = '[^' + lc + ']',
    Ld = '[^' + lc.replace('\\.', '') + ']',
    Dd = /((?:WC+[\/:])*)/.source.replace('WC', cc),
    Nd = /(WCOD+)?/.source.replace('WCOD', Ld),
    Ud = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace('WC', cc),
    Fd = /\.(WC+)(?:\[(.+)\])?/.source.replace('WC', cc),
    Od = new RegExp('^' + Dd + Nd + Ud + Fd + '$'),
    Bd = ['material', 'materials', 'bones', 'map'],
    Rl = class {
      constructor(t, e, n) {
        let s = n || fe.parseTrackName(e);
        ((this._targetGroup = t), (this._bindings = t.subscribe_(e, s)));
      }
      getValue(t, e) {
        this.bind();
        let n = this._targetGroup.nCachedObjects_,
          s = this._bindings[n];
        s !== void 0 && s.getValue(t, e);
      }
      setValue(t, e) {
        let n = this._bindings;
        for (let s = this._targetGroup.nCachedObjects_, r = n.length; s !== r; ++s) n[s].setValue(t, e);
      }
      bind() {
        let t = this._bindings;
        for (let e = this._targetGroup.nCachedObjects_, n = t.length; e !== n; ++e) t[e].bind();
      }
      unbind() {
        let t = this._bindings;
        for (let e = this._targetGroup.nCachedObjects_, n = t.length; e !== n; ++e) t[e].unbind();
      }
    },
    fe = class i {
      constructor(t, e, n) {
        ((this.path = e),
          (this.parsedPath = n || i.parseTrackName(e)),
          (this.node = i.findNode(t, this.parsedPath.nodeName)),
          (this.rootNode = t),
          (this.getValue = this._getValue_unbound),
          (this.setValue = this._setValue_unbound));
      }
      static create(t, e, n) {
        return t && t.isAnimationObjectGroup ? new i.Composite(t, e, n) : new i(t, e, n);
      }
      static sanitizeNodeName(t) {
        return t.replace(/\s/g, '_').replace(Id, '');
      }
      static parseTrackName(t) {
        let e = Od.exec(t);
        if (e === null) throw new Error('THREE.PropertyBinding: Cannot parse trackName: ' + t);
        let n = { nodeName: e[2], objectName: e[3], objectIndex: e[4], propertyName: e[5], propertyIndex: e[6] },
          s = n.nodeName && n.nodeName.lastIndexOf('.');
        if (s !== void 0 && s !== -1) {
          let r = n.nodeName.substring(s + 1);
          Bd.indexOf(r) !== -1 && ((n.nodeName = n.nodeName.substring(0, s)), (n.objectName = r));
        }
        if (n.propertyName === null || n.propertyName.length === 0)
          throw new Error('THREE.PropertyBinding: can not parse propertyName from trackName: ' + t);
        return n;
      }
      static findNode(t, e) {
        if (e === void 0 || e === '' || e === '.' || e === -1 || e === t.name || e === t.uuid) return t;
        if (t.skeleton) {
          let n = t.skeleton.getBoneByName(e);
          if (n !== void 0) return n;
        }
        if (t.children) {
          let n = function (r) {
              for (let a = 0; a < r.length; a++) {
                let o = r[a];
                if (o.name === e || o.uuid === e) return o;
                let l = n(o.children);
                if (l) return l;
              }
              return null;
            },
            s = n(t.children);
          if (s) return s;
        }
        return null;
      }
      _getValue_unavailable() {}
      _setValue_unavailable() {}
      _getValue_direct(t, e) {
        t[e] = this.targetObject[this.propertyName];
      }
      _getValue_array(t, e) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) t[e++] = n[s];
      }
      _getValue_arrayElement(t, e) {
        t[e] = this.resolvedProperty[this.propertyIndex];
      }
      _getValue_toArray(t, e) {
        this.resolvedProperty.toArray(t, e);
      }
      _setValue_direct(t, e) {
        this.targetObject[this.propertyName] = t[e];
      }
      _setValue_direct_setNeedsUpdate(t, e) {
        ((this.targetObject[this.propertyName] = t[e]), (this.targetObject.needsUpdate = !0));
      }
      _setValue_direct_setMatrixWorldNeedsUpdate(t, e) {
        ((this.targetObject[this.propertyName] = t[e]), (this.targetObject.matrixWorldNeedsUpdate = !0));
      }
      _setValue_array(t, e) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[e++];
      }
      _setValue_array_setNeedsUpdate(t, e) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[e++];
        this.targetObject.needsUpdate = !0;
      }
      _setValue_array_setMatrixWorldNeedsUpdate(t, e) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[e++];
        this.targetObject.matrixWorldNeedsUpdate = !0;
      }
      _setValue_arrayElement(t, e) {
        this.resolvedProperty[this.propertyIndex] = t[e];
      }
      _setValue_arrayElement_setNeedsUpdate(t, e) {
        ((this.resolvedProperty[this.propertyIndex] = t[e]), (this.targetObject.needsUpdate = !0));
      }
      _setValue_arrayElement_setMatrixWorldNeedsUpdate(t, e) {
        ((this.resolvedProperty[this.propertyIndex] = t[e]), (this.targetObject.matrixWorldNeedsUpdate = !0));
      }
      _setValue_fromArray(t, e) {
        this.resolvedProperty.fromArray(t, e);
      }
      _setValue_fromArray_setNeedsUpdate(t, e) {
        (this.resolvedProperty.fromArray(t, e), (this.targetObject.needsUpdate = !0));
      }
      _setValue_fromArray_setMatrixWorldNeedsUpdate(t, e) {
        (this.resolvedProperty.fromArray(t, e), (this.targetObject.matrixWorldNeedsUpdate = !0));
      }
      _getValue_unbound(t, e) {
        (this.bind(), this.getValue(t, e));
      }
      _setValue_unbound(t, e) {
        (this.bind(), this.setValue(t, e));
      }
      bind() {
        let t = this.node,
          e = this.parsedPath,
          n = e.objectName,
          s = e.propertyName,
          r = e.propertyIndex;
        if (
          (t || ((t = i.findNode(this.rootNode, e.nodeName)), (this.node = t)),
          (this.getValue = this._getValue_unavailable),
          (this.setValue = this._setValue_unavailable),
          !t)
        ) {
          Dt('PropertyBinding: No target node found for track: ' + this.path + '.');
          return;
        }
        if (n) {
          let c = e.objectIndex;
          switch (n) {
            case 'materials':
              if (!t.material) {
                Ft('PropertyBinding: Can not bind to material as node does not have a material.', this);
                return;
              }
              if (!t.material.materials) {
                Ft(
                  'PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.',
                  this,
                );
                return;
              }
              t = t.material.materials;
              break;
            case 'bones':
              if (!t.skeleton) {
                Ft('PropertyBinding: Can not bind to bones as node does not have a skeleton.', this);
                return;
              }
              t = t.skeleton.bones;
              for (let h = 0; h < t.length; h++)
                if (t[h].name === c) {
                  c = h;
                  break;
                }
              break;
            case 'map':
              if ('map' in t) {
                t = t.map;
                break;
              }
              if (!t.material) {
                Ft('PropertyBinding: Can not bind to material as node does not have a material.', this);
                return;
              }
              if (!t.material.map) {
                Ft('PropertyBinding: Can not bind to material.map as node.material does not have a map.', this);
                return;
              }
              t = t.material.map;
              break;
            default:
              if (t[n] === void 0) {
                Ft('PropertyBinding: Can not bind to objectName of node undefined.', this);
                return;
              }
              t = t[n];
          }
          if (c !== void 0) {
            if (t[c] === void 0) {
              Ft('PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.', this, t);
              return;
            }
            t = t[c];
          }
        }
        let a = t[s];
        if (a === void 0) {
          let c = e.nodeName;
          Ft('PropertyBinding: Trying to update property for track: ' + c + '.' + s + " but it wasn't found.", t);
          return;
        }
        let o = this.Versioning.None;
        ((this.targetObject = t),
          t.isMaterial === !0
            ? (o = this.Versioning.NeedsUpdate)
            : t.isObject3D === !0 && (o = this.Versioning.MatrixWorldNeedsUpdate));
        let l = this.BindingType.Direct;
        if (r !== void 0) {
          if (s === 'morphTargetInfluences') {
            if (!t.geometry) {
              Ft('PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.', this);
              return;
            }
            if (!t.geometry.morphAttributes) {
              Ft(
                'PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.',
                this,
              );
              return;
            }
            t.morphTargetDictionary[r] !== void 0 && (r = t.morphTargetDictionary[r]);
          }
          ((l = this.BindingType.ArrayElement), (this.resolvedProperty = a), (this.propertyIndex = r));
        } else
          a.fromArray !== void 0 && a.toArray !== void 0
            ? ((l = this.BindingType.HasFromToArray), (this.resolvedProperty = a))
            : Array.isArray(a)
              ? ((l = this.BindingType.EntireArray), (this.resolvedProperty = a))
              : (this.propertyName = s);
        ((this.getValue = this.GetterByBindingType[l]), (this.setValue = this.SetterByBindingTypeAndVersioning[l][o]));
      }
      unbind() {
        ((this.node = null), (this.getValue = this._getValue_unbound), (this.setValue = this._setValue_unbound));
      }
    };
  fe.Composite = Rl;
  fe.prototype.BindingType = { Direct: 0, EntireArray: 1, ArrayElement: 2, HasFromToArray: 3 };
  fe.prototype.Versioning = { None: 0, NeedsUpdate: 1, MatrixWorldNeedsUpdate: 2 };
  fe.prototype.GetterByBindingType = [
    fe.prototype._getValue_direct,
    fe.prototype._getValue_array,
    fe.prototype._getValue_arrayElement,
    fe.prototype._getValue_toArray,
  ];
  fe.prototype.SetterByBindingTypeAndVersioning = [
    [
      fe.prototype._setValue_direct,
      fe.prototype._setValue_direct_setNeedsUpdate,
      fe.prototype._setValue_direct_setMatrixWorldNeedsUpdate,
    ],
    [
      fe.prototype._setValue_array,
      fe.prototype._setValue_array_setNeedsUpdate,
      fe.prototype._setValue_array_setMatrixWorldNeedsUpdate,
    ],
    [
      fe.prototype._setValue_arrayElement,
      fe.prototype._setValue_arrayElement_setNeedsUpdate,
      fe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate,
    ],
    [
      fe.prototype._setValue_fromArray,
      fe.prototype._setValue_fromArray_setNeedsUpdate,
      fe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate,
    ],
  ];
  var z0 = new Float32Array(1);
  var gi = class extends rr {
    constructor(t, e, n = 1) {
      (super(t, e), (this.isInstancedInterleavedBuffer = !0), (this.meshPerAttribute = n));
    }
    copy(t) {
      return (super.copy(t), (this.meshPerAttribute = t.meshPerAttribute), this);
    }
    clone(t) {
      let e = super.clone(t);
      return ((e.meshPerAttribute = this.meshPerAttribute), e);
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return ((e.isInstancedInterleavedBuffer = !0), (e.meshPerAttribute = this.meshPerAttribute), e);
    }
  };
  var mc = class mc {
    constructor(t, e, n, s) {
      ((this.elements = [1, 0, 0, 1]), t !== void 0 && this.set(t, e, n, s));
    }
    identity() {
      return (this.set(1, 0, 0, 1), this);
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 4; n++) this.elements[n] = t[n + e];
      return this;
    }
    set(t, e, n, s) {
      let r = this.elements;
      return ((r[0] = t), (r[2] = e), (r[1] = n), (r[3] = s), this);
    }
  };
  mc.prototype.isMatrix2 = !0;
  var Cl = mc;
  var fh = new L(),
    ma = new L(),
    hs = new L(),
    us = new L(),
    Ml = new L(),
    zd = new L(),
    Gd = new L(),
    yr = class {
      constructor(t = new L(), e = new L()) {
        ((this.start = t), (this.end = e));
      }
      set(t, e) {
        return (this.start.copy(t), this.end.copy(e), this);
      }
      copy(t) {
        return (this.start.copy(t.start), this.end.copy(t.end), this);
      }
      getCenter(t) {
        return t.addVectors(this.start, this.end).multiplyScalar(0.5);
      }
      delta(t) {
        return t.subVectors(this.end, this.start);
      }
      distanceSq() {
        return this.start.distanceToSquared(this.end);
      }
      distance() {
        return this.start.distanceTo(this.end);
      }
      at(t, e) {
        return this.delta(e).multiplyScalar(t).add(this.start);
      }
      closestPointToPointParameter(t, e) {
        (fh.subVectors(t, this.start), ma.subVectors(this.end, this.start));
        let n = ma.dot(ma);
        if (n === 0) return 0;
        let r = ma.dot(fh) / n;
        return (e && (r = Vt(r, 0, 1)), r);
      }
      closestPointToPoint(t, e, n) {
        let s = this.closestPointToPointParameter(t, e);
        return this.delta(n).multiplyScalar(s).add(this.start);
      }
      distanceSqToLine3(t, e = zd, n = Gd) {
        let s = 10000000000000001e-32,
          r,
          a,
          o = this.start,
          l = t.start,
          c = this.end,
          h = t.end;
        (hs.subVectors(c, o), us.subVectors(h, l), Ml.subVectors(o, l));
        let f = hs.dot(hs),
          u = us.dot(us),
          m = us.dot(Ml);
        if (f <= s && u <= s) return (e.copy(o), n.copy(l), e.distanceToSquared(n));
        if (f <= s) ((r = 0), (a = m / u), (a = Vt(a, 0, 1)));
        else {
          let _ = hs.dot(Ml);
          if (u <= s) ((a = 0), (r = Vt(-_ / f, 0, 1)));
          else {
            let y = hs.dot(us),
              p = f * u - y * y;
            (p !== 0 ? (r = Vt((y * m - _ * u) / p, 0, 1)) : (r = 0),
              (a = (y * r + m) / u),
              a < 0 ? ((a = 0), (r = Vt(-_ / f, 0, 1))) : a > 1 && ((a = 1), (r = Vt((y - _) / f, 0, 1))));
          }
        }
        return (e.copy(o).addScaledVector(hs, r), n.copy(l).addScaledVector(us, a), e.distanceToSquared(n));
      }
      applyMatrix4(t) {
        return (this.start.applyMatrix4(t), this.end.applyMatrix4(t), this);
      }
      equals(t) {
        return t.start.equals(this.start) && t.end.equals(this.end);
      }
      clone() {
        return new this.constructor().copy(this);
      }
    };
  function hc(i, t, e, n) {
    let s = kd(n);
    switch (e) {
      case Zl:
        return i * t;
      case io:
        return ((i * t) / s.components) * s.byteLength;
      case so:
        return ((i * t) / s.components) * s.byteLength;
      case vi:
        return ((i * t * 2) / s.components) * s.byteLength;
      case ro:
        return ((i * t * 2) / s.components) * s.byteLength;
      case Jl:
        return ((i * t * 3) / s.components) * s.byteLength;
      case Cn:
        return ((i * t * 4) / s.components) * s.byteLength;
      case ao:
        return ((i * t * 4) / s.components) * s.byteLength;
      case br:
      case Er:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;
      case Tr:
      case wr:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case lo:
      case ho:
        return (Math.max(i, 16) * Math.max(t, 8)) / 4;
      case oo:
      case co:
        return (Math.max(i, 8) * Math.max(t, 8)) / 2;
      case uo:
      case fo:
      case mo:
      case go:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;
      case po:
      case Ar:
      case _o:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case xo:
        return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case vo:
        return Math.floor((i + 4) / 5) * Math.floor((t + 3) / 4) * 16;
      case yo:
        return Math.floor((i + 4) / 5) * Math.floor((t + 4) / 5) * 16;
      case So:
        return Math.floor((i + 5) / 6) * Math.floor((t + 4) / 5) * 16;
      case Mo:
        return Math.floor((i + 5) / 6) * Math.floor((t + 5) / 6) * 16;
      case bo:
        return Math.floor((i + 7) / 8) * Math.floor((t + 4) / 5) * 16;
      case Eo:
        return Math.floor((i + 7) / 8) * Math.floor((t + 5) / 6) * 16;
      case To:
        return Math.floor((i + 7) / 8) * Math.floor((t + 7) / 8) * 16;
      case wo:
        return Math.floor((i + 9) / 10) * Math.floor((t + 4) / 5) * 16;
      case Ao:
        return Math.floor((i + 9) / 10) * Math.floor((t + 5) / 6) * 16;
      case Ro:
        return Math.floor((i + 9) / 10) * Math.floor((t + 7) / 8) * 16;
      case Co:
        return Math.floor((i + 9) / 10) * Math.floor((t + 9) / 10) * 16;
      case Po:
        return Math.floor((i + 11) / 12) * Math.floor((t + 9) / 10) * 16;
      case Io:
        return Math.floor((i + 11) / 12) * Math.floor((t + 11) / 12) * 16;
      case Lo:
      case Do:
      case No:
        return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
      case Uo:
      case Fo:
        return Math.ceil(i / 4) * Math.ceil(t / 4) * 8;
      case Rr:
      case Oo:
        return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${e} format.`);
  }
  function kd(i) {
    switch (i) {
      case gn:
      case Wl:
        return { byteLength: 1, components: 1 };
      case Cs:
      case Xl:
      case Rn:
        return { byteLength: 2, components: 1 };
      case eo:
      case no:
        return { byteLength: 2, components: 4 };
      case An:
      case to:
      case Sn:
        return { byteLength: 4, components: 1 };
      case ql:
      case Yl:
        return { byteLength: 4, components: 3 };
    }
    throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`);
  }
  typeof __THREE_DEVTOOLS__ != 'undefined' &&
    __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('register', { detail: { revision: '187' } }));
  typeof window != 'undefined' &&
    (window.__THREE__ ? Dt('WARNING: Multiple instances of Three.js being imported.') : (window.__THREE__ = '187'));
  function Su() {
    let i = null,
      t = !1,
      e = null,
      n = null;
    function s(r, a) {
      ((n = i.requestAnimationFrame(s)), e(r, a));
    }
    return {
      start: function () {
        t !== !0 && e !== null && i !== null && ((n = i.requestAnimationFrame(s)), (t = !0));
      },
      stop: function () {
        (i !== null && i.cancelAnimationFrame(n), (t = !1));
      },
      setAnimationLoop: function (r) {
        e = r;
      },
      setContext: function (r) {
        i = r;
      },
    };
  }
  function Hd(i) {
    let t = new WeakMap();
    function e(o, l) {
      let c = o.array,
        h = o.usage,
        f = c.byteLength,
        u = i.createBuffer();
      (i.bindBuffer(l, u), i.bufferData(l, c, h), o.onUploadCallback());
      let m;
      if (c instanceof Float32Array) m = i.FLOAT;
      else if (typeof Float16Array != 'undefined' && c instanceof Float16Array) m = i.HALF_FLOAT;
      else if (c instanceof Uint16Array) o.isFloat16BufferAttribute ? (m = i.HALF_FLOAT) : (m = i.UNSIGNED_SHORT);
      else if (c instanceof Int16Array) m = i.SHORT;
      else if (c instanceof Uint32Array) m = i.UNSIGNED_INT;
      else if (c instanceof Int32Array) m = i.INT;
      else if (c instanceof Int8Array) m = i.BYTE;
      else if (c instanceof Uint8Array) m = i.UNSIGNED_BYTE;
      else if (c instanceof Uint8ClampedArray) m = i.UNSIGNED_BYTE;
      else throw new Error('THREE.WebGLAttributes: Unsupported buffer data format: ' + c);
      return { buffer: u, type: m, bytesPerElement: c.BYTES_PER_ELEMENT, version: o.version, size: f };
    }
    function n(o, l, c) {
      let h = l.array,
        f = l.updateRanges;
      if ((i.bindBuffer(c, o), f.length === 0)) i.bufferSubData(c, 0, h);
      else {
        f.sort((m, _) => m.start - _.start);
        let u = 0;
        for (let m = 1; m < f.length; m++) {
          let _ = f[u],
            y = f[m];
          y.start <= _.start + _.count + 1
            ? (_.count = Math.max(_.count, y.start + y.count - _.start))
            : (++u, (f[u] = y));
        }
        f.length = u + 1;
        for (let m = 0, _ = f.length; m < _; m++) {
          let y = f[m];
          i.bufferSubData(c, y.start * h.BYTES_PER_ELEMENT, h, y.start, y.count);
        }
        l.clearUpdateRanges();
      }
      l.onUploadCallback();
    }
    function s(o) {
      return (o.isInterleavedBufferAttribute && (o = o.data), t.get(o));
    }
    function r(o) {
      o.isInterleavedBufferAttribute && (o = o.data);
      let l = t.get(o);
      l && (i.deleteBuffer(l.buffer), t.delete(o));
    }
    function a(o, l) {
      if ((o.isInterleavedBufferAttribute && (o = o.data), o.isGLBufferAttribute)) {
        let h = t.get(o);
        (!h || h.version < o.version) &&
          t.set(o, { buffer: o.buffer, type: o.type, bytesPerElement: o.elementSize, version: o.version });
        return;
      }
      let c = t.get(o);
      if (c === void 0) t.set(o, e(o, l));
      else if (c.version < o.version) {
        if (c.size !== o.array.byteLength)
          throw new Error(
            "THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.",
          );
        (n(c.buffer, o, l), (c.version = o.version));
      }
    }
    return { get: s, remove: r, update: a };
  }
  var Wd = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,
    Xd = `#ifdef USE_ALPHAHASH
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
#endif`,
    qd = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,
    Yd = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,
    Zd = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,
    Jd = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,
    $d = `#ifdef USE_AOMAP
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
#endif`,
    Kd = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,
    Qd = `#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,
    jd = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,
    tf = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,
    ef = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,
    nf = `float G_BlinnPhong_Implicit( ) {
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
} // validated`,
    sf = `#ifdef USE_IRIDESCENCE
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
#endif`,
    rf = `#ifdef USE_BUMPMAP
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
#endif`,
    af = `#if NUM_CLIPPING_PLANES > 0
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
#endif`,
    of = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,
    lf = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,
    cf = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,
    hf = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,
    uf = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,
    df = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,
    ff = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,
    pf = `#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,
    mf = `vec3 transformedNormal = objectNormal;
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
#endif`,
    gf = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,
    _f = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,
    xf = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,
    vf = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,
    yf = 'gl_FragColor = linearToOutputTexel( gl_FragColor );',
    Sf = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,
    Mf = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,
    bf = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,
    Ef = `#ifdef USE_ENVMAP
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
#endif`,
    Tf = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,
    wf = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,
    Af = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,
    Rf = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`,
    Cf = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,
    Pf = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,
    If = `#ifdef USE_GRADIENTMAP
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
}`,
    Lf = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,
    Df = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,
    Nf = `varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,
    Uf = `uniform bool receiveShadow;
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
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
#endif
#include <lightprobes_pars_fragment>`,
    Ff = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,
    Of = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,
    Bf = `varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,
    zf = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,
    Gf = `varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,
    kf = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,
    Vf = `uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,
    Hf = `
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,
    Wf = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,
    Xf = `#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,
    qf = `#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,
    Yf = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,
    Zf = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,
    Jf = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,
    $f = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,
    Kf = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,
    Qf = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`,
    jf = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,
    tp = `#if defined( USE_POINTS_UV )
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
#endif`,
    ep = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,
    np = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,
    ip = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,
    sp = `#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,
    rp = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,
    ap = `#ifdef USE_MORPHTARGETS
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
#endif`,
    op = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,
    lp = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,
    cp = `#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,
    hp = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,
    up = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,
    dp = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,
    fp = `#ifdef USE_NORMALMAP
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
#endif`,
    pp = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,
    mp = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,
    gp = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,
    _p = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,
    xp = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,
    vp = `vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,
    yp = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,
    Sp = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,
    Mp = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,
    bp = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,
    Ep = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,
    Tp = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,
    wp = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,
    Ap = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,
    Rp = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,
    Cp = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,
    Pp = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,
    Ip = `#ifdef USE_SKINNING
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
#endif`,
    Lp = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,
    Dp = `#ifdef USE_SKINNING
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
#endif`,
    Np = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,
    Up = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,
    Fp = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,
    Op = `#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,
    Bp = `#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,
    zp = `#ifdef USE_TRANSMISSION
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
#endif`,
    Gp = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,
    kp = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,
    Vp = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,
    Hp = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,
    Wp = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,
    Xp = `uniform sampler2D t2D;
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
}`,
    qp = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,
    Yp = `uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    Zp = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,
    Jp = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    $p = `#include <common>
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
}`,
    Kp = `#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,
    Qp = `#define DISTANCE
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
}`,
    jp = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,
    tm = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,
    em = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    nm = `uniform float scale;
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
}`,
    im = `uniform vec3 diffuse;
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
}`,
    sm = `#include <common>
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
}`,
    rm = `uniform vec3 diffuse;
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
}`,
    am = `#define LAMBERT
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
}`,
    om = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,
    lm = `#define MATCAP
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
}`,
    cm = `#define MATCAP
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
}`,
    hm = `#define NORMAL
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
}`,
    um = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,
    dm = `#define PHONG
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
}`,
    fm = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,
    pm = `#define STANDARD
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
}`,
    mm = `#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,
    gm = `#define TOON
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
}`,
    _m = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,
    xm = `uniform float size;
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
}`,
    vm = `uniform vec3 diffuse;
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
}`,
    ym = `#include <common>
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
}`,
    Sm = `uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,
    Mm = `uniform float rotation;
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
}`,
    bm = `uniform vec3 diffuse;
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
}`,
    Wt = {
      alphahash_fragment: Wd,
      alphahash_pars_fragment: Xd,
      alphamap_fragment: qd,
      alphamap_pars_fragment: Yd,
      alphatest_fragment: Zd,
      alphatest_pars_fragment: Jd,
      aomap_fragment: $d,
      aomap_pars_fragment: Kd,
      batching_pars_vertex: Qd,
      batching_vertex: jd,
      begin_vertex: tf,
      beginnormal_vertex: ef,
      bsdfs: nf,
      iridescence_fragment: sf,
      bumpmap_pars_fragment: rf,
      clipping_planes_fragment: af,
      clipping_planes_pars_fragment: of,
      clipping_planes_pars_vertex: lf,
      clipping_planes_vertex: cf,
      color_fragment: hf,
      color_pars_fragment: uf,
      color_pars_vertex: df,
      color_vertex: ff,
      common: pf,
      defaultnormal_vertex: mf,
      displacementmap_pars_vertex: gf,
      displacementmap_vertex: _f,
      emissivemap_fragment: xf,
      emissivemap_pars_fragment: vf,
      colorspace_fragment: yf,
      colorspace_pars_fragment: Sf,
      envmap_fragment: Mf,
      envmap_common_pars_fragment: bf,
      envmap_pars_fragment: Ef,
      envmap_pars_vertex: Tf,
      envmap_physical_pars_fragment: Ff,
      envmap_vertex: wf,
      fog_vertex: Af,
      fog_pars_vertex: Rf,
      fog_fragment: Cf,
      fog_pars_fragment: Pf,
      gradientmap_pars_fragment: If,
      lightmap_pars_fragment: Lf,
      lights_lambert_fragment: Df,
      lights_lambert_pars_fragment: Nf,
      lights_pars_begin: Uf,
      lights_toon_fragment: Of,
      lights_toon_pars_fragment: Bf,
      lights_phong_fragment: zf,
      lights_phong_pars_fragment: Gf,
      lights_physical_fragment: kf,
      lights_physical_pars_fragment: Vf,
      lights_fragment_begin: Hf,
      lights_fragment_maps: Wf,
      lights_fragment_end: Xf,
      lightprobes_pars_fragment: qf,
      logdepthbuf_fragment: Yf,
      logdepthbuf_pars_fragment: Zf,
      logdepthbuf_pars_vertex: Jf,
      logdepthbuf_vertex: $f,
      map_fragment: Kf,
      map_pars_fragment: Qf,
      map_particle_fragment: jf,
      map_particle_pars_fragment: tp,
      metalnessmap_fragment: ep,
      metalnessmap_pars_fragment: np,
      morphinstance_vertex: ip,
      morphcolor_vertex: sp,
      morphnormal_vertex: rp,
      morphtarget_pars_vertex: ap,
      morphtarget_vertex: op,
      normal_fragment_begin: lp,
      normal_fragment_maps: cp,
      normal_pars_fragment: hp,
      normal_pars_vertex: up,
      normal_vertex: dp,
      normalmap_pars_fragment: fp,
      clearcoat_normal_fragment_begin: pp,
      clearcoat_normal_fragment_maps: mp,
      clearcoat_pars_fragment: gp,
      iridescence_pars_fragment: _p,
      opaque_fragment: xp,
      packing: vp,
      premultiplied_alpha_fragment: yp,
      project_vertex: Sp,
      dithering_fragment: Mp,
      dithering_pars_fragment: bp,
      roughnessmap_fragment: Ep,
      roughnessmap_pars_fragment: Tp,
      shadowmap_pars_fragment: wp,
      shadowmap_pars_vertex: Ap,
      shadowmap_vertex: Rp,
      shadowmask_pars_fragment: Cp,
      skinbase_vertex: Pp,
      skinning_pars_vertex: Ip,
      skinning_vertex: Lp,
      skinnormal_vertex: Dp,
      specularmap_fragment: Np,
      specularmap_pars_fragment: Up,
      tonemapping_fragment: Fp,
      tonemapping_pars_fragment: Op,
      transmission_fragment: Bp,
      transmission_pars_fragment: zp,
      uv_pars_fragment: Gp,
      uv_pars_vertex: kp,
      uv_vertex: Vp,
      worldpos_vertex: Hp,
      background_vert: Wp,
      background_frag: Xp,
      backgroundCube_vert: qp,
      backgroundCube_frag: Yp,
      cube_vert: Zp,
      cube_frag: Jp,
      depth_vert: $p,
      depth_frag: Kp,
      distance_vert: Qp,
      distance_frag: jp,
      equirect_vert: tm,
      equirect_frag: em,
      linedashed_vert: nm,
      linedashed_frag: im,
      meshbasic_vert: sm,
      meshbasic_frag: rm,
      meshlambert_vert: am,
      meshlambert_frag: om,
      meshmatcap_vert: lm,
      meshmatcap_frag: cm,
      meshnormal_vert: hm,
      meshnormal_frag: um,
      meshphong_vert: dm,
      meshphong_frag: fm,
      meshphysical_vert: pm,
      meshphysical_frag: mm,
      meshtoon_vert: gm,
      meshtoon_frag: _m,
      points_vert: xm,
      points_frag: vm,
      shadow_vert: ym,
      shadow_frag: Sm,
      sprite_vert: Mm,
      sprite_frag: bm,
    },
    mt = {
      common: {
        diffuse: { value: new qt(16777215) },
        opacity: { value: 1 },
        map: { value: null },
        mapTransform: { value: new Gt() },
        alphaMap: { value: null },
        alphaMapTransform: { value: new Gt() },
        alphaTest: { value: 0 },
      },
      specularmap: { specularMap: { value: null }, specularMapTransform: { value: new Gt() } },
      envmap: {
        envMap: { value: null },
        envMapRotation: { value: new Gt() },
        reflectivity: { value: 1 },
        ior: { value: 1.5 },
        refractionRatio: { value: 0.98 },
        dfgLUT: { value: null },
      },
      aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new Gt() } },
      lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new Gt() } },
      bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new Gt() }, bumpScale: { value: 1 } },
      normalmap: {
        normalMap: { value: null },
        normalMapTransform: { value: new Gt() },
        normalScale: { value: new Ht(1, 1) },
      },
      displacementmap: {
        displacementMap: { value: null },
        displacementMapTransform: { value: new Gt() },
        displacementScale: { value: 1 },
        displacementBias: { value: 0 },
      },
      emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new Gt() } },
      metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new Gt() } },
      roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new Gt() } },
      gradientmap: { gradientMap: { value: null } },
      fog: {
        fogDensity: { value: 25e-5 },
        fogNear: { value: 1 },
        fogFar: { value: 2e3 },
        fogColor: { value: new qt(16777215) },
      },
      lights: {
        ambientLightColor: { value: [] },
        lightProbe: { value: [] },
        sunLights: { value: [], properties: { direction: {}, color: {} } },
        sunLightShadows: {
          value: [],
          properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
        },
        sunShadowMatrix: { value: [] },
        sunShadowCascade: { value: [] },
        directionalLights: { value: [], properties: { direction: {}, color: {} } },
        directionalLightShadows: {
          value: [],
          properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
        },
        directionalShadowMatrix: { value: [] },
        spotLights: {
          value: [],
          properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} },
        },
        spotLightShadows: {
          value: [],
          properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
        },
        spotLightMap: { value: [] },
        spotLightMatrix: { value: [] },
        pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } },
        pointLightShadows: {
          value: [],
          properties: {
            shadowIntensity: 1,
            shadowBias: {},
            shadowNormalBias: {},
            shadowRadius: {},
            shadowMapSize: {},
            shadowCameraNear: {},
            shadowCameraFar: {},
          },
        },
        pointShadowMatrix: { value: [] },
        hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } },
        rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } },
        ltc_1: { value: null },
        ltc_2: { value: null },
        probesSH: { value: [] },
        probesMin: { value: [] },
        probesMax: { value: [] },
        probesResolution: { value: [] },
      },
      points: {
        diffuse: { value: new qt(16777215) },
        opacity: { value: 1 },
        size: { value: 1 },
        scale: { value: 1 },
        map: { value: null },
        alphaMap: { value: null },
        alphaMapTransform: { value: new Gt() },
        alphaTest: { value: 0 },
        uvTransform: { value: new Gt() },
      },
      sprite: {
        diffuse: { value: new qt(16777215) },
        opacity: { value: 1 },
        center: { value: new Ht(0.5, 0.5) },
        rotation: { value: 0 },
        map: { value: null },
        mapTransform: { value: new Gt() },
        alphaMap: { value: null },
        alphaMapTransform: { value: new Gt() },
        alphaTest: { value: 0 },
      },
    },
    en = {
      basic: {
        uniforms: He([mt.common, mt.specularmap, mt.envmap, mt.aomap, mt.lightmap, mt.fog]),
        vertexShader: Wt.meshbasic_vert,
        fragmentShader: Wt.meshbasic_frag,
      },
      lambert: {
        uniforms: He([
          mt.common,
          mt.specularmap,
          mt.envmap,
          mt.aomap,
          mt.lightmap,
          mt.emissivemap,
          mt.bumpmap,
          mt.normalmap,
          mt.displacementmap,
          mt.fog,
          mt.lights,
          { emissive: { value: new qt(0) }, envMapIntensity: { value: 1 } },
        ]),
        vertexShader: Wt.meshlambert_vert,
        fragmentShader: Wt.meshlambert_frag,
      },
      phong: {
        uniforms: He([
          mt.common,
          mt.specularmap,
          mt.envmap,
          mt.aomap,
          mt.lightmap,
          mt.emissivemap,
          mt.bumpmap,
          mt.normalmap,
          mt.displacementmap,
          mt.fog,
          mt.lights,
          {
            emissive: { value: new qt(0) },
            specular: { value: new qt(1118481) },
            shininess: { value: 30 },
            envMapIntensity: { value: 1 },
          },
        ]),
        vertexShader: Wt.meshphong_vert,
        fragmentShader: Wt.meshphong_frag,
      },
      standard: {
        uniforms: He([
          mt.common,
          mt.envmap,
          mt.aomap,
          mt.lightmap,
          mt.emissivemap,
          mt.bumpmap,
          mt.normalmap,
          mt.displacementmap,
          mt.roughnessmap,
          mt.metalnessmap,
          mt.fog,
          mt.lights,
          {
            emissive: { value: new qt(0) },
            roughness: { value: 1 },
            metalness: { value: 0 },
            envMapIntensity: { value: 1 },
          },
        ]),
        vertexShader: Wt.meshphysical_vert,
        fragmentShader: Wt.meshphysical_frag,
      },
      toon: {
        uniforms: He([
          mt.common,
          mt.aomap,
          mt.lightmap,
          mt.emissivemap,
          mt.bumpmap,
          mt.normalmap,
          mt.displacementmap,
          mt.gradientmap,
          mt.fog,
          mt.lights,
          { emissive: { value: new qt(0) } },
        ]),
        vertexShader: Wt.meshtoon_vert,
        fragmentShader: Wt.meshtoon_frag,
      },
      matcap: {
        uniforms: He([mt.common, mt.bumpmap, mt.normalmap, mt.displacementmap, mt.fog, { matcap: { value: null } }]),
        vertexShader: Wt.meshmatcap_vert,
        fragmentShader: Wt.meshmatcap_frag,
      },
      points: { uniforms: He([mt.points, mt.fog]), vertexShader: Wt.points_vert, fragmentShader: Wt.points_frag },
      dashed: {
        uniforms: He([mt.common, mt.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]),
        vertexShader: Wt.linedashed_vert,
        fragmentShader: Wt.linedashed_frag,
      },
      depth: {
        uniforms: He([mt.common, mt.displacementmap]),
        vertexShader: Wt.depth_vert,
        fragmentShader: Wt.depth_frag,
      },
      normal: {
        uniforms: He([mt.common, mt.bumpmap, mt.normalmap, mt.displacementmap, { opacity: { value: 1 } }]),
        vertexShader: Wt.meshnormal_vert,
        fragmentShader: Wt.meshnormal_frag,
      },
      sprite: { uniforms: He([mt.sprite, mt.fog]), vertexShader: Wt.sprite_vert, fragmentShader: Wt.sprite_frag },
      background: {
        uniforms: { uvTransform: { value: new Gt() }, t2D: { value: null }, backgroundIntensity: { value: 1 } },
        vertexShader: Wt.background_vert,
        fragmentShader: Wt.background_frag,
      },
      backgroundCube: {
        uniforms: {
          envMap: { value: null },
          backgroundBlurriness: { value: 0 },
          backgroundIntensity: { value: 1 },
          backgroundRotation: { value: new Gt() },
        },
        vertexShader: Wt.backgroundCube_vert,
        fragmentShader: Wt.backgroundCube_frag,
      },
      cube: {
        uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } },
        vertexShader: Wt.cube_vert,
        fragmentShader: Wt.cube_frag,
      },
      equirect: {
        uniforms: { tEquirect: { value: null } },
        vertexShader: Wt.equirect_vert,
        fragmentShader: Wt.equirect_frag,
      },
      distance: {
        uniforms: He([
          mt.common,
          mt.displacementmap,
          { referencePosition: { value: new L() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } },
        ]),
        vertexShader: Wt.distance_vert,
        fragmentShader: Wt.distance_frag,
      },
      shadow: {
        uniforms: He([mt.lights, mt.fog, { color: { value: new qt(0) }, opacity: { value: 1 } }]),
        vertexShader: Wt.shadow_vert,
        fragmentShader: Wt.shadow_frag,
      },
    };
  en.physical = {
    uniforms: He([
      en.standard.uniforms,
      {
        clearcoat: { value: 0 },
        clearcoatMap: { value: null },
        clearcoatMapTransform: { value: new Gt() },
        clearcoatNormalMap: { value: null },
        clearcoatNormalMapTransform: { value: new Gt() },
        clearcoatNormalScale: { value: new Ht(1, 1) },
        clearcoatRoughness: { value: 0 },
        clearcoatRoughnessMap: { value: null },
        clearcoatRoughnessMapTransform: { value: new Gt() },
        diffuseRoughness: { value: 0 },
        diffuseRoughnessMap: { value: null },
        diffuseRoughnessMapTransform: { value: new Gt() },
        dispersion: { value: 0 },
        retroreflectivity: { value: 0 },
        iridescence: { value: 0 },
        iridescenceMap: { value: null },
        iridescenceMapTransform: { value: new Gt() },
        iridescenceIOR: { value: 1.3 },
        iridescenceThicknessMinimum: { value: 100 },
        iridescenceThicknessMaximum: { value: 400 },
        iridescenceThicknessMap: { value: null },
        iridescenceThicknessMapTransform: { value: new Gt() },
        sheen: { value: 0 },
        sheenColor: { value: new qt(0) },
        sheenColorMap: { value: null },
        sheenColorMapTransform: { value: new Gt() },
        sheenRoughness: { value: 1 },
        sheenRoughnessMap: { value: null },
        sheenRoughnessMapTransform: { value: new Gt() },
        transmission: { value: 0 },
        transmissionMap: { value: null },
        transmissionMapTransform: { value: new Gt() },
        transmissionSamplerSize: { value: new Ht() },
        transmissionSamplerMap: { value: null },
        thickness: { value: 0 },
        thicknessMap: { value: null },
        thicknessMapTransform: { value: new Gt() },
        attenuationDistance: { value: 0 },
        attenuationColor: { value: new qt(0) },
        specularColor: { value: new qt(1, 1, 1) },
        specularColorMap: { value: null },
        specularColorMapTransform: { value: new Gt() },
        specularIntensity: { value: 1 },
        specularIntensityMap: { value: null },
        specularIntensityMapTransform: { value: new Gt() },
        anisotropyVector: { value: new Ht() },
        anisotropyMap: { value: null },
        anisotropyMapTransform: { value: new Gt() },
      },
    ]),
    vertexShader: Wt.meshphysical_vert,
    fragmentShader: Wt.meshphysical_frag,
  };
  var zo = { r: 0, b: 0, g: 0 },
    Em = new jt(),
    Mu = new Gt();
  Mu.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
  function Tm(i, t, e, n, s, r) {
    let a = new qt(0),
      o = s === !0 ? 0 : 1,
      l,
      c,
      h = null,
      f = 0,
      u = null;
    function m(M) {
      let A = M.isScene === !0 ? M.background : null;
      if (A && A.isTexture) {
        let b = M.backgroundBlurriness > 0;
        A = t.get(A, b);
      }
      return A;
    }
    function _(M) {
      let A = !1,
        b = m(M);
      b === null ? p(a, o) : b && b.isColor && (p(b, 1), (A = !0));
      let w = i.xr.getEnvironmentBlendMode();
      (w === 'additive'
        ? e.buffers.color.setClear(0, 0, 0, 1, r)
        : w === 'alpha-blend' && e.buffers.color.setClear(0, 0, 0, 0, r),
        (i.autoClear || A) &&
          (e.buffers.depth.setTest(!0),
          e.buffers.depth.setMask(!0),
          e.buffers.color.setMask(!0),
          i.clear(i.autoClearColor, i.autoClearDepth, i.autoClearStencil)));
    }
    function y(M, A) {
      let b = m(A);
      b && b.isCubeTexture
        ? (c === void 0 &&
            ((c = new Ie(
              new ui(1, 1, 1),
              new on({
                name: 'BackgroundCubeMaterial',
                uniforms: zi(en.backgroundCube.uniforms),
                vertexShader: en.backgroundCube.vertexShader,
                fragmentShader: en.backgroundCube.fragmentShader,
                side: tn,
                depthTest: !1,
                depthWrite: !1,
                fog: !1,
                allowOverride: !1,
              }),
            )),
            c.geometry.deleteAttribute('normal'),
            c.geometry.deleteAttribute('uv'),
            (c.onBeforeRender = function (w, T, g) {
              this.matrixWorld.copyPosition(g.matrixWorld);
            }),
            Object.defineProperty(c.material, 'envMap', {
              get: function () {
                return this.uniforms.envMap.value;
              },
            }),
            n.update(c)),
          (c.material.uniforms.envMap.value = b),
          (c.material.uniforms.backgroundBlurriness.value = A.backgroundBlurriness),
          (c.material.uniforms.backgroundIntensity.value = A.backgroundIntensity),
          c.material.uniforms.backgroundRotation.value
            .setFromMatrix4(Em.makeRotationFromEuler(A.backgroundRotation))
            .transpose(),
          b.isRenderTargetTexture === !1 && c.material.uniforms.backgroundRotation.value.premultiply(Mu),
          (c.material.toneMapped = $t.getTransfer(b.colorSpace) !== se),
          (h !== b || f !== b.version || u !== i.toneMapping) &&
            ((c.material.needsUpdate = !0), (h = b), (f = b.version), (u = i.toneMapping)),
          c.layers.enableAll(),
          M.unshift(c, c.geometry, c.material, 0, 0, null))
        : b &&
          b.isTexture &&
          (l === void 0 &&
            ((l = new Ie(
              new di(2, 2),
              new on({
                name: 'BackgroundMaterial',
                uniforms: zi(en.background.uniforms),
                vertexShader: en.background.vertexShader,
                fragmentShader: en.background.fragmentShader,
                side: _i,
                depthTest: !1,
                depthWrite: !1,
                fog: !1,
                allowOverride: !1,
              }),
            )),
            l.geometry.deleteAttribute('normal'),
            Object.defineProperty(l.material, 'map', {
              get: function () {
                return this.uniforms.t2D.value;
              },
            }),
            n.update(l)),
          (l.material.uniforms.t2D.value = b),
          (l.material.uniforms.backgroundIntensity.value = A.backgroundIntensity),
          (l.material.toneMapped = $t.getTransfer(b.colorSpace) !== se),
          b.matrixAutoUpdate === !0 && b.updateMatrix(),
          l.material.uniforms.uvTransform.value.copy(b.matrix),
          (h !== b || f !== b.version || u !== i.toneMapping) &&
            ((l.material.needsUpdate = !0), (h = b), (f = b.version), (u = i.toneMapping)),
          l.layers.enableAll(),
          M.unshift(l, l.geometry, l.material, 0, 0, null));
    }
    function p(M, A) {
      (M.getRGB(zo, oc(i)), e.buffers.color.setClear(zo.r, zo.g, zo.b, A, r));
    }
    function d() {
      (c !== void 0 && (c.geometry.dispose(), c.material.dispose(), (c = void 0)),
        l !== void 0 && (l.geometry.dispose(), l.material.dispose(), (l = void 0)));
    }
    return {
      getClearColor: function () {
        return a;
      },
      setClearColor: function (M, A = 1) {
        (a.set(M), (o = A), p(a, o));
      },
      getClearAlpha: function () {
        return o;
      },
      setClearAlpha: function (M) {
        ((o = M), p(a, o));
      },
      render: _,
      addToRenderList: y,
      dispose: d,
    };
  }
  function wm(i, t) {
    let e = i.getParameter(i.MAX_VERTEX_ATTRIBS),
      n = {},
      s = u(null),
      r = s,
      a = !1;
    function o(N, O, W, C, H) {
      let J = !1,
        k = f(N, C, W, O);
      (r !== k && ((r = k), c(r.object)),
        (J = m(N, C, W, H)),
        J && _(N, C, W, H),
        H !== null && t.update(H, i.ELEMENT_ARRAY_BUFFER),
        (J || a) && ((a = !1), b(N, O, W, C), H !== null && i.bindBuffer(i.ELEMENT_ARRAY_BUFFER, t.get(H).buffer)));
    }
    function l() {
      return i.createVertexArray();
    }
    function c(N) {
      return i.bindVertexArray(N);
    }
    function h(N) {
      return i.deleteVertexArray(N);
    }
    function f(N, O, W, C) {
      let H = C.wireframe === !0,
        J = n[O.id];
      J === void 0 && ((J = {}), (n[O.id] = J));
      let k = N.isInstancedMesh === !0 ? N.id : 0,
        it = J[k];
      it === void 0 && ((it = {}), (J[k] = it));
      let q = it[W.id];
      q === void 0 && ((q = {}), (it[W.id] = q));
      let j = q[H];
      return (j === void 0 && ((j = u(l())), (q[H] = j)), j);
    }
    function u(N) {
      let O = [],
        W = [],
        C = [];
      for (let H = 0; H < e; H++) ((O[H] = 0), (W[H] = 0), (C[H] = 0));
      return {
        geometry: null,
        program: null,
        wireframe: !1,
        newAttributes: O,
        enabledAttributes: W,
        attributeDivisors: C,
        object: N,
        attributes: {},
        index: null,
      };
    }
    function m(N, O, W, C) {
      let H = r.attributes,
        J = O.attributes,
        k = 0,
        it = W.getAttributes();
      for (let q in it)
        if (it[q].location >= 0) {
          let tt = H[q],
            St = J[q];
          if (
            (St === void 0 &&
              (q === 'instanceMatrix' && N.instanceMatrix && (St = N.instanceMatrix),
              q === 'instanceColor' && N.instanceColor && (St = N.instanceColor)),
            tt === void 0 || tt.attribute !== St || (St && tt.data !== St.data))
          )
            return !0;
          k++;
        }
      return r.attributesNum !== k || r.index !== C;
    }
    function _(N, O, W, C) {
      let H = {},
        J = O.attributes,
        k = 0,
        it = W.getAttributes();
      for (let q in it)
        if (it[q].location >= 0) {
          let tt = J[q];
          tt === void 0 &&
            (q === 'instanceMatrix' && N.instanceMatrix && (tt = N.instanceMatrix),
            q === 'instanceColor' && N.instanceColor && (tt = N.instanceColor));
          let St = {};
          ((St.attribute = tt), tt && tt.data && (St.data = tt.data), (H[q] = St), k++);
        }
      ((r.attributes = H), (r.attributesNum = k), (r.index = C));
    }
    function y() {
      let N = r.newAttributes;
      for (let O = 0, W = N.length; O < W; O++) N[O] = 0;
    }
    function p(N) {
      d(N, 0);
    }
    function d(N, O) {
      let W = r.newAttributes,
        C = r.enabledAttributes,
        H = r.attributeDivisors;
      ((W[N] = 1),
        C[N] === 0 && (i.enableVertexAttribArray(N), (C[N] = 1)),
        H[N] !== O && (i.vertexAttribDivisor(N, O), (H[N] = O)));
    }
    function M() {
      let N = r.newAttributes,
        O = r.enabledAttributes;
      for (let W = 0, C = O.length; W < C; W++) O[W] !== N[W] && (i.disableVertexAttribArray(W), (O[W] = 0));
    }
    function A(N, O, W, C, H, J, k) {
      k === !0 ? i.vertexAttribIPointer(N, O, W, H, J) : i.vertexAttribPointer(N, O, W, C, H, J);
    }
    function b(N, O, W, C) {
      y();
      let H = C.attributes,
        J = W.getAttributes(),
        k = O.defaultAttributeValues;
      for (let it in J) {
        let q = J[it];
        if (q.location >= 0) {
          let j = H[it];
          if (
            (j === void 0 &&
              (it === 'instanceMatrix' && N.instanceMatrix && (j = N.instanceMatrix),
              it === 'instanceColor' && N.instanceColor && (j = N.instanceColor)),
            j !== void 0)
          ) {
            let tt = j.normalized,
              St = j.itemSize,
              Bt = t.get(j);
            if (Bt === void 0) continue;
            let Q = Bt.buffer,
              xt = Bt.type,
              yt = Bt.bytesPerElement,
              Ct = xt === i.INT || xt === i.UNSIGNED_INT || j.gpuType === to;
            if (j.isInterleavedBufferAttribute) {
              let gt = j.data,
                Nt = gt.isInterleavedBuffer === !0 ? gt.stride : gt.itemSize,
                pe = j.offset;
              if (gt.isInstancedInterleavedBuffer || gt.isInstancedBufferAttribute) {
                for (let It = 0; It < q.locationSize; It++) d(q.location + It, gt.meshPerAttribute);
                N.isInstancedMesh !== !0 &&
                  C._maxInstanceCount === void 0 &&
                  (C._maxInstanceCount = gt.meshPerAttribute * gt.count);
              } else for (let It = 0; It < q.locationSize; It++) p(q.location + It);
              i.bindBuffer(i.ARRAY_BUFFER, Q);
              for (let It = 0; It < q.locationSize; It++)
                A(q.location + It, St / q.locationSize, xt, tt, Nt * yt, (pe + (St / q.locationSize) * It) * yt, Ct);
            } else {
              if (j.isInstancedBufferAttribute) {
                for (let gt = 0; gt < q.locationSize; gt++) d(q.location + gt, j.meshPerAttribute);
                N.isInstancedMesh !== !0 &&
                  C._maxInstanceCount === void 0 &&
                  (C._maxInstanceCount = j.meshPerAttribute * j.count);
              } else for (let gt = 0; gt < q.locationSize; gt++) p(q.location + gt);
              i.bindBuffer(i.ARRAY_BUFFER, Q);
              for (let gt = 0; gt < q.locationSize; gt++)
                A(q.location + gt, St / q.locationSize, xt, tt, St * yt, (St / q.locationSize) * gt * yt, Ct);
            }
          } else if (k !== void 0) {
            let tt = k[it];
            if (tt !== void 0)
              switch (tt.length) {
                case 2:
                  i.vertexAttrib2fv(q.location, tt);
                  break;
                case 3:
                  i.vertexAttrib3fv(q.location, tt);
                  break;
                case 4:
                  i.vertexAttrib4fv(q.location, tt);
                  break;
                default:
                  i.vertexAttrib1fv(q.location, tt);
              }
          }
        }
      }
      M();
    }
    function w() {
      U();
      for (let N in n) {
        let O = n[N];
        for (let W in O) {
          let C = O[W];
          for (let H in C) {
            let J = C[H];
            for (let k in J) (h(J[k].object), delete J[k]);
            delete C[H];
          }
        }
        delete n[N];
      }
    }
    function T(N) {
      if (n[N.id] === void 0) return;
      let O = n[N.id];
      for (let W in O) {
        let C = O[W];
        for (let H in C) {
          let J = C[H];
          for (let k in J) (h(J[k].object), delete J[k]);
          delete C[H];
        }
      }
      delete n[N.id];
    }
    function g(N) {
      for (let O in n) {
        let W = n[O];
        for (let C in W) {
          let H = W[C];
          if (H[N.id] === void 0) continue;
          let J = H[N.id];
          for (let k in J) (h(J[k].object), delete J[k]);
          delete H[N.id];
        }
      }
    }
    function S(N) {
      for (let O in n) {
        let W = n[O],
          C = N.isInstancedMesh === !0 ? N.id : 0,
          H = W[C];
        if (H !== void 0) {
          for (let J in H) {
            let k = H[J];
            for (let it in k) (h(k[it].object), delete k[it]);
            delete H[J];
          }
          (delete W[C], Object.keys(W).length === 0 && delete n[O]);
        }
      }
    }
    function U() {
      (I(), (a = !0), r !== s && ((r = s), c(r.object)));
    }
    function I() {
      ((s.geometry = null), (s.program = null), (s.wireframe = !1));
    }
    return {
      setup: o,
      reset: U,
      resetDefaultState: I,
      dispose: w,
      releaseStatesOfGeometry: T,
      releaseStatesOfObject: S,
      releaseStatesOfProgram: g,
      initAttributes: y,
      enableAttribute: p,
      disableUnusedAttributes: M,
    };
  }
  function Am(i, t, e) {
    let n;
    function s(l) {
      n = l;
    }
    function r(l, c) {
      (i.drawArrays(n, l, c), e.update(c, n, 1));
    }
    function a(l, c, h) {
      h !== 0 && (i.drawArraysInstanced(n, l, c, h), e.update(c, n, h));
    }
    function o(l, c, h) {
      if (h === 0) return;
      t.get('WEBGL_multi_draw').multiDrawArraysWEBGL(n, l, 0, c, 0, h);
      let u = 0;
      for (let m = 0; m < h; m++) u += c[m];
      e.update(u, n, 1);
    }
    ((this.setMode = s), (this.render = r), (this.renderInstances = a), (this.renderMultiDraw = o));
  }
  function Rm(i, t, e, n) {
    let s;
    function r() {
      if (s !== void 0) return s;
      if (t.has('EXT_texture_filter_anisotropic') === !0) {
        let g = t.get('EXT_texture_filter_anisotropic');
        s = i.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      } else s = 0;
      return s;
    }
    function a(g) {
      return !(g !== Cn && n.convert(g) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT));
    }
    function o(g) {
      let S = g === Rn && (t.has('EXT_color_buffer_half_float') || t.has('EXT_color_buffer_float'));
      return !(g !== gn && g !== Sn && !S && n.convert(g) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE));
    }
    function l(g) {
      if (g === 'highp') {
        if (
          i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.HIGH_FLOAT).precision > 0 &&
          i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision > 0
        )
          return 'highp';
        g = 'mediump';
      }
      return g === 'mediump' &&
        i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.MEDIUM_FLOAT).precision > 0 &&
        i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.MEDIUM_FLOAT).precision > 0
        ? 'mediump'
        : 'lowp';
    }
    let c = e.precision !== void 0 ? e.precision : 'highp',
      h = l(c);
    h !== c && (Dt('WebGLRenderer:', c, 'not supported, using', h, 'instead.'), (c = h));
    let f = e.reversedDepthBuffer === !0 && t.has('EXT_clip_control'),
      u = e.logarithmicDepthBuffer === !0 && f === !1;
    (e.reversedDepthBuffer === !0 &&
      f === !1 &&
      Dt(
        'WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.',
      ),
      e.logarithmicDepthBuffer === !0 &&
        f === !0 &&
        Dt('WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.'));
    let m = i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),
      _ = i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
      y = i.getParameter(i.MAX_TEXTURE_SIZE),
      p = i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),
      d = i.getParameter(i.MAX_VERTEX_ATTRIBS),
      M = i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),
      A = i.getParameter(i.MAX_VARYING_VECTORS),
      b = i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),
      w = i.getParameter(i.MAX_SAMPLES),
      T = i.getParameter(i.SAMPLES);
    return {
      isWebGL2: !0,
      getMaxAnisotropy: r,
      getMaxPrecision: l,
      textureFormatReadable: a,
      textureTypeReadable: o,
      precision: c,
      logarithmicDepthBuffer: u,
      reversedDepthBuffer: f,
      maxTextures: m,
      maxVertexTextures: _,
      maxTextureSize: y,
      maxCubemapSize: p,
      maxAttributes: d,
      maxVertexUniforms: M,
      maxVaryings: A,
      maxFragmentUniforms: b,
      maxSamples: w,
      samples: T,
    };
  }
  function Cm(i) {
    let t = this,
      e = null,
      n = 0,
      s = !1,
      r = !1,
      a = new wn(),
      o = new Gt(),
      l = { value: null, needsUpdate: !1 };
    ((this.uniform = l),
      (this.numPlanes = 0),
      (this.numIntersection = 0),
      (this.init = function (f, u) {
        let m = f.length !== 0 || u || n !== 0 || s;
        return ((s = u), (n = f.length), m);
      }),
      (this.beginShadows = function () {
        ((r = !0), h(null));
      }),
      (this.endShadows = function () {
        r = !1;
      }),
      (this.setGlobalState = function (f, u) {
        e = h(f, u, 0);
      }),
      (this.setState = function (f, u, m) {
        let _ = f.clippingPlanes,
          y = f.clipIntersection,
          p = f.clipShadows,
          d = i.get(f);
        if (!s || _ === null || _.length === 0 || (r && !p)) r ? h(null) : c();
        else {
          let M = r ? 0 : n,
            A = M * 4,
            b = d.clippingState || null;
          ((l.value = b), (b = h(_, u, A, m)));
          for (let w = 0; w !== A; ++w) b[w] = e[w];
          ((d.clippingState = b), (this.numIntersection = y ? this.numPlanes : 0), (this.numPlanes += M));
        }
      }));
    function c() {
      (l.value !== e && ((l.value = e), (l.needsUpdate = n > 0)), (t.numPlanes = n), (t.numIntersection = 0));
    }
    function h(f, u, m, _) {
      let y = f !== null ? f.length : 0,
        p = null;
      if (y !== 0) {
        if (((p = l.value), _ !== !0 || p === null)) {
          let d = m + y * 4,
            M = u.matrixWorldInverse;
          (o.getNormalMatrix(M), (p === null || p.length < d) && (p = new Float32Array(d)));
          for (let A = 0, b = m; A !== y; ++A, b += 4)
            (a.copy(f[A]).applyMatrix4(M, o), a.normal.toArray(p, b), (p[b + 3] = a.constant));
        }
        ((l.value = p), (l.needsUpdate = !0));
      }
      return ((t.numPlanes = y), (t.numIntersection = 0), p);
    }
  }
  var Lr = class extends fn {
      constructor(t = 1, e = {}) {
        (super(t, t, e), (this.isWebGLCubeRenderTarget = !0));
        let n = { width: t, height: t, depth: 1 },
          s = [n, n, n, n, n, n];
        ((this.texture = new dr(s)), this._setTextureOptions(e), (this.texture.isRenderTargetTexture = !0));
      }
      fromEquirectangularTexture(t, e) {
        ((this.texture.type = e.type),
          (this.texture.colorSpace = e.colorSpace),
          (this.texture.generateMipmaps = e.generateMipmaps),
          (this.texture.minFilter = e.minFilter),
          (this.texture.magFilter = e.magFilter));
        let n = {
            uniforms: { tEquirect: { value: null } },
            vertexShader: `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,
            fragmentShader: `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`,
          },
          s = new ui(5, 5, 5),
          r = new on({
            name: 'CubemapFromEquirect',
            uniforms: zi(n.uniforms),
            vertexShader: n.vertexShader,
            fragmentShader: n.fragmentShader,
            side: tn,
            blending: Ni,
          });
        r.uniforms.tEquirect.value = e;
        let a = new Ie(s, r),
          o = e.minFilter;
        return (
          e.minFilter === jn && (e.minFilter = $e),
          new ws(1, 10, this).update(t, a),
          (e.minFilter = o),
          a.geometry.dispose(),
          a.material.dispose(),
          this
        );
      }
      clear(t, e = !0, n = !0, s = !0) {
        let r = t.getRenderTarget();
        for (let a = 0; a < 6; a++) (t.setRenderTarget(this, a), t.clear(e, n, s));
        t.setRenderTarget(r);
      }
    },
    tu = 256,
    Pm = 3,
    Im = 20,
    bu = 256,
    Eu = 16,
    Lm = 3,
    Dm = new L(),
    Nm = new qt(),
    ko = class i {
      constructor(t) {
        ((this._renderer = t),
          (this._cubeSize = 0),
          (this._sourceTarget = null),
          (this._cubeCamera = new ws(1, 10, null)),
          (this._boxMesh = new Ie(new ui(5, 5, 5), null)),
          (this._cubemapMaterial = null),
          (this._equirectMaterial = null),
          (this._blurMaterial = null),
          (this._ggxMaterial = null),
          (this._integrationMaterial = null));
      }
      fromScene(t, e = 0, n = 0.1, s = 100, r = {}) {
        let { size: a = 256, position: o = Dm } = r,
          l = this._renderer;
        this._setSize(a);
        let c = this._allocateTarget(),
          h = this._getSourceTarget(!0);
        e > 0 && (h.texture.mipmapsAutoUpdate = !1);
        let f = l.autoClear,
          u = l.autoClearColor,
          m = l.autoClearDepth,
          _ = l.autoClearStencil,
          y = t.background;
        ((l.autoClear = !0),
          (l.autoClearColor = !0),
          (l.autoClearDepth = !0),
          (l.autoClearStencil = !0),
          y === null && (t.background = l.getClearColor(Nm)));
        let p = new ws(n, s, h);
        return (
          p.position.copy(o),
          p.update(l, t),
          (l.autoClear = f),
          (l.autoClearColor = u),
          (l.autoClearDepth = m),
          (l.autoClearStencil = _),
          (t.background = y),
          e > 0 && ((h.texture.mipmapsAutoUpdate = !0), this._blur(c, e)),
          this._applyPMREM(c),
          c
        );
      }
      fromEquirectangular(t, e = null) {
        return this._fromTexture(t, e);
      }
      fromCubemap(t, e = null) {
        return this._fromTexture(t, e);
      }
      compileCubemapShader() {
        this._cubemapMaterial === null &&
          ((this._cubemapMaterial = iu()), this._compileMaterial(this._cubemapMaterial));
      }
      compileEquirectangularShader() {
        this._equirectMaterial === null &&
          ((this._equirectMaterial = nu()), this._compileMaterial(this._equirectMaterial));
      }
      dispose() {
        (this._sourceTarget !== null && this._sourceTarget.dispose(),
          this._cubemapMaterial !== null && this._cubemapMaterial.dispose(),
          this._equirectMaterial !== null && this._equirectMaterial.dispose(),
          this._blurMaterial !== null && this._blurMaterial.dispose(),
          this._ggxMaterial !== null && this._ggxMaterial.dispose(),
          this._integrationMaterial !== null && this._integrationMaterial.dispose(),
          this._boxMesh.geometry.dispose());
      }
      static lodToRoughness(t, e) {
        return e > 0 ? 1 - Math.sqrt(1 - t / e) : 0;
      }
      _setSize(t) {
        this._cubeSize = Math.max(tu, ic(t));
      }
      _fromTexture(t, e) {
        t.mapping === Oi || t.mapping === Rs
          ? this._setSize(t.image.length === 0 ? tu : t.image[0].width || t.image[0].image.width)
          : this._setSize(t.image.width / 4);
        let n = e || this._allocateTarget();
        return (this._textureToCubemap(t), this._applyPMREM(n), n);
      }
      _allocateTarget() {
        let t = this._cubeSize,
          e = eu(t, !1, !1),
          n = Math.log2(t) - Pm;
        for (let s = 0; s <= n; s++) e.texture.mipmaps.push({ width: t >> s, height: t >> s });
        return ((e.texture.name = 'PMREM'), (e.texture.isPMREMTexture = !0), e);
      }
      _getSourceTarget(t = !1) {
        let e = this._cubeSize,
          n = this._sourceTarget;
        return (
          (n === null || n.width !== e || (t && n.depthBuffer === !1)) &&
            (n !== null && n.dispose(), (this._sourceTarget = eu(e, !0, t))),
          this._sourceTarget
        );
      }
      _compileMaterial(t) {
        ((this._boxMesh.material = t), this._renderer.compile(this._boxMesh, this._cubeCamera.children[0]));
      }
      _renderCube(t, e, n) {
        let s = this._boxMesh,
          r = this._cubeCamera;
        ((s.material = n), (r.renderTarget = t), (r.activeMipmapLevel = e));
        let a = t.width >> e;
        (t.viewport.set(0, 0, a, a), r.update(this._renderer, s), t.viewport.set(0, 0, t.width, t.height));
      }
      _textureToCubemap(t) {
        let e;
        (t.mapping === Oi || t.mapping === Rs
          ? (this._cubemapMaterial === null && (this._cubemapMaterial = iu()),
            (e = this._cubemapMaterial),
            (e.uniforms.flipEnvMap.value = t.isRenderTargetTexture === !1 ? -1 : 1))
          : (this._equirectMaterial === null && (this._equirectMaterial = nu()), (e = this._equirectMaterial)),
          (e.uniforms.envMap.value = t),
          this._renderCube(this._getSourceTarget(), 0, e));
      }
      _applyPMREM(t) {
        this._ggxMaterial === null && ((this._ggxMaterial = Um()), (this._integrationMaterial = Fm()));
        let e = this._cubeSize,
          n = t.texture.mipmaps.length - 1,
          s = this._ggxMaterial.uniforms;
        s.envMap.value = this._sourceTarget.texture;
        let r = this._integrationMaterial.uniforms;
        ((r.envMap.value = this._sourceTarget.texture), (r.sourceLod.value = Math.log2(e / Eu)));
        for (let a = 0; a <= n; a++) {
          let o = i.lodToRoughness(a, n);
          if (a > n - Lm) ((r.roughness.value = o), this._renderCube(t, a, this._integrationMaterial));
          else {
            let l = o > 0 ? Math.log2(e) + 0.5 * Math.log2(6 / (bu * Math.pow(o, 4))) + 0.5 : 0;
            ((s.roughness.value = o), (s.lodBias.value = l), this._renderCube(t, a, this._ggxMaterial));
          }
        }
      }
      _blur(t, e) {
        this._blurMaterial === null && (this._blurMaterial = Om());
        let n = this._blurMaterial,
          s = n.uniforms,
          r = this._sourceTarget;
        ((s.sigma.value = Math.min(e, Math.PI) / Math.SQRT2),
          (s.envMap.value = r.texture),
          this._renderCube(t, 0, n),
          (s.envMap.value = t.texture),
          this._renderCube(r, 0, n));
      }
    };
  function eu(i, t, e) {
    return new Lr(i, { minFilter: jn, generateMipmaps: t, type: Rn, colorSpace: Js, depthBuffer: e });
  }
  function Dr(i, t, e) {
    return new on({
      name: i,
      uniforms: t,
      vertexShader: Wt.cube_vert,
      fragmentShader: e,
      side: tn,
      blending: Ni,
      depthTest: !1,
      depthWrite: !1,
    });
  }
  function Um() {
    return Dr(
      'PMREMGGXConvolution',
      { envMap: { value: null }, roughness: { value: 0 }, lodBias: { value: 0 } },
      `

		#define GGX_SAMPLES ${bu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`,
    );
  }
  function Fm() {
    return Dr(
      'PMREMGGXIntegration',
      { envMap: { value: null }, roughness: { value: 0 }, sourceLod: { value: 0 }, sourceSize: { value: Eu } },
      `

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`,
    );
  }
  function Om() {
    return Dr(
      'PMREMSphericalGaussianBlur',
      { envMap: { value: null }, sigma: { value: 0 } },
      `

		#define SAMPLES ${Im}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`,
    );
  }
  function nu() {
    return Dr(
      'PMREMEquirectangularToCubemap',
      { envMap: { value: null } },
      `

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`,
    );
  }
  function iu() {
    return Dr(
      'PMREMCubemapToCubemap',
      { envMap: { value: null }, flipEnvMap: { value: -1 } },
      `

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`,
    );
  }
  function Bm(i) {
    let t = new WeakMap(),
      e = new WeakMap(),
      n = null;
    function s(u, m = !1) {
      return u == null ? null : m ? a(u) : r(u);
    }
    function r(u) {
      if (u && u.isTexture) {
        let m = u.mapping;
        if (m === Ka || m === Qa)
          if (t.has(u)) {
            let _ = t.get(u).texture;
            return o(_, u.mapping);
          } else {
            let _ = u.image;
            if (_ && _.height > 0) {
              let y = new Lr(_.height);
              return (
                y.fromEquirectangularTexture(i, u),
                t.set(u, y),
                u.addEventListener('dispose', c),
                o(y.texture, u.mapping)
              );
            } else return null;
          }
      }
      return u;
    }
    function a(u) {
      if (u && u.isTexture && u.isPMREMTexture !== !0) {
        let m = u.mapping,
          _ = m === Ka || m === Qa,
          y = m === Oi || m === Rs;
        if (_ || y) {
          let p = e.get(u),
            d = p !== void 0 ? p.texture.pmremVersion : 0;
          if (u.isRenderTargetTexture && u.pmremVersion !== d)
            return (
              n === null && (n = new ko(i)),
              (p = _ ? n.fromEquirectangular(u, p) : n.fromCubemap(u, p)),
              (p.texture.pmremVersion = u.pmremVersion),
              e.set(u, p),
              p.texture
            );
          if (p !== void 0) return p.texture;
          {
            let M = u.image;
            return (_ && M && M.height > 0) || (y && M && l(M))
              ? (n === null && (n = new ko(i)),
                (p = _ ? n.fromEquirectangular(u) : n.fromCubemap(u)),
                (p.texture.pmremVersion = u.pmremVersion),
                e.set(u, p),
                u.addEventListener('dispose', h),
                p.texture)
              : null;
          }
        }
      }
      return u;
    }
    function o(u, m) {
      return (m === Ka ? (u.mapping = Oi) : m === Qa && (u.mapping = Rs), u);
    }
    function l(u) {
      let m = 0,
        _ = 6;
      for (let y = 0; y < _; y++) u[y] !== void 0 && m++;
      return m === _;
    }
    function c(u) {
      let m = u.target;
      m.removeEventListener('dispose', c);
      let _ = t.get(m);
      _ !== void 0 && (t.delete(m), _.dispose());
    }
    function h(u) {
      let m = u.target;
      m.removeEventListener('dispose', h);
      let _ = e.get(m);
      _ !== void 0 && (e.delete(m), _.dispose());
    }
    function f() {
      ((t = new WeakMap()), (e = new WeakMap()), n !== null && (n.dispose(), (n = null)));
    }
    return { get: s, dispose: f };
  }
  function zm(i) {
    let t = {};
    function e(n) {
      if (t[n] !== void 0) return t[n];
      let s = i.getExtension(n);
      return ((t[n] = s), s);
    }
    return {
      has: function (n) {
        return e(n) !== null;
      },
      init: function () {
        (e('EXT_color_buffer_float'),
          e('WEBGL_clip_cull_distance'),
          e('OES_texture_float_linear'),
          e('EXT_color_buffer_half_float'),
          e('WEBGL_multisampled_render_to_texture'),
          e('WEBGL_render_shared_exponent'));
      },
      get: function (n) {
        let s = e(n);
        return (s === null && qs('WebGLRenderer: ' + n + ' extension not supported.'), s);
      },
    };
  }
  function Gm(i, t, e, n) {
    let s = {},
      r = new WeakMap(),
      a = new FinalizationRegistry((_) => delete s[_]);
    function o(_) {
      l(_.target);
    }
    function l(_) {
      _.index !== null && t.remove(_.index);
      for (let p in _.attributes) t.remove(_.attributes[p]);
      (_.removeEventListener('dispose', o), delete s[_.id], a.unregister(_));
      let y = r.get(_);
      (y && (t.remove(y), r.delete(_)),
        n.releaseStatesOfGeometry(_),
        _.isInstancedBufferGeometry === !0 && delete _._maxInstanceCount,
        e.memory.geometries--);
    }
    function c(_, y) {
      return (
        s[y.id] !== void 0 ||
          (y.addEventListener('dispose', o), (s[y.id] = new WeakRef(y)), a.register(y, y.id, y), e.memory.geometries++),
        y
      );
    }
    function h(_) {
      let y = _.attributes;
      for (let p in y) t.update(y[p], i.ARRAY_BUFFER);
    }
    function f(_) {
      let y = _.index,
        p = _.attributes.position,
        d = 0;
      if (p === void 0) return;
      let M = y !== null ? y.array.length : p.array.length / 3 - 1,
        A = p.count >= 65535 ? sr : ir,
        b = new A(Math.ceil(M / 3) * 6, 1),
        w = b.array;
      if (y !== null) {
        let g = y.array;
        d = y.version;
        for (let S = 0, U = 0; S < M; S += 3) {
          let I = g[S + 0],
            N = g[S + 1],
            O = g[S + 2];
          ((w[U++] = I), (w[U++] = N), (w[U++] = N), (w[U++] = O), (w[U++] = O), (w[U++] = I));
        }
      } else {
        d = p.version;
        for (let g = 0, S = 0; g < M; g += 3) {
          let U = g + 0,
            I = g + 1,
            N = g + 2;
          ((w[S++] = U), (w[S++] = I), (w[S++] = I), (w[S++] = N), (w[S++] = N), (w[S++] = U));
        }
      }
      b.version = d;
      let T = r.get(_);
      (T && t.remove(T), r.set(_, b));
    }
    function u(_) {
      let y = r.get(_);
      if (y) {
        let p = _.index;
        p !== null && y.version < p.version && f(_);
      } else f(_);
      return r.get(_);
    }
    function m() {
      for (let _ in s) {
        let y = s[_].deref();
        y !== void 0 && l(y);
      }
    }
    return { get: c, update: h, getWireframeAttribute: u, dispose: m };
  }
  function km(i, t, e) {
    let n;
    function s(f) {
      n = f;
    }
    let r, a;
    function o(f) {
      ((r = f.type), (a = f.bytesPerElement));
    }
    function l(f, u) {
      (i.drawElements(n, u, r, f * a), e.update(u, n, 1));
    }
    function c(f, u, m) {
      m !== 0 && (i.drawElementsInstanced(n, u, r, f * a, m), e.update(u, n, m));
    }
    function h(f, u, m) {
      if (m === 0) return;
      t.get('WEBGL_multi_draw').multiDrawElementsWEBGL(n, u, 0, r, f, 0, m);
      let y = 0;
      for (let p = 0; p < m; p++) y += u[p];
      e.update(y, n, 1);
    }
    ((this.setMode = s),
      (this.setIndex = o),
      (this.render = l),
      (this.renderInstances = c),
      (this.renderMultiDraw = h));
  }
  function Vm(i) {
    let t = { geometries: 0, textures: 0 },
      e = { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 };
    function n(r, a, o) {
      switch ((e.calls++, a)) {
        case i.TRIANGLES:
          e.triangles += o * (r / 3);
          break;
        case i.LINES:
          e.lines += o * (r / 2);
          break;
        case i.LINE_STRIP:
          e.lines += o * (r - 1);
          break;
        case i.LINE_LOOP:
          e.lines += o * r;
          break;
        case i.POINTS:
          e.points += o * r;
          break;
        default:
          Ft('WebGLInfo: Unknown draw mode:', a);
          break;
      }
    }
    function s() {
      ((e.calls = 0), (e.triangles = 0), (e.points = 0), (e.lines = 0));
    }
    return { memory: t, render: e, programs: null, autoReset: !0, reset: s, update: n };
  }
  function Hm(i, t, e) {
    let n = new WeakMap(),
      s = new Kt();
    function r(a, o, l) {
      let c = a.morphTargetInfluences,
        h = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color,
        f = h !== void 0 ? h.length : 0,
        u = n.get(o);
      if (u === void 0 || u.count !== f) {
        let U = function () {
          (g.dispose(), n.delete(o), o.removeEventListener('dispose', U));
        };
        u !== void 0 && u.texture.dispose();
        let m = o.morphAttributes.position !== void 0,
          _ = o.morphAttributes.normal !== void 0,
          y = o.morphAttributes.color !== void 0,
          p = o.morphAttributes.position || [],
          d = o.morphAttributes.normal || [],
          M = o.morphAttributes.color || [],
          A = 0;
        (m === !0 && (A = 1), _ === !0 && (A = 2), y === !0 && (A = 3));
        let b = o.attributes.position.count * A,
          w = 1;
        b > t.maxTextureSize && ((w = Math.ceil(b / t.maxTextureSize)), (b = t.maxTextureSize));
        let T = new Float32Array(b * w * 4 * f),
          g = new tr(T, b, w, f);
        ((g.type = Sn), (g.needsUpdate = !0));
        let S = A * 4;
        for (let I = 0; I < f; I++) {
          let N = p[I],
            O = d[I],
            W = M[I],
            C = b * w * 4 * I;
          for (let H = 0; H < N.count; H++) {
            let J = H * S;
            (m === !0 &&
              (s.fromBufferAttribute(N, H),
              (T[C + J + 0] = s.x),
              (T[C + J + 1] = s.y),
              (T[C + J + 2] = s.z),
              (T[C + J + 3] = 0)),
              _ === !0 &&
                (s.fromBufferAttribute(O, H),
                (T[C + J + 4] = s.x),
                (T[C + J + 5] = s.y),
                (T[C + J + 6] = s.z),
                (T[C + J + 7] = 0)),
              y === !0 &&
                (s.fromBufferAttribute(W, H),
                (T[C + J + 8] = s.x),
                (T[C + J + 9] = s.y),
                (T[C + J + 10] = s.z),
                (T[C + J + 11] = W.itemSize === 4 ? s.w : 1)));
          }
        }
        ((u = { count: f, texture: g, size: new Ht(b, w) }), n.set(o, u), o.addEventListener('dispose', U));
      }
      if (a.isInstancedMesh === !0 && a.morphTexture !== null)
        l.getUniforms().setValue(i, 'morphTexture', a.morphTexture, e);
      else {
        let m = 0;
        for (let y = 0; y < c.length; y++) m += c[y];
        let _ = o.morphTargetsRelative ? 1 : 1 - m;
        (l.getUniforms().setValue(i, 'morphTargetBaseInfluence', _),
          l.getUniforms().setValue(i, 'morphTargetInfluences', c));
      }
      (l.getUniforms().setValue(i, 'morphTargetsTexture', u.texture, e),
        l.getUniforms().setValue(i, 'morphTargetsTextureSize', u.size));
    }
    return { update: r };
  }
  function Wm(i, t, e, n, s) {
    let r = new WeakMap();
    function a(c) {
      let h = s.render.frame,
        f = c.geometry,
        u = t.get(c, f);
      if (
        (r.get(u) !== h && (t.update(u), r.set(u, h)),
        c.isInstancedMesh &&
          (c.hasEventListener('dispose', l) === !1 && c.addEventListener('dispose', l),
          r.get(c) !== h &&
            (e.update(c.instanceMatrix, i.ARRAY_BUFFER),
            c.instanceColor !== null && e.update(c.instanceColor, i.ARRAY_BUFFER),
            r.set(c, h))),
        c.isSkinnedMesh)
      ) {
        let m = c.skeleton;
        r.get(m) !== h && (m.update(), r.set(m, h));
      }
      return u;
    }
    function o() {
      r = new WeakMap();
    }
    function l(c) {
      let h = c.target;
      (h.removeEventListener('dispose', l),
        n.releaseStatesOfObject(h),
        e.remove(h.instanceMatrix),
        h.instanceColor !== null && e.remove(h.instanceColor));
    }
    return { update: a, dispose: o };
  }
  var Xm = {
    [Fl]: 'LINEAR_TONE_MAPPING',
    [Ol]: 'REINHARD_TONE_MAPPING',
    [Bl]: 'CINEON_TONE_MAPPING',
    [zl]: 'ACES_FILMIC_TONE_MAPPING',
    [kl]: 'AGX_TONE_MAPPING',
    [Vl]: 'NEUTRAL_TONE_MAPPING',
    [Gl]: 'CUSTOM_TONE_MAPPING',
  };
  function qm(i, t, e, n, s, r) {
    let a = new fn(t, e, {
        type: i,
        depthBuffer: s,
        stencilBuffer: r,
        samples: n ? 4 : 0,
        storeMultisampledDepthBuffer: !1,
        storeMultisampledStencilBuffer: !1,
        resolveDepthBuffer: !1,
        resolveStencilBuffer: !1,
      }),
      o = null,
      l = null,
      c = null,
      h = new be();
    (h.setAttribute('position', new he([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)),
      h.setAttribute('uv', new he([0, 2, 0, 0, 2, 0], 2)));
    let f = new Ua({
        uniforms: { tDiffuse: { value: null } },
        vertexShader: `
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,
        fragmentShader: `
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,
        depthTest: !1,
        depthWrite: !1,
      }),
      u = new Ie(h, f),
      m = new Za(-1, 1, 1, -1, 0, 1),
      _ = null,
      y = null,
      p = !1,
      d,
      M = null,
      A = [],
      b = !1;
    ((this.setSize = function (w, T) {
      (a.setSize(w, T), o !== null && o.setSize(w, T), l !== null && l.setSize(w, T));
      for (let g = 0; g < A.length; g++) {
        let S = A[g];
        S.setSize && S.setSize(w, T);
      }
    }),
      (this.setEffects = function (w) {
        ((A = w), (b = A.length > 0 && A[0].isRenderPass === !0));
        let T = a.width,
          g = a.height;
        A.length > 0 &&
          o === null &&
          ((o = new fn(T, g, { type: Rn, depthBuffer: !1, stencilBuffer: !1 })),
          (l = new fn(T, g, { type: Rn, depthBuffer: !1, stencilBuffer: !1 })));
        let S = s === !0 && A.some((U) => U.needsDepthTexture === !0);
        S !== (a.depthTexture !== null) &&
          (S === !0 && c === null && ((c = new Qn(T, g)), r === !0 && ((c.format = ti), (c.type = Bi))),
          a.dispose(),
          (a.depthTexture = S ? c : null),
          (a.resolveDepthBuffer = S),
          (a.storeMultisampledDepthBuffer = S));
        for (let U = 0; U < A.length; U++) {
          let I = A[U];
          (I.setSize && I.setSize(T, g), S && I.needsDepthTexture === !0 && I.setDepthTexture && I.setDepthTexture(c));
        }
      }),
      (this.begin = function (w, T) {
        if (p || (w.toneMapping === Fn && A.length === 0)) return !1;
        if (((M = T), T !== null)) {
          let g = T.width,
            S = T.height;
          (a.width !== g || a.height !== S) && this.setSize(g, S);
        }
        return (b === !1 && w.setRenderTarget(a), (d = w.toneMapping), (w.toneMapping = Fn), !0);
      }),
      (this.hasRenderPass = function () {
        return b;
      }),
      (this.end = function (w, T) {
        ((w.toneMapping = d), (p = !0));
        let g = a,
          S = o;
        for (let U = 0; U < A.length; U++) {
          let I = A[U];
          I.enabled !== !1 && (I.render(w, S, g, T), I.needsSwap !== !1 && ((g = S), (S = S === o ? l : o)));
        }
        if (_ !== w.outputColorSpace || y !== w.toneMapping) {
          ((_ = w.outputColorSpace),
            (y = w.toneMapping),
            (f.defines = {}),
            $t.getTransfer(_) === se && (f.defines.SRGB_TRANSFER = ''));
          let U = Xm[y];
          (U && (f.defines[U] = ''), (f.needsUpdate = !0));
        }
        ((f.uniforms.tDiffuse.value = g.texture), w.setRenderTarget(M), w.render(u, m), (M = null), (p = !1));
      }),
      (this.isCompositing = function () {
        return p;
      }),
      (this.dispose = function () {
        (a.dispose(), o !== null && o.dispose(), l !== null && l.dispose(), h.dispose(), f.dispose());
      }));
  }
  var Tu = new Ke(),
    wu = new Qn(1, 1),
    Au = new fr(1),
    Ru = new tr(),
    Cu = new Pa(),
    Pu = new dr(),
    su = [],
    ru = [],
    au = new Float32Array(16),
    ou = new Float32Array(9),
    lu = new Float32Array(4);
  function Is(i, t, e) {
    let n = i[0];
    if (n <= 0 || n > 0) return i;
    let s = t * e,
      r = su[s];
    if ((r === void 0 && ((r = new Float32Array(s)), (su[s] = r)), t !== 0)) {
      n.toArray(r, 0);
      for (let a = 1, o = 0; a !== t; ++a) ((o += e), i[a].toArray(r, o));
    }
    return r;
  }
  function Te(i, t) {
    if (i.length !== t.length) return !1;
    for (let e = 0, n = i.length; e < n; e++) if (i[e] !== t[e]) return !1;
    return !0;
  }
  function we(i, t) {
    for (let e = 0, n = t.length; e < n; e++) i[e] = t[e];
  }
  function Ho(i, t) {
    let e = ru[t];
    e === void 0 && ((e = new Int32Array(t)), (ru[t] = e));
    for (let n = 0; n !== t; ++n) e[n] = i.allocateTextureUnit();
    return e;
  }
  function Ym(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1f(this.addr, t), (e[0] = t));
  }
  function Zm(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y) && (i.uniform2f(this.addr, t.x, t.y), (e[0] = t.x), (e[1] = t.y));
    else {
      if (Te(e, t)) return;
      (i.uniform2fv(this.addr, t), we(e, t));
    }
  }
  function Jm(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) &&
        (i.uniform3f(this.addr, t.x, t.y, t.z), (e[0] = t.x), (e[1] = t.y), (e[2] = t.z));
    else if (t.r !== void 0)
      (e[0] !== t.r || e[1] !== t.g || e[2] !== t.b) &&
        (i.uniform3f(this.addr, t.r, t.g, t.b), (e[0] = t.r), (e[1] = t.g), (e[2] = t.b));
    else {
      if (Te(e, t)) return;
      (i.uniform3fv(this.addr, t), we(e, t));
    }
  }
  function $m(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) &&
        (i.uniform4f(this.addr, t.x, t.y, t.z, t.w), (e[0] = t.x), (e[1] = t.y), (e[2] = t.z), (e[3] = t.w));
    else {
      if (Te(e, t)) return;
      (i.uniform4fv(this.addr, t), we(e, t));
    }
  }
  function Km(i, t) {
    let e = this.cache,
      n = t.elements;
    if (n === void 0) {
      if (Te(e, t)) return;
      (i.uniformMatrix2fv(this.addr, !1, t), we(e, t));
    } else {
      if (Te(e, n)) return;
      (lu.set(n), i.uniformMatrix2fv(this.addr, !1, lu), we(e, n));
    }
  }
  function Qm(i, t) {
    let e = this.cache,
      n = t.elements;
    if (n === void 0) {
      if (Te(e, t)) return;
      (i.uniformMatrix3fv(this.addr, !1, t), we(e, t));
    } else {
      if (Te(e, n)) return;
      (ou.set(n), i.uniformMatrix3fv(this.addr, !1, ou), we(e, n));
    }
  }
  function jm(i, t) {
    let e = this.cache,
      n = t.elements;
    if (n === void 0) {
      if (Te(e, t)) return;
      (i.uniformMatrix4fv(this.addr, !1, t), we(e, t));
    } else {
      if (Te(e, n)) return;
      (au.set(n), i.uniformMatrix4fv(this.addr, !1, au), we(e, n));
    }
  }
  function tg(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1i(this.addr, t), (e[0] = t));
  }
  function eg(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y) && (i.uniform2i(this.addr, t.x, t.y), (e[0] = t.x), (e[1] = t.y));
    else {
      if (Te(e, t)) return;
      (i.uniform2iv(this.addr, t), we(e, t));
    }
  }
  function ng(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) &&
        (i.uniform3i(this.addr, t.x, t.y, t.z), (e[0] = t.x), (e[1] = t.y), (e[2] = t.z));
    else {
      if (Te(e, t)) return;
      (i.uniform3iv(this.addr, t), we(e, t));
    }
  }
  function ig(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) &&
        (i.uniform4i(this.addr, t.x, t.y, t.z, t.w), (e[0] = t.x), (e[1] = t.y), (e[2] = t.z), (e[3] = t.w));
    else {
      if (Te(e, t)) return;
      (i.uniform4iv(this.addr, t), we(e, t));
    }
  }
  function sg(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1ui(this.addr, t), (e[0] = t));
  }
  function rg(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y) && (i.uniform2ui(this.addr, t.x, t.y), (e[0] = t.x), (e[1] = t.y));
    else {
      if (Te(e, t)) return;
      (i.uniform2uiv(this.addr, t), we(e, t));
    }
  }
  function ag(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) &&
        (i.uniform3ui(this.addr, t.x, t.y, t.z), (e[0] = t.x), (e[1] = t.y), (e[2] = t.z));
    else {
      if (Te(e, t)) return;
      (i.uniform3uiv(this.addr, t), we(e, t));
    }
  }
  function og(i, t) {
    let e = this.cache;
    if (t.x !== void 0)
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) &&
        (i.uniform4ui(this.addr, t.x, t.y, t.z, t.w), (e[0] = t.x), (e[1] = t.y), (e[2] = t.z), (e[3] = t.w));
    else {
      if (Te(e, t)) return;
      (i.uniform4uiv(this.addr, t), we(e, t));
    }
  }
  function Wo(i) {
    return (i.version === 0 && ((i.compareFunction = jl), (i.needsUpdate = !0)), i);
  }
  function lg(i, t, e) {
    let n = this.cache,
      s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s));
    let r;
    (this.type === i.SAMPLER_2D_SHADOW ? (r = Wo(wu)) : (r = Tu), e.setTexture2D(t || r, s));
  }
  function cg(i, t, e) {
    let n = this.cache,
      s = e.allocateTextureUnit();
    (n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s)), e.setTexture3D(t || Cu, s));
  }
  function hg(i, t, e) {
    let n = this.cache,
      s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s));
    let r;
    (this.type === i.SAMPLER_CUBE_SHADOW ? (r = Wo(Au)) : (r = Pu), e.setTextureCube(t || r, s));
  }
  function ug(i, t, e) {
    let n = this.cache,
      s = e.allocateTextureUnit();
    (n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s)), e.setTexture2DArray(t || Ru, s));
  }
  function dg(i) {
    switch (i) {
      case 5126:
        return Ym;
      case 35664:
        return Zm;
      case 35665:
        return Jm;
      case 35666:
        return $m;
      case 35674:
        return Km;
      case 35675:
        return Qm;
      case 35676:
        return jm;
      case 5124:
      case 35670:
        return tg;
      case 35667:
      case 35671:
        return eg;
      case 35668:
      case 35672:
        return ng;
      case 35669:
      case 35673:
        return ig;
      case 5125:
        return sg;
      case 36294:
        return rg;
      case 36295:
        return ag;
      case 36296:
        return og;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return lg;
      case 35679:
      case 36299:
      case 36307:
        return cg;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return hg;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return ug;
    }
  }
  function fg(i, t) {
    i.uniform1fv(this.addr, t);
  }
  function pg(i, t) {
    let e = Is(t, this.size, 2);
    i.uniform2fv(this.addr, e);
  }
  function mg(i, t) {
    let e = Is(t, this.size, 3);
    i.uniform3fv(this.addr, e);
  }
  function gg(i, t) {
    let e = Is(t, this.size, 4);
    i.uniform4fv(this.addr, e);
  }
  function _g(i, t) {
    let e = Is(t, this.size, 4);
    i.uniformMatrix2fv(this.addr, !1, e);
  }
  function xg(i, t) {
    let e = Is(t, this.size, 9);
    i.uniformMatrix3fv(this.addr, !1, e);
  }
  function vg(i, t) {
    let e = Is(t, this.size, 16);
    i.uniformMatrix4fv(this.addr, !1, e);
  }
  function yg(i, t) {
    i.uniform1iv(this.addr, t);
  }
  function Sg(i, t) {
    i.uniform2iv(this.addr, t);
  }
  function Mg(i, t) {
    i.uniform3iv(this.addr, t);
  }
  function bg(i, t) {
    i.uniform4iv(this.addr, t);
  }
  function Eg(i, t) {
    i.uniform1uiv(this.addr, t);
  }
  function Tg(i, t) {
    i.uniform2uiv(this.addr, t);
  }
  function wg(i, t) {
    i.uniform3uiv(this.addr, t);
  }
  function Ag(i, t) {
    i.uniform4uiv(this.addr, t);
  }
  function Rg(i, t, e) {
    let n = this.cache,
      s = t.length,
      r = Ho(e, s);
    Te(n, r) || (i.uniform1iv(this.addr, r), we(n, r));
    let a;
    this.type === i.SAMPLER_2D_SHADOW ? (a = Wo(wu)) : (a = Tu);
    for (let o = 0; o !== s; ++o) e.setTexture2D(t[o] || a, r[o]);
  }
  function Cg(i, t, e) {
    let n = this.cache,
      s = t.length,
      r = Ho(e, s);
    Te(n, r) || (i.uniform1iv(this.addr, r), we(n, r));
    for (let a = 0; a !== s; ++a) e.setTexture3D(t[a] || Cu, r[a]);
  }
  function Pg(i, t, e) {
    let n = this.cache,
      s = t.length,
      r = Ho(e, s);
    Te(n, r) || (i.uniform1iv(this.addr, r), we(n, r));
    let a;
    this.type === i.SAMPLER_CUBE_SHADOW ? (a = Wo(Au)) : (a = Pu);
    for (let o = 0; o !== s; ++o) e.setTextureCube(t[o] || a, r[o]);
  }
  function Ig(i, t, e) {
    let n = this.cache,
      s = t.length,
      r = Ho(e, s);
    Te(n, r) || (i.uniform1iv(this.addr, r), we(n, r));
    for (let a = 0; a !== s; ++a) e.setTexture2DArray(t[a] || Ru, r[a]);
  }
  function Lg(i) {
    switch (i) {
      case 5126:
        return fg;
      case 35664:
        return pg;
      case 35665:
        return mg;
      case 35666:
        return gg;
      case 35674:
        return _g;
      case 35675:
        return xg;
      case 35676:
        return vg;
      case 5124:
      case 35670:
        return yg;
      case 35667:
      case 35671:
        return Sg;
      case 35668:
      case 35672:
        return Mg;
      case 35669:
      case 35673:
        return bg;
      case 5125:
        return Eg;
      case 36294:
        return Tg;
      case 36295:
        return wg;
      case 36296:
        return Ag;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return Rg;
      case 35679:
      case 36299:
      case 36307:
        return Cg;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return Pg;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return Ig;
    }
  }
  var xc = class {
      constructor(t, e, n) {
        ((this.id = t), (this.addr = n), (this.cache = []), (this.type = e.type), (this.setValue = dg(e.type)));
      }
    },
    vc = class {
      constructor(t, e, n) {
        ((this.id = t),
          (this.addr = n),
          (this.cache = []),
          (this.type = e.type),
          (this.size = e.size),
          (this.setValue = Lg(e.type)));
      }
    },
    yc = class {
      constructor(t) {
        ((this.id = t), (this.seq = []), (this.map = {}));
      }
      setValue(t, e, n) {
        let s = this.seq;
        for (let r = 0, a = s.length; r !== a; ++r) {
          let o = s[r];
          o.setValue(t, e[o.id], n);
        }
      }
    },
    gc = /(\w+)(\])?(\[|\.)?/g;
  function cu(i, t) {
    (i.seq.push(t), (i.map[t.id] = t));
  }
  function Dg(i, t, e) {
    let n = i.name,
      s = n.length;
    for (gc.lastIndex = 0; ; ) {
      let r = gc.exec(n),
        a = gc.lastIndex,
        o = r[1],
        l = r[2] === ']',
        c = r[3];
      if ((l && (o = o | 0), c === void 0 || (c === '[' && a + 2 === s))) {
        cu(e, c === void 0 ? new xc(o, i, t) : new vc(o, i, t));
        break;
      } else {
        let f = e.map[o];
        (f === void 0 && ((f = new yc(o)), cu(e, f)), (e = f));
      }
    }
  }
  var Ps = class {
    constructor(t, e) {
      ((this.seq = []), (this.map = {}));
      let n = t.getProgramParameter(e, t.ACTIVE_UNIFORMS);
      for (let a = 0; a < n; ++a) {
        let o = t.getActiveUniform(e, a),
          l = t.getUniformLocation(e, o.name);
        Dg(o, l, this);
      }
      let s = [],
        r = [];
      for (let a of this.seq)
        a.type === t.SAMPLER_2D_SHADOW || a.type === t.SAMPLER_CUBE_SHADOW || a.type === t.SAMPLER_2D_ARRAY_SHADOW
          ? s.push(a)
          : r.push(a);
      s.length > 0 && (this.seq = s.concat(r));
    }
    setValue(t, e, n, s) {
      let r = this.map[e];
      r !== void 0 && r.setValue(t, n, s);
    }
    setOptional(t, e, n) {
      let s = e[n];
      s !== void 0 && this.setValue(t, n, s);
    }
    static upload(t, e, n, s) {
      for (let r = 0, a = e.length; r !== a; ++r) {
        let o = e[r],
          l = n[o.id];
        l.needsUpdate !== !1 && o.setValue(t, l.value, s);
      }
    }
    static seqWithValue(t, e) {
      let n = [];
      for (let s = 0, r = t.length; s !== r; ++s) {
        let a = t[s];
        a.id in e && n.push(a);
      }
      return n;
    }
  };
  function hu(i, t, e) {
    let n = i.createShader(t);
    return (i.shaderSource(n, e), i.compileShader(n), n);
  }
  var Ng = 37297,
    Ug = 0;
  function Fg(i, t) {
    let e = i.split(`
`),
      n = [],
      s = Math.max(t - 6, 0),
      r = Math.min(t + 6, e.length);
    for (let a = s; a < r; a++) {
      let o = a + 1;
      n.push(`${o === t ? '>' : ' '} ${o}: ${e[a]}`);
    }
    return n.join(`
`);
  }
  var uu = new Gt();
  function Og(i) {
    $t._getMatrix(uu, $t.workingColorSpace, i);
    let t = `mat3( ${uu.elements.map((e) => e.toFixed(4))} )`;
    switch ($t.getTransfer(i)) {
      case $s:
        return [t, 'LinearTransferOETF'];
      case se:
        return [t, 'sRGBTransferOETF'];
      default:
        return (Dt('WebGLProgram: Unsupported color space: ', i), [t, 'LinearTransferOETF']);
    }
  }
  function du(i, t, e) {
    let n = i.getShaderParameter(t, i.COMPILE_STATUS),
      r = (i.getShaderInfoLog(t) || '').trim();
    if (n && r === '') return '';
    let a = /ERROR: 0:(\d+)/.exec(r);
    if (a) {
      let o = parseInt(a[1]);
      return (
        e.toUpperCase() +
        `

` +
        r +
        `

` +
        Fg(i.getShaderSource(t), o)
      );
    } else return r;
  }
  function Bg(i, t) {
    let e = Og(t);
    return [`vec4 ${i}( vec4 value ) {`, `	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`, '}'].join(`
`);
  }
  var zg = {
    [Fl]: 'Linear',
    [Ol]: 'Reinhard',
    [Bl]: 'Cineon',
    [zl]: 'ACESFilmic',
    [kl]: 'AgX',
    [Vl]: 'Neutral',
    [Gl]: 'Custom',
  };
  function Gg(i, t) {
    let e = zg[t];
    return e === void 0
      ? (Dt('WebGLProgram: Unsupported toneMapping:', t),
        'vec3 ' + i + '( vec3 color ) { return LinearToneMapping( color ); }')
      : 'vec3 ' + i + '( vec3 color ) { return ' + e + 'ToneMapping( color ); }';
  }
  var Go = new L();
  function kg() {
    $t.getLuminanceCoefficients(Go);
    let i = Go.x.toFixed(4),
      t = Go.y.toFixed(4),
      e = Go.z.toFixed(4);
    return [
      'float luminance( const in vec3 rgb ) {',
      `	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,
      '	return dot( weights, rgb );',
      '}',
    ].join(`
`);
  }
  function Vg(i) {
    return [
      i.extensionClipCullDistance ? '#extension GL_ANGLE_clip_cull_distance : require' : '',
      i.extensionMultiDraw ? '#extension GL_ANGLE_multi_draw : require' : '',
    ].filter(Ir).join(`
`);
  }
  function Hg(i) {
    let t = [];
    for (let e in i) {
      let n = i[e];
      n !== !1 && t.push('#define ' + e + ' ' + n);
    }
    return t.join(`
`);
  }
  function Wg(i, t) {
    let e = {},
      n = i.getProgramParameter(t, i.ACTIVE_ATTRIBUTES);
    for (let s = 0; s < n; s++) {
      let r = i.getActiveAttrib(t, s),
        a = r.name,
        o = 1;
      (r.type === i.FLOAT_MAT2 && (o = 2),
        r.type === i.FLOAT_MAT3 && (o = 3),
        r.type === i.FLOAT_MAT4 && (o = 4),
        (e[a] = { type: r.type, location: i.getAttribLocation(t, a), locationSize: o }));
    }
    return e;
  }
  function Ir(i) {
    return i !== '';
  }
  function fu(i, t) {
    let e = t.numSpotLightShadows + t.numSpotLightMaps - t.numSpotLightShadowsWithMaps;
    return i
      .replace(/NUM_SUN_LIGHTS/g, t.numSunLights)
      .replace(/NUM_DIR_LIGHTS/g, t.numDirLights)
      .replace(/NUM_SPOT_LIGHTS/g, t.numSpotLights)
      .replace(/NUM_SPOT_LIGHT_MAPS/g, t.numSpotLightMaps)
      .replace(/NUM_SPOT_LIGHT_COORDS/g, e)
      .replace(/NUM_RECT_AREA_LIGHTS/g, t.numRectAreaLights)
      .replace(/NUM_POINT_LIGHTS/g, t.numPointLights)
      .replace(/NUM_HEMI_LIGHTS/g, t.numHemiLights)
      .replace(/NUM_SUN_LIGHT_SHADOWS/g, t.numSunLightShadows)
      .replace(/NUM_DIR_LIGHT_SHADOWS/g, t.numDirLightShadows)
      .replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, t.numSpotLightShadowsWithMaps)
      .replace(/NUM_SPOT_LIGHT_SHADOWS/g, t.numSpotLightShadows)
      .replace(/NUM_POINT_LIGHT_SHADOWS/g, t.numPointLightShadows)
      .replace(/NUM_LIGHT_PROBE_GRIDS/g, t.numLightProbeGrids);
  }
  function pu(i, t) {
    return i
      .replace(/NUM_CLIPPING_PLANES/g, t.numClippingPlanes)
      .replace(/UNION_CLIPPING_PLANES/g, t.numClippingPlanes - t.numClipIntersection);
  }
  var Xg = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function Sc(i) {
    return i.replace(Xg, qg);
  }
  function qg(i, t) {
    let e = Wt[t];
    if (e === void 0) throw new Error('THREE.WebGLProgram: Can not resolve #include <' + t + '>');
    return Sc(e);
  }
  var Yg =
    /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function mu(i) {
    return i.replace(Yg, Zg);
  }
  function Zg(i, t, e, n) {
    let s = '';
    for (let r = parseInt(t); r < parseInt(e); r++)
      s += n.replace(/\[\s*i\s*\]/g, '[ ' + r + ' ]').replace(/UNROLLED_LOOP_INDEX/g, r);
    return s;
  }
  function gu(i) {
    let t = `precision ${i.precision} float;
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
	`;
    return (
      i.precision === 'highp'
        ? (t += `
#define HIGH_PRECISION`)
        : i.precision === 'mediump'
          ? (t += `
#define MEDIUM_PRECISION`)
          : i.precision === 'lowp' &&
            (t += `
#define LOW_PRECISION`),
      t
    );
  }
  var Jg = { [Sr]: 'SHADOWMAP_TYPE_PCF', [As]: 'SHADOWMAP_TYPE_VSM' };
  function $g(i) {
    return Jg[i.shadowMapType] || 'SHADOWMAP_TYPE_BASIC';
  }
  var Kg = { [Rs]: 'ENVMAP_MODE_REFRACTION' };
  function Qg(i) {
    return i.envMap === !1 ? 'ENVMAP_MODE_REFLECTION' : Kg[i.envMapMode] || 'ENVMAP_MODE_REFLECTION';
  }
  var jg = { [Ul]: 'ENVMAP_BLENDING_MULTIPLY', [Uh]: 'ENVMAP_BLENDING_MIX', [Fh]: 'ENVMAP_BLENDING_ADD' };
  function t0(i) {
    return i.envMap === !1 ? 'ENVMAP_BLENDING_NONE' : jg[i.combine] || 'ENVMAP_BLENDING_NONE';
  }
  function e0(i, t, e, n) {
    let s = i.getContext(),
      r = e.defines,
      a = e.vertexShader,
      o = e.fragmentShader,
      l = $g(e),
      c = e.envMapPMREM === !0 ? 'ENVMAP_TYPE_PMREM' : 'ENVMAP_TYPE_CUBE',
      h = Qg(e),
      f = t0(e),
      u = Vg(e),
      m = Hg(r),
      _ = s.createProgram(),
      y,
      p,
      d = e.glslVersion
        ? '#version ' +
          e.glslVersion +
          `
`
        : '';
    (e.isRawShaderMaterial
      ? ((y = ['#define SHADER_TYPE ' + e.shaderType, '#define SHADER_NAME ' + e.shaderName, m].filter(Ir).join(`
`)),
        y.length > 0 &&
          (y += `
`),
        (p = ['#define SHADER_TYPE ' + e.shaderType, '#define SHADER_NAME ' + e.shaderName, m].filter(Ir).join(`
`)),
        p.length > 0 &&
          (p += `
`))
      : ((y = [
          gu(e),
          '#define SHADER_TYPE ' + e.shaderType,
          '#define SHADER_NAME ' + e.shaderName,
          m,
          e.extensionClipCullDistance ? '#define USE_CLIP_DISTANCE' : '',
          e.batching ? '#define USE_BATCHING' : '',
          e.batchingColor ? '#define USE_BATCHING_COLOR' : '',
          e.instancing ? '#define USE_INSTANCING' : '',
          e.instancingColor ? '#define USE_INSTANCING_COLOR' : '',
          e.instancingMorph ? '#define USE_INSTANCING_MORPH' : '',
          e.useFog && e.fog ? '#define USE_FOG' : '',
          e.useFog && e.fogExp2 ? '#define FOG_EXP2' : '',
          e.map ? '#define USE_MAP' : '',
          e.envMap ? '#define USE_ENVMAP' : '',
          e.envMap ? '#define ' + h : '',
          e.lightMap ? '#define USE_LIGHTMAP' : '',
          e.aoMap ? '#define USE_AOMAP' : '',
          e.bumpMap ? '#define USE_BUMPMAP' : '',
          e.normalMap ? '#define USE_NORMALMAP' : '',
          e.normalMapObjectSpace ? '#define USE_NORMALMAP_OBJECTSPACE' : '',
          e.normalMapTangentSpace ? '#define USE_NORMALMAP_TANGENTSPACE' : '',
          e.displacementMap ? '#define USE_DISPLACEMENTMAP' : '',
          e.emissiveMap ? '#define USE_EMISSIVEMAP' : '',
          e.anisotropy ? '#define USE_ANISOTROPY' : '',
          e.anisotropyMap ? '#define USE_ANISOTROPYMAP' : '',
          e.clearcoatMap ? '#define USE_CLEARCOATMAP' : '',
          e.clearcoatRoughnessMap ? '#define USE_CLEARCOAT_ROUGHNESSMAP' : '',
          e.clearcoatNormalMap ? '#define USE_CLEARCOAT_NORMALMAP' : '',
          e.diffuseRoughnessMap ? '#define USE_DIFFUSE_ROUGHNESSMAP' : '',
          e.iridescenceMap ? '#define USE_IRIDESCENCEMAP' : '',
          e.iridescenceThicknessMap ? '#define USE_IRIDESCENCE_THICKNESSMAP' : '',
          e.specularMap ? '#define USE_SPECULARMAP' : '',
          e.specularColorMap ? '#define USE_SPECULAR_COLORMAP' : '',
          e.specularIntensityMap ? '#define USE_SPECULAR_INTENSITYMAP' : '',
          e.roughnessMap ? '#define USE_ROUGHNESSMAP' : '',
          e.metalnessMap ? '#define USE_METALNESSMAP' : '',
          e.alphaMap ? '#define USE_ALPHAMAP' : '',
          e.alphaHash ? '#define USE_ALPHAHASH' : '',
          e.transmission ? '#define USE_TRANSMISSION' : '',
          e.transmissionMap ? '#define USE_TRANSMISSIONMAP' : '',
          e.thicknessMap ? '#define USE_THICKNESSMAP' : '',
          e.sheenColorMap ? '#define USE_SHEEN_COLORMAP' : '',
          e.sheenRoughnessMap ? '#define USE_SHEEN_ROUGHNESSMAP' : '',
          e.mapUv ? '#define MAP_UV ' + e.mapUv : '',
          e.alphaMapUv ? '#define ALPHAMAP_UV ' + e.alphaMapUv : '',
          e.lightMapUv ? '#define LIGHTMAP_UV ' + e.lightMapUv : '',
          e.aoMapUv ? '#define AOMAP_UV ' + e.aoMapUv : '',
          e.emissiveMapUv ? '#define EMISSIVEMAP_UV ' + e.emissiveMapUv : '',
          e.bumpMapUv ? '#define BUMPMAP_UV ' + e.bumpMapUv : '',
          e.normalMapUv ? '#define NORMALMAP_UV ' + e.normalMapUv : '',
          e.displacementMapUv ? '#define DISPLACEMENTMAP_UV ' + e.displacementMapUv : '',
          e.metalnessMapUv ? '#define METALNESSMAP_UV ' + e.metalnessMapUv : '',
          e.roughnessMapUv ? '#define ROUGHNESSMAP_UV ' + e.roughnessMapUv : '',
          e.anisotropyMapUv ? '#define ANISOTROPYMAP_UV ' + e.anisotropyMapUv : '',
          e.clearcoatMapUv ? '#define CLEARCOATMAP_UV ' + e.clearcoatMapUv : '',
          e.clearcoatNormalMapUv ? '#define CLEARCOAT_NORMALMAP_UV ' + e.clearcoatNormalMapUv : '',
          e.clearcoatRoughnessMapUv ? '#define CLEARCOAT_ROUGHNESSMAP_UV ' + e.clearcoatRoughnessMapUv : '',
          e.diffuseRoughnessMapUv ? '#define DIFFUSE_ROUGHNESSMAP_UV ' + e.diffuseRoughnessMapUv : '',
          e.iridescenceMapUv ? '#define IRIDESCENCEMAP_UV ' + e.iridescenceMapUv : '',
          e.iridescenceThicknessMapUv ? '#define IRIDESCENCE_THICKNESSMAP_UV ' + e.iridescenceThicknessMapUv : '',
          e.sheenColorMapUv ? '#define SHEEN_COLORMAP_UV ' + e.sheenColorMapUv : '',
          e.sheenRoughnessMapUv ? '#define SHEEN_ROUGHNESSMAP_UV ' + e.sheenRoughnessMapUv : '',
          e.specularMapUv ? '#define SPECULARMAP_UV ' + e.specularMapUv : '',
          e.specularColorMapUv ? '#define SPECULAR_COLORMAP_UV ' + e.specularColorMapUv : '',
          e.specularIntensityMapUv ? '#define SPECULAR_INTENSITYMAP_UV ' + e.specularIntensityMapUv : '',
          e.transmissionMapUv ? '#define TRANSMISSIONMAP_UV ' + e.transmissionMapUv : '',
          e.thicknessMapUv ? '#define THICKNESSMAP_UV ' + e.thicknessMapUv : '',
          e.vertexTangents && e.flatShading === !1 ? '#define USE_TANGENT' : '',
          e.vertexNormals ? '#define HAS_NORMAL' : '',
          e.vertexColors ? '#define USE_COLOR' : '',
          e.vertexAlphas ? '#define USE_COLOR_ALPHA' : '',
          e.vertexUv1s ? '#define USE_UV1' : '',
          e.vertexUv2s ? '#define USE_UV2' : '',
          e.vertexUv3s ? '#define USE_UV3' : '',
          e.pointsUvs ? '#define USE_POINTS_UV' : '',
          e.flatShading ? '#define FLAT_SHADED' : '',
          e.skinning ? '#define USE_SKINNING' : '',
          e.morphTargets ? '#define USE_MORPHTARGETS' : '',
          e.morphNormals && e.flatShading === !1 ? '#define USE_MORPHNORMALS' : '',
          e.morphColors ? '#define USE_MORPHCOLORS' : '',
          e.morphTargetsCount > 0 ? '#define MORPHTARGETS_TEXTURE_STRIDE ' + e.morphTextureStride : '',
          e.morphTargetsCount > 0 ? '#define MORPHTARGETS_COUNT ' + e.morphTargetsCount : '',
          e.doubleSided ? '#define DOUBLE_SIDED' : '',
          e.flipSided ? '#define FLIP_SIDED' : '',
          e.shadowMapEnabled ? '#define USE_SHADOWMAP' : '',
          e.shadowMapEnabled ? '#define ' + l : '',
          e.sizeAttenuation ? '#define USE_SIZEATTENUATION' : '',
          e.numLightProbes > 0 ? '#define USE_LIGHT_PROBES' : '',
          e.logarithmicDepthBuffer ? '#define USE_LOGARITHMIC_DEPTH_BUFFER' : '',
          e.reversedDepthBuffer ? '#define USE_REVERSED_DEPTH_BUFFER' : '',
          'uniform mat4 modelMatrix;',
          'uniform mat4 modelViewMatrix;',
          'uniform mat4 projectionMatrix;',
          'uniform mat4 viewMatrix;',
          'uniform mat3 normalMatrix;',
          'uniform vec3 cameraPosition;',
          'uniform bool isOrthographic;',
          '#ifdef USE_INSTANCING',
          '	attribute mat4 instanceMatrix;',
          '#endif',
          '#ifdef USE_INSTANCING_COLOR',
          '	attribute vec3 instanceColor;',
          '#endif',
          '#ifdef USE_INSTANCING_MORPH',
          '	uniform sampler2D morphTexture;',
          '#endif',
          'attribute vec3 position;',
          'attribute vec3 normal;',
          'attribute vec2 uv;',
          '#ifdef USE_UV1',
          '	attribute vec2 uv1;',
          '#endif',
          '#ifdef USE_UV2',
          '	attribute vec2 uv2;',
          '#endif',
          '#ifdef USE_UV3',
          '	attribute vec2 uv3;',
          '#endif',
          '#ifdef USE_TANGENT',
          '	attribute vec4 tangent;',
          '#endif',
          '#if defined( USE_COLOR_ALPHA )',
          '	attribute vec4 color;',
          '#elif defined( USE_COLOR )',
          '	attribute vec3 color;',
          '#endif',
          '#ifdef USE_SKINNING',
          '	attribute vec4 skinIndex;',
          '	attribute vec4 skinWeight;',
          '#endif',
          `
`,
        ].filter(Ir).join(`
`)),
        (p = [
          gu(e),
          '#define SHADER_TYPE ' + e.shaderType,
          '#define SHADER_NAME ' + e.shaderName,
          m,
          e.useFog && e.fog ? '#define USE_FOG' : '',
          e.useFog && e.fogExp2 ? '#define FOG_EXP2' : '',
          e.alphaToCoverage ? '#define ALPHA_TO_COVERAGE' : '',
          e.map ? '#define USE_MAP' : '',
          e.matcap ? '#define USE_MATCAP' : '',
          e.envMap ? '#define USE_ENVMAP' : '',
          e.envMap ? '#define ' + c : '',
          e.envMap ? '#define ' + h : '',
          e.envMap ? '#define ' + f : '',
          e.envMapPMREM ? '#define ENVMAP_MAX_LOD ' + e.envMapMaxLod + '.0' : '',
          e.envMapPMREM ? '#define ENVMAP_SIZE ' + e.envMapSize + '.0' : '',
          e.lightMap ? '#define USE_LIGHTMAP' : '',
          e.aoMap ? '#define USE_AOMAP' : '',
          e.bumpMap ? '#define USE_BUMPMAP' : '',
          e.normalMap ? '#define USE_NORMALMAP' : '',
          e.normalMapObjectSpace ? '#define USE_NORMALMAP_OBJECTSPACE' : '',
          e.normalMapTangentSpace ? '#define USE_NORMALMAP_TANGENTSPACE' : '',
          e.packedNormalMap ? '#define USE_PACKED_NORMALMAP' : '',
          e.emissiveMap ? '#define USE_EMISSIVEMAP' : '',
          e.anisotropy ? '#define USE_ANISOTROPY' : '',
          e.anisotropyMap ? '#define USE_ANISOTROPYMAP' : '',
          e.clearcoat ? '#define USE_CLEARCOAT' : '',
          e.clearcoatMap ? '#define USE_CLEARCOATMAP' : '',
          e.clearcoatRoughnessMap ? '#define USE_CLEARCOAT_ROUGHNESSMAP' : '',
          e.clearcoatNormalMap ? '#define USE_CLEARCOAT_NORMALMAP' : '',
          e.diffuseRoughness ? '#define USE_DIFFUSE_ROUGHNESS' : '',
          e.diffuseRoughnessMap ? '#define USE_DIFFUSE_ROUGHNESSMAP' : '',
          e.dispersion ? '#define USE_DISPERSION' : '',
          e.retroreflection ? '#define USE_RETROREFLECTION' : '',
          e.iridescence ? '#define USE_IRIDESCENCE' : '',
          e.iridescenceMap ? '#define USE_IRIDESCENCEMAP' : '',
          e.iridescenceThicknessMap ? '#define USE_IRIDESCENCE_THICKNESSMAP' : '',
          e.specularMap ? '#define USE_SPECULARMAP' : '',
          e.specularColorMap ? '#define USE_SPECULAR_COLORMAP' : '',
          e.specularIntensityMap ? '#define USE_SPECULAR_INTENSITYMAP' : '',
          e.roughnessMap ? '#define USE_ROUGHNESSMAP' : '',
          e.metalnessMap ? '#define USE_METALNESSMAP' : '',
          e.alphaMap ? '#define USE_ALPHAMAP' : '',
          e.alphaTest ? '#define USE_ALPHATEST' : '',
          e.alphaHash ? '#define USE_ALPHAHASH' : '',
          e.sheen ? '#define USE_SHEEN' : '',
          e.sheenColorMap ? '#define USE_SHEEN_COLORMAP' : '',
          e.sheenRoughnessMap ? '#define USE_SHEEN_ROUGHNESSMAP' : '',
          e.transmission ? '#define USE_TRANSMISSION' : '',
          e.transmissionMap ? '#define USE_TRANSMISSIONMAP' : '',
          e.thicknessMap ? '#define USE_THICKNESSMAP' : '',
          e.vertexTangents && e.flatShading === !1 ? '#define USE_TANGENT' : '',
          e.vertexColors || e.instancingColor ? '#define USE_COLOR' : '',
          e.vertexAlphas || e.batchingColor ? '#define USE_COLOR_ALPHA' : '',
          e.vertexUv1s ? '#define USE_UV1' : '',
          e.vertexUv2s ? '#define USE_UV2' : '',
          e.vertexUv3s ? '#define USE_UV3' : '',
          e.pointsUvs ? '#define USE_POINTS_UV' : '',
          e.gradientMap ? '#define USE_GRADIENTMAP' : '',
          e.flatShading ? '#define FLAT_SHADED' : '',
          e.doubleSided ? '#define DOUBLE_SIDED' : '',
          e.flipSided ? '#define FLIP_SIDED' : '',
          e.shadowMapEnabled ? '#define USE_SHADOWMAP' : '',
          e.shadowMapEnabled ? '#define ' + l : '',
          e.premultipliedAlpha ? '#define PREMULTIPLIED_ALPHA' : '',
          e.numLightProbes > 0 ? '#define USE_LIGHT_PROBES' : '',
          e.decodeVideoTexture ? '#define DECODE_VIDEO_TEXTURE' : '',
          e.decodeVideoTextureEmissive ? '#define DECODE_VIDEO_TEXTURE_EMISSIVE' : '',
          e.logarithmicDepthBuffer ? '#define USE_LOGARITHMIC_DEPTH_BUFFER' : '',
          e.reversedDepthBuffer ? '#define USE_REVERSED_DEPTH_BUFFER' : '',
          'uniform mat4 viewMatrix;',
          'uniform vec3 cameraPosition;',
          'uniform bool isOrthographic;',
          e.toneMapping !== Fn ? '#define TONE_MAPPING' : '',
          e.toneMapping !== Fn ? Wt.tonemapping_pars_fragment : '',
          e.toneMapping !== Fn ? Gg('toneMapping', e.toneMapping) : '',
          e.dithering ? '#define DITHERING' : '',
          e.opaque ? '#define OPAQUE' : '',
          Wt.colorspace_pars_fragment,
          Bg('linearToOutputTexel', e.outputColorSpace),
          kg(),
          e.useDepthPacking ? '#define DEPTH_PACKING ' + e.depthPacking : '',
          `
`,
        ].filter(Ir).join(`
`))),
      (a = Sc(a)),
      (a = fu(a, e)),
      (a = pu(a, e)),
      (o = Sc(o)),
      (o = fu(o, e)),
      (o = pu(o, e)),
      (a = mu(a)),
      (o = mu(o)),
      e.isRawShaderMaterial !== !0 &&
        ((d = `#version 300 es
`),
        (y =
          [u, '#define attribute in', '#define varying out', '#define texture2D texture'].join(`
`) +
          `
` +
          y),
        (p =
          [
            '#define varying in',
            e.glslVersion === ec ? '' : 'layout(location = 0) out highp vec4 pc_fragColor;',
            e.glslVersion === ec ? '' : '#define gl_FragColor pc_fragColor',
            '#define gl_FragDepthEXT gl_FragDepth',
            '#define texture2D texture',
            '#define textureCube texture',
            '#define texture2DProj textureProj',
            '#define texture2DLodEXT textureLod',
            '#define texture2DProjLodEXT textureProjLod',
            '#define textureCubeLodEXT textureLod',
            '#define texture2DGradEXT textureGrad',
            '#define texture2DProjGradEXT textureProjGrad',
            '#define textureCubeGradEXT textureGrad',
          ].join(`
`) +
          `
` +
          p)));
    let M = d + y + a,
      A = d + p + o,
      b = hu(s, s.VERTEX_SHADER, M),
      w = hu(s, s.FRAGMENT_SHADER, A);
    (s.attachShader(_, b),
      s.attachShader(_, w),
      e.index0AttributeName !== void 0
        ? s.bindAttribLocation(_, 0, e.index0AttributeName)
        : e.hasPositionAttribute === !0 && s.bindAttribLocation(_, 0, 'position'),
      s.linkProgram(_));
    function T(I) {
      if (i.debug.checkShaderErrors) {
        let N = s.getProgramInfoLog(_) || '',
          O = s.getShaderInfoLog(b) || '',
          W = s.getShaderInfoLog(w) || '',
          C = N.trim(),
          H = O.trim(),
          J = W.trim(),
          k = !0,
          it = !0;
        if (s.getProgramParameter(_, s.LINK_STATUS) === !1)
          if (((k = !1), typeof i.debug.onShaderError == 'function')) i.debug.onShaderError(s, _, b, w);
          else {
            let q = du(s, b, 'vertex'),
              j = du(s, w, 'fragment');
            Ft(
              'WebGLProgram: Shader Error ' +
                s.getError() +
                ' - VALIDATE_STATUS ' +
                s.getProgramParameter(_, s.VALIDATE_STATUS) +
                `

Material Name: ` +
                I.name +
                `
Material Type: ` +
                I.type +
                `

Program Info Log: ` +
                C +
                `
` +
                q +
                `
` +
                j,
            );
          }
        else C !== '' ? Dt('WebGLProgram: Program Info Log:', C) : (H === '' || J === '') && (it = !1);
        it &&
          (I.diagnostics = {
            runnable: k,
            programLog: C,
            vertexShader: { log: H, prefix: y },
            fragmentShader: { log: J, prefix: p },
          });
      }
      (s.deleteShader(b), s.deleteShader(w), (g = new Ps(s, _)), (S = Wg(s, _)));
    }
    let g;
    this.getUniforms = function () {
      return (g === void 0 && T(this), g);
    };
    let S;
    this.getAttributes = function () {
      return (S === void 0 && T(this), S);
    };
    let U = e.rendererExtensionParallelShaderCompile === !1;
    return (
      (this.isReady = function () {
        return (U === !1 && (U = s.getProgramParameter(_, Ng)), U);
      }),
      (this.destroy = function () {
        (n.releaseStatesOfProgram(this), s.deleteProgram(_), (this.program = void 0));
      }),
      (this.type = e.shaderType),
      (this.name = e.shaderName),
      (this.id = Ug++),
      (this.cacheKey = t),
      (this.usedTimes = 1),
      (this.program = _),
      (this.vertexShader = b),
      (this.fragmentShader = w),
      this
    );
  }
  var n0 = 0,
    Mc = class {
      constructor() {
        ((this.shaderCache = new Map()), (this.materialCache = new Map()));
      }
      update(t, e, n) {
        let s = this._getShaderCacheForMaterial(t);
        return (s.has(e) === !1 && (s.add(e), e.usedTimes++), s.has(n) === !1 && (s.add(n), n.usedTimes++), this);
      }
      remove(t) {
        let e = this.materialCache.get(t);
        for (let n of e) (n.usedTimes--, n.usedTimes === 0 && this.shaderCache.delete(n.code));
        return (this.materialCache.delete(t), this);
      }
      getVertexShaderStage(t) {
        return this._getShaderStage(t.vertexShader);
      }
      getFragmentShaderStage(t) {
        return this._getShaderStage(t.fragmentShader);
      }
      dispose() {
        (this.shaderCache.clear(), this.materialCache.clear());
      }
      _getShaderCacheForMaterial(t) {
        let e = this.materialCache,
          n = e.get(t);
        return (n === void 0 && ((n = new Set()), e.set(t, n)), n);
      }
      _getShaderStage(t) {
        let e = this.shaderCache,
          n = e.get(t);
        return (n === void 0 && ((n = new bc(t)), e.set(t, n)), n);
      }
    },
    bc = class {
      constructor(t) {
        ((this.id = n0++), (this.code = t), (this.usedTimes = 0));
      }
    };
  function i0(i) {
    return i === vi || i === Ar || i === Rr;
  }
  function s0(i, t, e, n, s, r) {
    let a = new er(),
      o = new Mc(),
      l = new Set(),
      c = [],
      h = new Map(),
      f = n.logarithmicDepthBuffer,
      u = {
        MeshDepthMaterial: 'depth',
        MeshDistanceMaterial: 'distance',
        MeshNormalMaterial: 'normal',
        MeshBasicMaterial: 'basic',
        MeshLambertMaterial: 'lambert',
        MeshPhongMaterial: 'phong',
        MeshToonMaterial: 'toon',
        MeshStandardMaterial: 'physical',
        MeshPhysicalMaterial: 'physical',
        MeshMatcapMaterial: 'matcap',
        LineBasicMaterial: 'basic',
        LineDashedMaterial: 'dashed',
        PointsMaterial: 'points',
        ShadowMaterial: 'shadow',
        SpriteMaterial: 'sprite',
      };
    function m(g) {
      return (l.add(g), g === 0 ? 'uv' : `uv${g}`);
    }
    function _(g, S, U, I, N, O) {
      let W = I.fog,
        C = N.geometry,
        H = g.isMeshStandardMaterial || g.isMeshLambertMaterial || g.isMeshPhongMaterial ? I.environment : null,
        J = g.isMeshStandardMaterial || (g.isMeshLambertMaterial && !g.envMap) || (g.isMeshPhongMaterial && !g.envMap),
        k = t.get(g.envMap || H, J),
        it = u[g.type],
        q = n.precision;
      g.precision !== null &&
        ((q = n.getMaxPrecision(g.precision)),
        q !== g.precision && Dt('WebGLProgram.getParameters:', g.precision, 'not supported, using', q, 'instead.'));
      let j = C.morphAttributes.position || C.morphAttributes.normal || C.morphAttributes.color,
        tt = j !== void 0 ? j.length : 0,
        St = 0;
      (C.morphAttributes.position !== void 0 && (St = 1),
        C.morphAttributes.normal !== void 0 && (St = 2),
        C.morphAttributes.color !== void 0 && (St = 3));
      let Bt, Q, xt, yt;
      if (it) {
        let _t = en[it];
        ((Bt = _t.vertexShader), (Q = _t.fragmentShader));
      } else {
        ((Bt = g.vertexShader), (Q = g.fragmentShader));
        let _t = o.getVertexShaderStage(g),
          V = o.getFragmentShaderStage(g);
        (o.update(g, _t, V), (xt = _t.id), (yt = V.id));
      }
      let Ct = i.getRenderTarget(),
        gt = i.state.buffers.depth.getReversed(),
        Nt = N.isInstancedMesh === !0,
        pe = N.isBatchedMesh === !0,
        It = !!g.map,
        te = !!g.matcap,
        ne = !!k,
        Xt = ne && k.isPMREMTexture === !0,
        Ee = !!g.aoMap,
        _e = !!g.lightMap,
        ye = !!g.bumpMap && g.wireframe === !1,
        ue = !!g.normalMap,
        sn = !!g.displacementMap,
        le = !!g.emissiveMap,
        me = !!g.metalnessMap,
        Oe = !!g.roughnessMap,
        We = g.anisotropy > 0,
        D = g.clearcoat > 0,
        Ae = g.diffuseRoughness > 0,
        re = g.dispersion > 0,
        ae = g.retroreflectivity > 0,
        dt = g.iridescence > 0,
        ie = g.sheen > 0,
        bt = g.transmission > 0,
        Pt = We && !!g.anisotropyMap,
        E = D && !!g.clearcoatMap,
        x = D && !!g.clearcoatNormalMap,
        F = D && !!g.clearcoatRoughnessMap,
        nt = Ae && !!g.diffuseRoughnessMap,
        $ = dt && !!g.iridescenceMap,
        at = dt && !!g.iridescenceThicknessMap,
        ht = ie && !!g.sheenColorMap,
        Y = ie && !!g.sheenRoughnessMap,
        Z = !!g.specularMap,
        lt = !!g.specularColorMap,
        R = !!g.specularIntensityMap,
        K = bt && !!g.transmissionMap,
        X = bt && !!g.thicknessMap,
        ct = !!g.gradientMap,
        rt = !!g.alphaMap,
        ot = g.alphaTest > 0,
        Rt = !!g.alphaHash,
        Ot = !!g.extensions,
        st = Fn;
      g.toneMapped && (Ct === null || Ct.isXRRenderTarget === !0) && (st = i.toneMapping);
      let wt = Xt ? (k.isCompressedCubeTexture ? k.image[0].mipmaps : k.mipmaps) : null,
        zt = {
          shaderID: it,
          shaderType: g.type,
          shaderName: g.name,
          vertexShader: Bt,
          fragmentShader: Q,
          defines: g.defines,
          customVertexShaderID: xt,
          customFragmentShaderID: yt,
          isRawShaderMaterial: g.isRawShaderMaterial === !0,
          glslVersion: g.glslVersion,
          precision: q,
          batching: pe,
          batchingColor: pe && N._colorsTexture !== null,
          instancing: Nt,
          instancingColor: Nt && N.instanceColor !== null,
          instancingMorph: Nt && N.morphTexture !== null,
          outputColorSpace:
            Ct === null
              ? i.outputColorSpace
              : Ct.isXRRenderTarget === !0
                ? Ct.texture.colorSpace
                : $t.workingColorSpace,
          alphaToCoverage: !!g.alphaToCoverage,
          map: It,
          matcap: te,
          envMap: ne,
          envMapMode: ne && k.mapping,
          envMapPMREM: Xt,
          envMapMaxLod: Xt ? wt.length - 1 : null,
          envMapSize: Xt ? wt[0].width : null,
          aoMap: Ee,
          lightMap: _e,
          bumpMap: ye,
          normalMap: ue,
          displacementMap: sn,
          emissiveMap: le,
          normalMapObjectSpace: ue && g.normalMapType === zh,
          normalMapTangentSpace: ue && g.normalMapType === $l,
          packedNormalMap: ue && g.normalMapType === $l && i0(g.normalMap.format),
          metalnessMap: me,
          roughnessMap: Oe,
          anisotropy: We,
          anisotropyMap: Pt,
          clearcoat: D,
          clearcoatMap: E,
          clearcoatNormalMap: x,
          clearcoatRoughnessMap: F,
          diffuseRoughness: Ae,
          diffuseRoughnessMap: nt,
          dispersion: re,
          retroreflection: ae,
          iridescence: dt,
          iridescenceMap: $,
          iridescenceThicknessMap: at,
          sheen: ie,
          sheenColorMap: ht,
          sheenRoughnessMap: Y,
          specularMap: Z,
          specularColorMap: lt,
          specularIntensityMap: R,
          transmission: bt,
          transmissionMap: K,
          thicknessMap: X,
          gradientMap: ct,
          opaque: g.transparent === !1 && g.blending === xi && g.alphaToCoverage === !1,
          alphaMap: rt,
          alphaTest: ot,
          alphaHash: Rt,
          combine: g.combine,
          mapUv: It && m(g.map.channel),
          aoMapUv: Ee && m(g.aoMap.channel),
          lightMapUv: _e && m(g.lightMap.channel),
          bumpMapUv: ye && m(g.bumpMap.channel),
          normalMapUv: ue && m(g.normalMap.channel),
          displacementMapUv: sn && m(g.displacementMap.channel),
          emissiveMapUv: le && m(g.emissiveMap.channel),
          metalnessMapUv: me && m(g.metalnessMap.channel),
          roughnessMapUv: Oe && m(g.roughnessMap.channel),
          anisotropyMapUv: Pt && m(g.anisotropyMap.channel),
          clearcoatMapUv: E && m(g.clearcoatMap.channel),
          clearcoatNormalMapUv: x && m(g.clearcoatNormalMap.channel),
          clearcoatRoughnessMapUv: F && m(g.clearcoatRoughnessMap.channel),
          diffuseRoughnessMapUv: nt && m(g.diffuseRoughnessMap.channel),
          iridescenceMapUv: $ && m(g.iridescenceMap.channel),
          iridescenceThicknessMapUv: at && m(g.iridescenceThicknessMap.channel),
          sheenColorMapUv: ht && m(g.sheenColorMap.channel),
          sheenRoughnessMapUv: Y && m(g.sheenRoughnessMap.channel),
          specularMapUv: Z && m(g.specularMap.channel),
          specularColorMapUv: lt && m(g.specularColorMap.channel),
          specularIntensityMapUv: R && m(g.specularIntensityMap.channel),
          transmissionMapUv: K && m(g.transmissionMap.channel),
          thicknessMapUv: X && m(g.thicknessMap.channel),
          alphaMapUv: rt && m(g.alphaMap.channel),
          vertexTangents: !!C.attributes.tangent && (ue || We),
          vertexNormals: !!C.attributes.normal,
          vertexColors: g.vertexColors,
          vertexAlphas: g.vertexColors === !0 && !!C.attributes.color && C.attributes.color.itemSize === 4,
          pointsUvs: N.isPoints === !0 && !!C.attributes.uv && (It || rt),
          fog: !!W,
          useFog: g.fog === !0,
          fogExp2: !!W && W.isFogExp2,
          flatShading:
            g.wireframe === !1 &&
            (g.flatShading === !0 ||
              (C.attributes.normal === void 0 &&
                ue === !1 &&
                (g.isMeshLambertMaterial ||
                  g.isMeshPhongMaterial ||
                  g.isMeshStandardMaterial ||
                  g.isMeshPhysicalMaterial))),
          sizeAttenuation: g.sizeAttenuation === !0,
          logarithmicDepthBuffer: f,
          reversedDepthBuffer: gt,
          skinning: N.isSkinnedMesh === !0,
          hasPositionAttribute: C.attributes.position !== void 0,
          morphTargets: C.morphAttributes.position !== void 0,
          morphNormals: C.morphAttributes.normal !== void 0,
          morphColors: C.morphAttributes.color !== void 0,
          morphTargetsCount: tt,
          morphTextureStride: St,
          numSunLights: S.sun.length,
          numDirLights: S.directional.length,
          numPointLights: S.point.length,
          numSpotLights: S.spot.length,
          numSpotLightMaps: S.spotLightMap.length,
          numRectAreaLights: S.rectArea.length,
          numHemiLights: S.hemi.length,
          numSunLightShadows: S.sunShadowMap.length,
          numDirLightShadows: S.directionalShadowMap.length,
          numPointLightShadows: S.pointShadowMap.length,
          numSpotLightShadows: S.spotShadowMap.length,
          numSpotLightShadowsWithMaps: S.numSpotLightShadowsWithMaps,
          numLightProbes: S.numLightProbes,
          numLightProbeGrids: O.filter((_t) => _t.texture !== null).length,
          numClippingPlanes: r.numPlanes,
          numClipIntersection: r.numIntersection,
          dithering: g.dithering,
          shadowMapEnabled: i.shadowMap.enabled && U.length > 0,
          shadowMapType: i.shadowMap.type,
          toneMapping: st,
          decodeVideoTexture: It && g.map.isVideoTexture === !0 && $t.getTransfer(g.map.colorSpace) === se,
          decodeVideoTextureEmissive:
            le && g.emissiveMap.isVideoTexture === !0 && $t.getTransfer(g.emissiveMap.colorSpace) === se,
          premultipliedAlpha: g.premultipliedAlpha,
          doubleSided: g.side === yn,
          flipSided: g.side === tn,
          useDepthPacking: g.depthPacking >= 0,
          depthPacking: g.depthPacking || 0,
          index0AttributeName: g.index0AttributeName,
          extensionClipCullDistance: Ot && g.extensions.clipCullDistance === !0 && e.has('WEBGL_clip_cull_distance'),
          extensionMultiDraw: ((Ot && g.extensions.multiDraw === !0) || pe) && e.has('WEBGL_multi_draw'),
          rendererExtensionParallelShaderCompile: e.has('KHR_parallel_shader_compile'),
          customProgramCacheKey: g.customProgramCacheKey(),
        };
      return ((zt.vertexUv1s = l.has(1)), (zt.vertexUv2s = l.has(2)), (zt.vertexUv3s = l.has(3)), l.clear(), zt);
    }
    function y(g) {
      let S = [];
      if (
        (g.shaderID ? S.push(g.shaderID) : (S.push(g.customVertexShaderID), S.push(g.customFragmentShaderID)),
        g.defines !== void 0)
      )
        for (let U in g.defines) (S.push(U), S.push(g.defines[U]));
      return (
        g.isRawShaderMaterial === !1 && (p(S, g), d(S, g), S.push(i.outputColorSpace)),
        S.push(g.customProgramCacheKey),
        S.join()
      );
    }
    function p(g, S) {
      (g.push(S.precision),
        g.push(S.outputColorSpace),
        g.push(S.envMapMode),
        g.push(S.envMapPMREM),
        g.push(S.envMapMaxLod),
        g.push(S.envMapSize),
        g.push(S.mapUv),
        g.push(S.alphaMapUv),
        g.push(S.lightMapUv),
        g.push(S.aoMapUv),
        g.push(S.bumpMapUv),
        g.push(S.normalMapUv),
        g.push(S.displacementMapUv),
        g.push(S.emissiveMapUv),
        g.push(S.metalnessMapUv),
        g.push(S.roughnessMapUv),
        g.push(S.anisotropyMapUv),
        g.push(S.clearcoatMapUv),
        g.push(S.clearcoatNormalMapUv),
        g.push(S.clearcoatRoughnessMapUv),
        g.push(S.diffuseRoughnessMapUv),
        g.push(S.iridescenceMapUv),
        g.push(S.iridescenceThicknessMapUv),
        g.push(S.sheenColorMapUv),
        g.push(S.sheenRoughnessMapUv),
        g.push(S.specularMapUv),
        g.push(S.specularColorMapUv),
        g.push(S.specularIntensityMapUv),
        g.push(S.transmissionMapUv),
        g.push(S.thicknessMapUv),
        g.push(S.combine),
        g.push(S.fogExp2),
        g.push(S.sizeAttenuation),
        g.push(S.morphTargetsCount),
        g.push(S.numSunLights),
        g.push(S.numDirLights),
        g.push(S.numPointLights),
        g.push(S.numSpotLights),
        g.push(S.numSpotLightMaps),
        g.push(S.numHemiLights),
        g.push(S.numRectAreaLights),
        g.push(S.numSunLightShadows),
        g.push(S.numDirLightShadows),
        g.push(S.numPointLightShadows),
        g.push(S.numSpotLightShadows),
        g.push(S.numSpotLightShadowsWithMaps),
        g.push(S.numLightProbes),
        g.push(S.numLightProbeGrids),
        g.push(S.shadowMapType),
        g.push(S.toneMapping),
        g.push(S.numClippingPlanes),
        g.push(S.numClipIntersection),
        g.push(S.depthPacking));
    }
    function d(g, S) {
      (a.disableAll(),
        S.instancing && a.enable(0),
        S.instancingColor && a.enable(1),
        S.instancingMorph && a.enable(2),
        S.matcap && a.enable(3),
        S.envMap && a.enable(4),
        S.normalMapObjectSpace && a.enable(5),
        S.normalMapTangentSpace && a.enable(6),
        S.clearcoat && a.enable(7),
        S.iridescence && a.enable(8),
        S.alphaTest && a.enable(9),
        S.vertexColors && a.enable(10),
        S.vertexAlphas && a.enable(11),
        S.vertexUv1s && a.enable(12),
        S.vertexUv2s && a.enable(13),
        S.vertexUv3s && a.enable(14),
        S.vertexTangents && a.enable(15),
        S.anisotropy && a.enable(16),
        S.alphaHash && a.enable(17),
        S.batching && a.enable(18),
        S.dispersion && a.enable(19),
        S.retroreflection && a.enable(24),
        S.diffuseRoughness && a.enable(25),
        S.batchingColor && a.enable(20),
        S.gradientMap && a.enable(21),
        S.packedNormalMap && a.enable(22),
        S.vertexNormals && a.enable(23),
        g.push(a.mask),
        a.disableAll(),
        S.fog && a.enable(0),
        S.useFog && a.enable(1),
        S.flatShading && a.enable(2),
        S.logarithmicDepthBuffer && a.enable(3),
        S.reversedDepthBuffer && a.enable(4),
        S.skinning && a.enable(5),
        S.morphTargets && a.enable(6),
        S.morphNormals && a.enable(7),
        S.morphColors && a.enable(8),
        S.premultipliedAlpha && a.enable(9),
        S.shadowMapEnabled && a.enable(10),
        S.doubleSided && a.enable(11),
        S.flipSided && a.enable(12),
        S.useDepthPacking && a.enable(13),
        S.dithering && a.enable(14),
        S.transmission && a.enable(15),
        S.sheen && a.enable(16),
        S.opaque && a.enable(17),
        S.pointsUvs && a.enable(18),
        S.decodeVideoTexture && a.enable(19),
        S.decodeVideoTextureEmissive && a.enable(20),
        S.alphaToCoverage && a.enable(21),
        S.numLightProbeGrids > 0 && a.enable(22),
        S.hasPositionAttribute && a.enable(23),
        g.push(a.mask));
    }
    function M(g) {
      let S = u[g.type],
        U;
      if (S) {
        let I = en[S];
        U = Cr.clone(I.uniforms);
      } else U = g.uniforms;
      return U;
    }
    function A(g, S) {
      let U = h.get(S);
      return (U !== void 0 ? ++U.usedTimes : ((U = new e0(i, S, g, s)), c.push(U), h.set(S, U)), U);
    }
    function b(g) {
      if (--g.usedTimes === 0) {
        let S = c.indexOf(g);
        ((c[S] = c[c.length - 1]), c.pop(), h.delete(g.cacheKey), g.destroy());
      }
    }
    function w(g) {
      o.remove(g);
    }
    function T() {
      o.dispose();
    }
    return {
      getParameters: _,
      getProgramCacheKey: y,
      getUniforms: M,
      acquireProgram: A,
      releaseProgram: b,
      releaseShaderCache: w,
      programs: c,
      dispose: T,
    };
  }
  function r0() {
    let i = new WeakMap();
    function t(a) {
      return i.has(a);
    }
    function e(a) {
      let o = i.get(a);
      return (o === void 0 && ((o = {}), i.set(a, o)), o);
    }
    function n(a) {
      i.delete(a);
    }
    function s(a, o, l) {
      i.get(a)[o] = l;
    }
    function r() {
      i = new WeakMap();
    }
    return { has: t, get: e, remove: n, update: s, dispose: r };
  }
  function a0(i, t) {
    return i.groupOrder !== t.groupOrder
      ? i.groupOrder - t.groupOrder
      : i.renderOrder !== t.renderOrder
        ? i.renderOrder - t.renderOrder
        : i.material.id !== t.material.id
          ? i.material.id - t.material.id
          : i.materialVariant !== t.materialVariant
            ? i.materialVariant - t.materialVariant
            : i.z !== t.z
              ? i.z - t.z
              : i.id - t.id;
  }
  function _u(i, t) {
    return i.groupOrder !== t.groupOrder
      ? i.groupOrder - t.groupOrder
      : i.renderOrder !== t.renderOrder
        ? i.renderOrder - t.renderOrder
        : i.z !== t.z
          ? t.z - i.z
          : i.id - t.id;
  }
  function xu() {
    let i = [],
      t = 0,
      e = [],
      n = [],
      s = [];
    function r() {
      ((t = 0), (e.length = 0), (n.length = 0), (s.length = 0));
    }
    function a(u) {
      let m = 0;
      return (u.isInstancedMesh && (m += 2), u.isSkinnedMesh && (m += 1), m);
    }
    function o(u, m, _, y, p, d) {
      let M = i[t];
      return (
        M === void 0
          ? ((M = {
              id: u.id,
              object: u,
              geometry: m,
              material: _,
              materialVariant: a(u),
              groupOrder: y,
              renderOrder: u.renderOrder,
              z: p,
              group: d,
            }),
            (i[t] = M))
          : ((M.id = u.id),
            (M.object = u),
            (M.geometry = m),
            (M.material = _),
            (M.materialVariant = a(u)),
            (M.groupOrder = y),
            (M.renderOrder = u.renderOrder),
            (M.z = p),
            (M.group = d)),
        t++,
        M
      );
    }
    function l(u, m, _, y, p, d, M) {
      M.reversedDepth === !0 && (p = -p);
      let A = o(u, m, _, y, p, d);
      _.transmission > 0 ? n.push(A) : _.transparent === !0 ? s.push(A) : e.push(A);
    }
    function c(u, m, _, y, p, d) {
      let M = o(u, m, _, y, p, d);
      _.transmission > 0 ? n.unshift(M) : _.transparent === !0 ? s.unshift(M) : e.unshift(M);
    }
    function h(u, m) {
      (e.length > 1 && e.sort(u || a0), n.length > 1 && n.sort(m || _u), s.length > 1 && s.sort(m || _u));
    }
    function f() {
      for (let u = t, m = i.length; u < m; u++) {
        let _ = i[u];
        if (_.id === null) break;
        ((_.id = null), (_.object = null), (_.geometry = null), (_.material = null), (_.group = null));
      }
    }
    return { opaque: e, transmissive: n, transparent: s, init: r, push: l, unshift: c, finish: f, sort: h };
  }
  function o0() {
    let i = new WeakMap();
    function t(n, s) {
      let r = i.get(n),
        a;
      return (
        r === void 0 ? ((a = new xu()), i.set(n, [a])) : s >= r.length ? ((a = new xu()), r.push(a)) : (a = r[s]),
        a
      );
    }
    function e() {
      i = new WeakMap();
    }
    return { get: t, dispose: e };
  }
  function l0() {
    let i = {};
    return {
      get: function (t) {
        if (i[t.id] !== void 0) return i[t.id];
        let e;
        switch (t.type) {
          case 'SunLight':
          case 'DirectionalLight':
            e = { direction: new L(), color: new qt() };
            break;
          case 'SpotLight':
            e = {
              position: new L(),
              direction: new L(),
              color: new qt(),
              distance: 0,
              coneCos: 0,
              penumbraCos: 0,
              decay: 0,
            };
            break;
          case 'PointLight':
            e = { position: new L(), color: new qt(), distance: 0, decay: 0 };
            break;
          case 'HemisphereLight':
            e = { direction: new L(), skyColor: new qt(), groundColor: new qt() };
            break;
          case 'RectAreaLight':
            e = { color: new qt(), position: new L(), halfWidth: new L(), halfHeight: new L() };
            break;
        }
        return ((i[t.id] = e), e);
      },
    };
  }
  function c0() {
    let i = {};
    return {
      get: function (t) {
        if (i[t.id] !== void 0) return i[t.id];
        let e;
        switch (t.type) {
          case 'SunLight':
          case 'DirectionalLight':
            e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Ht() };
            break;
          case 'SpotLight':
            e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Ht() };
            break;
          case 'PointLight':
            e = {
              shadowIntensity: 1,
              shadowBias: 0,
              shadowNormalBias: 0,
              shadowRadius: 1,
              shadowMapSize: new Ht(),
              shadowCameraNear: 1,
              shadowCameraFar: 1e3,
            };
            break;
        }
        return ((i[t.id] = e), e);
      },
    };
  }
  var h0 = 0;
  function u0(i, t) {
    return (t.castShadow ? 2 : 0) - (i.castShadow ? 2 : 0) + (t.map ? 1 : 0) - (i.map ? 1 : 0);
  }
  function d0(i) {
    let t = new l0(),
      e = c0(),
      n = {
        version: 0,
        hash: {
          sunLength: -1,
          directionalLength: -1,
          pointLength: -1,
          spotLength: -1,
          rectAreaLength: -1,
          hemiLength: -1,
          numSunShadows: -1,
          numDirectionalShadows: -1,
          numPointShadows: -1,
          numSpotShadows: -1,
          numSpotMaps: -1,
          numLightProbes: -1,
        },
        ambient: [0, 0, 0],
        probe: [],
        sun: [],
        sunShadow: [],
        sunShadowMap: [],
        sunShadowMatrix: [],
        sunShadowCascade: [],
        directional: [],
        directionalShadow: [],
        directionalShadowMap: [],
        directionalShadowMatrix: [],
        spot: [],
        spotLightMap: [],
        spotShadow: [],
        spotShadowMap: [],
        spotLightMatrix: [],
        rectArea: [],
        rectAreaLTC1: null,
        rectAreaLTC2: null,
        point: [],
        pointShadow: [],
        pointShadowMap: [],
        pointShadowMatrix: [],
        hemi: [],
        numSpotLightShadowsWithMaps: 0,
        numLightProbes: 0,
      };
    for (let c = 0; c < 9; c++) n.probe.push(new L());
    let s = new L(),
      r = new jt(),
      a = new jt();
    function o(c) {
      let h = 0,
        f = 0,
        u = 0;
      for (let O = 0; O < 9; O++) n.probe[O].set(0, 0, 0);
      let m = 0,
        _ = 0,
        y = 0,
        p = 0,
        d = 0,
        M = 0,
        A = 0,
        b = 0,
        w = 0,
        T = 0,
        g = 0,
        S = 0,
        U = 0,
        I = 0;
      c.sort(u0);
      for (let O = 0, W = c.length; O < W; O++) {
        let C = c[O],
          H = C.color,
          J = C.intensity,
          k = C.distance,
          it = null;
        if (
          (C.shadow &&
            C.shadow.map &&
            (C.shadow.map.texture.format === vi
              ? (it = C.shadow.map.texture)
              : (it = C.shadow.map.depthTexture || C.shadow.map.texture)),
          C.isAmbientLight)
        )
          ((h += H.r * J), (f += H.g * J), (u += H.b * J));
        else if (C.isLightProbe) {
          for (let q = 0; q < 9; q++) n.probe[q].addScaledVector(C.sh.coefficients[q], J);
          I++;
        } else if (C.isSunLight) {
          let q = t.get(C);
          if ((q.color.copy(C.color).multiplyScalar(C.intensity), C.castShadow)) {
            let j = C.shadow,
              tt = e.get(C);
            ((tt.shadowIntensity = j.intensity),
              (tt.shadowBias = j.bias),
              (tt.shadowNormalBias = j.normalBias),
              (tt.shadowRadius = j.radius),
              tt.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),
              (n.sunShadow[_] = tt),
              (n.sunShadowMap[_] = it));
            let St = j.getViewportCount();
            for (let Bt = 0; Bt < St; Bt++)
              ((n.sunShadowMatrix[y + Bt] = j.getMatrix(Bt)), (n.sunShadowCascade[y + Bt] = j._cascadeData[Bt]));
            ((y += St), _++);
          }
          ((n.sun[m] = q), m++);
        } else if (C.isDirectionalLight) {
          let q = t.get(C);
          if ((q.color.copy(C.color).multiplyScalar(C.intensity), C.castShadow)) {
            let j = C.shadow,
              tt = e.get(C);
            ((tt.shadowIntensity = j.intensity),
              (tt.shadowBias = j.bias),
              (tt.shadowNormalBias = j.normalBias),
              (tt.shadowRadius = j.radius),
              (tt.shadowMapSize = j.mapSize),
              (n.directionalShadow[p] = tt),
              (n.directionalShadowMap[p] = it),
              (n.directionalShadowMatrix[p] = C.shadow.matrix),
              w++);
          }
          ((n.directional[p] = q), p++);
        } else if (C.isSpotLight) {
          let q = t.get(C);
          (q.position.setFromMatrixPosition(C.matrixWorld),
            q.color.copy(H).multiplyScalar(J),
            (q.distance = k),
            (q.coneCos = Math.cos(C.angle)),
            (q.penumbraCos = Math.cos(C.angle * (1 - C.penumbra))),
            (q.decay = C.decay),
            (n.spot[M] = q));
          let j = C.shadow;
          if (
            (C.map && ((n.spotLightMap[S] = C.map), S++, j.updateMatrices(C), C.castShadow && U++),
            (n.spotLightMatrix[M] = j.matrix),
            C.castShadow)
          ) {
            let tt = e.get(C);
            ((tt.shadowIntensity = j.intensity),
              (tt.shadowBias = j.bias),
              (tt.shadowNormalBias = j.normalBias),
              (tt.shadowRadius = j.radius),
              (tt.shadowMapSize = j.mapSize),
              (n.spotShadow[M] = tt),
              (n.spotShadowMap[M] = it),
              g++);
          }
          M++;
        } else if (C.isRectAreaLight) {
          let q = t.get(C);
          (q.color.copy(H).multiplyScalar(J),
            q.halfWidth.set(C.width * 0.5, 0, 0),
            q.halfHeight.set(0, C.height * 0.5, 0),
            (n.rectArea[A] = q),
            A++);
        } else if (C.isPointLight) {
          let q = t.get(C);
          if (
            (q.color.copy(C.color).multiplyScalar(C.intensity),
            (q.distance = C.distance),
            (q.decay = C.decay),
            C.castShadow)
          ) {
            let j = C.shadow,
              tt = e.get(C);
            ((tt.shadowIntensity = j.intensity),
              (tt.shadowBias = j.bias),
              (tt.shadowNormalBias = j.normalBias),
              (tt.shadowRadius = j.radius),
              (tt.shadowMapSize = j.mapSize),
              (tt.shadowCameraNear = j.camera.near),
              (tt.shadowCameraFar = j.camera.far),
              (n.pointShadow[d] = tt),
              (n.pointShadowMap[d] = it),
              (n.pointShadowMatrix[d] = C.shadow.matrix),
              T++);
          }
          ((n.point[d] = q), d++);
        } else if (C.isHemisphereLight) {
          let q = t.get(C);
          (q.skyColor.copy(C.color).multiplyScalar(J),
            q.groundColor.copy(C.groundColor).multiplyScalar(J),
            (n.hemi[b] = q),
            b++);
        }
      }
      (A > 0 &&
        (i.has('OES_texture_float_linear') === !0
          ? ((n.rectAreaLTC1 = mt.LTC_FLOAT_1), (n.rectAreaLTC2 = mt.LTC_FLOAT_2))
          : ((n.rectAreaLTC1 = mt.LTC_HALF_1), (n.rectAreaLTC2 = mt.LTC_HALF_2))),
        (n.ambient[0] = h),
        (n.ambient[1] = f),
        (n.ambient[2] = u));
      let N = n.hash;
      (N.sunLength !== m ||
        N.directionalLength !== p ||
        N.pointLength !== d ||
        N.spotLength !== M ||
        N.rectAreaLength !== A ||
        N.hemiLength !== b ||
        N.numSunShadows !== _ ||
        N.numDirectionalShadows !== w ||
        N.numPointShadows !== T ||
        N.numSpotShadows !== g ||
        N.numSpotMaps !== S ||
        N.numLightProbes !== I) &&
        ((n.sun.length = m),
        (n.directional.length = p),
        (n.spot.length = M),
        (n.rectArea.length = A),
        (n.point.length = d),
        (n.hemi.length = b),
        (n.sunShadow.length = _),
        (n.sunShadowMap.length = _),
        (n.sunShadowMatrix.length = y),
        (n.sunShadowCascade.length = y),
        (n.directionalShadow.length = w),
        (n.directionalShadowMap.length = w),
        (n.directionalShadowMatrix.length = w),
        (n.pointShadow.length = T),
        (n.pointShadowMap.length = T),
        (n.pointShadowMatrix.length = T),
        (n.spotShadow.length = g),
        (n.spotShadowMap.length = g),
        (n.spotLightMatrix.length = g + S - U),
        (n.spotLightMap.length = S),
        (n.numSpotLightShadowsWithMaps = U),
        (n.numLightProbes = I),
        (N.sunLength = m),
        (N.directionalLength = p),
        (N.pointLength = d),
        (N.spotLength = M),
        (N.rectAreaLength = A),
        (N.hemiLength = b),
        (N.numSunShadows = _),
        (N.numDirectionalShadows = w),
        (N.numPointShadows = T),
        (N.numSpotShadows = g),
        (N.numSpotMaps = S),
        (N.numLightProbes = I),
        (n.version = h0++));
    }
    function l(c, h) {
      let f = 0,
        u = 0,
        m = 0,
        _ = 0,
        y = 0,
        p = 0,
        d = h.matrixWorldInverse;
      for (let M = 0, A = c.length; M < A; M++) {
        let b = c[M];
        if (b.isSunLight) {
          let w = n.sun[f];
          (w.direction.setFromMatrixPosition(b.matrixWorld), w.direction.transformDirection(d), f++);
        } else if (b.isDirectionalLight) {
          let w = n.directional[u];
          (w.direction.setFromMatrixPosition(b.matrixWorld),
            s.setFromMatrixPosition(b.target.matrixWorld),
            w.direction.sub(s),
            w.direction.transformDirection(d),
            u++);
        } else if (b.isSpotLight) {
          let w = n.spot[_];
          (w.position.setFromMatrixPosition(b.matrixWorld),
            w.position.applyMatrix4(d),
            w.direction.setFromMatrixPosition(b.matrixWorld),
            s.setFromMatrixPosition(b.target.matrixWorld),
            w.direction.sub(s),
            w.direction.transformDirection(d),
            _++);
        } else if (b.isRectAreaLight) {
          let w = n.rectArea[y];
          (w.position.setFromMatrixPosition(b.matrixWorld),
            w.position.applyMatrix4(d),
            a.identity(),
            r.copy(b.matrixWorld),
            r.premultiply(d),
            a.extractRotation(r),
            w.halfWidth.set(b.width * 0.5, 0, 0),
            w.halfHeight.set(0, b.height * 0.5, 0),
            w.halfWidth.applyMatrix4(a),
            w.halfHeight.applyMatrix4(a),
            y++);
        } else if (b.isPointLight) {
          let w = n.point[m];
          (w.position.setFromMatrixPosition(b.matrixWorld), w.position.applyMatrix4(d), m++);
        } else if (b.isHemisphereLight) {
          let w = n.hemi[p];
          (w.direction.setFromMatrixPosition(b.matrixWorld), w.direction.transformDirection(d), p++);
        }
      }
    }
    return { setup: o, setupView: l, state: n };
  }
  function vu(i) {
    let t = new d0(i),
      e = [],
      n = [],
      s = [];
    function r(f) {
      ((h.camera = f), (e.length = 0), (n.length = 0), (s.length = 0));
    }
    function a(f) {
      f.isLightProbeGrid ? s.push(f) : e.push(f);
    }
    function o(f) {
      n.push(f);
    }
    function l() {
      (t.setup(e), s.sort((f, u) => f.priority - u.priority || f.id - u.id));
    }
    function c(f) {
      t.setupView(e, f);
    }
    let h = {
      lightsArray: e,
      shadowsArray: n,
      lightProbeGridArray: s,
      camera: null,
      lights: t,
      transmissionRenderTarget: {},
      textureUnits: 0,
    };
    return { init: r, state: h, setupLights: l, setupLightsView: c, pushLight: a, pushShadow: o };
  }
  function f0(i) {
    let t = new WeakMap();
    function e(s, r = 0) {
      let a = t.get(s),
        o;
      return (
        a === void 0 ? ((o = new vu(i)), t.set(s, [o])) : r >= a.length ? ((o = new vu(i)), a.push(o)) : (o = a[r]),
        o
      );
    }
    function n() {
      t = new WeakMap();
    }
    return { get: e, dispose: n };
  }
  var p0 = `void main() {
	gl_Position = vec4( position, 1.0 );
}`,
    m0 = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,
    g0 = [new L(1, 0, 0), new L(-1, 0, 0), new L(0, 1, 0), new L(0, -1, 0), new L(0, 0, 1), new L(0, 0, -1)],
    _0 = [new L(0, -1, 0), new L(0, -1, 0), new L(0, 0, 1), new L(0, 0, -1), new L(0, -1, 0), new L(0, -1, 0)],
    yu = new jt(),
    Pr = new L(),
    _c = new L();
  function x0(i, t, e) {
    let n = new Li(),
      s = new Ht(),
      r = new Ht(),
      a = new Kt(),
      o = new Fa(),
      l = new Oa(),
      c = {},
      h = e.maxTextureSize,
      f = { [_i]: tn, [tn]: _i, [yn]: yn },
      u = new on({
        defines: { VSM_SAMPLES: 8 },
        uniforms: { shadow_pass: { value: null }, resolution: { value: new Ht() }, radius: { value: 4 } },
        vertexShader: p0,
        fragmentShader: m0,
      }),
      m = u.clone();
    m.defines.HORIZONTAL_PASS = 1;
    let _ = new be();
    _.setAttribute('position', new Je(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    let y = new Ie(_, u),
      p = this;
    ((this.enabled = !1), (this.autoUpdate = !0), (this.needsUpdate = !1), (this.type = Sr));
    let d = this.type;
    this.render = function (T, g, S) {
      if (p.enabled === !1 || (p.autoUpdate === !1 && p.needsUpdate === !1) || T.length === 0) return;
      this.type === gh &&
        (Dt('WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.'), (this.type = Sr));
      let U = i.getRenderTarget(),
        I = i.getActiveCubeFace(),
        N = i.getActiveMipmapLevel(),
        O = i.state;
      (O.setBlending(Ni),
        O.buffers.depth.getReversed() === !0
          ? O.buffers.color.setClear(0, 0, 0, 0)
          : O.buffers.color.setClear(1, 1, 1, 1),
        O.buffers.depth.setTest(!0),
        O.setScissorTest(!1));
      let W = d !== this.type;
      W &&
        g.traverse(function (C) {
          C.material &&
            (Array.isArray(C.material)
              ? C.material.forEach((H) => (H.needsUpdate = !0))
              : (C.material.needsUpdate = !0));
        });
      for (let C = 0, H = T.length; C < H; C++) {
        let J = T[C],
          k = J.shadow;
        if (k === void 0) {
          Dt('WebGLShadowMap:', J, 'has no shadow.');
          continue;
        }
        if (k.autoUpdate === !1 && k.needsUpdate === !1) continue;
        s.copy(k.mapSize);
        let it = k.getFrameExtents();
        (s.multiply(it),
          r.copy(k.mapSize),
          (s.x > h || s.y > h) &&
            (s.x > h && ((r.x = Math.floor(h / it.x)), (s.x = r.x * it.x), (k.mapSize.x = r.x)),
            s.y > h && ((r.y = Math.floor(h / it.y)), (s.y = r.y * it.y), (k.mapSize.y = r.y))));
        let q = i.state.buffers.depth.getReversed();
        if (((k.camera._reversedDepth = q), k.map === null || W === !0)) {
          if (
            (k.map !== null &&
              (k.map.depthTexture !== null && (k.map.depthTexture.dispose(), (k.map.depthTexture = null)),
              k.map.dispose()),
            this.type === As)
          ) {
            if (J.isPointLight) {
              Dt(
                'WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.',
              );
              continue;
            }
            ((k.map = new fn(s.x, s.y, { format: vi, type: Rn, minFilter: $e, magFilter: $e, generateMipmaps: !1 })),
              (k.map.texture.name = J.name + '.shadowMap'),
              (k.map.depthTexture = new Qn(s.x, s.y, Sn)),
              (k.map.depthTexture.name = J.name + '.shadowMapDepth'),
              (k.map.depthTexture.format = Kn),
              (k.map.depthTexture.compareFunction = null),
              (k.map.depthTexture.minFilter = Pe),
              (k.map.depthTexture.magFilter = Pe));
          } else
            (J.isPointLight
              ? ((k.map = new Lr(s.x)), (k.map.depthTexture = new fr(s.x, An)))
              : ((k.map = new fn(s.x, s.y)), (k.map.depthTexture = new Qn(s.x, s.y, An))),
              (k.map.depthTexture.name = J.name + '.shadowMap'),
              (k.map.depthTexture.format = Kn),
              this.type === Sr
                ? ((k.map.depthTexture.compareFunction = q ? Ql : Kl),
                  (k.map.depthTexture.minFilter = $e),
                  (k.map.depthTexture.magFilter = $e))
                : ((k.map.depthTexture.compareFunction = null),
                  (k.map.depthTexture.minFilter = Pe),
                  (k.map.depthTexture.magFilter = Pe)));
          k.camera.updateProjectionMatrix();
        }
        k.map.isWebGLCubeRenderTarget !== !0 &&
          (k.map.width !== s.x || k.map.height !== s.y) &&
          k.map.setSize(s.x, s.y);
        let j = k.map.isWebGLCubeRenderTarget ? 6 : k.getViewportCount();
        J.isPointLight !== !0 && k.updateMatrices(J, S);
        let tt = (k.camera.layers.mask & 4294967294) !== 0 ? k.camera.layers : S.layers;
        for (let St = 0; St < j; St++) {
          let Bt = k.getCamera(St);
          if (J.isPointLight) {
            let Q = k.camera,
              xt = k.matrix,
              yt = J.distance || Q.far;
            (yt !== Q.far && ((Q.far = yt), Q.updateProjectionMatrix()),
              Pr.setFromMatrixPosition(J.matrixWorld),
              Q.position.copy(Pr),
              _c.copy(Q.position),
              _c.add(g0[St]),
              Q.up.copy(_0[St]),
              Q.lookAt(_c),
              Q.updateMatrixWorld(),
              xt.makeTranslation(-Pr.x, -Pr.y, -Pr.z),
              yu.multiplyMatrices(Q.projectionMatrix, Q.matrixWorldInverse),
              k._frustum.setFromProjectionMatrix(yu, Q.coordinateSystem, Q.reversedDepth));
          }
          if (k.map.isWebGLCubeRenderTarget) (i.setRenderTarget(k.map, St), i.clear());
          else {
            St === 0 && (i.setRenderTarget(k.map), i.clear());
            let Q = k.getViewport(St);
            (a.set(r.x * Q.x, r.y * Q.y, r.x * Q.z, r.y * Q.w), O.viewport(a));
          }
          ((n = k.getFrustum(St)), b(g, S, Bt, J, tt, this.type));
        }
        (k.isPointLightShadow !== !0 && this.type === As && M(k, S), (k.needsUpdate = !1));
      }
      ((d = this.type), (p.needsUpdate = !1), i.setRenderTarget(U, I, N));
    };
    function M(T, g) {
      let S = t.update(y);
      (u.defines.VSM_SAMPLES !== T.blurSamples &&
        ((u.defines.VSM_SAMPLES = T.blurSamples),
        (m.defines.VSM_SAMPLES = T.blurSamples),
        (u.needsUpdate = !0),
        (m.needsUpdate = !0)),
        T.mapPass === null
          ? (T.mapPass = new fn(s.x, s.y, { format: vi, type: Rn }))
          : (T.mapPass.width !== T.map.width || T.mapPass.height !== T.map.height) &&
            T.mapPass.setSize(T.map.width, T.map.height),
        (u.uniforms.shadow_pass.value = T.map.depthTexture),
        u.uniforms.resolution.value.set(T.map.width, T.map.height),
        (u.uniforms.radius.value = T.radius),
        i.setRenderTarget(T.mapPass),
        i.clear(),
        i.renderBufferDirect(g, null, S, u, y, null),
        (m.uniforms.shadow_pass.value = T.mapPass.texture),
        m.uniforms.resolution.value.set(T.map.width, T.map.height),
        (m.uniforms.radius.value = T.radius),
        i.setRenderTarget(T.map),
        i.clear(),
        i.renderBufferDirect(g, null, S, m, y, null));
    }
    function A(T, g, S, U) {
      let I = null,
        N = S.isPointLight === !0 ? T.customDistanceMaterial : T.customDepthMaterial;
      if (N !== void 0) I = N;
      else if (
        ((I = S.isPointLight === !0 ? l : o),
        (i.localClippingEnabled &&
          g.clipShadows === !0 &&
          Array.isArray(g.clippingPlanes) &&
          g.clippingPlanes.length !== 0) ||
          (g.displacementMap && g.displacementScale !== 0) ||
          (g.alphaMap && g.alphaTest > 0) ||
          (g.map && g.alphaTest > 0) ||
          g.alphaToCoverage === !0)
      ) {
        let O = I.uuid,
          W = g.uuid,
          C = c[O];
        C === void 0 && ((C = {}), (c[O] = C));
        let H = C[W];
        (H === void 0 && ((H = I.clone()), (C[W] = H), g.addEventListener('dispose', w)), (I = H));
      }
      if (
        ((I.visible = g.visible),
        (I.wireframe = g.wireframe),
        U === As
          ? (I.side = g.shadowSide !== null ? g.shadowSide : g.side)
          : (I.side = g.shadowSide !== null ? g.shadowSide : f[g.side]),
        (I.alphaMap = g.alphaMap),
        (I.alphaTest = g.alphaToCoverage === !0 ? 0.5 : g.alphaTest),
        (I.map = g.map),
        (I.clipShadows = g.clipShadows),
        (I.clippingPlanes = g.clippingPlanes),
        (I.clipIntersection = g.clipIntersection),
        (I.displacementMap = g.displacementMap),
        (I.displacementScale = g.displacementScale),
        (I.displacementBias = g.displacementBias),
        (I.wireframeLinewidth = g.wireframeLinewidth),
        (I.linewidth = g.linewidth),
        S.isPointLight === !0 && I.isMeshDistanceMaterial === !0)
      ) {
        let O = i.properties.get(I);
        O.light = S;
      }
      return I;
    }
    function b(T, g, S, U, I, N) {
      if (T.visible === !1) return;
      if (
        T.layers.test(I) &&
        (T.isMesh || T.isLine || T.isPoints) &&
        (T.castShadow || (T.receiveShadow && N === As)) &&
        (!T.frustumCulled || T.intersectsFrustum(n))
      ) {
        T.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse, T.matrixWorld);
        let C = t.update(T),
          H = T.material;
        if (Array.isArray(H)) {
          let J = C.groups;
          for (let k = 0, it = J.length; k < it; k++) {
            let q = J[k],
              j = H[q.materialIndex];
            if (j && j.visible) {
              let tt = A(T, j, U, N);
              (T.onBeforeShadow(i, T, g, S, C, tt, q),
                i.renderBufferDirect(S, null, C, tt, T, q),
                T.onAfterShadow(i, T, g, S, C, tt, q));
            }
          }
        } else if (H.visible) {
          let J = A(T, H, U, N);
          (T.onBeforeShadow(i, T, g, S, C, J, null),
            i.renderBufferDirect(S, null, C, J, T, null),
            T.onAfterShadow(i, T, g, S, C, J, null));
        }
      }
      let W = T.children;
      for (let C = 0, H = W.length; C < H; C++) b(W[C], g, S, U, I, N);
    }
    function w(T) {
      T.target.removeEventListener('dispose', w);
      for (let S in c) {
        let U = c[S],
          I = T.target.uuid;
        I in U && (U[I].dispose(), delete U[I]);
      }
    }
  }
  function v0(i, t) {
    function e() {
      let R = !1,
        K = new Kt(),
        X = null,
        ct = new Kt(0, 0, 0, 0);
      return {
        setMask: function (rt) {
          X !== rt && !R && (i.colorMask(rt, rt, rt, rt), (X = rt));
        },
        setLocked: function (rt) {
          R = rt;
        },
        setClear: function (rt, ot, Rt, Ot, st) {
          (st === !0 && ((rt *= Ot), (ot *= Ot), (Rt *= Ot)),
            K.set(rt, ot, Rt, Ot),
            ct.equals(K) === !1 && (i.clearColor(rt, ot, Rt, Ot), ct.copy(K)));
        },
        reset: function () {
          ((R = !1), (X = null), ct.set(-1, 0, 0, 0));
        },
      };
    }
    function n() {
      let R = !1,
        K = !1,
        X = null,
        ct = null,
        rt = null;
      return {
        setReversed: function (ot) {
          if (K !== ot) {
            let Rt = t.get('EXT_clip_control');
            (ot
              ? Rt.clipControlEXT(Rt.LOWER_LEFT_EXT, Rt.ZERO_TO_ONE_EXT)
              : Rt.clipControlEXT(Rt.LOWER_LEFT_EXT, Rt.NEGATIVE_ONE_TO_ONE_EXT),
              (K = ot));
            let Ot = rt;
            ((rt = null), this.setClear(Ot));
          }
        },
        getReversed: function () {
          return K;
        },
        setTest: function (ot) {
          ot ? gt(i.DEPTH_TEST) : Nt(i.DEPTH_TEST);
        },
        setMask: function (ot) {
          X !== ot && !R && (i.depthMask(ot), (X = ot));
        },
        setFunc: function (ot) {
          if ((K && (ot = Jh[ot]), ct !== ot)) {
            switch (ot) {
              case xa:
                i.depthFunc(i.NEVER);
                break;
              case va:
                i.depthFunc(i.ALWAYS);
                break;
              case ya:
                i.depthFunc(i.LESS);
                break;
              case ps:
                i.depthFunc(i.LEQUAL);
                break;
              case Sa:
                i.depthFunc(i.EQUAL);
                break;
              case Ma:
                i.depthFunc(i.GEQUAL);
                break;
              case ba:
                i.depthFunc(i.GREATER);
                break;
              case Ea:
                i.depthFunc(i.NOTEQUAL);
                break;
              default:
                i.depthFunc(i.LEQUAL);
            }
            ct = ot;
          }
        },
        setLocked: function (ot) {
          R = ot;
        },
        setClear: function (ot) {
          rt !== ot && ((rt = ot), K && (ot = 1 - ot), i.clearDepth(ot));
        },
        reset: function () {
          ((R = !1), (X = null), (ct = null), (rt = null), (K = !1));
        },
      };
    }
    function s() {
      let R = !1,
        K = null,
        X = null,
        ct = null,
        rt = null,
        ot = null,
        Rt = null,
        Ot = null,
        st = null;
      return {
        setTest: function (wt) {
          R || (wt ? gt(i.STENCIL_TEST) : Nt(i.STENCIL_TEST));
        },
        setMask: function (wt) {
          K !== wt && !R && (i.stencilMask(wt), (K = wt));
        },
        setFunc: function (wt, zt, _t) {
          (X !== wt || ct !== zt || rt !== _t) && (i.stencilFunc(wt, zt, _t), (X = wt), (ct = zt), (rt = _t));
        },
        setOp: function (wt, zt, _t) {
          (ot !== wt || Rt !== zt || Ot !== _t) && (i.stencilOp(wt, zt, _t), (ot = wt), (Rt = zt), (Ot = _t));
        },
        setLocked: function (wt) {
          R = wt;
        },
        setClear: function (wt) {
          st !== wt && (i.clearStencil(wt), (st = wt));
        },
        reset: function () {
          ((R = !1),
            (K = null),
            (X = null),
            (ct = null),
            (rt = null),
            (ot = null),
            (Rt = null),
            (Ot = null),
            (st = null));
        },
      };
    }
    let r = new e(),
      a = new n(),
      o = new s(),
      l = {},
      c = new WeakMap(),
      h = {},
      f = {},
      u = {},
      m = new WeakMap(),
      _ = [],
      y = null,
      p = !1,
      d = null,
      M = null,
      A = null,
      b = null,
      w = null,
      T = null,
      g = null,
      S = new qt(0, 0, 0),
      U = 0,
      I = !1,
      N = null,
      O = null,
      W = null,
      C = null,
      H = null,
      J = i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
      k = !1,
      it = 0,
      q = i.getParameter(i.VERSION);
    q.indexOf('WebGL') !== -1
      ? ((it = parseFloat(/^WebGL (\d)/.exec(q)[1])), (k = it >= 1))
      : q.indexOf('OpenGL ES') !== -1 && ((it = parseFloat(/^OpenGL ES (\d)/.exec(q)[1])), (k = it >= 2));
    let j = null,
      tt = {},
      St = i.getParameter(i.SCISSOR_BOX),
      Bt = i.getParameter(i.VIEWPORT),
      Q = new Kt().fromArray(St),
      xt = new Kt().fromArray(Bt);
    function yt(R, K, X, ct) {
      let rt = new Uint8Array(4),
        ot = i.createTexture();
      (i.bindTexture(R, ot),
        i.texParameteri(R, i.TEXTURE_MIN_FILTER, i.NEAREST),
        i.texParameteri(R, i.TEXTURE_MAG_FILTER, i.NEAREST));
      for (let Rt = 0; Rt < X; Rt++)
        R === i.TEXTURE_3D || R === i.TEXTURE_2D_ARRAY
          ? i.texImage3D(K, 0, i.RGBA, 1, 1, ct, 0, i.RGBA, i.UNSIGNED_BYTE, rt)
          : i.texImage2D(K + Rt, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, rt);
      return ot;
    }
    let Ct = {};
    ((Ct[i.TEXTURE_2D] = yt(i.TEXTURE_2D, i.TEXTURE_2D, 1)),
      (Ct[i.TEXTURE_CUBE_MAP] = yt(i.TEXTURE_CUBE_MAP, i.TEXTURE_CUBE_MAP_POSITIVE_X, 6)),
      (Ct[i.TEXTURE_2D_ARRAY] = yt(i.TEXTURE_2D_ARRAY, i.TEXTURE_2D_ARRAY, 1, 1)),
      (Ct[i.TEXTURE_3D] = yt(i.TEXTURE_3D, i.TEXTURE_3D, 1, 1)),
      r.setClear(0, 0, 0, 1),
      a.setClear(1),
      o.setClear(0),
      gt(i.DEPTH_TEST),
      a.setFunc(ps),
      ye(!1),
      ue(Pl),
      gt(i.CULL_FACE),
      Ee(Ni));
    function gt(R) {
      h[R] !== !0 && (i.enable(R), (h[R] = !0));
    }
    function Nt(R) {
      h[R] !== !1 && (i.disable(R), (h[R] = !1));
    }
    function pe(R, K) {
      return u[R] !== K
        ? (i.bindFramebuffer(R, K),
          (u[R] = K),
          R === i.DRAW_FRAMEBUFFER && (u[i.FRAMEBUFFER] = K),
          R === i.FRAMEBUFFER && (u[i.DRAW_FRAMEBUFFER] = K),
          !0)
        : !1;
    }
    function It(R, K) {
      let X = _,
        ct = !1;
      if (R) {
        ((X = m.get(K)), X === void 0 && ((X = []), m.set(K, X)));
        let rt = R.textures;
        if (X.length !== rt.length || X[0] !== i.COLOR_ATTACHMENT0) {
          for (let ot = 0, Rt = rt.length; ot < Rt; ot++) X[ot] = i.COLOR_ATTACHMENT0 + ot;
          ((X.length = rt.length), (ct = !0));
        }
      } else X[0] !== i.BACK && ((X[0] = i.BACK), (ct = !0));
      ct && i.drawBuffers(X);
    }
    function te(R) {
      return y !== R ? (i.useProgram(R), (y = R), !0) : !1;
    }
    let ne = { [Fi]: i.FUNC_ADD, [xh]: i.FUNC_SUBTRACT, [vh]: i.FUNC_REVERSE_SUBTRACT };
    ((ne[yh] = i.MIN), (ne[Sh] = i.MAX));
    let Xt = {
      [Mh]: i.ZERO,
      [bh]: i.ONE,
      [Eh]: i.SRC_COLOR,
      [Dl]: i.SRC_ALPHA,
      [Ph]: i.SRC_ALPHA_SATURATE,
      [Rh]: i.DST_COLOR,
      [wh]: i.DST_ALPHA,
      [Th]: i.ONE_MINUS_SRC_COLOR,
      [Nl]: i.ONE_MINUS_SRC_ALPHA,
      [Ch]: i.ONE_MINUS_DST_COLOR,
      [Ah]: i.ONE_MINUS_DST_ALPHA,
      [Ih]: i.CONSTANT_COLOR,
      [Lh]: i.ONE_MINUS_CONSTANT_COLOR,
      [Dh]: i.CONSTANT_ALPHA,
      [Nh]: i.ONE_MINUS_CONSTANT_ALPHA,
    };
    function Ee(R, K, X, ct, rt, ot, Rt, Ot, st, wt) {
      if (R === Ni) {
        p === !0 && (Nt(i.BLEND), (p = !1));
        return;
      }
      if ((p === !1 && (gt(i.BLEND), (p = !0)), R !== _h)) {
        if (R !== d || wt !== I) {
          if (((M !== Fi || w !== Fi) && (i.blendEquation(i.FUNC_ADD), (M = Fi), (w = Fi)), wt))
            switch (R) {
              case xi:
                i.blendFuncSeparate(i.ONE, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
                break;
              case Ui:
                i.blendFunc(i.ONE, i.ONE);
                break;
              case Il:
                i.blendFuncSeparate(i.ZERO, i.ONE_MINUS_SRC_COLOR, i.ZERO, i.ONE);
                break;
              case Ll:
                i.blendFuncSeparate(i.DST_COLOR, i.ONE_MINUS_SRC_ALPHA, i.ZERO, i.ONE);
                break;
              default:
                Ft('WebGLState: Invalid blending: ', R);
                break;
            }
          else
            switch (R) {
              case xi:
                i.blendFuncSeparate(i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
                break;
              case Ui:
                i.blendFuncSeparate(i.SRC_ALPHA, i.ONE, i.ONE, i.ONE);
                break;
              case Il:
                Ft('WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true');
                break;
              case Ll:
                Ft('WebGLState: MultiplyBlending requires material.premultipliedAlpha = true');
                break;
              default:
                Ft('WebGLState: Invalid blending: ', R);
                break;
            }
          ((A = null), (b = null), (T = null), (g = null), S.set(0, 0, 0), (U = 0), (d = R), (I = wt));
        }
        return;
      }
      ((rt = rt || K),
        (ot = ot || X),
        (Rt = Rt || ct),
        (K !== M || rt !== w) && (i.blendEquationSeparate(ne[K], ne[rt]), (M = K), (w = rt)),
        (X !== A || ct !== b || ot !== T || Rt !== g) &&
          (i.blendFuncSeparate(Xt[X], Xt[ct], Xt[ot], Xt[Rt]), (A = X), (b = ct), (T = ot), (g = Rt)),
        (Ot.equals(S) === !1 || st !== U) && (i.blendColor(Ot.r, Ot.g, Ot.b, st), S.copy(Ot), (U = st)),
        (d = R),
        (I = !1));
    }
    function _e(R, K) {
      R.side === yn ? Nt(i.CULL_FACE) : gt(i.CULL_FACE);
      let X = R.side === tn;
      (K && (X = !X),
        ye(X),
        R.blending === xi && R.transparent === !1
          ? Ee(Ni)
          : Ee(
              R.blending,
              R.blendEquation,
              R.blendSrc,
              R.blendDst,
              R.blendEquationAlpha,
              R.blendSrcAlpha,
              R.blendDstAlpha,
              R.blendColor,
              R.blendAlpha,
              R.premultipliedAlpha,
            ),
        a.setFunc(R.depthFunc),
        a.setTest(R.depthTest),
        a.setMask(R.depthWrite),
        r.setMask(R.colorWrite));
      let ct = R.stencilWrite;
      (o.setTest(ct),
        ct &&
          (o.setMask(R.stencilWriteMask),
          o.setFunc(R.stencilFunc, R.stencilRef, R.stencilFuncMask),
          o.setOp(R.stencilFail, R.stencilZFail, R.stencilZPass)),
        le(R.polygonOffset, R.polygonOffsetFactor, R.polygonOffsetUnits),
        R.alphaToCoverage === !0 ? gt(i.SAMPLE_ALPHA_TO_COVERAGE) : Nt(i.SAMPLE_ALPHA_TO_COVERAGE));
    }
    function ye(R) {
      N !== R && (R ? i.frontFace(i.CW) : i.frontFace(i.CCW), (N = R));
    }
    function ue(R) {
      (R !== ph
        ? (gt(i.CULL_FACE),
          R !== O && (R === Pl ? i.cullFace(i.BACK) : R === mh ? i.cullFace(i.FRONT) : i.cullFace(i.FRONT_AND_BACK)))
        : Nt(i.CULL_FACE),
        (O = R));
    }
    function sn(R) {
      R !== W && (k && i.lineWidth(R), (W = R));
    }
    function le(R, K, X) {
      R
        ? (gt(i.POLYGON_OFFSET_FILL),
          (C !== K || H !== X) && ((C = K), (H = X), a.getReversed() && ((K = -K), (X = -X)), i.polygonOffset(K, X)))
        : Nt(i.POLYGON_OFFSET_FILL);
    }
    function me(R) {
      R ? gt(i.SCISSOR_TEST) : Nt(i.SCISSOR_TEST);
    }
    function Oe(R) {
      (R === void 0 && (R = i.TEXTURE0 + J - 1), j !== R && (i.activeTexture(R), (j = R)));
    }
    function We(R, K, X) {
      X === void 0 && (j === null ? (X = i.TEXTURE0 + J - 1) : (X = j));
      let ct = tt[X];
      (ct === void 0 && ((ct = { type: void 0, texture: void 0 }), (tt[X] = ct)),
        (ct.type !== R || ct.texture !== K) &&
          (j !== X && (i.activeTexture(X), (j = X)), i.bindTexture(R, K || Ct[R]), (ct.type = R), (ct.texture = K)));
    }
    function D() {
      let R = tt[j];
      R !== void 0 && R.type !== void 0 && (i.bindTexture(R.type, null), (R.type = void 0), (R.texture = void 0));
    }
    function Ae() {
      try {
        i.compressedTexImage2D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function re() {
      try {
        i.compressedTexImage3D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function ae() {
      try {
        i.texSubImage2D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function dt() {
      try {
        i.texSubImage3D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function ie() {
      try {
        i.compressedTexSubImage2D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function bt() {
      try {
        i.compressedTexSubImage3D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function Pt() {
      try {
        i.texStorage2D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function E() {
      try {
        i.texStorage3D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function x() {
      try {
        i.texImage2D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function F() {
      try {
        i.texImage3D(...arguments);
      } catch (R) {
        Ft('WebGLState:', R);
      }
    }
    function nt(R) {
      return f[R] !== void 0 ? f[R] : i.getParameter(R);
    }
    function $(R, K) {
      f[R] !== K && (i.pixelStorei(R, K), (f[R] = K));
    }
    function at(R) {
      Q.equals(R) === !1 && (i.scissor(R.x, R.y, R.z, R.w), Q.copy(R));
    }
    function ht(R) {
      xt.equals(R) === !1 && (i.viewport(R.x, R.y, R.z, R.w), xt.copy(R));
    }
    function Y(R, K) {
      let X = c.get(K);
      X === void 0 && ((X = new WeakMap()), c.set(K, X));
      let ct = X.get(R);
      ct === void 0 && ((ct = i.getUniformBlockIndex(K, R.name)), i.uniformBlockBinding(K, ct, ct), X.set(R, ct));
    }
    function Z(R, K, X) {
      let rt = c.get(K).get(R);
      l[rt] !== X && (i.bindBufferBase(i.UNIFORM_BUFFER, rt, X), (l[rt] = X));
    }
    function lt() {
      (i.disable(i.BLEND),
        i.disable(i.CULL_FACE),
        i.disable(i.DEPTH_TEST),
        i.disable(i.POLYGON_OFFSET_FILL),
        i.disable(i.SCISSOR_TEST),
        i.disable(i.STENCIL_TEST),
        i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),
        i.blendEquation(i.FUNC_ADD),
        i.blendFunc(i.ONE, i.ZERO),
        i.blendFuncSeparate(i.ONE, i.ZERO, i.ONE, i.ZERO),
        i.blendColor(0, 0, 0, 0),
        i.colorMask(!0, !0, !0, !0),
        i.clearColor(0, 0, 0, 0),
        i.depthMask(!0),
        i.depthFunc(i.LESS),
        a.setReversed(!1),
        i.clearDepth(1),
        i.stencilMask(4294967295),
        i.stencilFunc(i.ALWAYS, 0, 4294967295),
        i.stencilOp(i.KEEP, i.KEEP, i.KEEP),
        i.clearStencil(0),
        i.cullFace(i.BACK),
        i.frontFace(i.CCW),
        i.polygonOffset(0, 0),
        i.activeTexture(i.TEXTURE0),
        i.bindFramebuffer(i.FRAMEBUFFER, null),
        i.bindFramebuffer(i.DRAW_FRAMEBUFFER, null),
        i.bindFramebuffer(i.READ_FRAMEBUFFER, null),
        i.useProgram(null),
        i.lineWidth(1),
        i.scissor(0, 0, i.canvas.width, i.canvas.height),
        i.viewport(0, 0, i.canvas.width, i.canvas.height),
        i.pixelStorei(i.PACK_ALIGNMENT, 4),
        i.pixelStorei(i.UNPACK_ALIGNMENT, 4),
        i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, !1),
        i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1),
        i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, i.BROWSER_DEFAULT_WEBGL),
        i.pixelStorei(i.PACK_ROW_LENGTH, 0),
        i.pixelStorei(i.PACK_SKIP_PIXELS, 0),
        i.pixelStorei(i.PACK_SKIP_ROWS, 0),
        i.pixelStorei(i.UNPACK_ROW_LENGTH, 0),
        i.pixelStorei(i.UNPACK_IMAGE_HEIGHT, 0),
        i.pixelStorei(i.UNPACK_SKIP_PIXELS, 0),
        i.pixelStorei(i.UNPACK_SKIP_ROWS, 0),
        i.pixelStorei(i.UNPACK_SKIP_IMAGES, 0),
        (h = {}),
        (f = {}),
        (j = null),
        (tt = {}),
        (u = {}),
        (l = {}),
        (m = new WeakMap()),
        (_ = []),
        (y = null),
        (p = !1),
        (d = null),
        (M = null),
        (A = null),
        (b = null),
        (w = null),
        (T = null),
        (g = null),
        (S = new qt(0, 0, 0)),
        (U = 0),
        (I = !1),
        (N = null),
        (O = null),
        (W = null),
        (C = null),
        (H = null),
        Q.set(0, 0, i.canvas.width, i.canvas.height),
        xt.set(0, 0, i.canvas.width, i.canvas.height),
        r.reset(),
        a.reset(),
        o.reset());
    }
    return {
      buffers: { color: r, depth: a, stencil: o },
      enable: gt,
      disable: Nt,
      bindFramebuffer: pe,
      drawBuffers: It,
      useProgram: te,
      setBlending: Ee,
      setMaterial: _e,
      setFlipSided: ye,
      setCullFace: ue,
      setLineWidth: sn,
      setPolygonOffset: le,
      setScissorTest: me,
      activeTexture: Oe,
      bindTexture: We,
      unbindTexture: D,
      compressedTexImage2D: Ae,
      compressedTexImage3D: re,
      texImage2D: x,
      texImage3D: F,
      pixelStorei: $,
      getParameter: nt,
      updateUBOMapping: Y,
      uniformBlockBinding: Z,
      texStorage2D: Pt,
      texStorage3D: E,
      texSubImage2D: ae,
      texSubImage3D: dt,
      compressedTexSubImage2D: ie,
      compressedTexSubImage3D: bt,
      scissor: at,
      viewport: ht,
      reset: lt,
    };
  }
  function y0(i, t, e, n, s, r, a) {
    let o = t.has('WEBGL_multisampled_render_to_texture') ? t.get('WEBGL_multisampled_render_to_texture') : null,
      l = typeof navigator == 'undefined' ? !1 : /OculusBrowser/g.test(navigator.userAgent),
      c = new Ht(),
      h = new WeakMap(),
      f = new Set(),
      u,
      m = new WeakMap(),
      _ = new Set(),
      y = new FinalizationRegistry((E) => _.delete(E)),
      p = !1;
    try {
      p = typeof OffscreenCanvas != 'undefined' && new OffscreenCanvas(1, 1).getContext('2d') !== null;
    } catch {}
    function d(E, x) {
      return p ? new OffscreenCanvas(E, x) : Qs('canvas');
    }
    function M(E, x, F) {
      let nt = 1,
        $ = Pt(E);
      if ((($.width > F || $.height > F) && (nt = F / Math.max($.width, $.height)), nt < 1))
        if (
          (typeof HTMLImageElement != 'undefined' && E instanceof HTMLImageElement) ||
          (typeof HTMLCanvasElement != 'undefined' && E instanceof HTMLCanvasElement) ||
          (typeof ImageBitmap != 'undefined' && E instanceof ImageBitmap) ||
          (typeof VideoFrame != 'undefined' && E instanceof VideoFrame)
        ) {
          let at = Math.floor(nt * $.width),
            ht = Math.floor(nt * $.height);
          u === void 0 && (u = d(at, ht));
          let Y = x ? d(at, ht) : u;
          return (
            (Y.width = at),
            (Y.height = ht),
            Y.getContext('2d').drawImage(E, 0, 0, at, ht),
            Dt(
              'WebGLRenderer: Texture has been resized from (' +
                $.width +
                'x' +
                $.height +
                ') to (' +
                at +
                'x' +
                ht +
                ').',
            ),
            Y
          );
        } else
          return (
            'data' in E && Dt('WebGLRenderer: Image in DataTexture is too big (' + $.width + 'x' + $.height + ').'),
            E
          );
      return E;
    }
    function A(E) {
      return E.generateMipmaps;
    }
    function b(E) {
      i.generateMipmap(E);
    }
    function w(E) {
      return E.isWebGLCubeRenderTarget
        ? i.TEXTURE_CUBE_MAP
        : E.isWebGL3DRenderTarget
          ? i.TEXTURE_3D
          : E.isWebGLArrayRenderTarget || E.isCompressedArrayTexture
            ? i.TEXTURE_2D_ARRAY
            : i.TEXTURE_2D;
    }
    function T(E, x, F, nt, $, at = !1) {
      if (E !== null) {
        if (i[E] !== void 0) return i[E];
        Dt("WebGLRenderer: Attempt to use non-existing WebGL internal format '" + E + "'");
      }
      let ht;
      nt &&
        ((ht = t.get('EXT_texture_norm16')),
        ht || Dt('WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension'));
      let Y = x;
      if (
        (x === i.RED &&
          (F === i.FLOAT && (Y = i.R32F),
          F === i.HALF_FLOAT && (Y = i.R16F),
          F === i.UNSIGNED_BYTE && (Y = i.R8),
          F === i.UNSIGNED_SHORT && ht && (Y = ht.R16_EXT),
          F === i.SHORT && ht && (Y = ht.R16_SNORM_EXT)),
        x === i.RED_INTEGER &&
          (F === i.UNSIGNED_BYTE && (Y = i.R8UI),
          F === i.UNSIGNED_SHORT && (Y = i.R16UI),
          F === i.UNSIGNED_INT && (Y = i.R32UI),
          F === i.BYTE && (Y = i.R8I),
          F === i.SHORT && (Y = i.R16I),
          F === i.INT && (Y = i.R32I)),
        x === i.RG &&
          (F === i.FLOAT && (Y = i.RG32F),
          F === i.HALF_FLOAT && (Y = i.RG16F),
          F === i.UNSIGNED_BYTE && (Y = i.RG8),
          F === i.UNSIGNED_SHORT && ht && (Y = ht.RG16_EXT),
          F === i.SHORT && ht && (Y = ht.RG16_SNORM_EXT)),
        x === i.RG_INTEGER &&
          (F === i.UNSIGNED_BYTE && (Y = i.RG8UI),
          F === i.UNSIGNED_SHORT && (Y = i.RG16UI),
          F === i.UNSIGNED_INT && (Y = i.RG32UI),
          F === i.BYTE && (Y = i.RG8I),
          F === i.SHORT && (Y = i.RG16I),
          F === i.INT && (Y = i.RG32I)),
        x === i.RGB_INTEGER &&
          (F === i.UNSIGNED_BYTE && (Y = i.RGB8UI),
          F === i.UNSIGNED_SHORT && (Y = i.RGB16UI),
          F === i.UNSIGNED_INT && (Y = i.RGB32UI),
          F === i.BYTE && (Y = i.RGB8I),
          F === i.SHORT && (Y = i.RGB16I),
          F === i.INT && (Y = i.RGB32I)),
        x === i.RGBA_INTEGER &&
          (F === i.UNSIGNED_BYTE && (Y = i.RGBA8UI),
          F === i.UNSIGNED_SHORT && (Y = i.RGBA16UI),
          F === i.UNSIGNED_INT && (Y = i.RGBA32UI),
          F === i.BYTE && (Y = i.RGBA8I),
          F === i.SHORT && (Y = i.RGBA16I),
          F === i.INT && (Y = i.RGBA32I)),
        x === i.RGB &&
          (F === i.UNSIGNED_SHORT && ht && (Y = ht.RGB16_EXT),
          F === i.SHORT && ht && (Y = ht.RGB16_SNORM_EXT),
          F === i.UNSIGNED_INT_5_9_9_9_REV && (Y = i.RGB9_E5),
          F === i.UNSIGNED_INT_10F_11F_11F_REV && (Y = i.R11F_G11F_B10F)),
        x === i.RGBA)
      ) {
        let Z = at ? $s : $t.getTransfer($);
        (F === i.FLOAT && (Y = i.RGBA32F),
          F === i.HALF_FLOAT && (Y = i.RGBA16F),
          F === i.UNSIGNED_BYTE && (Y = Z === se ? i.SRGB8_ALPHA8 : i.RGBA8),
          F === i.UNSIGNED_SHORT && ht && (Y = ht.RGBA16_EXT),
          F === i.SHORT && ht && (Y = ht.RGBA16_SNORM_EXT),
          F === i.UNSIGNED_SHORT_4_4_4_4 && (Y = i.RGBA4),
          F === i.UNSIGNED_SHORT_5_5_5_1 && (Y = i.RGB5_A1));
      }
      return (
        (Y === i.R16F || Y === i.R32F || Y === i.RG16F || Y === i.RG32F || Y === i.RGBA16F || Y === i.RGBA32F) &&
          t.get('EXT_color_buffer_float'),
        Y
      );
    }
    function g(E, x) {
      let F;
      return (
        E
          ? x === null || x === An || x === Bi
            ? (F = i.DEPTH24_STENCIL8)
            : x === Sn
              ? (F = i.DEPTH32F_STENCIL8)
              : x === Cs &&
                ((F = i.DEPTH24_STENCIL8),
                Dt('DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.'))
          : x === null || x === An || x === Bi
            ? (F = i.DEPTH_COMPONENT24)
            : x === Sn
              ? (F = i.DEPTH_COMPONENT32F)
              : x === Cs && (F = i.DEPTH_COMPONENT16),
        F
      );
    }
    function S(E, x) {
      return A(E) === !0 || (E.isFramebufferTexture && E.minFilter !== Pe && E.minFilter !== $e)
        ? Math.log2(Math.max(x.width, x.height)) + 1
        : E.mipmaps.length > 0
          ? E.mipmaps.length
          : E.isCompressedTexture && Array.isArray(E.image)
            ? x.mipmaps.length
            : 1;
    }
    function U(E) {
      let x = new WeakRef(E);
      ((n.get(E).__ref = x), _.add(x), y.register(E, x, x));
    }
    function I(E) {
      let x = n.get(E).__ref;
      x !== void 0 && (_.delete(x), y.unregister(x));
    }
    function N(E) {
      W(E.target);
    }
    function O(E) {
      C(E.target);
    }
    function W(E) {
      (E.removeEventListener('dispose', N),
        I(E),
        J(E),
        E.isVideoTexture && h.delete(E),
        E.isHTMLTexture && f.delete(E));
    }
    function C(E) {
      (E.removeEventListener('dispose', O), I(E), it(E));
    }
    function H() {
      for (let E of _) {
        let x = E.deref();
        x !== void 0 && (x.isRenderTarget === !0 ? C(x) : W(x));
      }
      (_.clear(), f.clear());
    }
    function J(E) {
      let x = n.get(E);
      if (x.__webglInit === void 0) return;
      let F = E.source,
        nt = m.get(F);
      if (nt) {
        let $ = nt[x.__cacheKey];
        ($.usedTimes--, $.usedTimes === 0 && k(E), Object.keys(nt).length === 0 && m.delete(F));
      }
      n.remove(E);
    }
    function k(E) {
      let x = n.get(E);
      i.deleteTexture(x.__webglTexture);
      let F = E.source,
        nt = m.get(F);
      (delete nt[x.__cacheKey], a.memory.textures--);
    }
    function it(E) {
      let x = n.get(E);
      x.__depthDisposeCallback && x.__depthDisposeCallback();
      let F = E.depthTexture;
      if ((F && F.renderTarget === E && W(F), E.isWebGLCubeRenderTarget))
        for (let $ = 0; $ < 6; $++) {
          if (Array.isArray(x.__webglFramebuffer[$]))
            for (let at = 0; at < x.__webglFramebuffer[$].length; at++)
              i.deleteFramebuffer(x.__webglFramebuffer[$][at]);
          else i.deleteFramebuffer(x.__webglFramebuffer[$]);
          x.__webglDepthbuffer && i.deleteRenderbuffer(x.__webglDepthbuffer[$]);
        }
      else {
        if (Array.isArray(x.__webglFramebuffer))
          for (let $ = 0; $ < x.__webglFramebuffer.length; $++) i.deleteFramebuffer(x.__webglFramebuffer[$]);
        else i.deleteFramebuffer(x.__webglFramebuffer);
        if (
          (x.__webglDepthbuffer && i.deleteRenderbuffer(x.__webglDepthbuffer),
          x.__webglMultisampledFramebuffer && i.deleteFramebuffer(x.__webglMultisampledFramebuffer),
          x.__webglColorRenderbuffer)
        )
          for (let $ = 0; $ < x.__webglColorRenderbuffer.length; $++)
            x.__webglColorRenderbuffer[$] && i.deleteRenderbuffer(x.__webglColorRenderbuffer[$]);
        x.__webglDepthRenderbuffer && i.deleteRenderbuffer(x.__webglDepthRenderbuffer);
      }
      let nt = E.textures;
      for (let $ = 0, at = nt.length; $ < at; $++) {
        let ht = n.get(nt[$]);
        (ht.__webglTexture && (i.deleteTexture(ht.__webglTexture), a.memory.textures--), n.remove(nt[$]));
      }
      n.remove(E);
    }
    let q = 0;
    function j() {
      q = 0;
    }
    function tt() {
      return q;
    }
    function St(E) {
      q = E;
    }
    function Bt() {
      let E = q;
      return (
        E >= s.maxTextures &&
          Dt(
            'WebGLTextures: Trying to use ' + (E + 1) + ' texture units while this GPU supports only ' + s.maxTextures,
          ),
        (q += 1),
        E
      );
    }
    function Q(E) {
      let x = [];
      return (
        x.push(E.wrapS),
        x.push(E.wrapT),
        x.push(E.wrapR || 0),
        x.push(E.magFilter),
        x.push(E.minFilter),
        x.push(E.anisotropy),
        x.push(E.internalFormat),
        x.push(E.format),
        x.push(E.type),
        x.push(E.generateMipmaps),
        x.push(E.mipmapsAutoUpdate),
        x.push(E.premultiplyAlpha),
        x.push(E.flipY),
        x.push(E.unpackAlignment),
        x.push(E.colorSpace),
        x.join()
      );
    }
    function xt(E, x) {
      let F = n.get(E);
      if (
        (E.isVideoTexture && ie(E),
        E.isRenderTargetTexture === !1 && E.isExternalTexture !== !0 && E.version > 0 && F.__version !== E.version)
      ) {
        let nt = E.image;
        if (nt === null) Dt('WebGLRenderer: Texture marked for update but no image data found.');
        else if (nt.complete === !1) Dt('WebGLRenderer: Texture marked for update but image is incomplete');
        else {
          _e(F, E, x);
          return;
        }
      } else E.isExternalTexture && (F.__webglTexture = E.sourceTexture ? E.sourceTexture : null);
      e.bindTexture(i.TEXTURE_2D, F.__webglTexture, i.TEXTURE0 + x);
    }
    function yt(E, x) {
      let F = n.get(E);
      if (E.isRenderTargetTexture === !1 && E.version > 0 && F.__version !== E.version) {
        _e(F, E, x);
        return;
      } else E.isExternalTexture && (F.__webglTexture = E.sourceTexture ? E.sourceTexture : null);
      e.bindTexture(i.TEXTURE_2D_ARRAY, F.__webglTexture, i.TEXTURE0 + x);
    }
    function Ct(E, x) {
      let F = n.get(E);
      if (E.isRenderTargetTexture === !1 && E.version > 0 && F.__version !== E.version) {
        _e(F, E, x);
        return;
      }
      e.bindTexture(i.TEXTURE_3D, F.__webglTexture, i.TEXTURE0 + x);
    }
    function gt(E, x) {
      let F = n.get(E);
      if (E.version > 0 && F.__version !== E.version) {
        ye(F, E, x);
        return;
      }
      e.bindTexture(i.TEXTURE_CUBE_MAP, F.__webglTexture, i.TEXTURE0 + x);
    }
    let Nt = { [Ta]: i.REPEAT, [Ln]: i.CLAMP_TO_EDGE, [wa]: i.MIRRORED_REPEAT },
      pe = {
        [Pe]: i.NEAREST,
        [Oh]: i.NEAREST_MIPMAP_NEAREST,
        [Mr]: i.NEAREST_MIPMAP_LINEAR,
        [$e]: i.LINEAR,
        [ja]: i.LINEAR_MIPMAP_NEAREST,
        [jn]: i.LINEAR_MIPMAP_LINEAR,
      },
      It = {
        [kh]: i.NEVER,
        [jl]: i.ALWAYS,
        [Vh]: i.LESS,
        [Kl]: i.LEQUAL,
        [Hh]: i.EQUAL,
        [Ql]: i.GEQUAL,
        [Wh]: i.GREATER,
        [Xh]: i.NOTEQUAL,
      };
    function te(E, x) {
      if (
        (x.type === Sn &&
          t.has('OES_texture_float_linear') === !1 &&
          (x.magFilter === $e ||
            x.magFilter === ja ||
            x.magFilter === Mr ||
            x.magFilter === jn ||
            x.minFilter === $e ||
            x.minFilter === ja ||
            x.minFilter === Mr ||
            x.minFilter === jn) &&
          Dt(
            'WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.',
          ),
        i.texParameteri(E, i.TEXTURE_WRAP_S, Nt[x.wrapS]),
        i.texParameteri(E, i.TEXTURE_WRAP_T, Nt[x.wrapT]),
        (E === i.TEXTURE_3D || E === i.TEXTURE_2D_ARRAY) && i.texParameteri(E, i.TEXTURE_WRAP_R, Nt[x.wrapR]),
        i.texParameteri(E, i.TEXTURE_MAG_FILTER, pe[x.magFilter]),
        i.texParameteri(E, i.TEXTURE_MIN_FILTER, pe[x.minFilter]),
        x.compareFunction &&
          (i.texParameteri(E, i.TEXTURE_COMPARE_MODE, i.COMPARE_REF_TO_TEXTURE),
          i.texParameteri(E, i.TEXTURE_COMPARE_FUNC, It[x.compareFunction])),
        t.has('EXT_texture_filter_anisotropic') === !0)
      ) {
        if (
          x.magFilter === Pe ||
          (x.minFilter !== Mr && x.minFilter !== jn) ||
          (x.type === Sn && t.has('OES_texture_float_linear') === !1)
        )
          return;
        if (x.anisotropy > 1 || n.get(x).__currentAnisotropy) {
          let F = t.get('EXT_texture_filter_anisotropic');
          (i.texParameterf(E, F.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(x.anisotropy, s.getMaxAnisotropy())),
            (n.get(x).__currentAnisotropy = x.anisotropy));
        }
      }
    }
    function ne(E, x) {
      let F = !1;
      E.__webglInit === void 0 && ((E.__webglInit = !0), x.addEventListener('dispose', N), U(x));
      let nt = x.source,
        $ = m.get(nt);
      $ === void 0 && (($ = {}), m.set(nt, $));
      let at = Q(x);
      if (at !== E.__cacheKey) {
        ($[at] === void 0 && (($[at] = { texture: i.createTexture(), usedTimes: 0 }), a.memory.textures++, (F = !0)),
          $[at].usedTimes++);
        let ht = $[E.__cacheKey];
        (ht !== void 0 && ($[E.__cacheKey].usedTimes--, ht.usedTimes === 0 && k(x)),
          (E.__cacheKey = at),
          (E.__webglTexture = $[at].texture));
      }
      return F;
    }
    function Xt(E, x, F) {
      return Math.floor(Math.floor(E / F) / x);
    }
    function Ee(E, x, F, nt) {
      let at = E.updateRanges;
      if (at.length === 0) e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, x.width, x.height, F, nt, x.data);
      else {
        at.sort((R, K) => R.start - K.start);
        let ht = 0;
        for (let R = 1; R < at.length; R++) {
          let K = at[ht],
            X = at[R],
            ct = K.start + K.count,
            rt = Xt(X.start, x.width, 4),
            ot = Xt(K.start, x.width, 4);
          X.start <= ct + 1 && rt === ot && Xt(X.start + X.count - 1, x.width, 4) === rt
            ? (K.count = Math.max(K.count, X.start + X.count - K.start))
            : (++ht, (at[ht] = X));
        }
        at.length = ht + 1;
        let Y = e.getParameter(i.UNPACK_ROW_LENGTH),
          Z = e.getParameter(i.UNPACK_SKIP_PIXELS),
          lt = e.getParameter(i.UNPACK_SKIP_ROWS);
        e.pixelStorei(i.UNPACK_ROW_LENGTH, x.width);
        for (let R = 0, K = at.length; R < K; R++) {
          let X = at[R],
            ct = Math.floor(X.start / 4),
            rt = Math.ceil(X.count / 4),
            ot = ct % x.width,
            Rt = Math.floor(ct / x.width),
            Ot = rt,
            st = 1;
          (e.pixelStorei(i.UNPACK_SKIP_PIXELS, ot),
            e.pixelStorei(i.UNPACK_SKIP_ROWS, Rt),
            e.texSubImage2D(i.TEXTURE_2D, 0, ot, Rt, Ot, st, F, nt, x.data));
        }
        (E.clearUpdateRanges(),
          e.pixelStorei(i.UNPACK_ROW_LENGTH, Y),
          e.pixelStorei(i.UNPACK_SKIP_PIXELS, Z),
          e.pixelStorei(i.UNPACK_SKIP_ROWS, lt));
      }
    }
    function _e(E, x, F) {
      let nt = i.TEXTURE_2D;
      ((x.isDataArrayTexture || x.isCompressedArrayTexture) && (nt = i.TEXTURE_2D_ARRAY),
        x.isData3DTexture && (nt = i.TEXTURE_3D));
      let $ = ne(E, x),
        at = x.source;
      e.bindTexture(nt, E.__webglTexture, i.TEXTURE0 + F);
      let ht = n.get(at);
      if (at.version !== ht.__version || $ === !0) {
        if (
          (e.activeTexture(i.TEXTURE0 + F),
          (typeof ImageBitmap != 'undefined' && x.image instanceof ImageBitmap) === !1)
        ) {
          let st = $t.getPrimaries($t.workingColorSpace),
            wt = x.colorSpace === ei ? null : $t.getPrimaries(x.colorSpace),
            zt = x.colorSpace === ei || st === wt ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
          (e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, x.flipY),
            e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, x.premultiplyAlpha),
            e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, zt));
        }
        e.pixelStorei(i.UNPACK_ALIGNMENT, x.unpackAlignment);
        let Z = M(x.image, !1, s.maxTextureSize);
        Z = bt(x, Z);
        let lt = r.convert(x.format, x.colorSpace),
          R = r.convert(x.type),
          K = T(x.internalFormat, lt, R, x.normalized, x.colorSpace, x.isVideoTexture);
        te(nt, x);
        let X,
          ct = x.mipmaps,
          rt = x.isVideoTexture !== !0,
          ot = ht.__version === void 0 || $ === !0,
          Rt = at.dataReady,
          Ot = S(x, Z);
        if (x.isDepthTexture)
          ((K = g(x.format === ti, x.type)),
            ot &&
              (rt
                ? e.texStorage2D(i.TEXTURE_2D, 1, K, Z.width, Z.height)
                : e.texImage2D(i.TEXTURE_2D, 0, K, Z.width, Z.height, 0, lt, R, null)));
        else if (x.isDataTexture)
          if (ct.length > 0) {
            rt && ot && e.texStorage2D(i.TEXTURE_2D, Ot, K, ct[0].width, ct[0].height);
            for (let st = 0, wt = ct.length; st < wt; st++)
              ((X = ct[st]),
                rt
                  ? Rt && e.texSubImage2D(i.TEXTURE_2D, st, 0, 0, X.width, X.height, lt, R, X.data)
                  : e.texImage2D(i.TEXTURE_2D, st, K, X.width, X.height, 0, lt, R, X.data));
            x.generateMipmaps = !1;
          } else
            rt
              ? (ot && e.texStorage2D(i.TEXTURE_2D, Ot, K, Z.width, Z.height), Rt && Ee(x, Z, lt, R))
              : e.texImage2D(i.TEXTURE_2D, 0, K, Z.width, Z.height, 0, lt, R, Z.data);
        else if (x.isCompressedTexture)
          if (x.isCompressedArrayTexture) {
            rt && ot && e.texStorage3D(i.TEXTURE_2D_ARRAY, Ot, K, ct[0].width, ct[0].height, Z.depth);
            for (let st = 0, wt = ct.length; st < wt; st++)
              if (((X = ct[st]), x.format !== Cn))
                if (lt !== null)
                  if (rt) {
                    if (Rt)
                      if (x.layerUpdates.size > 0) {
                        let zt = hc(X.width, X.height, x.format, x.type);
                        for (let _t of x.layerUpdates) {
                          let V = X.data.subarray(
                            (_t * zt) / X.data.BYTES_PER_ELEMENT,
                            ((_t + 1) * zt) / X.data.BYTES_PER_ELEMENT,
                          );
                          e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, st, 0, 0, _t, X.width, X.height, 1, lt, V);
                        }
                      } else
                        e.compressedTexSubImage3D(
                          i.TEXTURE_2D_ARRAY,
                          st,
                          0,
                          0,
                          0,
                          X.width,
                          X.height,
                          Z.depth,
                          lt,
                          X.data,
                        );
                  } else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY, st, K, X.width, X.height, Z.depth, 0, X.data, 0, 0);
                else Dt('WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()');
              else
                rt
                  ? Rt && e.texSubImage3D(i.TEXTURE_2D_ARRAY, st, 0, 0, 0, X.width, X.height, Z.depth, lt, R, X.data)
                  : e.texImage3D(i.TEXTURE_2D_ARRAY, st, K, X.width, X.height, Z.depth, 0, lt, R, X.data);
            x.layerUpdates.size > 0 && x.clearLayerUpdates();
          } else {
            rt && ot && e.texStorage2D(i.TEXTURE_2D, Ot, K, ct[0].width, ct[0].height);
            for (let st = 0, wt = ct.length; st < wt; st++)
              ((X = ct[st]),
                x.format !== Cn
                  ? lt !== null
                    ? rt
                      ? Rt && e.compressedTexSubImage2D(i.TEXTURE_2D, st, 0, 0, X.width, X.height, lt, X.data)
                      : e.compressedTexImage2D(i.TEXTURE_2D, st, K, X.width, X.height, 0, X.data)
                    : Dt('WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()')
                  : rt
                    ? Rt && e.texSubImage2D(i.TEXTURE_2D, st, 0, 0, X.width, X.height, lt, R, X.data)
                    : e.texImage2D(i.TEXTURE_2D, st, K, X.width, X.height, 0, lt, R, X.data));
          }
        else if (x.isDataArrayTexture)
          if (rt) {
            if ((ot && e.texStorage3D(i.TEXTURE_2D_ARRAY, Ot, K, Z.width, Z.height, Z.depth), Rt))
              if (x.layerUpdates.size > 0) {
                let st = hc(Z.width, Z.height, x.format, x.type);
                for (let wt of x.layerUpdates) {
                  let zt = Z.data.subarray(
                    (wt * st) / Z.data.BYTES_PER_ELEMENT,
                    ((wt + 1) * st) / Z.data.BYTES_PER_ELEMENT,
                  );
                  e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, wt, Z.width, Z.height, 1, lt, R, zt);
                }
                x.clearLayerUpdates();
              } else e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, 0, Z.width, Z.height, Z.depth, lt, R, Z.data);
          } else e.texImage3D(i.TEXTURE_2D_ARRAY, 0, K, Z.width, Z.height, Z.depth, 0, lt, R, Z.data);
        else if (x.isData3DTexture)
          rt
            ? (ot && e.texStorage3D(i.TEXTURE_3D, Ot, K, Z.width, Z.height, Z.depth),
              Rt && e.texSubImage3D(i.TEXTURE_3D, 0, 0, 0, 0, Z.width, Z.height, Z.depth, lt, R, Z.data))
            : e.texImage3D(i.TEXTURE_3D, 0, K, Z.width, Z.height, Z.depth, 0, lt, R, Z.data);
        else if (x.isFramebufferTexture) {
          if (ot)
            if (rt) e.texStorage2D(i.TEXTURE_2D, Ot, K, Z.width, Z.height);
            else {
              let st = Z.width,
                wt = Z.height;
              for (let zt = 0; zt < Ot; zt++)
                (e.texImage2D(i.TEXTURE_2D, zt, K, st, wt, 0, lt, R, null), (st >>= 1), (wt >>= 1));
            }
        } else if (x.isHTMLTexture) {
          if ('texElementImage2D' in i) {
            let st = i.canvas;
            if ((st.hasAttribute('layoutsubtree') || st.setAttribute('layoutsubtree', 'true'), Z.parentNode !== st)) {
              (st.appendChild(Z),
                f.add(x),
                (st.onpaint = (wt) => {
                  let zt = wt.changedElements;
                  for (let _t of f) zt.includes(_t.image) && (_t.needsUpdate = !0);
                }),
                st.requestPaint());
              return;
            }
            if (i.texElementImage2D.length === 3) i.texElementImage2D(i.TEXTURE_2D, i.RGBA8, Z);
            else {
              let zt = i.RGBA,
                _t = i.RGBA,
                V = i.UNSIGNED_BYTE;
              i.texElementImage2D(i.TEXTURE_2D, 0, zt, _t, V, Z);
            }
            (i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, i.LINEAR),
              i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE),
              i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE));
          }
        } else if (ct.length > 0) {
          if (rt && ot) {
            let st = Pt(ct[0]);
            e.texStorage2D(i.TEXTURE_2D, Ot, K, st.width, st.height);
          }
          for (let st = 0, wt = ct.length; st < wt; st++)
            ((X = ct[st]),
              rt
                ? Rt && e.texSubImage2D(i.TEXTURE_2D, st, 0, 0, lt, R, X)
                : e.texImage2D(i.TEXTURE_2D, st, K, lt, R, X));
          x.generateMipmaps = !1;
        } else if (rt) {
          if (ot) {
            let st = Pt(Z);
            e.texStorage2D(i.TEXTURE_2D, Ot, K, st.width, st.height);
          }
          Rt && e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, lt, R, Z);
        } else e.texImage2D(i.TEXTURE_2D, 0, K, lt, R, Z);
        (A(x) && x.mipmapsAutoUpdate === !0 && b(nt), (ht.__version = at.version), x.onUpdate && x.onUpdate(x));
      }
      E.__version = x.version;
    }
    function ye(E, x, F) {
      if (x.image.length !== 6) return;
      let nt = ne(E, x),
        $ = x.source;
      e.bindTexture(i.TEXTURE_CUBE_MAP, E.__webglTexture, i.TEXTURE0 + F);
      let at = n.get($);
      if ($.version !== at.__version || nt === !0) {
        e.activeTexture(i.TEXTURE0 + F);
        let ht = $t.getPrimaries($t.workingColorSpace),
          Y = x.colorSpace === ei ? null : $t.getPrimaries(x.colorSpace),
          Z = x.colorSpace === ei || ht === Y ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
        (e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, x.flipY),
          e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, x.premultiplyAlpha),
          e.pixelStorei(i.UNPACK_ALIGNMENT, x.unpackAlignment),
          e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, Z));
        let lt = x.isCompressedTexture || x.image[0].isCompressedTexture,
          R = x.image[0] && x.image[0].isDataTexture,
          K = [];
        for (let _t = 0; _t < 6; _t++)
          (!lt && !R ? (K[_t] = M(x.image[_t], !0, s.maxCubemapSize)) : (K[_t] = R ? x.image[_t].image : x.image[_t]),
            (K[_t] = bt(x, K[_t])));
        let X = K[0],
          ct = r.convert(x.format, x.colorSpace),
          rt = r.convert(x.type),
          ot = T(x.internalFormat, ct, rt, x.normalized, x.colorSpace),
          Rt = x.isVideoTexture !== !0,
          Ot = at.__version === void 0 || nt === !0,
          st = $.dataReady,
          wt = S(x, X);
        te(i.TEXTURE_CUBE_MAP, x);
        let zt;
        if (x.isDepthTexture) {
          if (((ot = g(x.format === ti, x.type)), Ot))
            if (Rt) e.texStorage2D(i.TEXTURE_CUBE_MAP, 1, ot, X.width, X.height);
            else
              for (let _t = 0; _t < 6; _t++)
                e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, 0, ot, X.width, X.height, 0, ct, rt, null);
        } else if (lt) {
          Rt && Ot && e.texStorage2D(i.TEXTURE_CUBE_MAP, wt, ot, X.width, X.height);
          for (let _t = 0; _t < 6; _t++) {
            zt = K[_t].mipmaps;
            for (let V = 0; V < zt.length; V++) {
              let et = zt[V];
              x.format !== Cn
                ? ct !== null
                  ? Rt
                    ? st &&
                      e.compressedTexSubImage2D(
                        i.TEXTURE_CUBE_MAP_POSITIVE_X + _t,
                        V,
                        0,
                        0,
                        et.width,
                        et.height,
                        ct,
                        et.data,
                      )
                    : e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, V, ot, et.width, et.height, 0, et.data)
                  : Dt('WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()')
                : Rt
                  ? st &&
                    e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, V, 0, 0, et.width, et.height, ct, rt, et.data)
                  : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, V, ot, et.width, et.height, 0, ct, rt, et.data);
            }
          }
        } else {
          if (((zt = x.mipmaps), Rt && Ot)) {
            zt.length > 0 && wt++;
            let _t = Pt(K[0]);
            e.texStorage2D(i.TEXTURE_CUBE_MAP, wt, ot, _t.width, _t.height);
          }
          for (let _t = 0; _t < 6; _t++)
            if (R) {
              Rt
                ? st &&
                  e.texSubImage2D(
                    i.TEXTURE_CUBE_MAP_POSITIVE_X + _t,
                    0,
                    0,
                    0,
                    K[_t].width,
                    K[_t].height,
                    ct,
                    rt,
                    K[_t].data,
                  )
                : e.texImage2D(
                    i.TEXTURE_CUBE_MAP_POSITIVE_X + _t,
                    0,
                    ot,
                    K[_t].width,
                    K[_t].height,
                    0,
                    ct,
                    rt,
                    K[_t].data,
                  );
              for (let V = 0; V < zt.length; V++) {
                let pt = zt[V].image[_t].image;
                Rt
                  ? st &&
                    e.texSubImage2D(
                      i.TEXTURE_CUBE_MAP_POSITIVE_X + _t,
                      V + 1,
                      0,
                      0,
                      pt.width,
                      pt.height,
                      ct,
                      rt,
                      pt.data,
                    )
                  : e.texImage2D(
                      i.TEXTURE_CUBE_MAP_POSITIVE_X + _t,
                      V + 1,
                      ot,
                      pt.width,
                      pt.height,
                      0,
                      ct,
                      rt,
                      pt.data,
                    );
              }
            } else {
              Rt
                ? st && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, 0, 0, 0, ct, rt, K[_t])
                : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, 0, ot, ct, rt, K[_t]);
              for (let V = 0; V < zt.length; V++) {
                let et = zt[V];
                Rt
                  ? st && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, V + 1, 0, 0, ct, rt, et.image[_t])
                  : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + _t, V + 1, ot, ct, rt, et.image[_t]);
              }
            }
        }
        (A(x) && x.mipmapsAutoUpdate === !0 && b(i.TEXTURE_CUBE_MAP),
          (at.__version = $.version),
          x.onUpdate && x.onUpdate(x));
      }
      E.__version = x.version;
    }
    function ue(E, x, F, nt, $, at) {
      let ht = r.convert(F.format, F.colorSpace),
        Y = r.convert(F.type),
        Z = T(F.internalFormat, ht, Y, F.normalized, F.colorSpace),
        lt = n.get(x),
        R = n.get(F);
      if (((R.__renderTarget = x), !lt.__hasExternalTextures)) {
        let K = Math.max(1, x.width >> at),
          X = Math.max(1, x.height >> at);
        $ === i.TEXTURE_3D || $ === i.TEXTURE_2D_ARRAY
          ? e.texImage3D($, at, Z, K, X, x.depth, 0, ht, Y, null)
          : e.texImage2D($, at, Z, K, X, 0, ht, Y, null);
      }
      (e.bindFramebuffer(i.FRAMEBUFFER, E),
        dt(x)
          ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, nt, $, R.__webglTexture, 0, ae(x))
          : ($ === i.TEXTURE_2D || ($ >= i.TEXTURE_CUBE_MAP_POSITIVE_X && $ <= i.TEXTURE_CUBE_MAP_NEGATIVE_Z)) &&
            i.framebufferTexture2D(i.FRAMEBUFFER, nt, $, R.__webglTexture, at),
        e.bindFramebuffer(i.FRAMEBUFFER, null));
    }
    function sn(E, x, F) {
      if ((i.bindRenderbuffer(i.RENDERBUFFER, E), x.depthBuffer)) {
        let nt = x.depthTexture,
          $ = nt && nt.isDepthTexture ? nt.type : null,
          at = g(x.stencilBuffer, $),
          ht = x.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
        (dt(x)
          ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, ae(x), at, x.width, x.height)
          : F
            ? i.renderbufferStorageMultisample(i.RENDERBUFFER, ae(x), at, x.width, x.height)
            : i.renderbufferStorage(i.RENDERBUFFER, at, x.width, x.height),
          i.framebufferRenderbuffer(i.FRAMEBUFFER, ht, i.RENDERBUFFER, E));
      } else {
        let nt = x.textures;
        for (let $ = 0; $ < nt.length; $++) {
          let at = nt[$],
            ht = r.convert(at.format, at.colorSpace),
            Y = r.convert(at.type),
            Z = T(at.internalFormat, ht, Y, at.normalized, at.colorSpace);
          dt(x)
            ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, ae(x), Z, x.width, x.height)
            : F
              ? i.renderbufferStorageMultisample(i.RENDERBUFFER, ae(x), Z, x.width, x.height)
              : i.renderbufferStorage(i.RENDERBUFFER, Z, x.width, x.height);
        }
      }
      i.bindRenderbuffer(i.RENDERBUFFER, null);
    }
    function le(E, x, F) {
      let nt = x.isWebGLCubeRenderTarget === !0;
      if ((e.bindFramebuffer(i.FRAMEBUFFER, E), !(x.depthTexture && x.depthTexture.isDepthTexture)))
        throw new Error('THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.');
      let $ = n.get(x.depthTexture);
      $.__renderTarget = x;
      let at = nt ? x.depthTexture.image[0] : x.depthTexture.image;
      ((!$.__webglTexture || at.width !== x.width || at.height !== x.height) &&
        ((at.width = x.width), (at.height = x.height), (x.depthTexture.needsUpdate = !0)),
        nt ? gt(x.depthTexture, 0) : xt(x.depthTexture, 0));
      let ht = $.__webglTexture,
        Y = ae(x),
        Z = nt ? i.TEXTURE_CUBE_MAP_POSITIVE_X + F : i.TEXTURE_2D,
        lt = x.depthTexture.format === ti ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
      if (x.depthTexture.format === Kn)
        dt(x)
          ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, lt, Z, ht, 0, Y)
          : i.framebufferTexture2D(i.FRAMEBUFFER, lt, Z, ht, 0);
      else if (x.depthTexture.format === ti)
        dt(x)
          ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, lt, Z, ht, 0, Y)
          : i.framebufferTexture2D(i.FRAMEBUFFER, lt, Z, ht, 0);
      else throw new Error('THREE.WebGLTextures: Unknown depthTexture format.');
    }
    function me(E) {
      let x = n.get(E),
        F = E.isWebGLCubeRenderTarget === !0;
      if (x.__boundDepthTexture !== E.depthTexture) {
        let nt = E.depthTexture;
        if ((x.__depthDisposeCallback && x.__depthDisposeCallback(), nt)) {
          let $ = () => {
            (delete x.__boundDepthTexture, delete x.__depthDisposeCallback, nt.removeEventListener('dispose', $));
          };
          (nt.addEventListener('dispose', $), (x.__depthDisposeCallback = $));
        }
        x.__boundDepthTexture = nt;
      }
      if (E.depthTexture && !x.__autoAllocateDepthBuffer)
        if (F) for (let nt = 0; nt < 6; nt++) le(x.__webglFramebuffer[nt], E, nt);
        else E.texture.mipmaps.length > 0 ? le(x.__webglFramebuffer[0], E, 0) : le(x.__webglFramebuffer, E, 0);
      else if (F) {
        x.__webglDepthbuffer = [];
        for (let nt = 0; nt < 6; nt++)
          if ((e.bindFramebuffer(i.FRAMEBUFFER, x.__webglFramebuffer[nt]), x.__webglDepthbuffer[nt] === void 0))
            ((x.__webglDepthbuffer[nt] = i.createRenderbuffer()), sn(x.__webglDepthbuffer[nt], E, !1));
          else {
            let $ = E.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
              at = x.__webglDepthbuffer[nt];
            (i.bindRenderbuffer(i.RENDERBUFFER, at), i.framebufferRenderbuffer(i.FRAMEBUFFER, $, i.RENDERBUFFER, at));
          }
      } else if (
        (E.texture.mipmaps.length > 0
          ? e.bindFramebuffer(i.FRAMEBUFFER, x.__webglFramebuffer[0])
          : e.bindFramebuffer(i.FRAMEBUFFER, x.__webglFramebuffer),
        x.__webglDepthbuffer === void 0)
      )
        ((x.__webglDepthbuffer = i.createRenderbuffer()), sn(x.__webglDepthbuffer, E, !1));
      else {
        let $ = E.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
          at = x.__webglDepthbuffer;
        (i.bindRenderbuffer(i.RENDERBUFFER, at), i.framebufferRenderbuffer(i.FRAMEBUFFER, $, i.RENDERBUFFER, at));
      }
      e.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    function Oe(E, x, F) {
      let nt = n.get(E);
      (x !== void 0 && ue(nt.__webglFramebuffer, E, E.texture, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, 0),
        F !== void 0 && me(E));
    }
    function We(E) {
      let x = E.texture,
        F = n.get(E),
        nt = n.get(x);
      (E.addEventListener('dispose', O), U(E));
      let $ = E.textures,
        at = E.isWebGLCubeRenderTarget === !0,
        ht = $.length > 1;
      if (
        (ht ||
          (nt.__webglTexture === void 0 && (nt.__webglTexture = i.createTexture()),
          (nt.__version = x.version),
          a.memory.textures++),
        at)
      ) {
        F.__webglFramebuffer = [];
        for (let Y = 0; Y < 6; Y++)
          if (x.mipmaps.length > 0) {
            F.__webglFramebuffer[Y] = [];
            for (let Z = 0; Z < x.mipmaps.length; Z++) F.__webglFramebuffer[Y][Z] = i.createFramebuffer();
          } else F.__webglFramebuffer[Y] = i.createFramebuffer();
      } else {
        if (x.mipmaps.length > 0) {
          F.__webglFramebuffer = [];
          for (let Y = 0; Y < x.mipmaps.length; Y++) F.__webglFramebuffer[Y] = i.createFramebuffer();
        } else F.__webglFramebuffer = i.createFramebuffer();
        if (ht)
          for (let Y = 0, Z = $.length; Y < Z; Y++) {
            let lt = n.get($[Y]);
            lt.__webglTexture === void 0 && ((lt.__webglTexture = i.createTexture()), a.memory.textures++);
          }
        if (E.samples > 0 && dt(E) === !1) {
          ((F.__webglMultisampledFramebuffer = i.createFramebuffer()),
            (F.__webglColorRenderbuffer = []),
            e.bindFramebuffer(i.FRAMEBUFFER, F.__webglMultisampledFramebuffer));
          for (let Y = 0; Y < $.length; Y++) {
            let Z = $[Y];
            ((F.__webglColorRenderbuffer[Y] = i.createRenderbuffer()),
              i.bindRenderbuffer(i.RENDERBUFFER, F.__webglColorRenderbuffer[Y]));
            let lt = r.convert(Z.format, Z.colorSpace),
              R = r.convert(Z.type),
              K = T(Z.internalFormat, lt, R, Z.normalized, Z.colorSpace, E.isXRRenderTarget === !0),
              X = ae(E);
            (i.renderbufferStorageMultisample(i.RENDERBUFFER, X, K, E.width, E.height),
              i.framebufferRenderbuffer(
                i.FRAMEBUFFER,
                i.COLOR_ATTACHMENT0 + Y,
                i.RENDERBUFFER,
                F.__webglColorRenderbuffer[Y],
              ));
          }
          (i.bindRenderbuffer(i.RENDERBUFFER, null),
            E.depthBuffer &&
              ((F.__webglDepthRenderbuffer = i.createRenderbuffer()), sn(F.__webglDepthRenderbuffer, E, !0)),
            e.bindFramebuffer(i.FRAMEBUFFER, null));
        }
      }
      if (at) {
        (e.bindTexture(i.TEXTURE_CUBE_MAP, nt.__webglTexture), te(i.TEXTURE_CUBE_MAP, x));
        for (let Y = 0; Y < 6; Y++)
          if (x.mipmaps.length > 0)
            for (let Z = 0; Z < x.mipmaps.length; Z++)
              ue(F.__webglFramebuffer[Y][Z], E, x, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, Z);
          else ue(F.__webglFramebuffer[Y], E, x, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, 0);
        (A(x)
          ? b(i.TEXTURE_CUBE_MAP)
          : x.mipmaps.length > 0 && i.texParameteri(i.TEXTURE_CUBE_MAP, i.TEXTURE_MAX_LEVEL, x.mipmaps.length - 1),
          e.unbindTexture());
      } else if (ht) {
        for (let Y = 0, Z = $.length; Y < Z; Y++) {
          let lt = $[Y],
            R = n.get(lt),
            K = i.TEXTURE_2D;
          ((E.isWebGL3DRenderTarget || E.isWebGLArrayRenderTarget) &&
            (K = E.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY),
            e.bindTexture(K, R.__webglTexture),
            te(K, lt),
            ue(F.__webglFramebuffer, E, lt, i.COLOR_ATTACHMENT0 + Y, K, 0),
            A(lt) && b(K));
        }
        e.unbindTexture();
      } else {
        let Y = i.TEXTURE_2D;
        if (
          ((E.isWebGL3DRenderTarget || E.isWebGLArrayRenderTarget) &&
            (Y = E.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY),
          e.bindTexture(Y, nt.__webglTexture),
          te(Y, x),
          x.mipmaps.length > 0)
        )
          for (let Z = 0; Z < x.mipmaps.length; Z++) ue(F.__webglFramebuffer[Z], E, x, i.COLOR_ATTACHMENT0, Y, Z);
        else ue(F.__webglFramebuffer, E, x, i.COLOR_ATTACHMENT0, Y, 0);
        (A(x) ? b(Y) : x.mipmaps.length > 0 && i.texParameteri(Y, i.TEXTURE_MAX_LEVEL, x.mipmaps.length - 1),
          e.unbindTexture());
      }
      E.depthBuffer && me(E);
    }
    function D(E) {
      let x = E.textures;
      for (let F = 0, nt = x.length; F < nt; F++) {
        let $ = x[F];
        if (A($) && $.mipmapsAutoUpdate === !0) {
          let at = w(E),
            ht = n.get($).__webglTexture;
          (e.bindTexture(at, ht), b(at), e.unbindTexture());
        }
      }
    }
    let Ae = [];
    function re(E) {
      if (E.samples > 0) {
        if (dt(E) === !1) {
          let x = E.textures,
            F = E.width,
            nt = E.height,
            $ = i.COLOR_BUFFER_BIT,
            at = E.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
            ht = n.get(E),
            Y = x.length > 1;
          if (Y)
            for (let lt = 0; lt < x.length; lt++)
              (e.bindFramebuffer(i.FRAMEBUFFER, ht.__webglMultisampledFramebuffer),
                i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + lt, i.RENDERBUFFER, null),
                e.bindFramebuffer(i.FRAMEBUFFER, ht.__webglFramebuffer),
                i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + lt, i.TEXTURE_2D, null, 0));
          (e.bindFramebuffer(i.READ_FRAMEBUFFER, ht.__webglMultisampledFramebuffer),
            E.texture.mipmaps.length > 0
              ? e.bindFramebuffer(i.DRAW_FRAMEBUFFER, ht.__webglFramebuffer[0])
              : e.bindFramebuffer(i.DRAW_FRAMEBUFFER, ht.__webglFramebuffer));
          for (let lt = 0; lt < x.length; lt++) {
            if (
              (E.resolveDepthBuffer &&
                (E.depthBuffer && ($ |= i.DEPTH_BUFFER_BIT),
                E.stencilBuffer && E.resolveStencilBuffer && ($ |= i.STENCIL_BUFFER_BIT)),
              Y)
            ) {
              i.framebufferRenderbuffer(
                i.READ_FRAMEBUFFER,
                i.COLOR_ATTACHMENT0,
                i.RENDERBUFFER,
                ht.__webglColorRenderbuffer[lt],
              );
              let R = n.get(x[lt]).__webglTexture;
              i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, R, 0);
            }
            (i.blitFramebuffer(0, 0, F, nt, 0, 0, F, nt, $, i.NEAREST),
              l === !0 &&
                ((Ae.length = 0),
                Ae.push(i.COLOR_ATTACHMENT0 + lt),
                E.depthBuffer && E.storeMultisampledDepthBuffer === !1 && Ae.push(at),
                i.invalidateFramebuffer(i.READ_FRAMEBUFFER, Ae)));
          }
          if ((e.bindFramebuffer(i.READ_FRAMEBUFFER, null), e.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), Y))
            for (let lt = 0; lt < x.length; lt++) {
              (e.bindFramebuffer(i.FRAMEBUFFER, ht.__webglMultisampledFramebuffer),
                i.framebufferRenderbuffer(
                  i.FRAMEBUFFER,
                  i.COLOR_ATTACHMENT0 + lt,
                  i.RENDERBUFFER,
                  ht.__webglColorRenderbuffer[lt],
                ));
              let R = n.get(x[lt]).__webglTexture;
              (e.bindFramebuffer(i.FRAMEBUFFER, ht.__webglFramebuffer),
                i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + lt, i.TEXTURE_2D, R, 0));
            }
          e.bindFramebuffer(i.DRAW_FRAMEBUFFER, ht.__webglMultisampledFramebuffer);
        } else if (E.depthBuffer && E.storeMultisampledDepthBuffer === !1 && l) {
          let x = E.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
          i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, [x]);
        }
      }
    }
    function ae(E) {
      return Math.min(s.maxSamples, E.samples);
    }
    function dt(E) {
      let x = n.get(E);
      return E.samples > 0 && t.has('WEBGL_multisampled_render_to_texture') === !0 && x.__useRenderToTexture !== !1;
    }
    function ie(E) {
      let x = a.render.frame;
      h.get(E) !== x && (h.set(E, x), E.update());
    }
    function bt(E, x) {
      let F = E.colorSpace,
        nt = E.format,
        $ = E.type;
      return (
        E.isCompressedTexture === !0 ||
          E.isVideoTexture === !0 ||
          (F !== Js &&
            F !== ei &&
            ($t.getTransfer(F) === se
              ? (nt !== Cn || $ !== gn) &&
                Dt('WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.')
              : Ft('WebGLTextures: Unsupported texture color space:', F))),
        x
      );
    }
    function Pt(E) {
      return (
        typeof HTMLImageElement != 'undefined' && E instanceof HTMLImageElement
          ? ((c.width = E.naturalWidth || E.width), (c.height = E.naturalHeight || E.height))
          : typeof VideoFrame != 'undefined' && E instanceof VideoFrame
            ? ((c.width = E.displayWidth), (c.height = E.displayHeight))
            : ((c.width = E.width), (c.height = E.height)),
        c
      );
    }
    ((this.allocateTextureUnit = Bt),
      (this.resetTextureUnits = j),
      (this.getTextureUnits = tt),
      (this.setTextureUnits = St),
      (this.setTexture2D = xt),
      (this.setTexture2DArray = yt),
      (this.setTexture3D = Ct),
      (this.setTextureCube = gt),
      (this.rebindTextures = Oe),
      (this.setupRenderTarget = We),
      (this.updateRenderTargetMipmap = D),
      (this.updateMultisampleRenderTarget = re),
      (this.setupDepthRenderbuffer = me),
      (this.setupFrameBufferTexture = ue),
      (this.useMultisampledRTT = dt),
      (this.dispose = H));
  }
  function S0(i, t) {
    function e(n, s = ei) {
      let r,
        a = $t.getTransfer(s);
      if (n === gn) return i.UNSIGNED_BYTE;
      if (n === eo) return i.UNSIGNED_SHORT_4_4_4_4;
      if (n === no) return i.UNSIGNED_SHORT_5_5_5_1;
      if (n === ql) return i.UNSIGNED_INT_5_9_9_9_REV;
      if (n === Yl) return i.UNSIGNED_INT_10F_11F_11F_REV;
      if (n === Wl) return i.BYTE;
      if (n === Xl) return i.SHORT;
      if (n === Cs) return i.UNSIGNED_SHORT;
      if (n === to) return i.INT;
      if (n === An) return i.UNSIGNED_INT;
      if (n === Sn) return i.FLOAT;
      if (n === Rn) return i.HALF_FLOAT;
      if (n === Zl) return i.ALPHA;
      if (n === Jl) return i.RGB;
      if (n === Cn) return i.RGBA;
      if (n === Kn) return i.DEPTH_COMPONENT;
      if (n === ti) return i.DEPTH_STENCIL;
      if (n === io) return i.RED;
      if (n === so) return i.RED_INTEGER;
      if (n === vi) return i.RG;
      if (n === ro) return i.RG_INTEGER;
      if (n === ao) return i.RGBA_INTEGER;
      if (n === br || n === Er || n === Tr || n === wr)
        if (a === se)
          if (((r = t.get('WEBGL_compressed_texture_s3tc_srgb')), r !== null)) {
            if (n === br) return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;
            if (n === Er) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
            if (n === Tr) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
            if (n === wr) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
          } else return null;
        else if (((r = t.get('WEBGL_compressed_texture_s3tc')), r !== null)) {
          if (n === br) return r.COMPRESSED_RGB_S3TC_DXT1_EXT;
          if (n === Er) return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;
          if (n === Tr) return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;
          if (n === wr) return r.COMPRESSED_RGBA_S3TC_DXT5_EXT;
        } else return null;
      if (n === oo || n === lo || n === co || n === ho)
        if (((r = t.get('WEBGL_compressed_texture_pvrtc')), r !== null)) {
          if (n === oo) return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
          if (n === lo) return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
          if (n === co) return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
          if (n === ho) return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
        } else return null;
      if (n === uo || n === fo || n === po || n === mo || n === go || n === Ar || n === _o)
        if (((r = t.get('WEBGL_compressed_texture_etc')), r !== null)) {
          if (n === uo || n === fo) return a === se ? r.COMPRESSED_SRGB8_ETC2 : r.COMPRESSED_RGB8_ETC2;
          if (n === po) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : r.COMPRESSED_RGBA8_ETC2_EAC;
          if (n === mo) return r.COMPRESSED_R11_EAC;
          if (n === go) return r.COMPRESSED_SIGNED_R11_EAC;
          if (n === Ar) return r.COMPRESSED_RG11_EAC;
          if (n === _o) return r.COMPRESSED_SIGNED_RG11_EAC;
        } else return null;
      if (
        n === xo ||
        n === vo ||
        n === yo ||
        n === So ||
        n === Mo ||
        n === bo ||
        n === Eo ||
        n === To ||
        n === wo ||
        n === Ao ||
        n === Ro ||
        n === Co ||
        n === Po ||
        n === Io
      )
        if (((r = t.get('WEBGL_compressed_texture_astc')), r !== null)) {
          if (n === xo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : r.COMPRESSED_RGBA_ASTC_4x4_KHR;
          if (n === vo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : r.COMPRESSED_RGBA_ASTC_5x4_KHR;
          if (n === yo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : r.COMPRESSED_RGBA_ASTC_5x5_KHR;
          if (n === So) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : r.COMPRESSED_RGBA_ASTC_6x5_KHR;
          if (n === Mo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : r.COMPRESSED_RGBA_ASTC_6x6_KHR;
          if (n === bo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : r.COMPRESSED_RGBA_ASTC_8x5_KHR;
          if (n === Eo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : r.COMPRESSED_RGBA_ASTC_8x6_KHR;
          if (n === To) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : r.COMPRESSED_RGBA_ASTC_8x8_KHR;
          if (n === wo) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : r.COMPRESSED_RGBA_ASTC_10x5_KHR;
          if (n === Ao) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : r.COMPRESSED_RGBA_ASTC_10x6_KHR;
          if (n === Ro) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : r.COMPRESSED_RGBA_ASTC_10x8_KHR;
          if (n === Co) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : r.COMPRESSED_RGBA_ASTC_10x10_KHR;
          if (n === Po) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : r.COMPRESSED_RGBA_ASTC_12x10_KHR;
          if (n === Io) return a === se ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : r.COMPRESSED_RGBA_ASTC_12x12_KHR;
        } else return null;
      if (n === Lo || n === Do || n === No)
        if (((r = t.get('EXT_texture_compression_bptc')), r !== null)) {
          if (n === Lo) return a === se ? r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : r.COMPRESSED_RGBA_BPTC_UNORM_EXT;
          if (n === Do) return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
          if (n === No) return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
        } else return null;
      if (n === Uo || n === Fo || n === Rr || n === Oo)
        if (((r = t.get('EXT_texture_compression_rgtc')), r !== null)) {
          if (n === Uo) return r.COMPRESSED_RED_RGTC1_EXT;
          if (n === Fo) return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;
          if (n === Rr) return r.COMPRESSED_RED_GREEN_RGTC2_EXT;
          if (n === Oo) return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
        } else return null;
      return n === Bi ? i.UNSIGNED_INT_24_8 : i[n] !== void 0 ? i[n] : null;
    }
    return { convert: e };
  }
  var M0 = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`,
    b0 = `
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

}`,
    Ec = class {
      constructor() {
        ((this.texture = null), (this.mesh = null), (this.depthNear = 0), (this.depthFar = 0));
      }
      init(t, e) {
        if (this.texture === null) {
          let n = new pr(t.texture);
          ((t.depthNear !== e.depthNear || t.depthFar !== e.depthFar) &&
            ((this.depthNear = t.depthNear), (this.depthFar = t.depthFar)),
            (this.texture = n));
        }
      }
      getMesh(t) {
        if (this.texture !== null && this.mesh === null) {
          let e = t.cameras[0].viewport,
            n = new on({
              vertexShader: M0,
              fragmentShader: b0,
              uniforms: {
                depthColor: { value: this.texture },
                depthWidth: { value: e.z },
                depthHeight: { value: e.w },
              },
            });
          this.mesh = new Ie(new di(20, 20), n);
        }
        return this.mesh;
      }
      reset() {
        ((this.texture = null), (this.mesh = null));
      }
      getDepthTexture() {
        return this.texture;
      }
    },
    Tc = class extends Dn {
      constructor(t, e) {
        super();
        let n = this,
          s = null,
          r = 1,
          a = null,
          o = 'local-floor',
          l = 1,
          c = null,
          h = null,
          f = null,
          u = null,
          m = null,
          _ = null,
          y = typeof XRWebGLBinding != 'undefined',
          p = new Ec(),
          d = {},
          M = e.getContextAttributes(),
          A = null,
          b = null,
          w = [],
          T = [],
          g = new Ht(),
          S = null,
          U = null,
          I = new Ze();
        I.viewport = new Kt();
        let N = new Ze();
        N.viewport = new Kt();
        let O = [I, N],
          W = new Ja(),
          C = null,
          H = null;
        ((this.cameraAutoUpdate = !0),
          (this.enabled = !1),
          (this.isPresenting = !1),
          (this.getController = function (Q) {
            let xt = w[Q];
            return (xt === void 0 && ((xt = new xs()), (w[Q] = xt)), xt.getTargetRaySpace());
          }),
          (this.getControllerGrip = function (Q) {
            let xt = w[Q];
            return (xt === void 0 && ((xt = new xs()), (w[Q] = xt)), xt.getGripSpace());
          }),
          (this.getHand = function (Q) {
            let xt = w[Q];
            return (xt === void 0 && ((xt = new xs()), (w[Q] = xt)), xt.getHandSpace());
          }));
        function J(Q) {
          let xt = T.indexOf(Q.inputSource);
          if (xt === -1) return;
          let yt = w[xt];
          yt !== void 0 &&
            (yt.update(Q.inputSource, Q.frame, c || a), yt.dispatchEvent({ type: Q.type, data: Q.inputSource }));
        }
        function k() {
          (s.removeEventListener('select', J),
            s.removeEventListener('selectstart', J),
            s.removeEventListener('selectend', J),
            s.removeEventListener('squeeze', J),
            s.removeEventListener('squeezestart', J),
            s.removeEventListener('squeezeend', J),
            s.removeEventListener('end', k),
            s.removeEventListener('inputsourceschange', it));
          for (let Q = 0; Q < w.length; Q++) {
            let xt = T[Q];
            xt !== null && ((T[Q] = null), w[Q].disconnect(xt));
          }
          ((C = null), (H = null), p.reset());
          for (let Q in d) delete d[Q];
          if (
            (t.setRenderTarget(A),
            (m = null),
            (u = null),
            (f = null),
            (s = null),
            (b = null),
            Bt.stop(),
            (n.isPresenting = !1),
            t.setPixelRatio(S),
            t.setSize(g.width, g.height, !1),
            U !== null)
          ) {
            let Q = U.camera;
            ((Q.fov = U.fov), (Q.zoom = U.zoom), Q.updateProjectionMatrix(), (U = null));
          }
          n.dispatchEvent({ type: 'sessionend' });
        }
        ((this.setFramebufferScaleFactor = function (Q) {
          ((r = Q), n.isPresenting === !0 && Dt('WebXRManager: Cannot change framebuffer scale while presenting.'));
        }),
          (this.setReferenceSpaceType = function (Q) {
            ((o = Q),
              n.isPresenting === !0 && Dt('WebXRManager: Cannot change reference space type while presenting.'));
          }),
          (this.getReferenceSpace = function () {
            return c || a;
          }),
          (this.setReferenceSpace = function (Q) {
            c = Q;
          }),
          (this.getBaseLayer = function () {
            return u !== null ? u : m;
          }),
          (this.getBinding = function () {
            return (f === null && y && (f = new XRWebGLBinding(s, e)), f);
          }),
          (this.getFrame = function () {
            return _;
          }),
          (this.getSession = function () {
            return s;
          }),
          (this.setSession = async function (Q) {
            if (((s = Q), s !== null)) {
              if (
                ((A = t.getRenderTarget()),
                s.addEventListener('select', J),
                s.addEventListener('selectstart', J),
                s.addEventListener('selectend', J),
                s.addEventListener('squeeze', J),
                s.addEventListener('squeezestart', J),
                s.addEventListener('squeezeend', J),
                s.addEventListener('end', k),
                s.addEventListener('inputsourceschange', it),
                M.xrCompatible !== !0 && (await e.makeXRCompatible()),
                (S = t.getPixelRatio()),
                t.getSize(g),
                y && 'createProjectionLayer' in XRWebGLBinding.prototype)
              ) {
                let yt = null,
                  Ct = null,
                  gt = null;
                M.depth &&
                  ((gt = M.stencil ? e.DEPTH24_STENCIL8 : e.DEPTH_COMPONENT24),
                  (yt = M.stencil ? ti : Kn),
                  (Ct = M.stencil ? Bi : An));
                let Nt = { colorFormat: e.RGBA8, depthFormat: gt, scaleFactor: r };
                ((f = this.getBinding()),
                  (u = f.createProjectionLayer(Nt)),
                  s.updateRenderState({ layers: [u] }),
                  t.setPixelRatio(1),
                  t.setSize(u.textureWidth, u.textureHeight, !1),
                  (b = new fn(u.textureWidth, u.textureHeight, {
                    format: Cn,
                    type: gn,
                    depthTexture: new Qn(
                      u.textureWidth,
                      u.textureHeight,
                      Ct,
                      void 0,
                      void 0,
                      void 0,
                      void 0,
                      void 0,
                      void 0,
                      yt,
                    ),
                    stencilBuffer: M.stencil,
                    colorSpace: t.outputColorSpace,
                    samples: M.antialias ? 4 : 0,
                    resolveDepthBuffer: u.ignoreDepthValues === !1,
                    resolveStencilBuffer: u.ignoreDepthValues === !1,
                    storeMultisampledDepthBuffer: u.ignoreDepthValues === !1,
                    storeMultisampledStencilBuffer: u.ignoreDepthValues === !1,
                  })));
              } else {
                let yt = {
                  antialias: M.antialias,
                  alpha: !0,
                  depth: M.depth,
                  stencil: M.stencil,
                  framebufferScaleFactor: r,
                };
                ((m = new XRWebGLLayer(s, e, yt)),
                  s.updateRenderState({ baseLayer: m }),
                  t.setPixelRatio(1),
                  t.setSize(m.framebufferWidth, m.framebufferHeight, !1),
                  (b = new fn(m.framebufferWidth, m.framebufferHeight, {
                    format: Cn,
                    type: gn,
                    colorSpace: t.outputColorSpace,
                    stencilBuffer: M.stencil,
                    resolveDepthBuffer: m.ignoreDepthValues === !1,
                    resolveStencilBuffer: m.ignoreDepthValues === !1,
                    storeMultisampledDepthBuffer: m.ignoreDepthValues === !1,
                    storeMultisampledStencilBuffer: m.ignoreDepthValues === !1,
                  })));
              }
              ((b.isXRRenderTarget = !0),
                this.setFoveation(l),
                (c = null),
                (a = await s.requestReferenceSpace(o)),
                Bt.setContext(s),
                Bt.start(),
                (n.isPresenting = !0),
                n.dispatchEvent({ type: 'sessionstart' }));
            }
          }),
          (this.getEnvironmentBlendMode = function () {
            if (s !== null) return s.environmentBlendMode;
          }),
          (this.getDepthTexture = function () {
            return p.getDepthTexture();
          }));
        function it(Q) {
          for (let xt = 0; xt < Q.removed.length; xt++) {
            let yt = Q.removed[xt],
              Ct = T.indexOf(yt);
            Ct >= 0 && ((T[Ct] = null), w[Ct].disconnect(yt));
          }
          for (let xt = 0; xt < Q.added.length; xt++) {
            let yt = Q.added[xt],
              Ct = T.indexOf(yt);
            if (Ct === -1) {
              for (let Nt = 0; Nt < w.length; Nt++)
                if (Nt >= T.length) {
                  (T.push(yt), (Ct = Nt));
                  break;
                } else if (T[Nt] === null) {
                  ((T[Nt] = yt), (Ct = Nt));
                  break;
                }
              if (Ct === -1) break;
            }
            let gt = w[Ct];
            gt && gt.connect(yt);
          }
        }
        function q(Q, xt) {
          (xt === null ? Q.matrixWorld.copy(Q.matrix) : Q.matrixWorld.multiplyMatrices(xt.matrixWorld, Q.matrix),
            Q.matrixWorldInverse.copy(Q.matrixWorld).invert());
        }
        this.updateCamera = function (Q) {
          if (s === null) return;
          let xt = Q.near,
            yt = Q.far;
          (p.texture !== null && (p.depthNear > 0 && (xt = p.depthNear), p.depthFar > 0 && (yt = p.depthFar)),
            (W.near = N.near = I.near = xt),
            (W.far = N.far = I.far = yt),
            (C !== W.near || H !== W.far) &&
              (s.updateRenderState({ depthNear: W.near, depthFar: W.far }), (C = W.near), (H = W.far)),
            (W.layers.mask = Q.layers.mask | 6),
            (I.layers.mask = W.layers.mask & -5),
            (N.layers.mask = W.layers.mask & -3));
          let Ct = Q.parent,
            gt = W.cameras;
          q(W, Ct);
          for (let Nt = 0; Nt < gt.length; Nt++) q(gt[Nt], Ct);
          (W.projectionMatrix.copy(I.projectionMatrix),
            W.projectionMatrixInverse.copy(I.projectionMatrixInverse),
            U === null && Q.isPerspectiveCamera && (U = { camera: Q, fov: Q.fov, zoom: Q.zoom }),
            j(Q, W, Ct));
        };
        function j(Q, xt, yt) {
          (yt === null
            ? Q.matrix.copy(xt.matrixWorld)
            : (Q.matrix.copy(yt.matrixWorld), Q.matrix.invert(), Q.matrix.multiply(xt.matrixWorld)),
            Q.matrix.decompose(Q.position, Q.quaternion, Q.scale),
            Q.updateMatrixWorld(!0),
            Q.projectionMatrix.copy(xt.projectionMatrix),
            Q.projectionMatrixInverse.copy(xt.projectionMatrixInverse),
            Q.isPerspectiveCamera && ((Q.fov = gs * 2 * Math.atan(1 / Q.projectionMatrix.elements[5])), (Q.zoom = 1)));
        }
        ((this.getCamera = function () {
          return W;
        }),
          (this.getFoveation = function () {
            if (!(u === null && m === null)) return l;
          }),
          (this.setFoveation = function (Q) {
            ((l = Q),
              u !== null && (u.fixedFoveation = Q),
              m !== null && m.fixedFoveation !== void 0 && (m.fixedFoveation = Q));
          }),
          (this.hasDepthSensing = function () {
            return p.texture !== null;
          }),
          (this.getDepthSensingMesh = function () {
            return p.getMesh(W);
          }),
          (this.getCameraTexture = function (Q) {
            return d[Q];
          }));
        let tt = null;
        function St(Q, xt) {
          if (((h = xt.getViewerPose(c || a)), (_ = xt), h !== null)) {
            let yt = h.views;
            m !== null && (t.setRenderTargetFramebuffer(b, m.framebuffer), t.setRenderTarget(b));
            let Ct = !1;
            yt.length !== W.cameras.length && ((W.cameras.length = 0), (Ct = !0));
            for (let It = 0; It < yt.length; It++) {
              let te = yt[It],
                ne = null;
              if (m !== null) ne = m.getViewport(te);
              else {
                let Ee = f.getViewSubImage(u, te);
                ((ne = Ee.viewport),
                  It === 0 &&
                    (t.setRenderTargetTextures(b, Ee.colorTexture, Ee.depthStencilTexture), t.setRenderTarget(b)));
              }
              let Xt = O[It];
              (Xt === void 0 && ((Xt = new Ze()), Xt.layers.enable(It), (Xt.viewport = new Kt()), (O[It] = Xt)),
                Xt.matrix.fromArray(te.transform.matrix),
                Xt.matrix.decompose(Xt.position, Xt.quaternion, Xt.scale),
                Xt.projectionMatrix.fromArray(te.projectionMatrix),
                Xt.projectionMatrixInverse.copy(Xt.projectionMatrix).invert(),
                Xt.viewport.set(ne.x, ne.y, ne.width, ne.height),
                It === 0 && (W.matrix.copy(Xt.matrix), W.matrix.decompose(W.position, W.quaternion, W.scale)),
                Ct === !0 && W.cameras.push(Xt));
            }
            let gt = s.enabledFeatures;
            if (gt && gt.includes('depth-sensing') && s.depthUsage == 'gpu-optimized' && y) {
              f = n.getBinding();
              let It = f.getDepthInformation(yt[0]);
              It && It.isValid && It.texture && p.init(It, s.renderState);
            }
            if (gt && gt.includes('camera-access') && y) {
              (t.state.unbindTexture(), (f = n.getBinding()));
              for (let It = 0; It < yt.length; It++) {
                let te = yt[It].camera;
                if (te) {
                  let ne = d[te];
                  ne || ((ne = new pr()), (d[te] = ne));
                  let Xt = f.getCameraImage(te);
                  ne.sourceTexture = Xt;
                }
              }
            }
          }
          for (let yt = 0; yt < w.length; yt++) {
            let Ct = T[yt],
              gt = w[yt];
            Ct !== null && gt !== void 0 && gt.update(Ct, xt, c || a);
          }
          (tt && tt(Q, xt), xt.detectedPlanes && n.dispatchEvent({ type: 'planesdetected', data: xt }), (_ = null));
        }
        let Bt = new Su();
        (Bt.setAnimationLoop(St),
          (this.setAnimationLoop = function (Q) {
            tt = Q;
          }),
          (this.dispose = function () {}));
      }
    },
    E0 = new jt(),
    Iu = new Gt();
  Iu.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
  function T0(i, t) {
    function e(p, d) {
      (p.matrixAutoUpdate === !0 && p.updateMatrix(), d.value.copy(p.matrix));
    }
    function n(p, d) {
      (d.color.getRGB(p.fogColor.value, oc(i)),
        d.isFog
          ? ((p.fogNear.value = d.near), (p.fogFar.value = d.far))
          : d.isFogExp2 && (p.fogDensity.value = d.density));
    }
    function s(p, d, M, A, b) {
      d.isNodeMaterial
        ? (d.uniformsNeedUpdate = !1)
        : d.isMeshBasicMaterial
          ? r(p, d)
          : d.isMeshLambertMaterial
            ? (r(p, d), d.envMap && (p.envMapIntensity.value = d.envMapIntensity))
            : d.isMeshToonMaterial
              ? (r(p, d), f(p, d))
              : d.isMeshPhongMaterial
                ? (r(p, d), h(p, d), d.envMap && (p.envMapIntensity.value = d.envMapIntensity))
                : d.isMeshStandardMaterial
                  ? (r(p, d), u(p, d), d.isMeshPhysicalMaterial && m(p, d, b))
                  : d.isMeshMatcapMaterial
                    ? (r(p, d), _(p, d))
                    : d.isMeshDepthMaterial
                      ? r(p, d)
                      : d.isMeshDistanceMaterial
                        ? (r(p, d), y(p, d))
                        : d.isMeshNormalMaterial
                          ? r(p, d)
                          : d.isLineBasicMaterial
                            ? (a(p, d), d.isLineDashedMaterial && o(p, d))
                            : d.isPointsMaterial
                              ? l(p, d, M, A)
                              : d.isSpriteMaterial
                                ? c(p, d)
                                : d.isShadowMaterial
                                  ? (p.color.value.copy(d.color), (p.opacity.value = d.opacity))
                                  : d.isShaderMaterial && (d.uniformsNeedUpdate = !1);
    }
    function r(p, d) {
      ((p.opacity.value = d.opacity),
        d.color && p.diffuse.value.copy(d.color),
        d.emissive && p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),
        d.map && ((p.map.value = d.map), e(d.map, p.mapTransform)),
        d.alphaMap && ((p.alphaMap.value = d.alphaMap), e(d.alphaMap, p.alphaMapTransform)),
        d.bumpMap &&
          ((p.bumpMap.value = d.bumpMap),
          e(d.bumpMap, p.bumpMapTransform),
          (p.bumpScale.value = d.bumpScale),
          d.side === tn && (p.bumpScale.value *= -1)),
        d.normalMap &&
          ((p.normalMap.value = d.normalMap),
          e(d.normalMap, p.normalMapTransform),
          p.normalScale.value.copy(d.normalScale),
          d.side === tn && p.normalScale.value.negate()),
        d.displacementMap &&
          ((p.displacementMap.value = d.displacementMap),
          e(d.displacementMap, p.displacementMapTransform),
          (p.displacementScale.value = d.displacementScale),
          (p.displacementBias.value = d.displacementBias)),
        d.emissiveMap && ((p.emissiveMap.value = d.emissiveMap), e(d.emissiveMap, p.emissiveMapTransform)),
        d.specularMap && ((p.specularMap.value = d.specularMap), e(d.specularMap, p.specularMapTransform)),
        d.alphaTest > 0 && (p.alphaTest.value = d.alphaTest));
      let M = t.get(d),
        A = M.envMap,
        b = M.envMapRotation;
      (A &&
        ((p.envMap.value = A),
        p.envMapRotation.value.setFromMatrix4(E0.makeRotationFromEuler(b)).transpose(),
        A.isCubeTexture && A.isRenderTargetTexture === !1 && p.envMapRotation.value.premultiply(Iu),
        (p.reflectivity.value = d.reflectivity),
        (p.ior.value = d.ior),
        (p.refractionRatio.value = d.refractionRatio)),
        d.lightMap &&
          ((p.lightMap.value = d.lightMap),
          (p.lightMapIntensity.value = d.lightMapIntensity),
          e(d.lightMap, p.lightMapTransform)),
        d.aoMap &&
          ((p.aoMap.value = d.aoMap), (p.aoMapIntensity.value = d.aoMapIntensity), e(d.aoMap, p.aoMapTransform)));
    }
    function a(p, d) {
      (p.diffuse.value.copy(d.color),
        (p.opacity.value = d.opacity),
        d.map && ((p.map.value = d.map), e(d.map, p.mapTransform)));
    }
    function o(p, d) {
      ((p.dashSize.value = d.dashSize), (p.totalSize.value = d.dashSize + d.gapSize), (p.scale.value = d.scale));
    }
    function l(p, d, M, A) {
      (p.diffuse.value.copy(d.color),
        (p.opacity.value = d.opacity),
        (p.size.value = d.size * M),
        (p.scale.value = A * 0.5),
        d.map && ((p.map.value = d.map), e(d.map, p.uvTransform)),
        d.alphaMap && ((p.alphaMap.value = d.alphaMap), e(d.alphaMap, p.alphaMapTransform)),
        d.alphaTest > 0 && (p.alphaTest.value = d.alphaTest));
    }
    function c(p, d) {
      (p.diffuse.value.copy(d.color),
        (p.opacity.value = d.opacity),
        (p.rotation.value = d.rotation),
        d.map && ((p.map.value = d.map), e(d.map, p.mapTransform)),
        d.alphaMap && ((p.alphaMap.value = d.alphaMap), e(d.alphaMap, p.alphaMapTransform)),
        d.alphaTest > 0 && (p.alphaTest.value = d.alphaTest));
    }
    function h(p, d) {
      (p.specular.value.copy(d.specular), (p.shininess.value = Math.max(d.shininess, 1e-4)));
    }
    function f(p, d) {
      d.gradientMap && (p.gradientMap.value = d.gradientMap);
    }
    function u(p, d) {
      ((p.metalness.value = d.metalness),
        d.metalnessMap && ((p.metalnessMap.value = d.metalnessMap), e(d.metalnessMap, p.metalnessMapTransform)),
        (p.roughness.value = d.roughness),
        d.roughnessMap && ((p.roughnessMap.value = d.roughnessMap), e(d.roughnessMap, p.roughnessMapTransform)),
        d.envMap && (p.envMapIntensity.value = d.envMapIntensity));
    }
    function m(p, d, M) {
      ((p.ior.value = d.ior),
        d.diffuseRoughness > 0 &&
          ((p.diffuseRoughness.value = d.diffuseRoughness),
          d.diffuseRoughnessMap &&
            ((p.diffuseRoughnessMap.value = d.diffuseRoughnessMap),
            e(d.diffuseRoughnessMap, p.diffuseRoughnessMapTransform))),
        d.sheen > 0 &&
          (p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),
          (p.sheenRoughness.value = d.sheenRoughness),
          d.sheenColorMap && ((p.sheenColorMap.value = d.sheenColorMap), e(d.sheenColorMap, p.sheenColorMapTransform)),
          d.sheenRoughnessMap &&
            ((p.sheenRoughnessMap.value = d.sheenRoughnessMap), e(d.sheenRoughnessMap, p.sheenRoughnessMapTransform))),
        d.clearcoat > 0 &&
          ((p.clearcoat.value = d.clearcoat),
          (p.clearcoatRoughness.value = d.clearcoatRoughness),
          d.clearcoatMap && ((p.clearcoatMap.value = d.clearcoatMap), e(d.clearcoatMap, p.clearcoatMapTransform)),
          d.clearcoatRoughnessMap &&
            ((p.clearcoatRoughnessMap.value = d.clearcoatRoughnessMap),
            e(d.clearcoatRoughnessMap, p.clearcoatRoughnessMapTransform)),
          d.clearcoatNormalMap &&
            ((p.clearcoatNormalMap.value = d.clearcoatNormalMap),
            e(d.clearcoatNormalMap, p.clearcoatNormalMapTransform),
            p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),
            d.side === tn && p.clearcoatNormalScale.value.negate())),
        d.dispersion > 0 && (p.dispersion.value = d.dispersion),
        d.retroreflectivity > 0 && (p.retroreflectivity.value = d.retroreflectivity),
        d.iridescence > 0 &&
          ((p.iridescence.value = d.iridescence),
          (p.iridescenceIOR.value = d.iridescenceIOR),
          (p.iridescenceThicknessMinimum.value = d.iridescenceThicknessMinimum),
          (p.iridescenceThicknessMaximum.value = d.iridescenceThicknessMaximum),
          d.iridescenceMap &&
            ((p.iridescenceMap.value = d.iridescenceMap), e(d.iridescenceMap, p.iridescenceMapTransform)),
          d.iridescenceThicknessMap &&
            ((p.iridescenceThicknessMap.value = d.iridescenceThicknessMap),
            e(d.iridescenceThicknessMap, p.iridescenceThicknessMapTransform))),
        d.transmission > 0 &&
          ((p.transmission.value = d.transmission),
          (p.transmissionSamplerMap.value = M.texture),
          p.transmissionSamplerSize.value.set(M.width, M.height),
          d.transmissionMap &&
            ((p.transmissionMap.value = d.transmissionMap), e(d.transmissionMap, p.transmissionMapTransform)),
          (p.thickness.value = d.thickness),
          d.thicknessMap && ((p.thicknessMap.value = d.thicknessMap), e(d.thicknessMap, p.thicknessMapTransform)),
          (p.attenuationDistance.value = d.attenuationDistance),
          p.attenuationColor.value.copy(d.attenuationColor)),
        d.anisotropy > 0 &&
          (p.anisotropyVector.value.set(
            d.anisotropy * Math.cos(d.anisotropyRotation),
            d.anisotropy * Math.sin(d.anisotropyRotation),
          ),
          d.anisotropyMap && ((p.anisotropyMap.value = d.anisotropyMap), e(d.anisotropyMap, p.anisotropyMapTransform))),
        (p.specularIntensity.value = d.specularIntensity),
        p.specularColor.value.copy(d.specularColor),
        d.specularColorMap &&
          ((p.specularColorMap.value = d.specularColorMap), e(d.specularColorMap, p.specularColorMapTransform)),
        d.specularIntensityMap &&
          ((p.specularIntensityMap.value = d.specularIntensityMap),
          e(d.specularIntensityMap, p.specularIntensityMapTransform)));
    }
    function _(p, d) {
      d.matcap && (p.matcap.value = d.matcap);
    }
    function y(p, d) {
      let M = t.get(d).light;
      (p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),
        (p.nearDistance.value = M.shadow.camera.near),
        (p.farDistance.value = M.shadow.camera.far));
    }
    return { refreshFogUniforms: n, refreshMaterialUniforms: s };
  }
  function w0(i, t, e, n) {
    let s = {},
      r = {};
    function a(M, A) {
      let b = A.program;
      n.uniformBlockBinding(M, b, s[M.id]);
    }
    function o(M, A) {
      let b = s[M.id];
      b === void 0 && (_(M), (b = l(M)), (s[M.id] = b), M.addEventListener('dispose', p));
      let w = A.program;
      n.updateUBOMapping(M, w);
      let T = t.render.frame;
      r[M.id] !== T && (c(M), (r[M.id] = T));
    }
    function l(M) {
      let A = i.createBuffer(),
        b = M.__size,
        w = M.usage;
      return (
        i.bindBuffer(i.UNIFORM_BUFFER, A),
        i.bufferData(i.UNIFORM_BUFFER, b, w),
        i.bindBuffer(i.UNIFORM_BUFFER, null),
        A
      );
    }
    function c(M) {
      let A = s[M.id],
        b = M.uniforms,
        w = M.__cache;
      i.bindBuffer(i.UNIFORM_BUFFER, A);
      for (let T = 0, g = b.length; T < g; T++) {
        let S = b[T];
        if (Array.isArray(S)) for (let U = 0, I = S.length; U < I; U++) h(S[U], T, U, w);
        else h(S, T, 0, w);
      }
      i.bindBuffer(i.UNIFORM_BUFFER, null);
    }
    function h(M, A, b, w) {
      if (u(M, A, b, w) === !0) {
        let T = M.__offset,
          g = M.value;
        if (Array.isArray(g)) {
          let S = 0;
          for (let U = 0; U < g.length; U++) {
            let I = g[U],
              N = y(I, !0);
            (f(I, M.__data, S), (S += N.storage / Float32Array.BYTES_PER_ELEMENT));
          }
        } else f(g, M.__data, 0);
        i.bufferSubData(i.UNIFORM_BUFFER, T, M.__data);
      }
    }
    function f(M, A, b) {
      typeof M == 'number' || typeof M == 'boolean'
        ? (A[b] = M)
        : M.isMatrix3
          ? ((A[b] = M.elements[0]),
            (A[b + 1] = M.elements[1]),
            (A[b + 2] = M.elements[2]),
            (A[b + 3] = 0),
            (A[b + 4] = M.elements[3]),
            (A[b + 5] = M.elements[4]),
            (A[b + 6] = M.elements[5]),
            (A[b + 7] = 0),
            (A[b + 8] = M.elements[6]),
            (A[b + 9] = M.elements[7]),
            (A[b + 10] = M.elements[8]),
            (A[b + 11] = 0))
          : ArrayBuffer.isView(M)
            ? A.set(M.subarray(0, A.length - b), b)
            : M.toArray(A, b);
    }
    function u(M, A, b, w) {
      let T = M.value,
        g = A + '_' + b;
      if (Array.isArray(T)) {
        w[g] === void 0 && (w[g] = []);
        let S = w[g],
          U = !1;
        for (let I = 0; I < T.length; I++) m(T[I], S, I) === !0 && (U = !0);
        return U;
      }
      return m(T, w, g);
    }
    function m(M, A, b) {
      if (A[b] === void 0)
        return (
          typeof M == 'number' || typeof M == 'boolean'
            ? (A[b] = M)
            : ArrayBuffer.isView(M)
              ? (A[b] = M.slice())
              : (A[b] = M.clone()),
          !0
        );
      {
        let w = A[b];
        if (typeof M == 'number' || typeof M == 'boolean') {
          if (w !== M) return ((A[b] = M), !0);
        } else {
          if (ArrayBuffer.isView(M)) return !0;
          if (w.equals(M) === !1) return (w.copy(M), !0);
        }
      }
      return !1;
    }
    function _(M) {
      let A = M.uniforms,
        b = 0,
        w = 16;
      for (let g = 0, S = A.length; g < S; g++) {
        let U = Array.isArray(A[g]) ? A[g] : [A[g]];
        for (let I = 0, N = U.length; I < N; I++) {
          let O = U[I],
            W = Array.isArray(O.value) ? O.value : [O.value],
            C = Array.isArray(A[g]) || Array.isArray(O.value),
            H = b;
          for (let k = 0, it = W.length; k < it; k++) {
            let q = W[k],
              j = y(q, C),
              tt = b % w,
              St = tt % j.boundary,
              Bt = tt + St;
            ((b += St), Bt !== 0 && w - Bt < j.storage && (b += w - Bt), k === 0 && (H = b), (b += j.storage));
          }
          let J = O.type === 'int' ? Int32Array : O.type === 'uint' ? Uint32Array : Float32Array;
          ((O.__data = new J((b - H) / Float32Array.BYTES_PER_ELEMENT)), (O.__offset = H));
        }
      }
      let T = b % w;
      return (T > 0 && (b += w - T), (M.__size = b), (M.__cache = {}), this);
    }
    function y(M, A) {
      let b = { boundary: 0, storage: 0 };
      return (
        typeof M == 'number' || typeof M == 'boolean'
          ? ((b.boundary = 4), (b.storage = 4))
          : M.isVector2
            ? ((b.boundary = 8), (b.storage = 8))
            : M.isVector3 || M.isColor
              ? ((b.boundary = 16), (b.storage = 12))
              : M.isVector4
                ? ((b.boundary = 16), (b.storage = 16))
                : M.isMatrix3
                  ? ((b.boundary = 16), (b.storage = 48))
                  : M.isMatrix4
                    ? ((b.boundary = 16), (b.storage = 64))
                    : M.isTexture
                      ? Dt('WebGLRenderer: Texture samplers can not be part of an uniforms group.')
                      : ArrayBuffer.isView(M)
                        ? ((b.boundary = 16), (b.storage = M.byteLength))
                        : Dt('WebGLRenderer: Unsupported uniform value type.', M),
        A === !0 && ((b.boundary = 16), (b.storage = Math.ceil(b.storage / 16) * 16)),
        b
      );
    }
    function p(M) {
      let A = M.target;
      (A.removeEventListener('dispose', p), i.deleteBuffer(s[A.id]), delete s[A.id], delete r[A.id]);
    }
    function d() {
      for (let M in s) i.deleteBuffer(s[M]);
      ((s = {}), (r = {}));
    }
    return { bind: a, update: o, dispose: d };
  }
  var A0 = new Uint16Array([
      12469, 15057, 12620, 14925, 13266, 14620, 13807, 14376, 14323, 13990, 14545, 13625, 14713, 13328, 14840, 12882,
      14931, 12528, 14996, 12233, 15039, 11829, 15066, 11525, 15080, 11295, 15085, 10976, 15082, 10705, 15073, 10495,
      13880, 14564, 13898, 14542, 13977, 14430, 14158, 14124, 14393, 13732, 14556, 13410, 14702, 12996, 14814, 12596,
      14891, 12291, 14937, 11834, 14957, 11489, 14958, 11194, 14943, 10803, 14921, 10506, 14893, 10278, 14858, 9960,
      14484, 14039, 14487, 14025, 14499, 13941, 14524, 13740, 14574, 13468, 14654, 13106, 14743, 12678, 14818, 12344,
      14867, 11893, 14889, 11509, 14893, 11180, 14881, 10751, 14852, 10428, 14812, 10128, 14765, 9754, 14712, 9466,
      14764, 13480, 14764, 13475, 14766, 13440, 14766, 13347, 14769, 13070, 14786, 12713, 14816, 12387, 14844, 11957,
      14860, 11549, 14868, 11215, 14855, 10751, 14825, 10403, 14782, 10044, 14729, 9651, 14666, 9352, 14599, 9029,
      14967, 12835, 14966, 12831, 14963, 12804, 14954, 12723, 14936, 12564, 14917, 12347, 14900, 11958, 14886, 11569,
      14878, 11247, 14859, 10765, 14828, 10401, 14784, 10011, 14727, 9600, 14660, 9289, 14586, 8893, 14508, 8533, 15111,
      12234, 15110, 12234, 15104, 12216, 15092, 12156, 15067, 12010, 15028, 11776, 14981, 11500, 14942, 11205, 14902,
      10752, 14861, 10393, 14812, 9991, 14752, 9570, 14682, 9252, 14603, 8808, 14519, 8445, 14431, 8145, 15209, 11449,
      15208, 11451, 15202, 11451, 15190, 11438, 15163, 11384, 15117, 11274, 15055, 10979, 14994, 10648, 14932, 10343,
      14871, 9936, 14803, 9532, 14729, 9218, 14645, 8742, 14556, 8381, 14461, 8020, 14365, 7603, 15273, 10603, 15272,
      10607, 15267, 10619, 15256, 10631, 15231, 10614, 15182, 10535, 15118, 10389, 15042, 10167, 14963, 9787, 14883,
      9447, 14800, 9115, 14710, 8665, 14615, 8318, 14514, 7911, 14411, 7507, 14279, 7198, 15314, 9675, 15313, 9683,
      15309, 9712, 15298, 9759, 15277, 9797, 15229, 9773, 15166, 9668, 15084, 9487, 14995, 9274, 14898, 8910, 14800,
      8539, 14697, 8234, 14590, 7790, 14479, 7409, 14367, 7067, 14178, 6621, 15337, 8619, 15337, 8631, 15333, 8677,
      15325, 8769, 15305, 8871, 15264, 8940, 15202, 8909, 15119, 8775, 15022, 8565, 14916, 8328, 14804, 8009, 14688,
      7614, 14569, 7287, 14448, 6888, 14321, 6483, 14088, 6171, 15350, 7402, 15350, 7419, 15347, 7480, 15340, 7613,
      15322, 7804, 15287, 7973, 15229, 8057, 15148, 8012, 15046, 7846, 14933, 7611, 14810, 7357, 14682, 7069, 14552,
      6656, 14421, 6316, 14251, 5948, 14007, 5528, 15356, 5942, 15356, 5977, 15353, 6119, 15348, 6294, 15332, 6551,
      15302, 6824, 15249, 7044, 15171, 7122, 15070, 7050, 14949, 6861, 14818, 6611, 14679, 6349, 14538, 6067, 14398,
      5651, 14189, 5311, 13935, 4958, 15359, 4123, 15359, 4153, 15356, 4296, 15353, 4646, 15338, 5160, 15311, 5508,
      15263, 5829, 15188, 6042, 15088, 6094, 14966, 6001, 14826, 5796, 14678, 5543, 14527, 5287, 14377, 4985, 14133,
      4586, 13869, 4257, 15360, 1563, 15360, 1642, 15358, 2076, 15354, 2636, 15341, 3350, 15317, 4019, 15273, 4429,
      15203, 4732, 15105, 4911, 14981, 4932, 14836, 4818, 14679, 4621, 14517, 4386, 14359, 4156, 14083, 3795, 13808,
      3437, 15360, 122, 15360, 137, 15358, 285, 15355, 636, 15344, 1274, 15322, 2177, 15281, 2765, 15215, 3223, 15120,
      3451, 14995, 3569, 14846, 3567, 14681, 3466, 14511, 3305, 14344, 3121, 14037, 2800, 13753, 2467, 15360, 0, 15360,
      1, 15359, 21, 15355, 89, 15346, 253, 15325, 479, 15287, 796, 15225, 1148, 15133, 1492, 15008, 1749, 14856, 1882,
      14685, 1886, 14506, 1783, 14324, 1608, 13996, 1398, 13702, 1183,
    ]),
    On = null;
  function R0() {
    return (
      On === null &&
        ((On = new or(A0, 16, 16, vi, Rn)),
        (On.name = 'DFG_LUT'),
        (On.minFilter = $e),
        (On.magFilter = $e),
        (On.wrapS = Ln),
        (On.wrapT = Ln),
        (On.generateMipmaps = !1),
        (On.needsUpdate = !0)),
      On
    );
  }
  var Vo = class {
    constructor(t = {}) {
      let {
        canvas: e = qh(),
        context: n = null,
        depth: s = !0,
        stencil: r = !1,
        alpha: a = !1,
        antialias: o = !1,
        premultipliedAlpha: l = !0,
        preserveDrawingBuffer: c = !1,
        powerPreference: h = 'default',
        failIfMajorPerformanceCaveat: f = !1,
        reversedDepthBuffer: u = !1,
        outputBufferType: m = gn,
      } = t;
      this.isWebGLRenderer = !0;
      let _;
      if (n !== null) {
        if (typeof WebGLRenderingContext != 'undefined' && n instanceof WebGLRenderingContext)
          throw new Error('THREE.WebGLRenderer: WebGL 1 is not supported since r163.');
        _ = n.getContextAttributes().alpha;
      } else _ = a;
      let y = m,
        p = new Set([ao, ro, so]),
        d = new Set([gn, An, Cs, Bi, eo, no]),
        M = new Uint32Array(4),
        A = new Int32Array(4),
        b = { textures: [], min: [], max: [], resolution: [] },
        w = null,
        T = null,
        g = [],
        S = [],
        U = null;
      ((this.domElement = e),
        (this.debug = { checkShaderErrors: !0, diagnostics: { keywords: !1 }, onShaderError: null }),
        (this.autoClear = !0),
        (this.autoClearColor = !0),
        (this.autoClearDepth = !0),
        (this.autoClearStencil = !0),
        (this.sortObjects = !0),
        (this.clippingPlanes = []),
        (this.localClippingEnabled = !1),
        (this.toneMapping = Fn),
        (this.toneMappingExposure = 1),
        (this.transmissionResolutionScale = 1));
      let I = this,
        N = !1,
        O = null,
        W = null,
        C = null,
        H = null;
      this._outputColorSpace = dn;
      let J = 0,
        k = 0,
        it = null,
        q = -1,
        j = null,
        tt = new Kt(),
        St = new Kt(),
        Bt = null,
        Q = new qt(0),
        xt = 0,
        yt = e.width,
        Ct = e.height,
        gt = 1,
        Nt = null,
        pe = null,
        It = new Kt(0, 0, yt, Ct),
        te = new Kt(0, 0, yt, Ct),
        ne = !1,
        Xt = new Li(),
        Ee = new Ia(),
        _e = !1,
        ye = !1,
        ue = new jt(),
        sn = new L(),
        le = new Kt(),
        me = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: !0 },
        Oe = !1;
      function We() {
        return it === null ? gt : 1;
      }
      let D = n;
      function Ae(v, P) {
        return e.getContext(v, P);
      }
      let re, ae, dt, ie, bt, Pt, E, x, F, nt, $, at, ht, Y, Z, lt, R, K, X, ct, rt, ot, Rt;
      try {
        let v = {
          alpha: !0,
          depth: s,
          stencil: r,
          antialias: o,
          premultipliedAlpha: l,
          preserveDrawingBuffer: c,
          powerPreference: h,
          failIfMajorPerformanceCaveat: f,
        };
        if (
          ('setAttribute' in e && e.setAttribute('data-engine', `three.js r${'187'}`),
          e.addEventListener('webglcontextlost', wt, !1),
          e.addEventListener('webglcontextrestored', zt, !1),
          e.addEventListener('webglcontextcreationerror', _t, !1),
          D === null)
        ) {
          let P = 'webgl2';
          if (((D = Ae(P, v)), D === null))
            throw Ae(P)
              ? new Error('THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.')
              : new Error('THREE.WebGLRenderer: Error creating WebGL context.');
        }
        Ot();
      } catch (v) {
        throw (
          e.removeEventListener('webglcontextlost', wt, !1),
          e.removeEventListener('webglcontextrestored', zt, !1),
          e.removeEventListener('webglcontextcreationerror', _t, !1),
          Ft('WebGLRenderer: ' + v.message),
          v
        );
      }
      function Ot() {
        ((re = new zm(D)),
          re.init(),
          (rt = new S0(D, re)),
          (ae = new Rm(D, re, t, rt)),
          (dt = new v0(D, re)),
          ae.reversedDepthBuffer && u && dt.buffers.depth.setReversed(!0),
          (W = D.createFramebuffer()),
          (C = D.createFramebuffer()),
          (H = D.createFramebuffer()),
          (ie = new Vm(D)),
          (bt = new r0()),
          (Pt = new y0(D, re, dt, bt, ae, rt, ie)),
          (E = new Bm(I)),
          (x = new Hd(D)),
          (ot = new wm(D, x)),
          (F = new Gm(D, x, ie, ot)),
          (nt = new Wm(D, F, x, ot, ie)),
          (K = new Hm(D, ae, Pt)),
          (Z = new Cm(bt)),
          ($ = new s0(I, E, re, ae, ot, Z)),
          (at = new T0(I, bt)),
          (ht = new o0()),
          (Y = new f0(re)),
          (R = new Tm(I, E, dt, nt, _, l)),
          (lt = new x0(I, nt, ae)),
          (Rt = new w0(D, ie, ae, dt)),
          (X = new Am(D, re, ie)),
          (ct = new km(D, re, ie)),
          (ie.programs = $.programs),
          (I.capabilities = ae),
          (I.extensions = re),
          (I.properties = bt),
          (I.renderLists = ht),
          (I.shadowMap = lt),
          (I.state = dt),
          (I.info = ie));
      }
      y !== gn && (U = new qm(y, e.width, e.height, o, s, r));
      let st = new Tc(I, D);
      ((this.xr = st),
        (this.getContext = function () {
          return D;
        }),
        (this.getContextAttributes = function () {
          return D.getContextAttributes();
        }),
        (this.forceContextLoss = function () {
          let v = re.get('WEBGL_lose_context');
          v && v.loseContext();
        }),
        (this.forceContextRestore = function () {
          let v = re.get('WEBGL_lose_context');
          v && v.restoreContext();
        }),
        (this.getPixelRatio = function () {
          return gt;
        }),
        (this.setPixelRatio = function (v) {
          v !== void 0 && ((gt = v), this.setSize(yt, Ct, !1));
        }),
        (this.getSize = function (v) {
          return v.set(yt, Ct);
        }),
        (this.setSize = function (v, P, G = !0) {
          if (st.isPresenting) {
            Dt("WebGLRenderer: Can't change size while VR device is presenting.");
            return;
          }
          ((yt = v),
            (Ct = P),
            (e.width = Math.floor(v * gt)),
            (e.height = Math.floor(P * gt)),
            G === !0 && ((e.style.width = v + 'px'), (e.style.height = P + 'px')),
            U !== null && U.setSize(e.width, e.height),
            this.setViewport(0, 0, v, P));
        }),
        (this.getDrawingBufferSize = function (v) {
          return v.set(yt * gt, Ct * gt).floor();
        }),
        (this.setDrawingBufferSize = function (v, P, G) {
          ((yt = v),
            (Ct = P),
            (gt = G),
            (e.width = Math.floor(v * G)),
            (e.height = Math.floor(P * G)),
            this.setViewport(0, 0, v, P));
        }),
        (this.setEffects = function (v) {
          if (y === gn) {
            Ft('WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.');
            return;
          }
          if (v) {
            for (let P = 0; P < v.length; P++)
              if (v[P].isOutputPass === !0) {
                Dt(
                  'WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.',
                );
                break;
              }
          }
          U.setEffects(v || []);
        }),
        (this.getCurrentViewport = function (v) {
          return v.copy(tt);
        }),
        (this.getViewport = function (v) {
          return v.copy(It);
        }),
        (this.setViewport = function (v, P, G, B) {
          (v.isVector4 ? It.set(v.x, v.y, v.z, v.w) : It.set(v, P, G, B),
            dt.viewport(tt.copy(It).multiplyScalar(We()).round()));
        }),
        (this.getScissor = function (v) {
          return v.copy(te);
        }),
        (this.setScissor = function (v, P, G, B) {
          (v.isVector4 ? te.set(v.x, v.y, v.z, v.w) : te.set(v, P, G, B),
            dt.scissor(St.copy(te).multiplyScalar(We()).round()));
        }),
        (this.getScissorTest = function () {
          return ne;
        }),
        (this.setScissorTest = function (v) {
          dt.setScissorTest((ne = v));
        }),
        (this.setOpaqueSort = function (v) {
          Nt = v;
        }),
        (this.setTransparentSort = function (v) {
          pe = v;
        }),
        (this.getClearColor = function (v) {
          return v.copy(R.getClearColor());
        }),
        (this.setClearColor = function () {
          R.setClearColor(...arguments);
        }),
        (this.getClearAlpha = function () {
          return R.getClearAlpha();
        }),
        (this.setClearAlpha = function () {
          R.setClearAlpha(...arguments);
        }),
        (this.clear = function (v = !0, P = !0, G = !0) {
          let B = 0;
          if (v) {
            let z = !1;
            if (it !== null) {
              let ft = it.texture.format;
              z = p.has(ft);
            }
            if (z) {
              let ft = it.texture.type,
                Mt = d.has(ft),
                ut = R.getClearColor(),
                vt = R.getClearAlpha(),
                At = ut.r,
                kt = ut.g,
                Zt = ut.b;
              Mt
                ? ((M[0] = At), (M[1] = kt), (M[2] = Zt), (M[3] = vt), D.clearBufferuiv(D.COLOR, 0, M))
                : ((A[0] = At), (A[1] = kt), (A[2] = Zt), (A[3] = vt), D.clearBufferiv(D.COLOR, 0, A));
            } else B |= D.COLOR_BUFFER_BIT;
          }
          (P && ((B |= D.DEPTH_BUFFER_BIT), this.state.buffers.depth.setMask(!0)),
            G && ((B |= D.STENCIL_BUFFER_BIT), this.state.buffers.stencil.setMask(4294967295)),
            B !== 0 && D.clear(B));
        }),
        (this.clearColor = function () {
          this.clear(!0, !1, !1);
        }),
        (this.clearDepth = function () {
          this.clear(!1, !0, !1);
        }),
        (this.clearStencil = function () {
          this.clear(!1, !1, !0);
        }),
        (this.setNodesHandler = function (v) {
          (v.setRenderer(this), (O = v));
        }),
        (this.dispose = function () {
          (e.removeEventListener('webglcontextlost', wt, !1),
            e.removeEventListener('webglcontextrestored', zt, !1),
            e.removeEventListener('webglcontextcreationerror', _t, !1),
            R.dispose(),
            ht.dispose(),
            Y.dispose(),
            Pt.dispose(),
            bt.dispose(),
            E.dispose(),
            nt.dispose(),
            F.dispose(),
            ot.dispose(),
            Rt.dispose(),
            $.dispose(),
            st.dispose(),
            st.removeEventListener('sessionstart', Le),
            st.removeEventListener('sessionend', cn),
            Be.stop());
        }));
      function wt(v) {
        (v.preventDefault(), js('WebGLRenderer: Context Lost.'), (N = !0));
      }
      function zt() {
        (js('WebGLRenderer: Context Restored.'), (N = !1));
        let v = ie.autoReset,
          P = lt.enabled,
          G = lt.autoUpdate,
          B = lt.needsUpdate,
          z = lt.type;
        (Ot(), (ie.autoReset = v), (lt.enabled = P), (lt.autoUpdate = G), (lt.needsUpdate = B), (lt.type = z));
      }
      function _t(v) {
        Ft('WebGLRenderer: A WebGL context could not be created. Reason: ', v.statusMessage);
      }
      function V(v) {
        let P = v.target;
        (P.removeEventListener('dispose', V), et(P));
      }
      function et(v) {
        (pt(v), bt.remove(v));
      }
      function pt(v) {
        let P = bt.get(v).programs;
        P !== void 0 &&
          (P.forEach(function (G) {
            $.releaseProgram(G);
          }),
          v.isShaderMaterial && $.releaseShaderCache(v));
      }
      this.renderBufferDirect = function (v, P, G, B, z, ft) {
        P === null && (P = me);
        let Mt = z.isMesh && z.matrixWorld.determinantAffine() < 0,
          ut = Ur(v, P, G, B, z);
        dt.setMaterial(B, Mt);
        let vt = G.index,
          At = 1;
        if (B.wireframe === !0) {
          if (((vt = F.getWireframeAttribute(G)), vt === void 0)) return;
          At = 2;
        }
        let kt = G.drawRange,
          Zt = G.attributes.position,
          Et = kt.start * At,
          Jt = (kt.start + kt.count) * At;
        (ft !== null && ((Et = Math.max(Et, ft.start * At)), (Jt = Math.min(Jt, (ft.start + ft.count) * At))),
          vt !== null
            ? ((Et = Math.max(Et, 0)), (Jt = Math.min(Jt, vt.count)))
            : Zt != null && ((Et = Math.max(Et, 0)), (Jt = Math.min(Jt, Zt.count))));
        let Se = Jt - Et;
        if (Se < 0 || Se === 1 / 0) return;
        ot.setup(z, B, ut, G, vt);
        let de,
          ce = X;
        if ((vt !== null && ((de = x.get(vt)), (ce = ct), ce.setIndex(de)), z.isMesh))
          B.wireframe === !0
            ? (dt.setLineWidth(B.wireframeLinewidth * We()), ce.setMode(D.LINES))
            : ce.setMode(D.TRIANGLES);
        else if (z.isLine) {
          let ze = B.linewidth;
          (ze === void 0 && (ze = 1),
            dt.setLineWidth(ze * We()),
            z.isLineSegments ? ce.setMode(D.LINES) : z.isLineLoop ? ce.setMode(D.LINE_LOOP) : ce.setMode(D.LINE_STRIP));
        } else z.isPoints ? ce.setMode(D.POINTS) : z.isSprite && ce.setMode(D.TRIANGLES);
        if (z.isBatchedMesh)
          if (re.get('WEBGL_multi_draw')) ce.renderMultiDraw(z._multiDrawStarts, z._multiDrawCounts, z._multiDrawCount);
          else {
            let ze = z._multiDrawStarts,
              Tt = z._multiDrawCounts,
              qe = z._multiDrawCount,
              ee = vt ? x.get(vt).bytesPerElement : 1,
              wi = bt.get(B).currentProgram.getUniforms();
            for (let Ge = 0; Ge < qe; Ge++) (wi.setValue(D, '_gl_DrawID', Ge), ce.render(ze[Ge] / ee, Tt[Ge]));
          }
        else if (z.isInstancedMesh) ce.renderInstances(Et, Se, z.count);
        else if (G.isInstancedBufferGeometry) {
          let ze = G._maxInstanceCount !== void 0 ? G._maxInstanceCount : 1 / 0,
            Tt = Math.min(G.instanceCount, ze);
          ce.renderInstances(Et, Se, Tt);
        } else ce.render(Et, Se);
      };
      function Ut(v, P, G, B) {
        (O !== null && v.isNodeMaterial && O.setObject(B, v),
          _e === !0 && Z.setState(v, G, !1),
          v.transparent === !0 && v.side === yn && v.forceSinglePass === !1
            ? ((v.side = tn),
              (v.needsUpdate = !0),
              Hn(v, P, B),
              (v.side = _i),
              (v.needsUpdate = !0),
              Hn(v, P, B),
              (v.side = yn))
            : Hn(v, P, B));
      }
      ((this.compile = function (v, P, G = null) {
        (G === null && (G = v),
          O !== null && O.renderStart(v, P, G),
          (T = Y.get(G)),
          T.init(P),
          S.push(T),
          G.traverseVisible(function (z) {
            z.isLight && z.layers.test(P.layers) && (T.pushLight(z), z.castShadow && T.pushShadow(z));
          }),
          v !== G &&
            v.traverseVisible(function (z) {
              z.isLight && z.layers.test(P.layers) && (T.pushLight(z), z.castShadow && T.pushShadow(z));
            }),
          T.setupLights(),
          O !== null && O.updateLights(T.state.lightsArray),
          (ye = this.localClippingEnabled),
          (_e = Z.init(this.clippingPlanes, ye)),
          _e === !0 && Z.setGlobalState(this.clippingPlanes, P),
          O !== null && lt.render(T.state.shadowsArray, G, P));
        let B = new Set();
        return (
          v.traverse(function (z) {
            if (!(z.isMesh || z.isPoints || z.isLine || z.isSprite)) return;
            let ft = z.material;
            if (ft)
              if (Array.isArray(ft))
                for (let Mt = 0; Mt < ft.length; Mt++) {
                  let ut = ft[Mt];
                  (Ut(ut, G, P, z), B.add(ut));
                }
              else (Ut(ft, G, P, z), B.add(ft));
          }),
          (T = S.pop()),
          O !== null && O.renderEnd(),
          B
        );
      }),
        (this.compileAsync = function (v, P, G = null) {
          let B = this.compile(v, P, G);
          return new Promise((z) => {
            function ft() {
              if (
                (B.forEach(function (Mt) {
                  let vt = bt.get(Mt).currentProgram;
                  (vt === void 0 || vt.isReady()) && B.delete(Mt);
                }),
                B.size === 0)
              ) {
                z(v);
                return;
              }
              setTimeout(ft, 10);
            }
            re.get('KHR_parallel_shader_compile') !== null ? ft() : setTimeout(ft, 10);
          });
        }));
      let Lt = null;
      function ln(v) {
        Lt && Lt(v);
      }
      function Le() {
        Be.stop();
      }
      function cn() {
        Be.start();
      }
      let Be = new Su();
      (Be.setAnimationLoop(ln),
        typeof self != 'undefined' && Be.setContext(self),
        (this.setAnimationLoop = function (v) {
          ((Lt = v), st.setAnimationLoop(v), v === null ? Be.stop() : Be.start());
        }),
        st.addEventListener('sessionstart', Le),
        st.addEventListener('sessionend', cn),
        (this.render = function (v, P) {
          if (P !== void 0 && P.isCamera !== !0) {
            Ft('WebGLRenderer.render: camera is not an instance of THREE.Camera.');
            return;
          }
          if (N === !0) return;
          O !== null && O.renderStart(v, P);
          let G = st.enabled === !0 && st.isPresenting === !0,
            B = U !== null && (it === null || G) && U.begin(I, it);
          if (
            (v.matrixWorldAutoUpdate === !0 && v.updateMatrixWorld(),
            P.parent === null && P.matrixWorldAutoUpdate === !0 && P.updateMatrixWorld(),
            st.enabled === !0 &&
              st.isPresenting === !0 &&
              (U === null || U.isCompositing() === !1) &&
              (st.cameraAutoUpdate === !0 && st.updateCamera(P), (P = st.getCamera())),
            v.isScene === !0 && v.onBeforeRender(I, v, P, it),
            (T = Y.get(v, S.length)),
            T.init(P),
            (T.state.textureUnits = Pt.getTextureUnits()),
            S.push(T),
            ue.multiplyMatrices(P.projectionMatrix, P.matrixWorldInverse),
            P.isArrayCamera ? Ee.setFromArrayCamera(P) : Xt.setFromProjectionMatrix(ue, vn, P.reversedDepth),
            (ye = this.localClippingEnabled),
            (_e = Z.init(this.clippingPlanes, ye)),
            (w = ht.get(v, g.length)),
            w.init(),
            g.push(w),
            this.info.render.frame++,
            st.enabled === !0 && st.isPresenting === !0)
          ) {
            let Mt = I.xr.getDepthSensingMesh();
            Mt !== null && kn(Mt, P, -1 / 0, I.sortObjects);
          }
          (kn(v, P, 0, I.sortObjects),
            w.finish(),
            O !== null && O.updateLights(T.state.lightsArray),
            I.sortObjects === !0 && w.sort(Nt, pe),
            (Oe = st.enabled === !1 || st.isPresenting === !1 || st.hasDepthSensing() === !1),
            Oe && R.addToRenderList(w, v),
            this.info.autoReset === !0 && this.info.reset(),
            _e === !0 && Z.beginShadows());
          let z = T.state.shadowsArray;
          if ((lt.render(z, v, P), _e === !0 && Z.endShadows(), (B && U.hasRenderPass()) === !1)) {
            let Mt = w.opaque,
              ut = w.transmissive;
            if ((T.setupLights(), P.isArrayCamera)) {
              let vt = P.cameras;
              if (ut.length > 0)
                for (let At = 0, kt = vt.length; At < kt; At++) {
                  let Zt = vt[At];
                  Hi(Mt, ut, v, Zt);
                }
              Oe && R.render(v);
              for (let At = 0, kt = vt.length; At < kt; At++) {
                let Zt = vt[At];
                Vi(w, v, Zt, Zt.viewport);
              }
            } else (ut.length > 0 && Hi(Mt, ut, v, P), Oe && R.render(v), Vi(w, v, P));
          }
          (it !== null && k === 0 && (Pt.updateMultisampleRenderTarget(it), Pt.updateRenderTargetMipmap(it)),
            B && U.end(I),
            v.isScene === !0 && v.onAfterRender(I, v, P),
            ot.resetDefaultState(),
            (q = -1),
            (j = null),
            S.pop(),
            S.length > 0
              ? ((T = S[S.length - 1]),
                Pt.setTextureUnits(T.state.textureUnits),
                _e === !0 && Z.setGlobalState(I.clippingPlanes, T.state.camera))
              : (T = null),
            g.pop(),
            g.length > 0 ? (w = g[g.length - 1]) : (w = null),
            O !== null && O.renderEnd());
        }));
      function kn(v, P, G, B) {
        if (v.visible === !1) return;
        if (v.layers.test(P.layers)) {
          if (v.isGroup) G = v.renderOrder;
          else if (v.isLOD) v.autoUpdate === !0 && v.update(P);
          else if (v.isLight) (T.pushLight(v), v.castShadow && T.pushShadow(v));
          else if (v.isSprite) {
            let Mt = P.isArrayCamera ? Ee : Xt;
            if (!v.frustumCulled || v.intersectsFrustum(Mt)) {
              B && le.setFromMatrixPosition(v.matrixWorld).applyMatrix4(ue);
              let ut = nt.update(v),
                vt = v.material;
              vt.visible && w.push(v, ut, vt, G, le.z, null, P);
            }
          } else if (v.isMesh || v.isLine || v.isPoints) {
            let Mt = P.isArrayCamera ? Ee : Xt;
            if (!v.frustumCulled || v.intersectsFrustum(Mt)) {
              let ut = nt.update(v),
                vt = v.material;
              if (
                (B &&
                  (v.boundingSphere !== void 0
                    ? (v.boundingSphere === null && v.computeBoundingSphere(), le.copy(v.boundingSphere.center))
                    : (ut.boundingSphere === null && ut.computeBoundingSphere(), le.copy(ut.boundingSphere.center)),
                  le.applyMatrix4(v.matrixWorld).applyMatrix4(ue)),
                Array.isArray(vt))
              ) {
                let At = ut.groups;
                for (let kt = 0, Zt = At.length; kt < Zt; kt++) {
                  let Et = At[kt],
                    Jt = vt[Et.materialIndex];
                  Jt && Jt.visible && w.push(v, ut, Jt, G, le.z, Et, P);
                }
              } else vt.visible && w.push(v, ut, vt, G, le.z, null, P);
            }
          }
        }
        let ft = v.children;
        for (let Mt = 0, ut = ft.length; Mt < ut; Mt++) kn(ft[Mt], P, G, B);
      }
      function Vi(v, P, G, B) {
        let { opaque: z, transmissive: ft, transparent: Mt } = v;
        (T.setupLightsView(G),
          _e === !0 && Z.setGlobalState(I.clippingPlanes, G),
          B && dt.viewport(tt.copy(B)),
          z.length > 0 && Vn(z, P, G),
          ft.length > 0 && Vn(ft, P, G),
          Mt.length > 0 && Vn(Mt, P, G),
          dt.buffers.depth.setTest(!0),
          dt.buffers.depth.setMask(!0),
          dt.buffers.color.setMask(!0),
          dt.setPolygonOffset(!1));
      }
      function Hi(v, P, G, B) {
        if ((G.isScene === !0 ? G.overrideMaterial : null) !== null) return;
        if (T.state.transmissionRenderTarget[B.id] === void 0) {
          let Et = re.has('EXT_color_buffer_half_float') || re.has('EXT_color_buffer_float');
          T.state.transmissionRenderTarget[B.id] = new fn(1, 1, {
            generateMipmaps: !0,
            type: Et ? Rn : gn,
            minFilter: jn,
            samples: Math.max(4, ae.samples),
            stencilBuffer: r,
            resolveDepthBuffer: !1,
            resolveStencilBuffer: !1,
            storeMultisampledDepthBuffer: !1,
            storeMultisampledStencilBuffer: !1,
            colorSpace: $t.workingColorSpace,
          });
        }
        let ft = T.state.transmissionRenderTarget[B.id],
          Mt = B.viewport || tt;
        ft.setSize(Mt.z * I.transmissionResolutionScale, Mt.w * I.transmissionResolutionScale);
        let ut = I.getRenderTarget(),
          vt = I.getActiveCubeFace(),
          At = I.getActiveMipmapLevel();
        (I.setRenderTarget(ft),
          I.getClearColor(Q),
          (xt = I.getClearAlpha()),
          xt < 1 && I.setClearColor(16777215, 0.5),
          I.clear(),
          Oe && R.render(G));
        let kt = I.toneMapping;
        I.toneMapping = Fn;
        let Zt = B.viewport;
        if (
          (B.viewport !== void 0 && (B.viewport = void 0),
          T.setupLightsView(B),
          _e === !0 && Z.setGlobalState(I.clippingPlanes, B),
          Vn(v, G, B),
          Pt.updateMultisampleRenderTarget(ft),
          Pt.updateRenderTargetMipmap(ft),
          re.has('WEBGL_multisampled_render_to_texture') === !1)
        ) {
          let Et = !1;
          for (let Jt = 0, Se = P.length; Jt < Se; Jt++) {
            let de = P[Jt],
              { object: ce, geometry: ze, material: Tt, group: qe } = de;
            if (Tt.side === yn && ce.layers.test(B.layers)) {
              let ee = Tt.side;
              ((Tt.side = tn),
                (Tt.needsUpdate = !0),
                _n(ce, G, B, ze, Tt, qe),
                (Tt.side = ee),
                (Tt.needsUpdate = !0),
                (Et = !0));
            }
          }
          Et === !0 && (Pt.updateMultisampleRenderTarget(ft), Pt.updateRenderTargetMipmap(ft));
        }
        (I.setRenderTarget(ut, vt, At),
          I.setClearColor(Q, xt),
          Zt !== void 0 && (B.viewport = Zt),
          (I.toneMapping = kt));
      }
      function Vn(v, P, G) {
        let B = P.isScene === !0 ? P.overrideMaterial : null;
        for (let z = 0, ft = v.length; z < ft; z++) {
          let Mt = v[z],
            { object: ut, geometry: vt, group: At } = Mt,
            kt = Mt.material;
          (kt.allowOverride === !0 && B !== null && (kt = B), ut.layers.test(G.layers) && _n(ut, P, G, vt, kt, At));
        }
      }
      function _n(v, P, G, B, z, ft) {
        (O !== null && z.isNodeMaterial && O.setObject(v, z),
          v.onBeforeRender(I, P, G, B, z, ft),
          v.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse, v.matrixWorld),
          v.normalMatrix.getNormalMatrix(v.modelViewMatrix),
          z.onBeforeRender(I, P, G, B, v, ft),
          z.transparent === !0 && z.side === yn && z.forceSinglePass === !1
            ? ((z.side = tn),
              (z.needsUpdate = !0),
              I.renderBufferDirect(G, P, B, z, v, ft),
              (z.side = _i),
              (z.needsUpdate = !0),
              I.renderBufferDirect(G, P, B, z, v, ft),
              (z.side = yn))
            : I.renderBufferDirect(G, P, B, z, v, ft),
          v.onAfterRender(I, P, G, B, z, ft));
      }
      function Xe(v) {
        let P = 0;
        for (let G of v) G.texture !== null && P++;
        return P;
      }
      function Hn(v, P, G) {
        P.isScene !== !0 && (P = me);
        let B = bt.get(v),
          z = T.state.lights,
          ft = T.state.shadowsArray,
          Mt = z.state.version,
          ut = $.getParameters(v, z.state, ft, P, G, T.state.lightProbeGridArray),
          vt = $.getProgramCacheKey(ut),
          At = B.programs;
        ((B.environment =
          v.isMeshStandardMaterial || v.isMeshLambertMaterial || v.isMeshPhongMaterial ? P.environment : null),
          (B.fog = P.fog));
        let kt =
          v.isMeshStandardMaterial || (v.isMeshLambertMaterial && !v.envMap) || (v.isMeshPhongMaterial && !v.envMap);
        ((B.envMap = E.get(v.envMap || B.environment, kt)),
          (B.envMapRotation = B.environment !== null && v.envMap === null ? P.environmentRotation : v.envMapRotation),
          At === void 0 &&
            (v.addEventListener('dispose', V), (At = new Map()), (B.programs = At), (B.programVariants = new Map())));
        let Zt = At.get(vt);
        if (Zt !== void 0) {
          if (B.currentProgram === Zt && B.lightsStateVersion === Mt) return (ni(v, ut), Zt);
        } else
          ((ut.uniforms = $.getUniforms(v)),
            O !== null && v.isNodeMaterial && O.build(v, G, ut),
            v.onBeforeCompile(ut, I),
            (Zt = $.acquireProgram(ut, vt)),
            At.set(vt, Zt),
            (B.uniforms = ut.uniforms));
        let Et = B.uniforms;
        return (
          ((!v.isShaderMaterial && !v.isRawShaderMaterial) || v.clipping === !0) && (Et.clippingPlanes = Z.uniform),
          ni(v, ut),
          (B.needsLights = ve(v)),
          (B.lightsStateVersion = Mt),
          B.needsLights &&
            ((Et.ambientLightColor.value = z.state.ambient),
            (Et.lightProbe.value = z.state.probe),
            (Et.sunLights.value = z.state.sun),
            (Et.sunLightShadows.value = z.state.sunShadow),
            (Et.directionalLights.value = z.state.directional),
            (Et.directionalLightShadows.value = z.state.directionalShadow),
            (Et.spotLights.value = z.state.spot),
            (Et.spotLightShadows.value = z.state.spotShadow),
            (Et.rectAreaLights.value = z.state.rectArea),
            (Et.ltc_1.value = z.state.rectAreaLTC1),
            (Et.ltc_2.value = z.state.rectAreaLTC2),
            (Et.pointLights.value = z.state.point),
            (Et.pointLightShadows.value = z.state.pointShadow),
            (Et.hemisphereLights.value = z.state.hemi),
            (Et.sunShadowMatrix.value = z.state.sunShadowMatrix),
            (Et.sunShadowCascade.value = z.state.sunShadowCascade),
            (Et.directionalShadowMatrix.value = z.state.directionalShadowMatrix),
            (Et.spotLightMatrix.value = z.state.spotLightMatrix),
            (Et.spotLightMap.value = z.state.spotLightMap),
            (Et.pointShadowMatrix.value = z.state.pointShadowMatrix)),
          (B.numLightProbeGrids = Xe(T.state.lightProbeGridArray)),
          (B.currentProgram = Zt),
          (B.uniformsList = null),
          Zt
        );
      }
      function Wi(v, P, G, B, z) {
        let ft = bt.get(v),
          Mt = ft.currentProgram.id + ',' + B + ',' + z,
          ut = ft.programVariants.get(Mt);
        return (
          ut === void 0
            ? ((ut = Hn(v, P, G)), ft.programVariants.set(Mt, ut))
            : ((ft.currentProgram = ut), (ft.uniformsList = null), (ft.outputColorSpace = B), (ft.toneMapping = z)),
          ut
        );
      }
      function Xi(v) {
        if (v.uniformsList === null) {
          let P = v.currentProgram.getUniforms();
          v.uniformsList = Ps.seqWithValue(P.seq, v.uniforms);
        }
        return v.uniformsList;
      }
      function ni(v, P) {
        let G = bt.get(v);
        ((G.outputColorSpace = P.outputColorSpace),
          (G.batching = P.batching),
          (G.batchingColor = P.batchingColor),
          (G.instancing = P.instancing),
          (G.instancingColor = P.instancingColor),
          (G.instancingMorph = P.instancingMorph),
          (G.skinning = P.skinning),
          (G.morphTargets = P.morphTargets),
          (G.morphNormals = P.morphNormals),
          (G.morphColors = P.morphColors),
          (G.morphTargetsCount = P.morphTargetsCount),
          (G.numClippingPlanes = P.numClippingPlanes),
          (G.numIntersection = P.numClipIntersection),
          (G.vertexAlphas = P.vertexAlphas),
          (G.vertexTangents = P.vertexTangents),
          (G.toneMapping = P.toneMapping));
      }
      function Ur(v, P, G, B, z) {
        (P.isScene !== !0 && (P = me), Pt.resetTextureUnits());
        let ft = P.fog,
          Mt = B.isMeshStandardMaterial || B.isMeshLambertMaterial || B.isMeshPhongMaterial ? P.environment : null,
          ut =
            it === null
              ? I.outputColorSpace
              : it.isXRRenderTarget === !0
                ? it.texture.colorSpace
                : $t.workingColorSpace,
          vt =
            B.isMeshStandardMaterial || (B.isMeshLambertMaterial && !B.envMap) || (B.isMeshPhongMaterial && !B.envMap),
          At = E.get(B.envMap || Mt, vt),
          kt = B.vertexColors === !0 && !!G.attributes.color && G.attributes.color.itemSize === 4,
          Zt = !!G.attributes.tangent && (!!B.normalMap || B.anisotropy > 0),
          Et = !!G.morphAttributes.position,
          Jt = !!G.morphAttributes.normal,
          Se = !!G.morphAttributes.color,
          de = Fn;
        B.toneMapped && (it === null || it.isXRRenderTarget === !0) && (de = I.toneMapping);
        let ce = G.morphAttributes.position || G.morphAttributes.normal || G.morphAttributes.color,
          ze = ce !== void 0 ? ce.length : 0,
          Tt = bt.get(B),
          qe = T.state.lights;
        if (_e === !0 && (ye === !0 || v !== j)) {
          let ge = v === j && B.id === q;
          Z.setState(B, v, ge);
        }
        let ee = !1,
          wi = !1;
        B.version === Tt.__version
          ? (Tt.needsLights && Tt.lightsStateVersion !== qe.state.version) ||
            (z.isBatchedMesh && Tt.batching === !1) ||
            (!z.isBatchedMesh && Tt.batching === !0) ||
            (z.isBatchedMesh && Tt.batchingColor === !0 && z._colorsTexture === null) ||
            (z.isBatchedMesh && Tt.batchingColor === !1 && z._colorsTexture !== null) ||
            (z.isInstancedMesh && Tt.instancing === !1) ||
            (!z.isInstancedMesh && Tt.instancing === !0) ||
            (z.isSkinnedMesh && Tt.skinning === !1) ||
            (!z.isSkinnedMesh && Tt.skinning === !0) ||
            (z.isInstancedMesh && Tt.instancingColor === !0 && z.instanceColor === null) ||
            (z.isInstancedMesh && Tt.instancingColor === !1 && z.instanceColor !== null) ||
            (z.isInstancedMesh && Tt.instancingMorph === !0 && z.morphTexture === null) ||
            (z.isInstancedMesh && Tt.instancingMorph === !1 && z.morphTexture !== null) ||
            Tt.envMap !== At ||
            (B.fog === !0 && Tt.fog !== ft) ||
            (Tt.numClippingPlanes !== void 0 &&
              (Tt.numClippingPlanes !== Z.numPlanes || Tt.numIntersection !== Z.numIntersection)) ||
            Tt.vertexAlphas !== kt ||
            Tt.vertexTangents !== Zt ||
            Tt.morphTargets !== Et ||
            Tt.morphNormals !== Jt ||
            Tt.morphColors !== Se ||
            Tt.morphTargetsCount !== ze ||
            Tt.numLightProbeGrids !== Xe(T.state.lightProbeGridArray)
            ? (ee = !0)
            : (Tt.outputColorSpace !== ut || Tt.toneMapping !== de) && (wi = !0)
          : ((ee = !0), (Tt.__version = B.version));
        let Ge = Tt.currentProgram;
        (ee === !0 || wi === !0) &&
          ((Ge = wi === !0 ? Wi(B, P, z, ut, de) : Hn(B, P, z)), O && B.isNodeMaterial && O.onUpdateProgram(B, Ge, Tt));
        let Fr = !1,
          ii = !1,
          Ai = !1,
          Qt = Ge.getUniforms(),
          De = Tt.uniforms;
        if (
          (dt.useProgram(Ge.program) && ((Fr = !0), (ii = !0), (Ai = !0)),
          B.id !== q && ((q = B.id), (ii = !0)),
          Fr || j !== v)
        ) {
          (dt.buffers.depth.getReversed() &&
            v.reversedDepth !== !0 &&
            ((v._reversedDepth = !0), v.updateProjectionMatrix()),
            Qt.setValue(D, 'projectionMatrix', v.projectionMatrix),
            Qt.setValue(D, 'viewMatrix', v.matrixWorldInverse));
          let Re = Qt.map.cameraPosition;
          (Re !== void 0 && Re.setValue(D, sn.setFromMatrixPosition(v.matrixWorld)),
            ae.logarithmicDepthBuffer && Qt.setValue(D, 'logDepthBufFC', 2 / (Math.log(v.far + 1) / Math.LN2)),
            (B.isMeshPhongMaterial ||
              B.isMeshToonMaterial ||
              B.isMeshLambertMaterial ||
              B.isMeshBasicMaterial ||
              B.isMeshStandardMaterial ||
              B.isShaderMaterial) &&
              Qt.setValue(D, 'isOrthographic', v.isOrthographicCamera === !0),
            j !== v && ((j = v), (ii = !0), (Ai = !0)));
        }
        if (
          (Tt.needsLights &&
            (qe.state.sunShadowMap.length > 0 && Qt.setValue(D, 'sunShadowMap', qe.state.sunShadowMap, Pt),
            qe.state.directionalShadowMap.length > 0 &&
              Qt.setValue(D, 'directionalShadowMap', qe.state.directionalShadowMap, Pt),
            qe.state.spotShadowMap.length > 0 && Qt.setValue(D, 'spotShadowMap', qe.state.spotShadowMap, Pt),
            qe.state.pointShadowMap.length > 0 && Qt.setValue(D, 'pointShadowMap', qe.state.pointShadowMap, Pt)),
          z.isSkinnedMesh)
        ) {
          (Qt.setOptional(D, z, 'bindMatrix'), Qt.setOptional(D, z, 'bindMatrixInverse'));
          let ge = z.skeleton;
          ge && (ge.boneTexture === null && ge.computeBoneTexture(), Qt.setValue(D, 'boneTexture', ge.boneTexture, Pt));
        }
        z.isBatchedMesh &&
          (Qt.setOptional(D, z, 'batchingTexture'),
          Qt.setValue(D, 'batchingTexture', z._matricesTexture, Pt),
          Qt.setOptional(D, z, 'batchingIdTexture'),
          Qt.setValue(D, 'batchingIdTexture', z._indirectTexture, Pt),
          Qt.setOptional(D, z, 'batchingColorTexture'),
          z._colorsTexture !== null && Qt.setValue(D, 'batchingColorTexture', z._colorsTexture, Pt));
        let Mn = G.morphAttributes;
        if (
          ((Mn.position !== void 0 || Mn.normal !== void 0 || Mn.color !== void 0) && K.update(z, G, Ge),
          (ii || Tt.receiveShadow !== z.receiveShadow) &&
            ((Tt.receiveShadow = z.receiveShadow), Qt.setValue(D, 'receiveShadow', z.receiveShadow)),
          (B.isMeshStandardMaterial || B.isMeshLambertMaterial || B.isMeshPhongMaterial) &&
            B.envMap === null &&
            P.environment !== null &&
            (De.envMapIntensity.value = P.environmentIntensity),
          De.dfgLUT !== void 0 && (De.dfgLUT.value = R0()),
          ii)
        ) {
          if (
            (Qt.setValue(D, 'toneMappingExposure', I.toneMappingExposure),
            Tt.needsLights && oe(De, Ai),
            ft && B.fog === !0 && at.refreshFogUniforms(De, ft),
            at.refreshMaterialUniforms(De, B, gt, Ct, T.state.transmissionRenderTarget[v.id]),
            Tt.needsLights && Tt.numLightProbeGrids > 0)
          ) {
            let ge = b,
              Re = 0;
            for (let Wn of T.state.lightProbeGridArray)
              Wn.texture !== null &&
                ((ge.textures[Re] = Wn.texture),
                (ge.min[Re] = Wn.boundingBox.min),
                (ge.max[Re] = Wn.boundingBox.max),
                (ge.resolution[Re] = Wn.resolution),
                Re++);
            for (let Wn in ge) ge[Wn].length = Re;
            ((De.probesSH.value = ge.textures),
              (De.probesMin.value = ge.min),
              (De.probesMax.value = ge.max),
              (De.probesResolution.value = ge.resolution));
          }
          Ps.upload(D, Xi(Tt), De, Pt);
        }
        if (
          (B.isShaderMaterial &&
            B.uniformsNeedUpdate === !0 &&
            (Ps.upload(D, Xi(Tt), De, Pt), (B.uniformsNeedUpdate = !1)),
          B.isSpriteMaterial && Qt.setValue(D, 'center', z.center),
          Qt.setValue(D, 'modelViewMatrix', z.modelViewMatrix),
          Qt.setValue(D, 'normalMatrix', z.normalMatrix),
          Qt.setValue(D, 'modelMatrix', z.matrixWorld),
          B.uniformsGroups !== void 0)
        ) {
          let ge = B.uniformsGroups;
          for (let Re = 0, Wn = ge.length; Re < Wn; Re++) {
            let Lc = ge[Re];
            (Rt.update(Lc, Ge), Rt.bind(Lc, Ge));
          }
        }
        return Ge;
      }
      function oe(v, P) {
        ((v.ambientLightColor.needsUpdate = P),
          (v.lightProbe.needsUpdate = P),
          (v.sunLights.needsUpdate = P),
          (v.sunLightShadows.needsUpdate = P),
          (v.directionalLights.needsUpdate = P),
          (v.directionalLightShadows.needsUpdate = P),
          (v.pointLights.needsUpdate = P),
          (v.pointLightShadows.needsUpdate = P),
          (v.spotLights.needsUpdate = P),
          (v.spotLightShadows.needsUpdate = P),
          (v.rectAreaLights.needsUpdate = P),
          (v.hemisphereLights.needsUpdate = P));
      }
      function ve(v) {
        return (
          v.isMeshLambertMaterial ||
          v.isMeshToonMaterial ||
          v.isMeshPhongMaterial ||
          v.isMeshStandardMaterial ||
          v.isShadowMaterial ||
          (v.isShaderMaterial && v.lights === !0)
        );
      }
      ((this.getActiveCubeFace = function () {
        return J;
      }),
        (this.getActiveMipmapLevel = function () {
          return k;
        }),
        (this.getRenderTarget = function () {
          return it;
        }),
        (this.setRenderTargetTextures = function (v, P, G) {
          let B = bt.get(v);
          ((B.__autoAllocateDepthBuffer = v.resolveDepthBuffer === !1),
            B.__autoAllocateDepthBuffer === !1 && (B.__useRenderToTexture = !1),
            (bt.get(v.texture).__webglTexture = P),
            (bt.get(v.depthTexture).__webglTexture = B.__autoAllocateDepthBuffer ? void 0 : G),
            (B.__hasExternalTextures = !0));
        }),
        (this.setRenderTargetFramebuffer = function (v, P) {
          let G = bt.get(v);
          ((G.__webglFramebuffer = P), (G.__useDefaultFramebuffer = P === void 0));
        }),
        (this.setRenderTarget = function (v, P = 0, G = 0) {
          ((it = v), (J = P), (k = G));
          let B = null,
            z = !1,
            ft = !1;
          if (v) {
            let ut = bt.get(v);
            if (ut.__useDefaultFramebuffer !== void 0) {
              (dt.bindFramebuffer(D.FRAMEBUFFER, ut.__webglFramebuffer),
                tt.copy(v.viewport),
                St.copy(v.scissor),
                (Bt = v.scissorTest),
                dt.viewport(tt),
                dt.scissor(St),
                dt.setScissorTest(Bt),
                (q = -1));
              return;
            } else if (ut.__webglFramebuffer === void 0) Pt.setupRenderTarget(v);
            else if (ut.__hasExternalTextures)
              Pt.rebindTextures(v, bt.get(v.texture).__webglTexture, bt.get(v.depthTexture).__webglTexture);
            else if (v.depthBuffer) {
              let kt = v.depthTexture;
              if (ut.__boundDepthTexture !== kt) {
                if (kt !== null && bt.has(kt) && (v.width !== kt.image.width || v.height !== kt.image.height))
                  throw new Error('THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.');
                Pt.setupDepthRenderbuffer(v);
              }
            }
            let vt = v.texture;
            (vt.isData3DTexture || vt.isDataArrayTexture || vt.isCompressedArrayTexture) && (ft = !0);
            let At = bt.get(v).__webglFramebuffer;
            (v.isWebGLCubeRenderTarget
              ? (Array.isArray(At[P]) ? (B = At[P][G]) : (B = At[P]), (z = !0))
              : v.samples > 0 && Pt.useMultisampledRTT(v) === !1
                ? (B = bt.get(v).__webglMultisampledFramebuffer)
                : Array.isArray(At)
                  ? (B = At[G])
                  : (B = At),
              tt.copy(v.viewport),
              St.copy(v.scissor),
              (Bt = v.scissorTest));
          } else (tt.copy(It).multiplyScalar(gt).floor(), St.copy(te).multiplyScalar(gt).floor(), (Bt = ne));
          if (
            (G !== 0 && (B = W),
            dt.bindFramebuffer(D.FRAMEBUFFER, B) && dt.drawBuffers(v, B),
            dt.viewport(tt),
            dt.scissor(St),
            dt.setScissorTest(Bt),
            z)
          ) {
            let ut = bt.get(v.texture);
            D.framebufferTexture2D(
              D.FRAMEBUFFER,
              D.COLOR_ATTACHMENT0,
              D.TEXTURE_CUBE_MAP_POSITIVE_X + P,
              ut.__webglTexture,
              G,
            );
          } else if (ft) {
            let ut = P;
            for (let vt = 0; vt < v.textures.length; vt++) {
              let At = bt.get(v.textures[vt]);
              D.framebufferTextureLayer(D.FRAMEBUFFER, D.COLOR_ATTACHMENT0 + vt, At.__webglTexture, G, ut);
            }
          } else if (v !== null && G !== 0) {
            let ut = bt.get(v.texture);
            D.framebufferTexture2D(D.FRAMEBUFFER, D.COLOR_ATTACHMENT0, D.TEXTURE_2D, ut.__webglTexture, G);
          }
          q = -1;
        }));
      function xe(v) {
        let P = bt.get(v);
        return (
          (P.__readFormat !== v.format || P.__readType !== v.type) &&
            ((P.__readFormat = v.format),
            (P.__readType = v.type),
            (P.__formatReadable = ae.textureFormatReadable(v.format)),
            (P.__typeReadable = ae.textureTypeReadable(v.type))),
          P
        );
      }
      ((this.readRenderTargetPixels = function (v, P, G, B, z, ft, Mt, ut = 0) {
        if (!(v && v.isWebGLRenderTarget)) {
          Ft('WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.');
          return;
        }
        let vt = bt.get(v).__webglFramebuffer;
        if ((v.isWebGLCubeRenderTarget && Mt !== void 0 && ((vt = vt[Mt]), Array.isArray(vt) && (vt = vt[0])), vt)) {
          dt.bindFramebuffer(D.FRAMEBUFFER, vt);
          try {
            let At = v.textures[ut],
              kt = At.format,
              Zt = At.type;
            v.textures.length > 1 && D.readBuffer(D.COLOR_ATTACHMENT0 + ut);
            let Et = xe(At);
            if (Et.__formatReadable === !1) {
              Ft('WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.');
              return;
            }
            if (Et.__typeReadable === !1) {
              Ft(
                'WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.',
              );
              return;
            }
            P >= 0 &&
              P <= v.width - B &&
              G >= 0 &&
              G <= v.height - z &&
              D.readPixels(P, G, B, z, rt.convert(kt), rt.convert(Zt), ft);
          } finally {
            let At = it !== null ? bt.get(it).__webglFramebuffer : null;
            dt.bindFramebuffer(D.FRAMEBUFFER, At);
          }
        }
      }),
        (this.readRenderTargetPixelsAsync = async function (v, P, G, B, z, ft, Mt, ut = 0) {
          if (!(v && v.isWebGLRenderTarget))
            throw new Error('THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.');
          let vt = bt.get(v).__webglFramebuffer;
          if ((v.isWebGLCubeRenderTarget && Mt !== void 0 && ((vt = vt[Mt]), Array.isArray(vt) && (vt = vt[0])), vt))
            if (P >= 0 && P <= v.width - B && G >= 0 && G <= v.height - z) {
              dt.bindFramebuffer(D.FRAMEBUFFER, vt);
              let At = v.textures[ut],
                kt = At.format,
                Zt = At.type;
              v.textures.length > 1 && D.readBuffer(D.COLOR_ATTACHMENT0 + ut);
              let Et = xe(At);
              if (Et.__formatReadable === !1)
                throw new Error(
                  'THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.',
                );
              if (Et.__typeReadable === !1)
                throw new Error(
                  'THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.',
                );
              let Jt = D.createBuffer();
              (D.bindBuffer(D.PIXEL_PACK_BUFFER, Jt),
                D.bufferData(D.PIXEL_PACK_BUFFER, ft.byteLength, D.STREAM_READ),
                D.readPixels(P, G, B, z, rt.convert(kt), rt.convert(Zt), 0),
                D.bindBuffer(D.PIXEL_PACK_BUFFER, null));
              let Se = it !== null ? bt.get(it).__webglFramebuffer : null;
              dt.bindFramebuffer(D.FRAMEBUFFER, Se);
              let de = D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE, 0);
              return (
                D.flush(),
                await Zh(D, de, 4),
                D.bindBuffer(D.PIXEL_PACK_BUFFER, Jt),
                D.getBufferSubData(D.PIXEL_PACK_BUFFER, 0, ft),
                D.bindBuffer(D.PIXEL_PACK_BUFFER, null),
                D.deleteBuffer(Jt),
                D.deleteSync(de),
                ft
              );
            } else
              throw new Error(
                'THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.',
              );
        }),
        (this.copyFramebufferToTexture = function (v, P = null, G = 0) {
          let B = Math.pow(2, -G),
            z = Math.floor(v.image.width * B),
            ft = Math.floor(v.image.height * B),
            Mt = P !== null ? P.x : 0,
            ut = P !== null ? P.y : 0;
          (Pt.setTexture2D(v, 0), D.copyTexSubImage2D(D.TEXTURE_2D, G, 0, 0, Mt, ut, z, ft), dt.unbindTexture());
        }),
        (this.copyTextureToTexture = function (v, P, G = null, B = null, z = 0, ft = 0) {
          let Mt,
            ut,
            vt,
            At,
            kt,
            Zt,
            Et,
            Jt,
            Se,
            de = v.isCompressedTexture ? v.mipmaps[ft] : v.image;
          if (G !== null)
            ((Mt = G.max.x - G.min.x),
              (ut = G.max.y - G.min.y),
              (vt = G.isBox3 ? G.max.z - G.min.z : 1),
              (At = G.min.x),
              (kt = G.min.y),
              (Zt = G.isBox3 ? G.min.z : 0));
          else {
            let Qt = Math.pow(2, -z);
            ((Mt = Math.floor(de.width * Qt)),
              (ut = Math.floor(de.height * Qt)),
              v.isDataArrayTexture ? (vt = de.depth) : v.isData3DTexture ? (vt = Math.floor(de.depth * Qt)) : (vt = 1),
              (At = 0),
              (kt = 0),
              (Zt = 0));
          }
          B !== null ? ((Et = B.x), (Jt = B.y), (Se = B.z)) : ((Et = 0), (Jt = 0), (Se = 0));
          let ce = rt.convert(P.format),
            ze = rt.convert(P.type),
            Tt;
          (P.isData3DTexture
            ? (Pt.setTexture3D(P, 0), (Tt = D.TEXTURE_3D))
            : P.isDataArrayTexture || P.isCompressedArrayTexture
              ? (Pt.setTexture2DArray(P, 0), (Tt = D.TEXTURE_2D_ARRAY))
              : (Pt.setTexture2D(P, 0), (Tt = D.TEXTURE_2D)),
            dt.activeTexture(D.TEXTURE0),
            dt.pixelStorei(D.UNPACK_FLIP_Y_WEBGL, P.flipY),
            dt.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL, P.premultiplyAlpha),
            dt.pixelStorei(D.UNPACK_ALIGNMENT, P.unpackAlignment));
          let qe = dt.getParameter(D.UNPACK_ROW_LENGTH),
            ee = dt.getParameter(D.UNPACK_IMAGE_HEIGHT),
            wi = dt.getParameter(D.UNPACK_SKIP_PIXELS),
            Ge = dt.getParameter(D.UNPACK_SKIP_ROWS),
            Fr = dt.getParameter(D.UNPACK_SKIP_IMAGES);
          (dt.pixelStorei(D.UNPACK_ROW_LENGTH, de.width),
            dt.pixelStorei(D.UNPACK_IMAGE_HEIGHT, de.height),
            dt.pixelStorei(D.UNPACK_SKIP_PIXELS, At),
            dt.pixelStorei(D.UNPACK_SKIP_ROWS, kt),
            dt.pixelStorei(D.UNPACK_SKIP_IMAGES, Zt));
          let ii = v.isDataArrayTexture || v.isData3DTexture,
            Ai = P.isDataArrayTexture || P.isData3DTexture;
          if (v.isDepthTexture) {
            let Qt = bt.get(v),
              De = bt.get(P),
              Mn = bt.get(Qt.__renderTarget),
              ge = bt.get(De.__renderTarget);
            (dt.bindFramebuffer(D.READ_FRAMEBUFFER, Mn.__webglFramebuffer),
              dt.bindFramebuffer(D.DRAW_FRAMEBUFFER, ge.__webglFramebuffer));
            for (let Re = 0; Re < vt; Re++)
              (ii &&
                (D.framebufferTextureLayer(
                  D.READ_FRAMEBUFFER,
                  D.COLOR_ATTACHMENT0,
                  bt.get(v).__webglTexture,
                  z,
                  Zt + Re,
                ),
                D.framebufferTextureLayer(
                  D.DRAW_FRAMEBUFFER,
                  D.COLOR_ATTACHMENT0,
                  bt.get(P).__webglTexture,
                  ft,
                  Se + Re,
                )),
                D.blitFramebuffer(At, kt, At + Mt, kt + ut, Et, Jt, Et + Mt, Jt + ut, D.DEPTH_BUFFER_BIT, D.NEAREST));
            (dt.bindFramebuffer(D.READ_FRAMEBUFFER, null), dt.bindFramebuffer(D.DRAW_FRAMEBUFFER, null));
          } else if (z !== 0 || v.isRenderTargetTexture || bt.has(v)) {
            let Qt = bt.get(v),
              De = bt.get(P);
            (dt.bindFramebuffer(D.READ_FRAMEBUFFER, C), dt.bindFramebuffer(D.DRAW_FRAMEBUFFER, H));
            for (let Mn = 0; Mn < vt; Mn++)
              (ii
                ? D.framebufferTextureLayer(D.READ_FRAMEBUFFER, D.COLOR_ATTACHMENT0, Qt.__webglTexture, z, Zt + Mn)
                : D.framebufferTexture2D(D.READ_FRAMEBUFFER, D.COLOR_ATTACHMENT0, D.TEXTURE_2D, Qt.__webglTexture, z),
                Ai
                  ? D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER, D.COLOR_ATTACHMENT0, De.__webglTexture, ft, Se + Mn)
                  : D.framebufferTexture2D(
                      D.DRAW_FRAMEBUFFER,
                      D.COLOR_ATTACHMENT0,
                      D.TEXTURE_2D,
                      De.__webglTexture,
                      ft,
                    ),
                z !== 0
                  ? D.blitFramebuffer(At, kt, At + Mt, kt + ut, Et, Jt, Et + Mt, Jt + ut, D.COLOR_BUFFER_BIT, D.NEAREST)
                  : Ai
                    ? D.copyTexSubImage3D(Tt, ft, Et, Jt, Se + Mn, At, kt, Mt, ut)
                    : D.copyTexSubImage2D(Tt, ft, Et, Jt, At, kt, Mt, ut));
            (dt.bindFramebuffer(D.READ_FRAMEBUFFER, null), dt.bindFramebuffer(D.DRAW_FRAMEBUFFER, null));
          } else
            Ai
              ? v.isDataTexture || v.isData3DTexture
                ? D.texSubImage3D(Tt, ft, Et, Jt, Se, Mt, ut, vt, ce, ze, de.data)
                : P.isCompressedArrayTexture
                  ? D.compressedTexSubImage3D(Tt, ft, Et, Jt, Se, Mt, ut, vt, ce, de.data)
                  : D.texSubImage3D(Tt, ft, Et, Jt, Se, Mt, ut, vt, ce, ze, de)
              : v.isDataTexture
                ? D.texSubImage2D(D.TEXTURE_2D, ft, Et, Jt, Mt, ut, ce, ze, de.data)
                : v.isCompressedTexture
                  ? D.compressedTexSubImage2D(D.TEXTURE_2D, ft, Et, Jt, de.width, de.height, ce, de.data)
                  : D.texSubImage2D(D.TEXTURE_2D, ft, Et, Jt, Mt, ut, ce, ze, de);
          (dt.pixelStorei(D.UNPACK_ROW_LENGTH, qe),
            dt.pixelStorei(D.UNPACK_IMAGE_HEIGHT, ee),
            dt.pixelStorei(D.UNPACK_SKIP_PIXELS, wi),
            dt.pixelStorei(D.UNPACK_SKIP_ROWS, Ge),
            dt.pixelStorei(D.UNPACK_SKIP_IMAGES, Fr),
            ft === 0 && P.generateMipmaps === !0 && P.mipmapsAutoUpdate === !0 && D.generateMipmap(Tt),
            dt.unbindTexture());
        }),
        (this.initRenderTarget = function (v) {
          bt.get(v).__webglFramebuffer === void 0 && Pt.setupRenderTarget(v);
        }),
        (this.initTexture = function (v) {
          (v.isCubeTexture
            ? Pt.setTextureCube(v, 0)
            : v.isData3DTexture
              ? Pt.setTexture3D(v, 0)
              : v.isDataArrayTexture || v.isCompressedArrayTexture
                ? Pt.setTexture2DArray(v, 0)
                : Pt.setTexture2D(v, 0),
            dt.unbindTexture());
        }),
        (this.resetState = function () {
          ((J = 0), (k = 0), (it = null), dt.reset(), ot.reset());
        }),
        typeof __THREE_DEVTOOLS__ != 'undefined' &&
          __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('observe', { detail: this })));
    }
    get coordinateSystem() {
      return vn;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(t) {
      this._outputColorSpace = t;
      let e = this.getContext();
      ((e.drawingBufferColorSpace = $t._getDrawingBufferColorSpace(t)),
        (e.unpackColorSpace = $t._getUnpackColorSpace()));
    }
  };
  var Lu = new je(),
    Xo = new L(),
    Si = class extends vr {
      constructor() {
        (super(), (this.isLineSegmentsGeometry = !0), (this.type = 'LineSegmentsGeometry'));
        let t = [-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0],
          e = [-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2],
          n = [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5];
        (this.setIndex(n), this.setAttribute('position', new he(t, 3)), this.setAttribute('uv', new he(e, 2)));
      }
      applyMatrix4(t) {
        let e = this.attributes.instanceStart,
          n = this.attributes.instanceEnd;
        return (
          e !== void 0 && (e.applyMatrix4(t), n.applyMatrix4(t), (e.needsUpdate = !0)),
          this.boundingBox !== null && this.computeBoundingBox(),
          this.boundingSphere !== null && this.computeBoundingSphere(),
          this
        );
      }
      setPositions(t) {
        let e;
        t instanceof Float32Array ? (e = t) : Array.isArray(t) && (e = new Float32Array(t));
        let n = new gi(e, 6, 1);
        return (
          this.setAttribute('instanceStart', new pn(n, 3, 0)),
          this.setAttribute('instanceEnd', new pn(n, 3, 3)),
          (this.instanceCount = this.attributes.instanceStart.count),
          this.computeBoundingBox(),
          this.computeBoundingSphere(),
          this
        );
      }
      setColors(t) {
        let e;
        t instanceof Float32Array ? (e = t) : Array.isArray(t) && (e = new Float32Array(t));
        let n = new gi(e, 6, 1);
        return (
          this.setAttribute('instanceColorStart', new pn(n, 3, 0)),
          this.setAttribute('instanceColorEnd', new pn(n, 3, 3)),
          this
        );
      }
      fromWireframeGeometry(t) {
        return (this.setPositions(t.attributes.position.array), this);
      }
      fromEdgesGeometry(t) {
        return (this.setPositions(t.attributes.position.array), this);
      }
      fromMesh(t) {
        return (this.fromWireframeGeometry(new gr(t.geometry)), this);
      }
      fromLineSegments(t) {
        let e = t.geometry;
        return (this.setPositions(e.attributes.position.array), this);
      }
      computeBoundingBox() {
        this.boundingBox === null && (this.boundingBox = new je());
        let t = this.attributes.instanceStart,
          e = this.attributes.instanceEnd;
        t !== void 0 &&
          e !== void 0 &&
          (this.boundingBox.setFromBufferAttribute(t), Lu.setFromBufferAttribute(e), this.boundingBox.union(Lu));
      }
      computeBoundingSphere() {
        (this.boundingSphere === null && (this.boundingSphere = new an()),
          this.boundingBox === null && this.computeBoundingBox());
        let t = this.attributes.instanceStart,
          e = this.attributes.instanceEnd;
        if (t !== void 0 && e !== void 0) {
          let n = this.boundingSphere.center;
          this.boundingBox.getCenter(n);
          let s = 0;
          for (let r = 0, a = t.count; r < a; r++)
            (Xo.fromBufferAttribute(t, r),
              (s = Math.max(s, n.distanceToSquared(Xo))),
              Xo.fromBufferAttribute(e, r),
              (s = Math.max(s, n.distanceToSquared(Xo))));
          ((this.boundingSphere.radius = Math.sqrt(s)),
            isNaN(this.boundingSphere.radius) &&
              console.error(
                'THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.',
                this,
              ));
        }
      }
      toJSON() {}
    };
  mt.line = {
    worldUnits: { value: 1 },
    linewidth: { value: 1 },
    resolution: { value: new Ht() },
    dashOffset: { value: 0 },
    dashScale: { value: 1 },
    dashSize: { value: 1 },
    gapSize: { value: 1 },
  };
  en.line = {
    uniforms: Cr.merge([mt.common, mt.fog, mt.line]),
    vertexShader: `
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,
    fragmentShader: `
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`,
  };
  var Mi = class extends on {
    constructor(t) {
      (super({
        type: 'LineMaterial',
        uniforms: Cr.clone(en.line.uniforms),
        vertexShader: en.line.vertexShader,
        fragmentShader: en.line.fragmentShader,
        clipping: !0,
      }),
        (this.isLineMaterial = !0),
        this.setValues(t));
    }
    get color() {
      return this.uniforms.diffuse.value;
    }
    set color(t) {
      this.uniforms.diffuse.value = t;
    }
    get worldUnits() {
      return 'WORLD_UNITS' in this.defines;
    }
    set worldUnits(t) {
      ((t === !0) !== this.worldUnits && (this.needsUpdate = !0),
        t === !0 ? (this.defines.WORLD_UNITS = '') : delete this.defines.WORLD_UNITS);
    }
    get linewidth() {
      return this.uniforms.linewidth.value;
    }
    set linewidth(t) {
      this.uniforms.linewidth && (this.uniforms.linewidth.value = t);
    }
    get dashed() {
      return 'USE_DASH' in this.defines;
    }
    set dashed(t) {
      ((t === !0) !== this.dashed && (this.needsUpdate = !0),
        t === !0 ? (this.defines.USE_DASH = '') : delete this.defines.USE_DASH);
    }
    get dashScale() {
      return this.uniforms.dashScale.value;
    }
    set dashScale(t) {
      this.uniforms.dashScale.value = t;
    }
    get dashSize() {
      return this.uniforms.dashSize.value;
    }
    set dashSize(t) {
      this.uniforms.dashSize.value = t;
    }
    get dashOffset() {
      return this.uniforms.dashOffset.value;
    }
    set dashOffset(t) {
      this.uniforms.dashOffset.value = t;
    }
    get gapSize() {
      return this.uniforms.gapSize.value;
    }
    set gapSize(t) {
      this.uniforms.gapSize.value = t;
    }
    get opacity() {
      return this.uniforms.opacity.value;
    }
    set opacity(t) {
      this.uniforms && (this.uniforms.opacity.value = t);
    }
    get resolution() {
      return this.uniforms.resolution.value;
    }
    set resolution(t) {
      this.uniforms.resolution.value.copy(t);
    }
    get alphaToCoverage() {
      return 'USE_ALPHA_TO_COVERAGE' in this.defines;
    }
    set alphaToCoverage(t) {
      this.defines &&
        ((t === !0) !== this.alphaToCoverage && (this.needsUpdate = !0),
        t === !0 ? (this.defines.USE_ALPHA_TO_COVERAGE = '') : delete this.defines.USE_ALPHA_TO_COVERAGE);
    }
  };
  var wc = new Kt(),
    Du = new L(),
    Nu = new L(),
    Ne = new Kt(),
    Ue = new Kt(),
    Bn = new Kt(),
    Ac = new L(),
    Rc = new jt(),
    Fe = new yr(),
    Uu = new L(),
    qo = new je(),
    Yo = new an(),
    zn = new Kt(),
    Gn,
    Gi;
  function Fu(i, t, e) {
    return (
      zn.set(0, 0, -t, 1).applyMatrix4(i.projectionMatrix),
      zn.multiplyScalar(1 / zn.w),
      (zn.x = Gi / e.width),
      (zn.y = Gi / e.height),
      zn.applyMatrix4(i.projectionMatrixInverse),
      zn.multiplyScalar(1 / zn.w),
      Math.abs(Math.max(zn.x, zn.y))
    );
  }
  function P0(i, t) {
    let e = i.matrixWorld,
      n = i.geometry,
      s = n.attributes.instanceStart,
      r = n.attributes.instanceEnd,
      a = Math.min(n.instanceCount, s.count);
    for (let o = 0, l = a; o < l; o++) {
      (Fe.start.fromBufferAttribute(s, o), Fe.end.fromBufferAttribute(r, o), Fe.applyMatrix4(e));
      let c = new L(),
        h = new L();
      (Gn.distanceSqToSegment(Fe.start, Fe.end, h, c),
        h.distanceTo(c) < Gi * 0.5 &&
          t.push({
            point: h,
            pointOnLine: c,
            distance: Gn.origin.distanceTo(h),
            object: i,
            face: null,
            faceIndex: o,
            uv: null,
            uv1: null,
          }));
    }
  }
  function I0(i, t, e) {
    let n = t.projectionMatrix,
      r = i.material.resolution,
      a = i.matrixWorld,
      o = i.geometry,
      l = o.attributes.instanceStart,
      c = o.attributes.instanceEnd,
      h = Math.min(o.instanceCount, l.count),
      f = -t.near;
    (Gn.at(1, Bn),
      (Bn.w = 1),
      Bn.applyMatrix4(t.matrixWorldInverse),
      Bn.applyMatrix4(n),
      Bn.multiplyScalar(1 / Bn.w),
      (Bn.x *= r.x / 2),
      (Bn.y *= r.y / 2),
      (Bn.z = 0),
      Ac.copy(Bn),
      Rc.multiplyMatrices(t.matrixWorldInverse, a));
    for (let u = 0, m = h; u < m; u++) {
      if (
        (Ne.fromBufferAttribute(l, u),
        Ue.fromBufferAttribute(c, u),
        (Ne.w = 1),
        (Ue.w = 1),
        Ne.applyMatrix4(Rc),
        Ue.applyMatrix4(Rc),
        Ne.z > f && Ue.z > f)
      )
        continue;
      if (Ne.z > f) {
        let A = Ne.z - Ue.z,
          b = (Ne.z - f) / A;
        Ne.lerp(Ue, b);
      } else if (Ue.z > f) {
        let A = Ue.z - Ne.z,
          b = (Ue.z - f) / A;
        Ue.lerp(Ne, b);
      }
      (Ne.applyMatrix4(n),
        Ue.applyMatrix4(n),
        Ne.multiplyScalar(1 / Ne.w),
        Ue.multiplyScalar(1 / Ue.w),
        (Ne.x *= r.x / 2),
        (Ne.y *= r.y / 2),
        (Ue.x *= r.x / 2),
        (Ue.y *= r.y / 2),
        Fe.start.copy(Ne),
        (Fe.start.z = 0),
        Fe.end.copy(Ue),
        (Fe.end.z = 0));
      let y = Fe.closestPointToPointParameter(Ac, !0);
      Fe.at(y, Uu);
      let p = ac.lerp(Ne.z, Ue.z, y),
        d = p >= -1 && p <= 1,
        M = Ac.distanceTo(Uu) < Gi * 0.5;
      if (d && M) {
        (Fe.start.fromBufferAttribute(l, u),
          Fe.end.fromBufferAttribute(c, u),
          Fe.start.applyMatrix4(a),
          Fe.end.applyMatrix4(a));
        let A = new L(),
          b = new L();
        (Gn.distanceSqToSegment(Fe.start, Fe.end, b, A),
          e.push({
            point: b,
            pointOnLine: A,
            distance: Gn.origin.distanceTo(b),
            object: i,
            face: null,
            faceIndex: u,
            uv: null,
            uv1: null,
          }));
      }
    }
  }
  var Ls = class extends Ie {
    constructor(t = new Si(), e = new Mi({ color: Math.random() * 16777215 })) {
      (super(t, e), (this.isLineSegments2 = !0), (this.type = 'LineSegments2'));
    }
    computeLineDistances() {
      let t = this.geometry,
        e = t.attributes.instanceStart,
        n = t.attributes.instanceEnd,
        s = new Float32Array(2 * e.count);
      for (let a = 0, o = 0, l = e.count; a < l; a++, o += 2)
        (Du.fromBufferAttribute(e, a),
          Nu.fromBufferAttribute(n, a),
          (s[o] = o === 0 ? 0 : s[o - 1]),
          (s[o + 1] = s[o] + Du.distanceTo(Nu)));
      let r = new gi(s, 2, 1);
      return (
        t.setAttribute('instanceDistanceStart', new pn(r, 1, 0)),
        t.setAttribute('instanceDistanceEnd', new pn(r, 1, 1)),
        this
      );
    }
    raycast(t, e) {
      let n = this.material.worldUnits,
        s = t.camera;
      if (
        (s === null &&
          !n &&
          console.error(
            'LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.',
          ),
        n === !1 && (this.material.resolution.x === 0 || this.material.resolution.y === 0))
      )
        return;
      let r = (t.params.Line2 !== void 0 && t.params.Line2.threshold) || 0;
      Gn = t.ray;
      let a = this.matrixWorld,
        o = this.geometry,
        l = this.material;
      ((Gi = l.linewidth + r),
        o.boundingSphere === null && o.computeBoundingSphere(),
        Yo.copy(o.boundingSphere).applyMatrix4(a));
      let c;
      if (n) c = Gi * 0.5;
      else {
        let f = Math.max(s.near, Yo.distanceToPoint(Gn.origin));
        c = Fu(s, f, l.resolution);
      }
      if (((Yo.radius += c), Gn.intersectsSphere(Yo) === !1)) return;
      (o.boundingBox === null && o.computeBoundingBox(), qo.copy(o.boundingBox).applyMatrix4(a));
      let h;
      if (n) h = Gi * 0.5;
      else {
        let f = Math.max(s.near, qo.distanceToPoint(Gn.origin));
        h = Fu(s, f, l.resolution);
      }
      (qo.expandByScalar(h), Gn.intersectsBox(qo) !== !1 && (n ? P0(this, e) : I0(this, s, e)));
    }
    onBeforeRender(t) {
      let e = this.material.uniforms;
      e && e.resolution && (t.getViewport(wc), this.material.uniforms.resolution.value.set(wc.z, wc.w));
    }
  };
  var Ds = class extends Si {
    constructor() {
      (super(), (this.isLineGeometry = !0), (this.type = 'LineGeometry'));
    }
    setPositions(t) {
      let e = t.length - 3,
        n = new Float32Array(2 * e);
      for (let s = 0; s < e; s += 3)
        ((n[2 * s] = t[s]),
          (n[2 * s + 1] = t[s + 1]),
          (n[2 * s + 2] = t[s + 2]),
          (n[2 * s + 3] = t[s + 3]),
          (n[2 * s + 4] = t[s + 4]),
          (n[2 * s + 5] = t[s + 5]));
      return (super.setPositions(n), this);
    }
    setColors(t) {
      let e = t.length - 3,
        n = new Float32Array(2 * e);
      for (let s = 0; s < e; s += 3)
        ((n[2 * s] = t[s]),
          (n[2 * s + 1] = t[s + 1]),
          (n[2 * s + 2] = t[s + 2]),
          (n[2 * s + 3] = t[s + 3]),
          (n[2 * s + 4] = t[s + 4]),
          (n[2 * s + 5] = t[s + 5]));
      return (super.setColors(n), this);
    }
    setFromPoints(t) {
      let e = t.length - 1,
        n = new Float32Array(6 * e);
      for (let s = 0; s < e; s++)
        ((n[6 * s] = t[s].x),
          (n[6 * s + 1] = t[s].y),
          (n[6 * s + 2] = t[s].z || 0),
          (n[6 * s + 3] = t[s + 1].x),
          (n[6 * s + 4] = t[s + 1].y),
          (n[6 * s + 5] = t[s + 1].z || 0));
      return (super.setPositions(n), this);
    }
    fromLine(t) {
      let e = t.geometry;
      return (this.setPositions(e.attributes.position.array), this);
    }
  };
  var Zo = class extends Ls {
    constructor(t = new Ds(), e = new Mi({ color: Math.random() * 16777215 })) {
      (super(t, e), (this.isLine2 = !0), (this.type = 'Line2'));
    }
  };
  var Yt = { ink: 658189, porc: 16052714, slate: 10331050, hull: 3817285, dead: 5988970, signal: 16765470 },
    nn = 1.2,
    Ic = 37,
    Qo = 39,
    Ti = 92,
    Jo = 3.5,
    Cc = 0.72,
    $o = 28,
    Ns = 239,
    Pc = [
      [0, 0],
      [8, 0],
      [12.5, 0],
      [16, -2.4],
      [19, 0],
      [22, 2.4],
      [25.5, 0],
      [30, 0],
      [34, 0],
      [Ic, 0],
    ],
    Nr = [
      [Qo, 0],
      [42, 0],
      [46, 1.5],
      [50, -1.5],
      [54, 1.5],
      [58, -1.5],
      [62, 1.5],
      [66, -1.5],
      [70, 1.5],
      [74, 0],
      [80, 0],
      [86, 0],
      [Ti, 0],
    ],
    L0 = Nr.slice(2, 9),
    Ou = [30, 34, 38],
    bi = [-14, -30, 120, 60],
    ki = [
      { p: [-4.5, 1.9, -2.2], t: [40, 1, 0], s: 0.3, l: 0, m: 1.25 },
      { p: [-10, 4.6, -7], t: [30, 0.8, 0], s: 0.5, l: 0, m: 1.2 },
      { p: [3.6, 1.8, -4.6], t: [0.2, 1.25, 0], s: -0.95, l: 0, m: 1.45 },
      { p: [5.5, 2.9, 9], t: [9, 2.55, -1.2], s: 1.8, l: 0, m: 1.2, pp: [8, 2.9, 10.5], tp: [8, 2.6, -1.2] },
      { p: [25.5, 5.4, 10.5], t: [19, 1.5, 0], s: -1.3, l: 0, m: 1.8 },
      { p: [18.2, 17, 0], t: [19.4, 0.8, 0], s: 1.3, l: 0, m: 1.8, pp: [13, 6.3, 10.5], tp: [19, 2.3, 0] },
      { p: [34, 2.7, 14.2], t: [34, 1.5, 0], s: 0, l: 0.22, m: 1.7 },
      { p: [41.9, 2, 4.1], t: [38, 1.6, 0], s: -2, l: -0.03, m: 1.6, pp: [41.9, 2.75, 4.1], tp: [38, 2.35, 0] },
      { p: [41.5, 3.3, 7.8], t: [46.5, 1, 0.3], s: 0, l: -0.06, m: 1.6, pp: [41.5, 3.1, 7.8], tp: [46.5, 0.8, 0.3] },
      { p: [65.5, 3.3, 7.8], t: [70.5, 1, 0.3], s: 0, l: -0.06, m: 1.6, pp: [65.5, 3.1, 7.8], tp: [70.5, 0.8, 0.3] },
      { p: [80, 11.5, 7.5], t: [80, 0, 0], s: 1, l: 0, m: 1.9, pp: [80, 11.5, 5.5], tp: [80, 0, -2] },
      { p: [85.2, 2, 6.8], t: [Ti, 2.9, 0], s: 2.3, l: 0.02, m: 1.5, pp: [85.2, 2.66, 6.8], tp: [Ti, 3.56, 0] },
    ],
    D0 =
      'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    N0 = `
precision highp float;
varying vec3 vW;
uniform float uTime, uSweep; uniform vec3 uCam; uniform sampler2D uGlow; uniform vec4 uRect, uGap, uLamp, uStep;
void main(){
  vec2 p = vW.xz * 3.4 + vec2(uTime * 0.05, uTime * 0.03);
  vec2 c = floor(p), f = fract(p);
  float warp = step(mod(c.x + c.y, 4.0), 1.5);
  float across = mix(f.y, f.x, warp);
  float tow = 0.5 + 0.5 * sin(across * 3.14159);
  float strand = 0.86 + 0.14 * sin(across * 37.7);
  float weave = mix(0.034, 0.074, warp) * (0.45 + 0.75 * tow) * strand;
  float fw = max(fwidth(p.x), fwidth(p.y));
  float k = 1.0 - smoothstep(0.3, 1.0, fw);
  float v = mix(0.044, weave, k);
  float sh = 0.5 + 0.5 * sin(vW.x * 0.33 + vW.z * 0.21 - uTime * 0.35);
  v += pow(sh, 8.0) * 0.02 * (0.35 + 0.65 * warp) * (0.3 + 0.7 * k);
  vec3 col = vec3(v) * vec3(0.95, 0.98, 1.05);
  vec2 g = (vW.xz - uRect.xy) / uRect.zw;
  if (g.x > 0.0 && g.x < 1.0 && g.y > 0.0 && g.y < 1.0) {
    vec4 m = texture2D(uGlow, g);
    float lit = m.r + m.g * (1.0 - smoothstep(uSweep - 1.5, uSweep + 0.5, vW.x));
    col += vec3(0.957, 0.945, 0.918) * lit * 0.2 * (0.55 + 0.45 * tow);
  }
  float dg = distance(vW.xz, uGap.xy);
  col += vec3(1.0, 0.82, 0.12) * uGap.w * 0.35 / (1.0 + dg * dg * 1.4);
  float dl = distance(vW.xz, uLamp.xy);
  col += vec3(1.0, 0.82, 0.12) * uLamp.z * 0.42 / (1.0 + dl * dl * 0.12);
  float ds = distance(vW.xz, uStep.xy);
  col += vec3(0.957, 0.945, 0.918) * uStep.w * 0.16 / (1.0 + ds * ds * 0.9);
  col = mix(col, vec3(0.039, 0.043, 0.051), smoothstep(22.0, 130.0, distance(vW.xz, uCam.xz)));
  gl_FragColor = vec4(col, 1.0);
}`,
    Ei = (i, t, e) => {
      let n = Math.min(1, Math.max(0, (e - i) / (t - i)));
      return n * n * (3 - 2 * n);
    },
    U0 = (i, t) => {
      let e = [i[0]];
      for (let n = 1; n < i.length; n++) {
        let s = i[n - 1],
          r = i[n],
          a = Math.hypot(r[0] - s[0], r[1] - s[1], r[2] - s[2]),
          o = Math.max(1, Math.round(a / t));
        for (let l = 1; l <= o; l++) {
          let c = l / o;
          e.push([s[0] + (r[0] - s[0]) * c, s[1] + (r[1] - s[1]) * c, s[2] + (r[2] - s[2]) * c]);
        }
      }
      return e;
    },
    Us = (i, t, e) => {
      let n = [];
      for (let s = 0; s <= t; s++) {
        let r = (s / t) * Math.PI * 2,
          a = Math.cos(r) * i,
          o = Math.sin(r) * i;
        n.push(e === 'xz' ? [a, 0, o] : [a, o, 0]);
      }
      return n;
    },
    Ko = (i, t, e) => Array.from(new Es(new ui(i, t, e)).attributes.position.array);
  function F0(i, t) {
    let e = new Vo({ canvas: i, antialias: !0, powerPreference: 'high-performance' });
    e.setClearColor(Yt.ink, 1);
    let n = new nr(),
      s = new Ze(42, 1, 0.1, 600),
      r = [],
      a = (V) => new qt(V),
      o = (V, et, pt = {}) => {
        let Ut = new Mi({
          color: V,
          linewidth: et,
          worldUnits: !0,
          dashed: !!pt.dash,
          transparent: pt.op !== void 0 || !!pt.add,
          opacity: pt.op === void 0 ? 1 : pt.op,
          depthWrite: !(pt.add || pt.op !== void 0),
          blending: pt.add ? Ui : xi,
        });
        return (pt.dash && ((Ut.dashSize = pt.dash[0]), (Ut.gapSize = pt.dash[1])), r.push(Ut), Ut);
      },
      l = (V, et, pt = n) => {
        let Ut = new Ds();
        Ut.setPositions(V.flat());
        let Lt = new Zo(Ut, et);
        return (Lt.computeLineDistances(), pt.add(Lt), Lt);
      },
      c = (V, et, pt = n) => {
        let Ut = new Si();
        Ut.setPositions(V);
        let Lt = new Ls(Ut, et);
        return (Lt.computeLineDistances(), pt.add(Lt), Lt);
      },
      h = (V, et, pt) => {
        let Ut = new Ss(
          new be().setFromPoints(V.map((Lt) => new L(Lt[0], Lt[1], Lt[2]))),
          new Di({ color: et, transparent: !0, opacity: pt }),
        );
        return (n.add(Ut), Ut);
      },
      f = (() => {
        let V = document.createElement('canvas');
        V.width = V.height = 128;
        let et = V.getContext('2d'),
          pt = et.createRadialGradient(64, 64, 0, 64, 64, 64);
        return (
          pt.addColorStop(0, 'rgba(255,255,255,1)'),
          pt.addColorStop(0.25, 'rgba(255,255,255,.55)'),
          pt.addColorStop(0.6, 'rgba(255,255,255,.12)'),
          pt.addColorStop(1, 'rgba(255,255,255,0)'),
          (et.fillStyle = pt),
          et.fillRect(0, 0, 128, 128),
          new bs(V)
        );
      })(),
      u = (V, et, pt) => {
        let Ut = new ar(new vs({ map: f, color: V, blending: Ui, depthWrite: !1, transparent: !0, opacity: pt }));
        return (Ut.scale.setScalar(et), n.add(Ut), Ut);
      },
      m = (() => {
        let V = document.createElement('canvas');
        ((V.width = 2048), (V.height = 1024));
        let et = V.getContext('2d');
        ((et.fillStyle = '#000'),
          et.fillRect(0, 0, 2048, 1024),
          (et.globalCompositeOperation = 'lighter'),
          (et.lineJoin = et.lineCap = 'round'));
        let pt = 2048 / bi[2],
          Ut = 1024 / bi[3],
          Lt = (Le, cn) => {
            ((et.strokeStyle = cn),
              [
                [56, 0.035],
                [30, 0.06],
                [14, 0.12],
                [5, 0.5],
              ].forEach(([Be, kn]) => {
                ((et.globalAlpha = kn),
                  (et.lineWidth = Be),
                  et.beginPath(),
                  Le.forEach(([Vi, Hi], Vn) => {
                    let _n = (Vi - bi[0]) * pt,
                      Xe = (Hi - bi[1]) * Ut;
                    Vn ? et.lineTo(_n, Xe) : et.moveTo(_n, Xe);
                  }),
                  et.stroke());
              }));
          };
        (Lt(Pc, 'rgb(255,0,0)'), Lt(Nr, 'rgb(0,255,0)'));
        let ln = new bs(V);
        return ((ln.flipY = !1), ln);
      })(),
      _ = {
        uTime: { value: 0 },
        uSweep: { value: -99 },
        uCam: { value: new L() },
        uGlow: { value: m },
        uRect: { value: new Kt(bi[0], bi[1], bi[2], bi[3]) },
        uGap: { value: new Kt(Qo, 0, 0, 0) },
        uLamp: { value: new Kt(Ti, 0, 0.05, 0) },
        uStep: { value: new Kt(0, 0, 0, 0) },
      },
      y = new Ie(new di(760, 420), new on({ uniforms: _, vertexShader: D0, fragmentShader: N0 }));
    ((y.rotation.x = -Math.PI / 2), y.position.set(46, 0, 0), n.add(y));
    let p = (V) => V.map(([et, pt]) => [et, nn, pt]),
      d = p(Pc),
      M = p(Nr).concat([[Ti, Jo - 0.5, 0]]),
      A = U0(M, 0.3),
      b = A.length - 1;
    (l(d, o(Yt.porc, 0.07)),
      l(d, o(Yt.porc, 0.5, { op: 0.09, add: !0 })),
      h(d, Yt.porc, 0.55),
      l(M, o(Yt.dead, 0.05)),
      h(M, Yt.dead, 0.7));
    let w = l(A, o(Yt.porc, 0.075)),
      T = o(Yt.porc, 0.5, { op: 0, add: !0 });
    (l(M, T),
      (w.geometry.instanceCount = 0),
      (w.material.polygonOffset = !0),
      (w.material.polygonOffsetFactor = -4),
      (w.material.polygonOffsetUnits = -4));
    let g = [];
    (Pc.concat(Nr).forEach(([V, et]) => g.push(V, 0, et, V, nn - 0.06, et)),
      Ou.forEach((V) => g.push(V - 1, 0, 0, V - 1, nn, 0, V + 1, 0, 0, V + 1, nn, 0)),
      n.add(new hr(new be().setAttribute('position', new he(g, 3)), new Di({ color: Yt.hull }))));
    let S = new rn();
    (S.position.set(0, nn, 0),
      n.add(S),
      l(Us(0.95, 72), o(Yt.porc, 0.06), S),
      l(Us(0.95, 280), o(Yt.porc, 0.3, { op: 0.045, add: !0 }), S));
    let U = [];
    for (let V = 0; V <= 96; V++) {
      let et = V / 96,
        pt = et * Math.PI * 6;
      U.push([-0.6 + et * 1.2, Math.sin(pt) * 0.3, Math.cos(pt) * 0.3]);
    }
    let I = l(U, o(Yt.porc, 0.05), S);
    c([-0.55, -0.78, 0, -0.8, -nn, 0, 0.55, -0.78, 0, 0.8, -nn, 0], o(Yt.slate, 0.04), S);
    let N = new cr(new di(0.2, 0.2), new hi({ side: yn }), Ns),
      O = new jt(),
      W = new Float32Array(Ns).fill(0.8),
      C = a(Yt.hull).multiplyScalar(0.62),
      H = a(Yt.porc),
      J = new qt();
    for (let V = 0; V < Ns; V++)
      (O.makeTranslation(8 + ((V % 20) - 9.5) * 0.26, 1.15 + Math.floor(V / 20) * 0.26, -1.2),
        N.setMatrixAt(V, O),
        N.setColorAt(V, C));
    ((N.instanceMatrix.needsUpdate = !0), n.add(N));
    let k = 0,
      it = (V, et) => {
        if (((V = Math.max(0, Math.min(Ns, Math.round(V)))), V === k && !et)) return;
        let pt = et ? 0 : Math.min(V, k),
          Ut = et ? Ns : Math.max(V, k);
        for (let Lt = pt; Lt < Ut; Lt++) N.setColorAt(Lt, Lt < V ? J.copy(H).multiplyScalar(W[Lt]) : C);
        ((N.instanceColor.needsUpdate = !0), (k = V));
      };
    c(
      [
        5.15, 0.92, -1.2, 10.85, 0.92, -1.2, 10.85, 0.92, -1.2, 10.85, 4.36, -1.2, 10.85, 4.36, -1.2, 5.15, 4.36, -1.2,
        5.15, 4.36, -1.2, 5.15, 0.92, -1.2,
      ],
      o(Yt.slate, 0.035),
    );
    let q = (V, et, pt) => {
      let Ut = new rn();
      (Ut.position.set(V, 1.9, et),
        n.add(Ut),
        c(Ko(2, 3, 0.6), pt, Ut),
        c(
          [-0.6, 0.9, 0.31, 0.6, 0.9, 0.31, -0.6, 0.3, 0.31, 0.6, 0.3, 0.31, -0.6, -0.3, 0.31, 0.6, -0.3, 0.31],
          pt,
          Ut,
        ));
    };
    q(16, -2.4, o(Yt.porc, 0.05));
    let j = o(Yt.porc, 0.05, { dash: [0.22, 0.14], op: 0.3 }),
      tt = o(Yt.porc, 0.06, { op: 0 });
    (q(22, 2.4, j), q(22, 2.4, tt));
    let St = new rn();
    (St.position.set(19, nn, 0),
      St.quaternion.setFromUnitVectors(new L(0, 1, 0), new L(0.781, 0, 0.625)),
      n.add(St),
      c(Array.from(new Es(new mr(0.36, 0.72, 10)).attributes.position.array), o(Yt.porc, 0.04), St),
      l(
        Us(0.36, 40, 'xz').map((V) => [V[0], 0.38, V[2]]),
        o(Yt.porc, 0.05),
        St,
      ));
    let Bt = Ou.map((V, et) => {
        let pt = et === 2,
          Ut = pt ? Yt.signal : Yt.porc;
        [-1, 1].forEach((Be) => {
          c(Ko(0.34, 0.34, 0.34), o(Yt.slate, 0.04)).position.set(V + Be, nn, 0);
        });
        let Lt = new rn();
        (Lt.position.set(V - 1, nn, 0), n.add(Lt));
        let ln = o(Ut, 0.13),
          Le = o(Ut, 0.6, { op: pt ? 0.16 : 0.08, add: !0 });
        (l(
          [
            [0, 0, 0],
            [2, 0, 0],
          ],
          ln,
          Lt,
        ),
          l(
            [
              [0, 0, 0],
              [2, 0, 0],
            ],
            Le,
            Lt,
          ));
        let cn = new Ie(new Ts(0.16, 16, 12), new hi({ color: Ut }));
        return (cn.position.set(2, 0, 0), Lt.add(cn), pt && (Lt.rotation.z = Cc), { g: Lt, m: ln, h: Le, knob: cn });
      }),
      Q = [];
    for (let V = 0; V <= 24; V++) {
      let et = (Cc * V) / 24;
      Q.push([Ic + Math.cos(et) * 2, nn + Math.sin(et) * 2, 0]);
    }
    let xt = l(Q, o(Yt.signal, 0.03, { dash: [0.12, 0.1], op: 0.7 })),
      yt = u(Yt.signal, 1.3, 0.8);
    yt.position.set(Qo, nn, 0);
    let Ct = u(Yt.signal, 1.6, 0.5),
      gt = L0.map(([V, et]) => {
        let pt = o(Yt.dead, 0.045),
          Ut = c(Ko(0.8, 0.8, 0.8), pt);
        return (Ut.position.set(V, nn, et), { b: Ut, m: pt, x: V, z: et, v: 0 });
      }),
      Nt = new rn();
    (Nt.position.set(80, 0.04, 0), n.add(Nt), l(Us(3.2, 96, 'xz'), o(Yt.dead, 0.05), Nt));
    let pe = [];
    for (let V = 0; V < 12; V++) {
      let et = (V / 12) * Math.PI * 2,
        pt = V % 3 ? 2.85 : 2.55;
      pe.push(Math.cos(et) * pt, 0, Math.sin(et) * pt, Math.cos(et) * 3.2, 0, Math.sin(et) * 3.2);
    }
    (c(pe, o(Yt.slate, 0.04), Nt),
      c(
        [
          0,
          0,
          -2.3,
          0,
          0,
          -3.5,
          Math.cos(Math.PI / 6) * 2.3,
          0,
          Math.sin(Math.PI / 6) * 2.3,
          Math.cos(Math.PI / 6) * 3.5,
          0,
          Math.sin(Math.PI / 6) * 3.5,
        ],
        o(Yt.porc, 0.08),
        Nt,
      ));
    let It = new rn();
    (Nt.add(It),
      l(
        [
          [0, 0, 0],
          [2.5, 0, 0],
        ],
        o(Yt.porc, 0.07),
        It,
      ));
    let te = a(2894370),
      ne = a(Yt.signal),
      Xt = a(Yt.porc),
      Ee = a(Yt.dead),
      _e = new hi({ color: 2894370 }),
      ye = new Ie(new Ts(0.42, 28, 18), _e);
    (ye.position.set(Ti, Jo, 0), n.add(ye));
    let ue = o(Yt.slate, 0.03);
    ([0, Math.PI / 2].forEach((V) => {
      let et = l(Us(0.62, 48), ue);
      (et.position.copy(ye.position), (et.rotation.y = V));
    }),
      l(Us(0.62, 48, 'xz'), ue).position.copy(ye.position));
    let sn = u(Yt.signal, 2, 0.3);
    (sn.position.copy(ye.position), c(Ko(0.3, 0.34, 0.3), o(Yt.slate, 0.035)).position.set(Ti, Jo - 0.6, 0));
    let le = d.concat([[Qo, nn, 0]], p(Nr).slice(1), [[Ti, Jo - 0.5, 0]]),
      me = [0];
    for (let V = 1; V < le.length; V++)
      me.push(me[V - 1] + Math.hypot(le[V][0] - le[V - 1][0], le[V][1] - le[V - 1][1], le[V][2] - le[V - 1][2]));
    let Oe = me[me.length - 1],
      We = me[d.length - 1],
      D = (V, et) => {
        let pt = 1;
        for (; pt < me.length - 1 && me[pt] < V; ) pt++;
        let Ut = (V - me[pt - 1]) / (me[pt] - me[pt - 1] || 1),
          Lt = le[pt - 1],
          ln = le[pt];
        ((et[0] = Lt[0] + (ln[0] - Lt[0]) * Ut),
          (et[1] = Lt[1] + (ln[1] - Lt[1]) * Ut),
          (et[2] = Lt[2] + (ln[2] - Lt[2]) * Ut));
      },
      Ae = new be(),
      re = new Float32Array($o * 3),
      ae = new Float32Array($o * 3);
    (Ae.setAttribute('position', new Je(re, 3)), Ae.setAttribute('color', new Je(ae, 3)));
    let dt = new ur(Ae, new Ms({ size: 0.9, map: f, vertexColors: !0, blending: Ui, depthWrite: !1, transparent: !0 }));
    ((dt.frustumCulled = !1), n.add(dt));
    let ie = 1,
      bt = 1,
      Pt = !1,
      E = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2),
      x = ki.map(() => new L()),
      F = ki.map((V) => new L(V.t[0], V.t[1], V.t[2])),
      nt = () => {
        ((ie = i.clientWidth || innerWidth),
          (bt = i.clientHeight || innerHeight),
          (Pt = ie / bt < 0.8),
          e.setPixelRatio(E),
          e.setSize(ie, bt, !1),
          (s.aspect = ie / bt),
          (s.fov = Pt ? 56 : ie / bt < 1.25 ? 48 : 42),
          ki.forEach((V, et) => {
            let pt = Pt && V.pp ? V.pp : V.p,
              Ut = Pt && V.tp ? V.tp : V.t;
            (F[et].set(Ut[0], Ut[1], Ut[2]),
              x[et]
                .set(pt[0], pt[1], pt[2])
                .sub(F[et])
                .multiplyScalar(Pt ? V.m : 1)
                .add(F[et]));
          }),
          r.forEach((V) => V.resolution.set(ie, bt)));
      },
      $ = t.k || 0,
      at = performance.now(),
      ht = 0,
      Y = 0,
      Z = 0,
      lt = 0,
      R = 0,
      K = 0,
      X = 0,
      ct = [],
      rt = 0,
      ot = 0,
      Rt = at,
      Ot = new L(),
      st = new L(),
      wt = new L(),
      zt = [0, 0, 0],
      _t = (V) => {
        if (((X = requestAnimationFrame(_t)), document.hidden)) {
          at = V;
          return;
        }
        let et = Math.min(0.05, (V - at) / 1e3);
        at = V;
        let pt = !!t.reduce,
          Ut = pt || !!t.snap,
          Lt = pt ? 12 : (V - Rt) / 1e3;
        pt || ((K = et > 0.04 ? K + 1 : Math.max(0, K - 2)), K > 150 && E > 1 && ((E = 1), (K = 0), nt()));
        let ln = Math.max(0, Math.min(ki.length - 1, pt ? Math.min(t.k, 1) : t.k));
        $ += (ln - $) * (Ut ? 1 : 1 - Math.exp(-et * 5));
        let Le = Math.min(ki.length - 2, Math.floor($)),
          cn = Le === 8 ? $ - Le : Ei(0, 1, $ - Le),
          Be = ki[Le],
          kn = ki[Le + 1];
        (Ot.lerpVectors(x[Le], x[Le + 1], cn),
          st.lerpVectors(F[Le], F[Le + 1], cn),
          (lt += ((t.mx || 0) - lt) * 0.05),
          (R += ((t.my || 0) - R) * 0.05),
          pt ||
            ((Ot.x += Math.sin(Lt * 0.31) * 0.16 + lt * 0.5),
            (Ot.y += Math.sin(Lt * 0.23) * 0.08 - R * 0.25),
            (Ot.z += Math.cos(Lt * 0.27) * 0.16)),
          s.position.copy(Ot),
          s.lookAt(st));
        let Vi = Be.s + (kn.s - Be.s) * cn,
          Hi = Be.l + (kn.l - Be.l) * cn;
        (s.setViewOffset(ie, bt, Pt ? 0 : -Vi * 0.16 * ie, Pt ? 0.29 * bt : Hi * bt, ie, bt),
          (_.uTime.value = Lt),
          _.uCam.value.copy(Ot),
          (I.rotation.x = Lt * 1.6));
        let Vn = t.demo ? 1 : 0;
        ht += (Vn - ht) * (Ut ? 1 : 1 - Math.exp(-et * 4.5));
        let _n = Ei(0, 1, ht),
          Xe = Bt[2];
        ((Xe.g.rotation.z = Cc * (1 - _n)),
          Xe.m.color.lerpColors(ne, Xt, _n),
          Xe.knob.material.color.copy(Xe.m.color),
          Xe.h.color.copy(Xe.m.color),
          (Xe.h.opacity = 0.16 - 0.08 * _n),
          (xt.material.opacity = 0.7 * (1 - _n)),
          (Y = Ut ? Vn : Math.max(0, Math.min(1, Y + (ht > 0.96 ? et / 2.6 : -et * 2.2)))));
        let Hn = Math.floor(Y * b);
        ((w.geometry.instanceCount = Hn),
          (T.opacity = 0.09 * Z),
          (_.uSweep.value = Hn ? A[Hn][0] : -99),
          (Z += ((Y >= 0.995 ? 1 : 0) - Z) * (Ut ? 1 : 1 - Math.exp(-et * 2.2))));
        let Wi = 0.5 + 0.5 * Math.sin(Lt * 1.7) * Math.sin(Lt * 0.63);
        (_e.color.lerpColors(te, ne, Math.min(1, 0.1 + 0.05 * Wi + Z)),
          sn.scale.setScalar(2 + 0.4 * Wi + 6.5 * Z),
          (sn.material.opacity = 0.3 + 0.1 * Wi + 0.5 * Z),
          (_.uLamp.value.z = 0.05 + 0.02 * Wi + Z));
        let Xi = (0.55 + 0.45 * Math.sin(Lt * 23) * Math.sin(Lt * 7.3)) * (1 - _n);
        ((yt.material.opacity = 0.75 * Xi),
          yt.scale.setScalar(0.9 + 0.7 * Xi),
          (_.uGap.value.w = Xi),
          Ct.position.set(Ic + Math.cos(Xe.g.rotation.z) * 2, nn + Math.sin(Xe.g.rotation.z) * 2, 0),
          (Ct.material.opacity = 0.45 * (1 - _n)));
        let ni = typeof t.step == 'number' ? t.step : -1;
        (gt.forEach((oe, ve) => {
          let xe = ni === ve,
            v = Math.max(_.uSweep.value > oe.x ? 1 : 0, xe ? 1 : 0);
          ((oe.v += (v - oe.v) * (Ut ? 1 : 1 - Math.exp(-et * 6))),
            oe.m.color.lerpColors(Ee, Xt, oe.v),
            oe.b.scale.setScalar(1 + (xe ? 0.18 * oe.v : 0)),
            (oe.b.rotation.y = xe && !pt ? Lt * 0.5 : oe.b.rotation.y * 0.9));
        }),
          ni >= 0 && gt[ni] ? _.uStep.value.set(gt[ni].x, gt[ni].z, 0, 1) : (_.uStep.value.w = 0),
          (j.opacity = (0.3 + 0.7 * Ei(4.3, 5, $)) * (1 - Y)),
          (tt.opacity = Y),
          (It.rotation.y =
            Math.PI / 2 +
            (Math.PI / 6) * (1 - Ei(9.3, 10, $)) -
            (Ei(10.05, 10.85, $) * Math.PI * 2) / 3 +
            (pt ? 0 : Math.sin(Lt * 0.8) * 0.025)),
          it(t.lit || 0));
        let Ur = We + (Oe - We) * Y;
        for (let oe = 0; oe < $o; oe++) {
          let ve = (Lt * 6 + (oe * Oe) / $o) % Oe;
          D(ve, zt);
          let xe = ve < Ur ? Math.min(1, ve / 1.2) * Math.min(1, (Ur - ve) / 1) : 0;
          ((re[oe * 3] = zt[0]),
            (re[oe * 3 + 1] = zt[1]),
            (re[oe * 3 + 2] = zt[2]),
            (ae[oe * 3] = 0.96 * xe),
            (ae[oe * 3 + 1] = 0.94 * xe),
            (ae[oe * 3 + 2] = 0.9 * xe));
        }
        if (
          ((Ae.attributes.position.needsUpdate = !0),
          (Ae.attributes.color.needsUpdate = !0),
          e.render(n, s),
          (rt++ & 31) === 0)
        ) {
          let oe = document.getElementById('bar');
          ot = oe ? oe.getBoundingClientRect().bottom + 32 : 0;
        }
        for (let oe = 0; oe < ct.length; oe++) {
          let ve = ct[oe],
            xe = Ei(ve.a - 0.5, ve.a - 0.08, $) * (1 - Ei(ve.b + 0.08, ve.b + 0.5, $));
          if ((Pt && !ve.m && (xe = 0), xe > 0.01)) {
            wt.copy(ve.v).project(s);
            let v = (-wt.y * 0.5 + 0.5) * bt;
            if (wt.z > 1 || Math.abs(wt.x) > 0.9) xe = 0;
            else {
              let P = (wt.x * 0.5 + 0.5) * ie;
              if (
                ((xe *= Ei(ot - 4, ot + 6, v)),
                (ve.el.style.transform =
                  'translate3d(' + P.toFixed(1) + 'px,' + v.toFixed(1) + 'px,0) translate(-50%,-100%)'),
                ((rt + oe) & 7) === 0)
              ) {
                let G = document.elementFromPoint(P, v - 15);
                ve.cov = !!(G && G.closest && G.closest('.panel,.h,.kick,.note,.foot'));
              }
              ve.cov && (xe = 0);
            }
          }
          ((xe = xe > 0.01 ? +xe.toFixed(2) : 0), xe !== ve.o && ((ve.el.style.opacity = xe), (ve.o = xe)));
        }
      };
    return (
      addEventListener('resize', nt),
      nt(),
      (X = requestAnimationFrame(_t)),
      {
        refresh() {
          ct = Array.from(document.querySelectorAll('[data-pin]')).map((V) => {
            let et = V.dataset.pin.split(',').map(Number),
              pt = (V.dataset.k || '0,99').split(',').map(Number);
            return { el: V, v: new L(et[0], et[1], et[2]), a: pt[0], b: pt[1], m: V.dataset.m === '1', o: -1 };
          });
        },
        setReceipts(V) {
          if (!(!V || !V.length)) {
            for (let et = 0; et < Ns; et++)
              W[et] = 0.5 + 0.5 * Math.min(1, Math.log10((V[et] || 0.02) * 100 + 1) / 3.74);
            it(k, !0);
          }
        },
        stop() {
          (cancelAnimationFrame(X), removeEventListener('resize', nt));
        },
      }
    );
  }
  return Hu(O0);
})();
