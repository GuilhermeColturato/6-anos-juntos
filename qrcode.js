/* =========================================================
   Gerador de QR Code (código próprio, sem dependências)
   - Modo byte (UTF-8), correção de erro nível M, versões 1 a 10
   - Capacidade: até 213 caracteres, suficiente para endereços de site
   Uso: const qr = makeQR('https://exemplo.com');  // { size, modules }
   modules[y][x] === true significa módulo escuro.
   ========================================================= */
(function (root) {
    'use strict';

    var MAX_VERSION = 10;
    // Palavras de correção por bloco e quantidade de blocos (nível M), índice = versão
    var ECC_PER_BLOCK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
    var NUM_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];

    function bit(value, i) { return ((value >>> i) & 1) !== 0; }

    function rawDataModules(ver) {
        var r = (16 * ver + 128) * ver + 64;
        if (ver >= 2) {
            var n = Math.floor(ver / 7) + 2;
            r -= (25 * n - 10) * n - 55;
            if (ver >= 7) r -= 36;
        }
        return r;
    }

    function dataCodewords(ver) {
        return Math.floor(rawDataModules(ver) / 8) - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver];
    }

    /* ----- Reed-Solomon em GF(256) ----- */
    function gfMul(x, y) {
        var z = 0;
        for (var i = 7; i >= 0; i--) {
            z = (z << 1) ^ ((z >>> 7) * 0x11D);
            z ^= ((y >>> i) & 1) * x;
        }
        return z;
    }

    function rsDivisor(degree) {
        var result = [];
        for (var i = 0; i < degree; i++) result.push(0);
        result[degree - 1] = 1;
        var rootPow = 1;
        for (var k = 0; k < degree; k++) {
            for (var j = 0; j < result.length; j++) {
                result[j] = gfMul(result[j], rootPow);
                if (j + 1 < result.length) result[j] ^= result[j + 1];
            }
            rootPow = gfMul(rootPow, 0x02);
        }
        return result;
    }

    function rsRemainder(data, divisor) {
        var result = divisor.map(function () { return 0; });
        data.forEach(function (b) {
            var factor = b ^ result.shift();
            result.push(0);
            divisor.forEach(function (coef, i) { result[i] ^= gfMul(coef, factor); });
        });
        return result;
    }

    /* ----- Dados: bits, blocos e intercalação ----- */
    function toUtf8(text) {
        if (typeof TextEncoder !== 'undefined') return Array.prototype.slice.call(new TextEncoder().encode(text));
        var s = unescape(encodeURIComponent(text)), out = [];
        for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
        return out;
    }

    function buildCodewords(bytes, ver) {
        var bits = [];
        function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
        push(0x4, 4);                         // modo byte
        push(bytes.length, ver >= 10 ? 16 : 8);
        bytes.forEach(function (b) { push(b, 8); });
        var capBits = dataCodewords(ver) * 8;
        push(0, Math.min(4, capBits - bits.length)); // terminador
        while (bits.length % 8 !== 0) bits.push(0);
        var data = [];
        for (var i = 0; i < bits.length; i += 8) {
            var v = 0;
            for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
            data.push(v);
        }
        for (var pad = 0xEC; data.length < dataCodewords(ver); pad ^= 0xEC ^ 0x11) data.push(pad);
        return data;
    }

    function addEccAndInterleave(data, ver) {
        var numBlocks = NUM_BLOCKS[ver];
        var eccLen = ECC_PER_BLOCK[ver];
        var raw = Math.floor(rawDataModules(ver) / 8);
        var numShort = numBlocks - raw % numBlocks;
        var shortLen = Math.floor(raw / numBlocks);
        var blocks = [];
        var div = rsDivisor(eccLen);
        for (var i = 0, k = 0; i < numBlocks; i++) {
            var dat = data.slice(k, k + shortLen - eccLen + (i < numShort ? 0 : 1));
            k += dat.length;
            var ecc = rsRemainder(dat, div);
            if (i < numShort) dat.push(0);
            blocks.push(dat.concat(ecc));
        }
        var result = [];
        for (var c = 0; c < blocks[0].length; c++) {
            for (var b = 0; b < blocks.length; b++) {
                if (c !== shortLen - eccLen || b >= numShort) result.push(blocks[b][c]);
            }
        }
        return result;
    }

    /* ----- Matriz ----- */
    function alignPositions(ver) {
        if (ver === 1) return [];
        var n = Math.floor(ver / 7) + 2;
        var size = ver * 4 + 17;
        var step = Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
        var res = [6];
        for (var pos = size - 7; res.length < n; pos -= step) res.splice(1, 0, pos);
        return res;
    }

    function Matrix(ver) {
        this.ver = ver;
        this.size = ver * 4 + 17;
        this.m = [];
        this.f = [];
        for (var y = 0; y < this.size; y++) {
            this.m.push(new Array(this.size).fill(false));
            this.f.push(new Array(this.size).fill(false));
        }
    }

    Matrix.prototype.setFn = function (x, y, dark) {
        this.m[y][x] = dark;
        this.f[y][x] = true;
    };

    Matrix.prototype.drawFunctionPatterns = function () {
        var size = this.size, ver = this.ver, i;
        for (i = 0; i < size; i++) {
            this.setFn(6, i, i % 2 === 0);
            this.setFn(i, 6, i % 2 === 0);
        }
        this.drawFinder(3, 3);
        this.drawFinder(size - 4, 3);
        this.drawFinder(3, size - 4);
        var pos = alignPositions(ver), n = pos.length;
        for (var a = 0; a < n; a++) {
            for (var b = 0; b < n; b++) {
                if ((a === 0 && b === 0) || (a === 0 && b === n - 1) || (a === n - 1 && b === 0)) continue;
                this.drawAlign(pos[a], pos[b]);
            }
        }
        this.drawFormat(0);   // reserva a área do formato
        this.drawVersion();
    };

    Matrix.prototype.drawFinder = function (x, y) {
        for (var dy = -4; dy <= 4; dy++) {
            for (var dx = -4; dx <= 4; dx++) {
                var dist = Math.max(Math.abs(dx), Math.abs(dy));
                var xx = x + dx, yy = y + dy;
                if (xx >= 0 && xx < this.size && yy >= 0 && yy < this.size) {
                    this.setFn(xx, yy, dist !== 2 && dist !== 4);
                }
            }
        }
    };

    Matrix.prototype.drawAlign = function (x, y) {
        for (var dy = -2; dy <= 2; dy++) {
            for (var dx = -2; dx <= 2; dx++) {
                this.setFn(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
            }
        }
    };

    Matrix.prototype.drawFormat = function (mask) {
        var data = (0 << 3) | mask;            // nível M = 00
        var rem = data, i;
        for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
        var bits = ((data << 10) | rem) ^ 0x5412;
        var size = this.size;
        for (i = 0; i <= 5; i++) this.setFn(8, i, bit(bits, i));
        this.setFn(8, 7, bit(bits, 6));
        this.setFn(8, 8, bit(bits, 7));
        this.setFn(7, 8, bit(bits, 8));
        for (i = 9; i < 15; i++) this.setFn(14 - i, 8, bit(bits, i));
        for (i = 0; i < 8; i++) this.setFn(size - 1 - i, 8, bit(bits, i));
        for (i = 8; i < 15; i++) this.setFn(8, size - 15 + i, bit(bits, i));
        this.setFn(8, size - 8, true);          // módulo escuro fixo
    };

    Matrix.prototype.drawVersion = function () {
        if (this.ver < 7) return;
        var rem = this.ver, i;
        for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
        var bits = (this.ver << 12) | rem;
        for (i = 0; i < 18; i++) {
            var color = bit(bits, i);
            var a = this.size - 11 + (i % 3), b = Math.floor(i / 3);
            this.setFn(a, b, color);
            this.setFn(b, a, color);
        }
    };

    Matrix.prototype.drawCodewords = function (data) {
        var size = this.size, i = 0;
        for (var right = size - 1; right >= 1; right -= 2) {
            if (right === 6) right = 5;
            for (var vert = 0; vert < size; vert++) {
                for (var j = 0; j < 2; j++) {
                    var x = right - j;
                    var upward = ((right + 1) & 2) === 0;
                    var y = upward ? size - 1 - vert : vert;
                    if (!this.f[y][x] && i < data.length * 8) {
                        this.m[y][x] = bit(data[i >>> 3], 7 - (i & 7));
                        i++;
                    }
                }
            }
        }
    };

    var MASKS = [
        function (x, y) { return (x + y) % 2 === 0; },
        function (x, y) { return y % 2 === 0; },
        function (x, y) { return x % 3 === 0; },
        function (x, y) { return (x + y) % 3 === 0; },
        function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
        function (x, y) { return x * y % 2 + x * y % 3 === 0; },
        function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
        function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
    ];

    Matrix.prototype.applyMask = function (mask) {
        var fn = MASKS[mask];
        for (var y = 0; y < this.size; y++) {
            for (var x = 0; x < this.size; x++) {
                if (!this.f[y][x] && fn(x, y)) this.m[y][x] = !this.m[y][x];
            }
        }
    };

    // Pontuação de penalidade (escolhe a máscara mais "limpa")
    Matrix.prototype.penalty = function () {
        var n = this.size, m = this.m, score = 0, x, y, k;
        function lineScore(get) {
            var s = 0, run = 1;
            for (var i = 1; i < n; i++) {
                if (get(i) === get(i - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; }
                else run = 1;
            }
            // padrões parecidos com o localizador (1011101 com 4 claros)
            var str = '';
            for (var j = 0; j < n; j++) str += get(j) ? '1' : '0';
            var p1 = '10111010000', p2 = '00001011101', at = -1;
            while ((at = str.indexOf(p1, at + 1)) !== -1) s += 40;
            at = -1;
            while ((at = str.indexOf(p2, at + 1)) !== -1) s += 40;
            return s;
        }
        for (y = 0; y < n; y++) score += lineScore(function (i) { return m[y][i]; });
        for (x = 0; x < n; x++) score += lineScore(function (i) { return m[i][x]; });
        for (y = 0; y < n - 1; y++) {
            for (x = 0; x < n - 1; x++) {
                var c = m[y][x];
                if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3;
            }
        }
        var dark = 0;
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) dark++;
        k = Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1;
        return score + Math.max(k, 0) * 10;
    };

    function makeQR(text) {
        var bytes = toUtf8(String(text));
        var ver, found = false;
        for (ver = 1; ver <= MAX_VERSION; ver++) {
            var need = 4 + (ver >= 10 ? 16 : 8) + bytes.length * 8;
            if (need <= dataCodewords(ver) * 8) { found = true; break; }
        }
        if (!found) throw new Error('Texto longo demais para o QR Code (máx. 213 caracteres).');

        var codewords = addEccAndInterleave(buildCodewords(bytes, ver), ver);
        var best = null, bestScore = Infinity;
        for (var mask = 0; mask < 8; mask++) {
            var mx = new Matrix(ver);
            mx.drawFunctionPatterns();
            mx.drawCodewords(codewords);
            mx.applyMask(mask);
            mx.drawFormat(mask);
            var p = mx.penalty();
            if (p < bestScore) { bestScore = p; best = mx; }
        }
        return { size: best.size, modules: best.m, version: ver };
    }

    root.makeQR = makeQR;
    if (typeof module !== 'undefined' && module.exports) module.exports = { makeQR: makeQR, dataCodewords: dataCodewords };
})(typeof window !== 'undefined' ? window : this);
