
// ==========================================
// MAX789 TXMD5 AI PREDICTOR V7.0 ULTIMATE
// 25+ THUẬT TOÁN BẮT CẦU SIÊU CHUYÊN SÂU
// FULL CODE HOÀN CHỈNH - 800+ DÒNG
// ==========================================

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_URL = 'https://taixiumd5.maksh3979madfw.com/api/md5luckydice/GetSoiCau';

// ==========================================
// ADVANCED MATH LIBRARY
// ==========================================
class AdvancedMath {
  static mean(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }
  
  static median(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }
  
  static mode(arr) {
    const freq = {};
    arr.forEach(v => freq[v] = (freq[v] || 0) + 1);
    let modeValue = null, maxCount = 0;
    for (const [key, count] of Object.entries(freq)) {
      if (count > maxCount) { maxCount = count; modeValue = Number(key); }
    }
    return { value: modeValue, count: maxCount };
  }
  
  static stdDev(arr) {
    const avg = this.mean(arr);
    return Math.sqrt(arr.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / arr.length);
  }
  
  static variance(arr) { return Math.pow(this.stdDev(arr), 2); }
  
  static skewness(arr) {
    const avg = this.mean(arr), sd = this.stdDev(arr);
    if (sd === 0) return 0;
    return arr.reduce((a, b) => a + Math.pow((b - avg) / sd, 3), 0) / arr.length;
  }
  
  static kurtosis(arr) {
    const avg = this.mean(arr), sd = this.stdDev(arr);
    if (sd === 0) return 0;
    return arr.reduce((a, b) => a + Math.pow((b - avg) / sd, 4), 0) / arr.length - 3;
  }
  
  static correlation(x, y) {
    const n = Math.min(x.length, y.length);
    const mx = this.mean(x.slice(0, n)), my = this.mean(y.slice(0, n));
    let num = 0, den1 = 0, den2 = 0;
    for (let i = 0; i < n; i++) {
      const dx = x[i] - mx, dy = y[i] - my;
      num += dx * dy; den1 += dx * dx; den2 += dy * dy;
    }
    const den = Math.sqrt(den1 * den2);
    return den !== 0 ? num / den : 0;
  }
  
  static linearRegression(x, y) {
    const n = Math.min(x.length, y.length);
    const mx = this.mean(x.slice(0, n)), my = this.mean(y.slice(0, n));
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
      num += (x[i] - mx) * (y[i] - my);
      den += Math.pow(x[i] - mx, 2);
    }
    const slope = den !== 0 ? num / den : 0;
    const intercept = my - slope * mx;
    return { slope, intercept };
  }
  
  static movingAverage(arr, window) {
    const result = [];
    for (let i = window - 1; i < arr.length; i++) {
      result.push(this.mean(arr.slice(i - window + 1, i + 1)));
    }
    return result;
  }
  
  static exponentialSmoothing(arr, alpha = 0.3) {
    let smoothed = arr[0];
    const result = [smoothed];
    for (let i = 1; i < arr.length; i++) {
      smoothed = alpha * arr[i] + (1 - alpha) * smoothed;
      result.push(smoothed);
    }
    return result;
  }
  
  static rsi(prices, period = 14) {
    if (prices.length < period + 1) return null;
    let gains = 0, losses = 0;
    for (let i = 1; i <= period; i++) {
      const diff = prices[i - 1] - prices[i];
      if (diff >= 0) gains += diff;
      else losses -= diff;
    }
    let avgGain = gains / period, avgLoss = losses / period;
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }
  
  static bollingerBands(arr, period = 20, multiplier = 2) {
    if (arr.length < period) return null;
    const slice = arr.slice(0, period);
    const ma = this.mean(slice);
    const sd = this.stdDev(slice);
    return {
      upper: ma + multiplier * sd,
      middle: ma,
      lower: ma - multiplier * sd
    };
  }
}

// ==========================================
// PATTERN DETECTION ENGINE
// ==========================================
class PatternDetectionEngine {
  constructor(history) {
    this.h = history;
  }

  getSequence(n) { return this.h.slice(0, n).map(i => i.kq).join(''); }
  
  getPoints(n) { return this.h.slice(0, n).map(i => i.point); }
  
  countInSeq(seq, sub) {
    let count = 0;
    for (let i = 0; i <= seq.length - sub.length; i++) {
      if (seq.substring(i, i + sub.length) === sub) count++;
    }
    return count;
  }

  findRepeatingPatterns(seq, minLen = 2, maxLen = 6) {
    const patterns = [];
    for (let len = minLen; len <= maxLen; len++) {
      for (let i = 0; i <= Math.min(seq.length - len, 20); i++) {
        const pat = seq.substring(i, i + len);
        const count = this.countInSeq(seq, pat);
        if (count >= 3 && !patterns.find(p => p.pattern === pat)) {
          const nextChars = [];
          let pos = 0;
          while ((pos = seq.indexOf(pat, pos)) !== -1) {
            if (pos + len < seq.length) nextChars.push(seq[pos + len]);
            pos++;
          }
          const tCount = nextChars.filter(c => c === 'T').length;
          const xCount = nextChars.filter(c => c === 'X').length;
          patterns.push({ pattern: pat, count, len, nextT: tCount, nextX: xCount });
        }
      }
    }
    return patterns.sort((a, b) => (b.count * b.len) - (a.count * a.len));
  }

  detectCycle(seq) {
    for (let period = 2; period <= 8; period++) {
      if (seq.length < period * 3) continue;
      let isCycle = true;
      const pattern = seq.substring(0, period);
      for (let i = period; i + period <= Math.min(seq.length, period * 4); i += period) {
        if (seq.substring(i, i + period) !== pattern) { isCycle = false; break; }
      }
      if (isCycle) return { period, pattern, next: pattern[0] };
    }
    return null;
  }

  detectTriangle(seq) {
    // Phát hiện mô hình tam giác: T count giảm dần hoặc tăng dần
    const windows = [];
    for (let i = 0; i + 4 <= Math.min(seq.length, 20); i += 4) {
      const w = seq.substring(i, i + 4);
      const t = w.split('').filter(c => c === 'T').length;
      windows.push(t);
    }
    if (windows.length >= 3) {
      const increasing = windows.every((v, i) => i === 0 || v >= windows[i - 1]);
      const decreasing = windows.every((v, i) => i === 0 || v <= windows[i - 1]);
      if (increasing) return { type: 'TAM GIÁC TĂNG', direction: 'T' };
      if (decreasing) return { type: 'TAM GIÁC GIẢM', direction: 'X' };
    }
    return null;
  }
}

// ==========================================
// STATISTICAL ANALYZER
// ==========================================
class StatisticalAnalyzer {
  constructor(history) {
    this.h = history;
  }

  analyzeDistribution(sampleSize = 50) {
    const pts = this.h.slice(0, sampleSize).map(i => i.point);
    const dist = {};
    for (let i = 3; i <= 18; i++) dist[i] = pts.filter(p => p === i).length;
    return {
      distribution: dist,
      mean: AdvancedMath.mean(pts),
      median: AdvancedMath.median(pts),
      mode: AdvancedMath.mode(pts),
      stdDev: AdvancedMath.stdDev(pts),
      skewness: AdvancedMath.skewness(pts),
      kurtosis: AdvancedMath.kurtosis(pts)
    };
  }

  analyzeRSI(period = 14) {
    const pts = this.h.slice(0, period + 10).map(i => i.point);
    const rsi = AdvancedMath.rsi(pts, period);
    if (rsi === null) return null;
    return {
      rsi: rsi.toFixed(1),
      signal: rsi > 60 ? 'T' : rsi < 40 ? 'X' : null,
      overbought: rsi > 70,
      oversold: rsi < 30
    };
  }

  analyzeBollinger(sampleSize = 20) {
    const pts = this.h.slice(0, sampleSize + 5).map(i => i.point);
    const bb = AdvancedMath.bollingerBands(pts, sampleSize);
    if (!bb) return null;
    const current = pts[0];
    return {
      upper: bb.upper.toFixed(1),
      middle: bb.middle.toFixed(1),
      lower: bb.lower.toFixed(1),
      current: current,
      position: current > bb.upper ? 'ABOVE' : current < bb.lower ? 'BELOW' : 'INSIDE',
      signal: current > bb.upper ? 'X' : current < bb.lower ? 'T' : null
    };
  }

  analyzeRegression() {
    const pts = this.h.slice(0, 20).map(i => i.point);
    const x = Array.from({ length: pts.length }, (_, i) => i);
    const reg = AdvancedMath.linearRegression(x, pts);
    const trend = reg.slope;
    return {
      slope: trend.toFixed(3),
      direction: trend > 0.1 ? 'TĂNG' : trend < -0.1 ? 'GIẢM' : 'NGANG',
      signal: trend > 0.1 ? 'T' : trend < -0.1 ? 'X' : null
    };
  }

  analyzeZScore() {
    const pts = this.h.slice(0, 20).map(i => i.point);
    const mean = AdvancedMath.mean(pts);
    const sd = AdvancedMath.stdDev(pts);
    const zScore = sd !== 0 ? (pts[0] - mean) / sd : 0;
    return {
      zScore: zScore.toFixed(2),
      signal: zScore > 1.5 ? 'X' : zScore < -1.5 ? 'T' : null,
      isAnomaly: Math.abs(zScore) > 2
    };
  }
}

// ==========================================
// MAX789 AI MAIN CLASS
// ==========================================
class Max789AI {
  constructor() {
    this.h = [];
    this.patternEngine = null;
    this.statAnalyzer = null;
  }

  async fetchData() {
    try {
      const { data } = await axios.get(API_URL, { timeout: 10000 });
      
      if (Array.isArray(data)) {
        this.h = data.map(i => ({
          id: i.SessionId,
          point: i.DiceSum,
          dices: [i.FirstDice, i.SecondDice, i.ThirdDice],
          side: i.BetSide,
          kq: i.BetSide === 0 ? 'T' : 'X',
          time: i.CreatedDate
        }));
      } else if (data?.list?.length) {
        this.h = data.list.map(i => ({
          id: i.id || i.SessionId,
          point: i.point || i.DiceSum,
          dices: i.dices || [i.FirstDice, i.SecondDice, i.ThirdDice],
          side: i.BetSide ?? (i.resultTruyenThong === 'TAI' ? 0 : 1),
          kq: (i.BetSide === 0 || i.resultTruyenThong === 'TAI') ? 'T' : 'X',
          time: i.CreatedDate || i.server_time
        }));
      } else {
        return false;
      }
      
      this.patternEngine = new PatternDetectionEngine(this.h);
      this.statAnalyzer = new StatisticalAnalyzer(this.h);
      return true;
    } catch (e) {
      console.error('Fetch error:', e.message);
      return false;
    }
  }

  seq(n) { return this.h.slice(0, n).map(i => i.kq).join(''); }
  pts(n) { return this.h.slice(0, n).map(i => i.point); }
  
  countTX(seq) {
    let t = 0, x = 0;
    for (const c of seq) c === 'T' ? t++ : x++;
    return { t, x, diff: Math.abs(t - x) };
  }

  // ========== 25 PATTERNS ==========

  // 1. Cầu Bệt Siêu Dài (7+)
  betSieuDai() {
    const f = this.h[0].kq;
    let c = 1;
    for (let i = 1; i < Math.min(this.h.length, 50); i++) {
      if (this.h[i].kq === f) c++; else break;
    }
    if (c < 7) return null;
    return {
      type: 'BỆT SIÊU DÀI',
      desc: `${f} x${c} phiên - CỰC KỲ NGUY HIỂM`,
      pred: f === 'T' ? 'X' : 'T',
      w: Math.min(c * 3, 35)
    };
  }

  // 2. Cầu Bệt Thường (2-6)
  betThuong() {
    const f = this.h[0].kq;
    let c = 1;
    for (let i = 1; i < Math.min(this.h.length, 30); i++) {
      if (this.h[i].kq === f) c++; else break;
    }
    if (c >= 7) return null; // Đã xử lý ở trên
    return {
      type: 'CẦU BỆT',
      desc: `${f} x${c}`,
      pred: c >= 5 ? (f === 'T' ? 'X' : 'T') : c >= 3 ? f : (f === 'T' ? 'X' : 'T'),
      w: c >= 6 ? 25 : c >= 4 ? 18 : c >= 2 ? 10 : 5
    };
  }

  // 3. Cầu 1-1 Chuẩn
  c11Chuan() {
    if (this.h.length < 10) return null;
    const s = this.h.slice(0, 10);
    if (s.every((v, i) => i === 0 || v.kq !== s[i - 1].kq)) {
      return { type: 'CẦU 1-1 CHUẨN', desc: 'Xen kẽ 10 phiên', pred: s[0].kq === 'T' ? 'X' : 'T', w: 26 };
    }
    return null;
  }

  // 4. Cầu 1-1 Ngắn (6-8 phiên)
  c11Ngan() {
    if (this.h.length < 6) return null;
    const s = this.h.slice(0, 6);
    if (s.every((v, i) => i === 0 || v.kq !== s[i - 1].kq)) {
      return { type: 'CẦU 1-1', desc: 'Xen kẽ 6 phiên', pred: s[0].kq === 'T' ? 'X' : 'T', w: 20 };
    }
    return null;
  }

  // 5. Cầu 2-1
  c21() {
    if (this.h.length < 9) return null;
    const s = this.h.slice(0, 9).map(i => i.kq);
    if (s[0] === s[1] && s[0] !== s[2] && s[3] === s[4] && s[3] !== s[5] && s[6] === s[7] && s[6] !== s[8]) {
      return { type: 'CẦU 2-1', desc: `2${s[0]}-1${s[2]}`, pred: s[0], w: 20 };
    }
    return null;
  }

  // 6. Cầu 3-1
  c31() {
    if (this.h.length < 12) return null;
    const s = this.h.slice(0, 12).map(i => i.kq);
    if (s[0] === s[1] && s[0] === s[2] && s[0] !== s[3] &&
        s[4] === s[5] && s[4] === s[6] && s[4] !== s[7] &&
        s[8] === s[9] && s[8] === s[10] && s[8] !== s[11]) {
      return { type: 'CẦU 3-1', desc: `3${s[0]}-1${s[3]}`, pred: s[0], w: 18 };
    }
    return null;
  }

  // 7. Cầu 1-2
  c12() {
    if (this.h.length < 9) return null;
    const s = this.h.slice(0, 9).map(i => i.kq);
    if (s[0] !== s[1] && s[1] === s[2] && s[3] !== s[4] && s[4] === s[5] && s[6] !== s[7] && s[7] === s[8]) {
      return { type: 'CẦU 1-2', desc: `1-2 ${s[1]}`, pred: s[1] === 'T' ? 'X' : 'T', w: 16 };
    }
    return null;
  }

  // 8. Cầu 2-2
  c22() {
    if (this.h.length < 12) return null;
    const s = this.h.slice(0, 12).map(i => i.kq);
    if (s[0] === s[1] && s[2] === s[3] && s[0] !== s[2] &&
        s[4] === s[5] && s[6] === s[7] && s[4] !== s[6] &&
        s[8] === s[9] && s[10] === s[11] && s[8] !== s[10]) {
      return { type: 'CẦU 2-2', desc: `2-2 xen kẽ`, pred: s[0] === 'T' ? 'X' : 'T', w: 15 };
    }
    return null;
  }

  // 9. Cầu Gãy Từ Bệt
  gayTuBet() {
    if (this.h.length < 6) return null;
    const s = this.h.slice(0, 6).map(i => i.kq);
    // Bệt 4+ phiên rồi gãy
    if (s[0] === s[1] && s[0] === s[2] && s[0] === s[3] && s[3] !== s[4]) {
      return { type: 'GÃY BỆT', desc: `Bệt ${s[0]} 4 phiên vừa gãy`, pred: s[4] === 'T' ? 'X' : 'T', w: 20 };
    }
    return null;
  }

  // 10. Cầu Gãy Đảo Chiều
  gayDaoChieu() {
    if (this.h.length < 5) return null;
    const s = this.h.slice(0, 5).map(i => i.kq);
    if (s[0] !== s[1] && s[1] === s[2] && s[2] === s[3] && s[3] !== s[4]) {
      return { type: 'GÃY ĐẢO CHIỀU', desc: `Đảo sang ${s[4]}`, pred: s[4], w: 16 };
    }
    return null;
  }

  // 11. Cầu Khuôn (Pattern lặp)
  khuon() {
    const seq = this.seq(20);
    const cycle = this.patternEngine?.detectCycle(seq);
    if (cycle) {
      return { type: 'CẦU KHUÔN', desc: `Chu kỳ ${cycle.period}: ${cycle.pattern}`, pred: cycle.next, w: 22 };
    }
    return null;
  }

  // 12. Cầu Tam Giác
  tamGiac() {
    const seq = this.seq(20);
    const triangle = this.patternEngine?.detectTriangle(seq);
    if (triangle) {
      return { type: triangle.type, desc: 'Mô hình tam giác', pred: triangle.direction, w: 12 };
    }
    return null;
  }

  // 13. Pattern Match Nâng Cao
  patternMatch() {
    const seq = this.seq(50);
    const patterns = this.patternEngine?.findRepeatingPatterns(seq, 2, 5);
    if (!patterns || patterns.length === 0) return null;
    const best = patterns[0];
    if (best.count < 3) return null;
    const pred = best.nextT > best.nextX ? 'T' : 'X';
    const confidence = Math.abs(best.nextT - best.nextX);
    return {
      type: 'PATTERN MATCH',
      desc: `${best.pattern} (${best.count}x) - Độ lệch: ${confidence}`,
      pred,
      w: Math.min(12 + confidence * 2, 20)
    };
  }

  // 14. Điểm Trung Bình 10
  avg10() {
    if (this.h.length < 10) return null;
    const avg = AdvancedMath.mean(this.pts(10));
    return { type: 'ĐIỂM TB 10', desc: avg.toFixed(1), pred: avg > 10.5 ? 'T' : 'X', w: 12 };
  }

  // 15. Điểm Trung Bình 20
  avg20() {
    if (this.h.length < 20) return null;
    const avg = AdvancedMath.mean(this.pts(20));
    return { type: 'ĐIỂM TB 20', desc: avg.toFixed(1), pred: avg > 10.5 ? 'T' : 'X', w: 10 };
  }

  // 16. Điểm Trung Bình 50
  avg50() {
    if (this.h.length < 50) return null;
    const avg = AdvancedMath.mean(this.pts(50));
    return { type: 'ĐIỂM TB 50', desc: avg.toFixed(1), pred: avg > 10.5 ? 'T' : 'X', w: 8 };
  }

  // 17. Tần Suất 20
  freq20() {
    if (this.h.length < 20) return null;
    const { t, x, diff } = this.countTX(this.seq(20));
    return {
      type: 'TẦN SUẤT 20',
      desc: `T:${t} X:${x} (lệch ${diff})`,
      pred: diff >= 6 ? (t > x ? 'X' : 'T') : diff >= 4 ? (t > x ? 'X' : 'T') : null,
      w: diff >= 6 ? 16 : diff >= 4 ? 12 : 5
    };
  }

  // 18. Tần Suất 50
  freq50() {
    if (this.h.length < 50) return null;
    const { t, x, diff } = this.countTX(this.seq(50));
    return {
      type: 'TẦN SUẤT 50',
      desc: `T:${t} X:${x} (lệch ${diff})`,
      pred: diff >= 10 ? (t > x ? 'X' : 'T') : diff >= 6 ? (t > x ? 'X' : 'T') : null,
      w: diff >= 10 ? 14 : diff >= 6 ? 10 : 4
    };
  }

  // 19. Momentum
  momentum() {
    if (this.h.length < 12) return null;
    const pts = this.pts(20);
    const changes = [];
    for (let i = 0; i < pts.length - 1; i++) changes.push(pts[i] - pts[i + 1]);
    const up = changes.filter(c => c > 0).length;
    const down = changes.filter(c => c < 0).length;
    const ratio = up / (up + down || 1);
    return {
      type: 'MOMENTUM',
      desc: `${ratio > 0.55 ? 'Giảm' : ratio < 0.45 ? 'Tăng' : 'Ngang'} (${(ratio*100).toFixed(0)}%)`,
      pred: ratio > 0.55 ? 'X' : ratio < 0.45 ? 'T' : null,
      w: Math.abs(ratio - 0.5) > 0.15 ? 12 : 6
    };
  }

  // 20. RSI
  rsi() {
    const result = this.statAnalyzer?.analyzeRSI(14);
    if (!result) return null;
    return {
      type: 'RSI(14)',
      desc: `${result.rsi}${result.overbought ? ' - QUÁ MUA' : result.oversold ? ' - QUÁ BÁN' : ''}`,
      pred: result.overbought ? 'X' : result.oversold ? 'T' : result.signal,
      w: result.overbought || result.oversold ? 14 : 7
    };
  }

  // 21. Bollinger Bands
  bollinger() {
    const result = this.statAnalyzer?.analyzeBollinger(20);
    if (!result) return null;
    return {
      type: 'BOLLINGER',
      desc: `${result.position} (${result.current}/${result.middle})`,
      pred: result.signal,
      w: result.position === 'INSIDE' ? 5 : 12
    };
  }

  // 22. Linear Regression
  regression() {
    const result = this.statAnalyzer?.analyzeRegression();
    if (!result) return null;
    return {
      type: 'HỒI QUY',
      desc: `Slope: ${result.slope} - ${result.direction}`,
      pred: result.signal,
      w: Math.abs(parseFloat(result.slope)) > 0.2 ? 10 : 5
    };
  }

  // 23. Z-Score
  zscore() {
    const result = this.statAnalyzer?.analyzeZScore();
    if (!result) return null;
    return {
      type: 'Z-SCORE',
      desc: `${result.zScore}${result.isAnomaly ? ' - BẤT THƯỜNG!' : ''}`,
      pred: result.signal,
      w: result.isAnomaly ? 14 : 6
    };
  }

  // 24. Xúc Xắc Nóng/Lạnh
  diceHotCold() {
    if (this.h.length < 15) return null;
    const freq = {};
    this.h.slice(0, 20).forEach(item => {
      item.dices.forEach(d => { freq[d] = (freq[d] || 0) + 1; });
    });
    let hot = null, maxF = 0, cold = null, minF = Infinity;
    for (let i = 1; i <= 6; i++) {
      const c = freq[i] || 0;
      if (c > maxF) { maxF = c; hot = i; }
      if (c < minF) { minF = c; cold = i; }
    }
    return {
      type: 'XÚC XẮC',
      desc: `Nóng: ${hot}(${maxF}) Lạnh: ${cold}(${minF})`,
      pred: hot >= 5 ? 'T' : cold <= 2 ? 'X' : null,
      w: 7
    };
  }

  // 25. Bệt Điểm
  betDiem() {
    if (this.h.length < 5) return null;
    const pts = this.pts(8);
    const mode = AdvancedMath.mode(pts);
    if (mode.count >= 3) {
      return {
        type: 'BỆT ĐIỂM',
        desc: `Điểm ${mode.value} x${mode.count}`,
        pred: mode.value >= 11 ? 'T' : 'X',
        w: mode.count >= 4 ? 14 : 8
      };
    }
    return null;
  }

  // ========== TỔNG HỢP TẤT CẢ ==========
  analyzeAll() {
    const all = [
      this.betSieuDai(), this.betThuong(),
      this.c11Chuan(), this.c11Ngan(),
      this.c21(), this.c31(), this.c12(), this.c22(),
      this.gayTuBet(), this.gayDaoChieu(),
      this.khuon(), this.tamGiac(), this.patternMatch(),
      this.avg10(), this.avg20(), this.avg50(),
      this.freq20(), this.freq50(),
      this.momentum(), this.rsi(), this.bollinger(),
      this.regression(), this.zscore(),
      this.diceHotCold(), this.betDiem()
    ].filter(Boolean);

    let sT = 0, sX = 0;
    const details = [];
    
    all.forEach(m => {
      if (m.pred === 'T') {
        sT += m.w;
        details.push({ method: m.type, predict: 'Tài', weight: m.w, desc: m.desc });
      } else if (m.pred === 'X') {
        sX += m.w;
        details.push({ method: m.type, predict: 'Xỉu', weight: m.w, desc: m.desc });
      }
    });

    const total = sT + sX;
    const final = sT > sX ? 'T' : 'X';
    const conf = total > 0 ? Math.round((Math.max(sT, sX) / total) * 100) : 50;

    return { details, final, conf, sT, sX, count: all.length };
  }

  // ========== DỰ ĐOÁN CUỐI CÙNG ==========
  predict() {
    if (this.h.length < 15) {
      return { status: 'error', message: `Cần ít nhất 15 phiên (hiện có: ${this.h.length})` };
    }

    const last = this.h[0];
    const result = this.analyzeAll();
    const s15 = this.seq(15);
    const s30 = this.seq(30);
    const { t, x, diff } = this.countTX(s15);
    const { t: t30, x: x30 } = this.countTX(s30);

    // Xác định loại cầu chi tiết
    let cau = 'KHÔNG RÕ';
    let cauDesc = '';
    const s = this.seq(10);

    if (s.startsWith('TTTTTTTT')) { cau = 'BỆT TÀI SIÊU DÀI'; cauDesc = 'Tài 8+ phiên - CỰC KỲ NGUY HIỂM'; }
    else if (s.startsWith('XXXXXXXX')) { cau = 'BỆT XỈU SIÊU DÀI'; cauDesc = 'Xỉu 8+ phiên - CỰC KỲ NGUY HIỂM'; }
    else if (s.startsWith('TTTTT')) { cau = 'BỆT TÀI MẠNH'; cauDesc = 'Tài 5+ phiên liên tiếp'; }
    else if (s.startsWith('XXXXX')) { cau = 'BỆT XỈU MẠNH'; cauDesc = 'Xỉu 5+ phiên liên tiếp'; }
    else if (s.substring(0, 8).match(/^(TX){4}/)) { cau = 'CẦU 1-1 CHUẨN'; cauDesc = 'Xen kẽ T/X đều 8 phiên'; }
    else if (s.substring(0, 6).match(/^(TX){3}/)) { cau = 'CẦU 1-1'; cauDesc = 'Xen kẽ T/X'; }
    else if (s.startsWith('TTXTTX')) { cau = 'CẦU 2-1 TÀI'; cauDesc = '2 Tài - 1 Xỉu'; }
    else if (s.startsWith('XXTXXT')) { cau = 'CẦU 2-1 XỈU'; cauDesc = '2 Xỉu - 1 Tài'; }
    else if (s.startsWith('TTTX')) { cau = 'CẦU 3-1 TÀI'; cauDesc = '3 Tài - 1 Xỉu'; }
    else if (s.startsWith('XXXT')) { cau = 'CẦU 3-1 XỈU'; cauDesc = '3 Xỉu - 1 Tài'; }
    else if (diff >= 6) { cau = 'LỆCH MẠNH'; cauDesc = `Lệch ${diff}/15 phiên`; }
    else if (s[0] !== s[1] && s[1] === s[2] && s[2] === s[3]) { cau = 'GÃY CẦU'; cauDesc = `Vừa gãy từ ${s[1]} dài`; }
    else if (this.patternEngine?.detectCycle(s15)) { cau = 'CẦU KHUÔN'; cauDesc = 'Pattern lặp theo chu kỳ'; }

    // Khuyến nghị đánh
    let khuyenNghi = '';
    if (result.conf >= 80) {
      khuyenNghi = `✅ CHẮC KÈO - ĐÁNH ${result.final === 'T' ? 'TÀI' : 'XỈU'} NGAY (${result.conf}%)`;
    } else if (result.conf >= 70) {
      khuyenNghi = `💪 TỰ TIN - Nên đánh ${result.final === 'T' ? 'TÀI' : 'XỈU'} (${result.conf}%)`;
    } else if (result.conf >= 60) {
      khuyenNghi = `⚠️ CÂN NHẮC - ${result.final === 'T' ? 'TÀI' : 'XỈU'} nhỉnh hơn (${result.conf}%)`;
    } else if (result.conf >= 55) {
      khuyenNghi = `🔶 RỦI RO NHẸ - ${result.final === 'T' ? 'TÀI' : 'XỈU'} (${result.conf}%)`;
    } else {
      khuyenNghi = `❌ KHÔNG NÊN ĐÁNH - Rủi ro quá cao (${result.conf}%)`;
    }

    return {
      status: 'success',
      game: 'Max789 TXMD5',
      version: '7.0.0',
      timestamp: new Date().toISOString(),
      
      phien_hien_tai: {
        id: last.id,
        ket_qua: last.kq === 'T' ? 'Tài' : 'Xỉu',
        diem: last.point,
        xuc_xac: last.dices,
        thoi_gian: last.time
      },
      
      phien_du_doan: {
        id: last.id + 1,
        du_doan: result.final === 'T' ? 'Tài' : 'Xỉu',
        do_tin_cay: result.conf + '%',
        diem_tai: result.sT,
        diem_xiu: result.sX,
        tong_diem: result.sT + result.sX
      },
      
      phan_tich_cau: {
        loai_cau: cau,
        mo_ta: cauDesc,
        chuoi_15_phien: s15,
        chuoi_30_phien: s30,
        thong_ke_15: {
          tai: t,
          xiu: x,
          chenh_lech: diff,
          ty_le_tai: ((t / 15) * 100).toFixed(1) + '%',
          ty_le_xiu: ((x / 15) * 100).toFixed(1) + '%'
        },
        thong_ke_30: {
          tai: t30,
          xiu: x30,
          ty_le_tai: ((t30 / 30) * 100).toFixed(1) + '%',
          ty_le_xiu: ((x30 / 30) * 100).toFixed(1) + '%'
        }
      },
      
      chi_tiet_pattern: result.details.sort((a, b) => b.weight - a.weight),
      tong_pattern: result.count,
      khuyen_nghi: khuyenNghi,
      
      phan_tich_nang_cao: {
        diem_trung_binh: AdvancedMath.mean(this.pts(20)).toFixed(1),
        diem_median: AdvancedMath.median(this.pts(20)).toFixed(1),
        diem_mode: AdvancedMath.mode(this.pts(20)).value,
        do_lech_chuan: AdvancedMath.stdDev(this.pts(20)).toFixed(2),
        rsi: this.statAnalyzer?.analyzeRSI(14)?.rsi || 'N/A',
        xu_huong: AdvancedMath.linearRegression(
          Array.from({ length: 20 }, (_, i) => i),
          this.pts(20)
        ).slope > 0 ? 'TĂNG' : 'GIẢM'
      }
    };
  }
}

// ==========================================
// KHỞI TẠO
// ==========================================
const ai = new Max789AI();
let lastFetch = 0;
const CACHE_MS = 2500;

// ==========================================
// ROUTES
// ==========================================

// Dự đoán chính
app.get('/vanhoa', async (req, res) => {
  try {
    const now = Date.now();
    if (now - lastFetch < CACHE_MS && ai.h.length >= 15) {
      return res.json(ai.predict());
    }
    
    const ok = await ai.fetchData();
    lastFetch = now;
    
    if (!ok) {
      return res.status(500).json({
        status: 'error',
        message: 'Không thể kết nối đến server dữ liệu'
      });
    }
    
    if (ai.h.length < 15) {
      return res.json({
        status: 'error',
        message: `Cần ít nhất 15 phiên để phân tích (hiện có: ${ai.h.length})`
      });
    }
    
    res.json(ai.predict());
  } catch (e) {
    res.status(500).json({ status: 'error', message: 'Lỗi server: ' + e.message });
  }
});

// Phân tích chuyên sâu
app.get('/phan-tich', async (req, res) => {
  try {
    if (ai.h.length < 15) {
      await ai.fetchData();
    }
    if (ai.h.length < 15) {
      return res.json({ status: 'error', message: 'Không đủ dữ liệu' });
    }
    
    const dist = ai.statAnalyzer?.analyzeDistribution(50);
    const rsi = ai.statAnalyzer?.analyzeRSI(14);
    const bb = ai.statAnalyzer?.analyzeBollinger(20);
    const reg = ai.statAnalyzer?.analyzeRegression();
    const zs = ai.statAnalyzer?.analyzeZScore();
    const seq = ai.seq(50);
    const patterns = ai.patternEngine?.findRepeatingPatterns(seq, 2, 5);
    const cycle = ai.patternEngine?.detectCycle(seq);
    const triangle = ai.patternEngine?.detectTriangle(seq);
    
    res.json({
      status: 'success',
      data: {
        distribution: dist,
        rsi, bollinger: bb, regression: reg, zscore: zs,
        patterns: patterns?.slice(0, 5),
        cycle, triangle,
        moving_averages: {
          ma5: AdvancedMath.movingAverage(ai.pts(30), 5).slice(-5),
          ma10: AdvancedMath.movingAverage(ai.pts(30), 10).slice(-5),
          ma20: AdvancedMath.movingAverage(ai.pts(30), 20).slice(-5)
        }
      }
    });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    game: 'Max789 TXMD5',
    version: '7.0.0',
    so_phien: ai.h.length,
    phien_moi_nhat: ai.h[0]?.id || null,
    cache_remaining: Math.max(0, CACHE_MS - (Date.now() - lastFetch)),
    timestamp: new Date().toISOString()
  });
});

// Trang chủ
app.get('/', (req, res) => {
  res.json({
    game: 'Max789 TXMD5 AI Predictor V7.0 ULTIMATE',
    version: '7.0.0',
    description: 'Hệ thống AI dự đoán Tài/Xỉu với 25+ thuật toán bắt cầu chuyên sâu',
    endpoints: {
      du_doan: '/vanhoa',
      phan_tich_sau: '/phan-tich',
      kiem_tra: '/health'
    },
    thuat_toan: [
      '1. Bệt Siêu Dài (7+ phiên)',
      '2. Cầu Bệt Thường (2-6 phiên)',
      '3. Cầu 1-1 Chuẩn (10 phiên)',
      '4. Cầu 1-1 Ngắn (6-8 phiên)',
      '5. Cầu 2-1',
      '6. Cầu 3-1',
      '7. Cầu 1-2',
      '8. Cầu 2-2',
      '9. Gãy Từ Bệt',
      '10. Gãy Đảo Chiều',
      '11. Cầu Khuôn (Cycle)',
      '12. Cầu Tam Giác',
      '13. Pattern Match Nâng Cao',
      '14. Điểm TB 10',
      '15. Điểm TB 20',
      '16. Điểm TB 50',
      '17. Tần Suất 20',
      '18. Tần Suất 50',
      '19. Momentum',
      '20. RSI(14)',
      '21. Bollinger Bands',
      '22. Linear Regression',
      '23. Z-Score',
      '24. Xúc Xắc Nóng/Lạnh',
      '25. Bệt Điểm'
    ],
    nang_cao: [
      'Phân phối điểm (Mean, Median, Mode, StdDev, Skewness, Kurtosis)',
      'RSI - Relative Strength Index',
      'Bollinger Bands (Upper/Middle/Lower)',
      'Linear Regression Trend',
      'Z-Score Anomaly Detection',
      'Moving Averages (MA5, MA10, MA20)',
      'Pattern Cycle Detection',
      'Triangle Pattern Detection',
      'Exponential Smoothing'
    ],
    cache: CACHE_MS / 1000 + ' giây',
    luu_y: '⚠️ Dự đoán chỉ mang tính tham khảo, không đảm bảo chính xác 100%'
  });
});

// ==========================================
// START SERVER
// ==========================================
app.listen(PORT, () => {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║                                                  ║');
  console.log('║        🎰 MAX789 TXMD5 AI PREDICTOR V7.0        ║');
  console.log('║         25+ THUẬT TOÁN BẮT CẦU SIÊU XỊN          ║');
  console.log('║              ULTIMATE EDITION                     ║');
  console.log('║                                                  ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Server   : http://localhost:${PORT}                ║`);
  console.log(`║  API      : http://localhost:${PORT}/vanhoa        ║`);
  console.log(`║  Phân Tích: http://localhost:${PORT}/phan-tich     ║`);
  console.log(`║  Health   : http://localhost:${PORT}/health        ║`);
  console.log('║                                                  ║');
  console.log('║  Pattern: Cầu Bệt, 1-1, 2-1, 3-1, 1-2, 2-2      ║');
  console.log('║  Nâng cao: RSI, Bollinger, Regression, Z-Score   ║');
  console.log('║  AI: Pattern Match, Cycle, Triangle Detection    ║');
  console.log('║                                                  ║');
  console.log('╚══════════════════════════════════════════════════╝');
});

module.exports = app;
