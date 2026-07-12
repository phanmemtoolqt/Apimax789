// ==========================================
// MAX789 TXMD5 AI PREDICTOR V6.0
// 20+ THUẬT TOÁN BẮT CẦU CHUYÊN SÂU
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
// MATH UTILS
// ==========================================
const M = {
  mean: arr => arr.reduce((a,b)=>a+b,0)/arr.length,
  median: arr => { const s=[...arr].sort((a,b)=>a-b); const m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; },
  mode: arr => { const f={}; arr.forEach(v=>f[v]=(f[v]||0)+1); let mv=null,mc=0; for(const[k,v]of Object.entries(f)){if(v>mc){mc=v;mv=+k;}} return {v:mv,c:mc}; },
  std: arr => { const avg=M.mean(arr); return Math.sqrt(arr.reduce((a,b)=>a+Math.pow(b-avg,2),0)/arr.length); },
  skewness: arr => { const avg=M.mean(arr),sd=M.std(arr); return arr.reduce((a,b)=>a+Math.pow((b-avg)/sd,3),0)/arr.length; },
  correlation: (x,y) => { const n=Math.min(x.length,y.length),mx=M.mean(x.slice(0,n)),my=M.mean(y.slice(0,n)); let num=0,d1=0,d2=0; for(let i=0;i<n;i++){const dx=x[i]-mx,dy=y[i]-my; num+=dx*dy; d1+=dx*dx; d2+=dy*dy; } return d1&&d2?num/Math.sqrt(d1*d2):0; }
};

// ==========================================
// MAX789 AI CLASS
// ==========================================
class Max789AI {
  constructor() {
    this.h = [];
  }

  async fetch() {
    try {
      const { data } = await axios.get(API_URL, { timeout: 10000 });
      if (Array.isArray(data)) {
        this.h = data.map(i => ({
          id: i.SessionId,
          point: i.DiceSum,
          dices: [i.FirstDice, i.SecondDice, i.ThirdDice],
          side: i.BetSide, // 0 = Tài, 1 = Xỉu
          kq: i.BetSide === 0 ? 'T' : 'X',
          time: i.CreatedDate
        }));
        return true;
      }
      if (data?.list?.length) {
        this.h = data.list.map(i => ({
          id: i.id || i.SessionId,
          point: i.point || i.DiceSum,
          dices: i.dices || [i.FirstDice, i.SecondDice, i.ThirdDice],
          side: i.BetSide ?? (i.resultTruyenThong === 'TAI' ? 0 : 1),
          kq: (i.BetSide === 0 || i.resultTruyenThong === 'TAI') ? 'T' : 'X',
          time: i.CreatedDate || i.server_time
        }));
        return true;
      }
      return false;
    } catch(e) { console.error('Fetch:', e.message); return false; }
  }

  seq(n) { return this.h.slice(0, n).map(i => i.kq).join(''); }
  
  countTX(seq) {
    let t=0,x=0;
    for(const c of seq) c==='T'?t++:x++;
    return {t,x,diff:Math.abs(t-x)};
  }

  // ========== 20+ PATTERNS ==========

  // 1. Cầu Bệt
  bet() {
    const f=this.h[0].kq; let c=1;
    for(let i=1;i<Math.min(this.h.length,40);i++){if(this.h[i].kq===f)c++;else break;}
    return {
      type:'CẦU BỆT', desc:`${f} x${c}`,
      pred:c>=7?(f==='T'?'X':'T'):c>=5?(f==='T'?'X':'T'):c>=3?f:f==='T'?'X':'T',
      w:c>=7?28:c>=5?22:c>=3?15:c>=2?8:4
    };
  }

  // 2. Cầu 1-1
  c11() {
    if(this.h.length<8)return null;
    const s=this.h.slice(0,8);
    if(s.every((v,i)=>i===0||v.kq!==s[i-1].kq))
      return {type:'CẦU 1-1',desc:'Xen kẽ đều',pred:s[0].kq==='T'?'X':'T',w:24};
    return null;
  }

  // 3. Cầu 2-1
  c21() {
    if(this.h.length<9)return null;
    const s=this.h.slice(0,9).map(i=>i.kq);
    if(s[0]===s[1]&&s[0]!==s[2]&&s[3]===s[4]&&s[3]!==s[5]&&s[6]===s[7]&&s[6]!==s[8])
      return {type:'CẦU 2-1',desc:`2${s[0]}-1${s[2]}`,pred:s[0],w:20};
    return null;
  }

  // 4. Cầu 3-1
  c31() {
    if(this.h.length<12)return null;
    const s=this.h.slice(0,12).map(i=>i.kq);
    if(s[0]===s[1]&&s[0]===s[2]&&s[0]!==s[3]&&s[4]===s[5]&&s[4]===s[6]&&s[4]!==s[7]&&s[8]===s[9]&&s[8]===s[10]&&s[8]!==s[11])
      return {type:'CẦU 3-1',desc:`3${s[0]}-1${s[3]}`,pred:s[0],w:18};
    return null;
  }

  // 5. Cầu 1-2
  c12() {
    if(this.h.length<9)return null;
    const s=this.h.slice(0,9).map(i=>i.kq);
    if(s[0]!==s[1]&&s[1]===s[2]&&s[3]!==s[4]&&s[4]===s[5]&&s[6]!==s[7]&&s[7]===s[8])
      return {type:'CẦU 1-2',desc:`1-2 ${s[1]}`,pred:s[1]==='T'?'X':'T',w:16};
    return null;
  }

  // 6. Cầu Gãy
  gay() {
    if(this.h.length<5)return null;
    const s=this.h.slice(0,5).map(i=>i.kq);
    if(s[0]!==s[1]&&s[1]===s[2]&&s[2]===s[3]&&s[3]===s[4])
      return {type:'CẦU GÃY',desc:`Gãy sang ${s[1]}`,pred:s[1]==='T'?'X':'T',w:18};
    if(s[0]===s[1]&&s[0]===s[2]&&s[0]===s[3]&&s[3]!==s[4])
      return {type:'CẦU GÃY',desc:`Bệt ${s[0]} vừa gãy`,pred:s[4],w:16};
    return null;
  }

  // 7. Cầu Đảo Chiều
  dao() {
    if(this.h.length<8)return null;
    const a=this.h.slice(0,4).map(i=>i.kq);
    const b=this.h.slice(4,8).map(i=>i.kq);
    if(a.every((v,i)=>v!==b[i]))
      return {type:'ĐẢO CHIỀU',desc:'4 phiên đảo',pred:b[0],w:14};
    return null;
  }

  // 8. Cầu Khuôn (lặp pattern)
  khuon() {
    if(this.h.length<12)return null;
    const s=this.h.slice(0,12).map(i=>i.kq);
    // Tìm pattern 4 phiên lặp
    for(let len=2;len<=4;len++){
      const p=s.slice(0,len);
      let match=true;
      for(let i=len;i+len<=12;i+=len){
        const check=s.slice(i,i+len);
        if(check.join('')!==p.join('')){match=false;break;}
      }
      if(match&&12%len===0){
        return {type:'CẦU KHUÔN',desc:`Mẫu ${p.join('')} lặp`,pred:p[0],w:20};
      }
    }
    return null;
  }

  // 9. Điểm TB 10
  avg10() {
    if(this.h.length<10)return null;
    const pts=this.h.slice(0,10).map(i=>i.point);
    const avg=M.mean(pts);
    return {type:'ĐIỂM TB 10',desc:avg.toFixed(1),pred:avg>10.5?'T':'X',w:12};
  }

  // 10. Điểm TB 20
  avg20() {
    if(this.h.length<20)return null;
    const pts=this.h.slice(0,20).map(i=>i.point);
    const avg=M.mean(pts);
    return {type:'ĐIỂM TB 20',desc:avg.toFixed(1),pred:avg>10.5?'T':'X',w:10};
  }

  // 11. Điểm TB 50
  avg50() {
    if(this.h.length<50)return null;
    const pts=this.h.slice(0,50).map(i=>i.point);
    const avg=M.mean(pts);
    return {type:'ĐIỂM TB 50',desc:avg.toFixed(1),pred:avg>10.5?'T':'X',w:8};
  }

  // 12. Tần suất 20
  freq20() {
    if(this.h.length<20)return null;
    const {t,x,diff}=this.countTX(this.seq(20));
    return {type:'TẦN SUẤT 20',desc:`T:${t} X:${x}`,pred:diff>=5?(t>x?'X':'T'):null,w:diff>=5?14:6};
  }

  // 13. Tần suất 50
  freq50() {
    if(this.h.length<50)return null;
    const {t,x,diff}=this.countTX(this.seq(50));
    return {type:'TẦN SUẤT 50',desc:`T:${t} X:${x}`,pred:diff>=8?(t>x?'X':'T'):null,w:diff>=8?12:5};
  }

  // 14. Momentum
  mom() {
    if(this.h.length<15)return null;
    const pts=this.h.slice(0,20).map(i=>i.point);
    const ch=[]; for(let i=0;i<pts.length-1;i++)ch.push(pts[i]-pts[i+1]);
    const up=ch.filter(c=>c>0).length,down=ch.filter(c=>c<0).length;
    return {type:'MOMENTUM',desc:up>down?'Giảm':'Tăng',pred:up>down?'X':'T',w:10};
  }

  // 15. Volatility
  vol() {
    if(this.h.length<20)return null;
    const pts=this.h.slice(0,30).map(i=>i.point);
    const cv=(M.std(pts)/M.mean(pts))*100;
    return {type:'BIẾN ĐỘNG',desc:`${cv.toFixed(0)}%`,pred:cv>28?(M.mean(pts)>10.5?'X':'T'):null,w:cv>28?12:6};
  }

  // 16. MA Crossover
  ma() {
    if(this.h.length<30)return null;
    const pts=this.h.slice(0,30).map(i=>i.point);
    const ma5=M.mean(pts.slice(0,5)),ma10=M.mean(pts.slice(0,10));
    return {type:'MA CROSS',desc:`MA5:${ma5.toFixed(1)} MA10:${ma10.toFixed(1)}`,pred:ma5>10.5?'T':'X',w:10};
  }

  // 17. Xúc xắc nóng
  hot() {
    if(this.h.length<15)return null;
    const f={}; this.h.slice(0,20).forEach(h=>h.dices.forEach(d=>{f[d]=(f[d]||0)+1;}));
    let hot=null,max=0,cold=null,min=Infinity;
    for(let i=1;i<=6;i++){const c=f[i]||0; if(c>max){max=c;hot=i;} if(c<min){min=c;cold=i;}}
    return {type:'XÚC XẮC',desc:`Nóng:${hot}(${max}) Lạnh:${cold}(${min})`,pred:hot>=5?'T':cold<=2?'X':null,w:7};
  }

  // 18. Tổng xúc xắc
  diceSum() {
    if(this.h.length<10)return null;
    const sums=this.h.slice(0,12).map(i=>i.dices.reduce((a,b)=>a+b,0));
    const avg=M.mean(sums);
    return {type:'TỔNG XÚC XẮC',desc:avg.toFixed(1),pred:avg>10.5?'T':'X',w:8};
  }

  // 19. Pattern Match
  pattern() {
    if(this.h.length<20)return null;
    const s=this.seq(40); let best=null,bc=0,nx=[];
    for(let len=2;len<=5;len++){
      for(let i=0;i<=Math.min(15,s.length-len);i++){
        const p=s.substring(i,i+len); let c=0; const nc=[];
        for(let j=0;j<=s.length-len;j++){
          if(s.substring(j,j+len)===p){c++; if(j+len<s.length)nc.push(s[j+len]);}
        }
        if(c>bc&&c>=2&&s.startsWith(p)){bc=c;best=p;nx=nc;}
      }
    }
    if(!best||nx.length===0)return null;
    const nt=nx.filter(c=>c==='T').length,nxx=nx.filter(c=>c==='X').length;
    return {type:'PATTERN',desc:`${best} (${bc}x)`,pred:nt>nxx?'T':'X',w:16};
  }

  // 20. Min/Max
  minmax() {
    if(this.h.length<15)return null;
    const pts=this.h.slice(0,15).map(i=>i.point);
    const min=Math.min(...pts),max=Math.max(...pts);
    return {type:'MIN/MAX',desc:`${min}-${max}`,pred:max>=17?'X':min<=3?'T':null,w:(max>=17||min<=3)?12:5};
  }

  // 21. Chuỗi tăng/giảm điểm
  trend() {
    if(this.h.length<8)return null;
    const pts=this.h.slice(0,8).map(i=>i.point);
    let up=0,down=0;
    for(let i=0;i<pts.length-1;i++){if(pts[i]>pts[i+1])down++;else if(pts[i]<pts[i+1])up++;}
    return {type:'XU HƯỚNG',desc:up>down?'Tăng':down>up?'Giảm':'Ngang',pred:up>down?'T':down>up?'X':null,w:8};
  }

  // 22. Bệt điểm
  betDiem() {
    if(this.h.length<5)return null;
    const pts=this.h.slice(0,5).map(i=>i.point);
    const mode=M.mode(pts);
    if(mode.c>=3)return {type:'BỆT ĐIỂM',desc:`Điểm ${mode.v} x${mode.c}`,pred:mode.v>=11?'T':'X',w:10};
    return null;
  }

  // ========== TỔNG HỢP ==========
  analyze() {
    const methods=[
      this.bet(),this.c11(),this.c21(),this.c31(),this.c12(),
      this.gay(),this.dao(),this.khuon(),
      this.avg10(),this.avg20(),this.avg50(),
      this.freq20(),this.freq50(),
      this.mom(),this.vol(),this.ma(),
      this.hot(),this.diceSum(),this.pattern(),
      this.minmax(),this.trend(),this.betDiem()
    ].filter(Boolean);

    let sT=0,sX=0;
    const details=[];
    methods.forEach(m=>{
      if(m.pred==='T'){sT+=m.w;details.push({method:m.type,pred:'Tài',w:m.w,desc:m.desc});}
      else if(m.pred==='X'){sX+=m.w;details.push({method:m.type,pred:'Xỉu',w:m.w,desc:m.desc});}
    });

    const final=sT>sX?'T':'X';
    const conf=Math.round((Math.max(sT,sX)/(sT+sX))*100);

    return {methods:details,final,conf,sT,sX,total:methods.length};
  }

  // ========== DỰ ĐOÁN ==========
  predict() {
    if(this.h.length<15)return {status:'error',message:`Cần 15 phiên (hiện: ${this.h.length})`};
    
    const last=this.h[0];
    const result=this.analyze();
    const s15=this.seq(15);
    const {t,x,diff}=this.countTX(s15);
    
    // Xác định cầu
    let cau='KHÔNG RÕ',cauDesc='';
    const s=this.seq(8);
    if(s.startsWith('TTTTTTT')){cau='BỆT TÀI CỰC MẠNH';cauDesc='Tài 7+ phiên';}
    else if(s.startsWith('XXXXXXX')){cau='BỆT XỈU CỰC MẠNH';cauDesc='Xỉu 7+ phiên';}
    else if(s.startsWith('TTTTT')){cau='BỆT TÀI MẠNH';cauDesc='Tài 5+ phiên';}
    else if(s.startsWith('XXXXX')){cau='BỆT XỈU MẠNH';cauDesc='Xỉu 5+ phiên';}
    else if(s.match(/^(TX){4}/)){cau='CẦU 1-1';cauDesc='Xen kẽ đều';}
    else if(s.startsWith('TTXTTX')){cau='CẦU 2-1 TÀI';cauDesc='2T-1X';}
    else if(s.startsWith('XXTXXT')){cau='CẦU 2-1 XỈU';cauDesc='2X-1T';}
    else if(s.startsWith('TTTX')){cau='CẦU 3-1';cauDesc='3T-1X';}
    else if(s.startsWith('XXXT')){cau='CẦU 3-1';cauDesc='3X-1T';}
    else if(diff>=6){cau='LỆCH MẠNH';cauDesc=`Lệch ${diff} phiên`;}
    else if(this.h.slice(0,12).map(i=>i.kq).join('').match(/^(.{2,4})\1{2,}/)){cau='CẦU KHUÔN';cauDesc='Pattern lặp';}
    else if(s15[0]!==s15[1]&&s15[1]===s15[2]){cau='GÃY CẦU';cauDesc=`Gãy sang ${s15[1]}`;}

    return {
      status:'success',
      game:'Max789 TXMD5',
      phien_hien_tai:{
        id:last.id,
        ket_qua:last.kq==='T'?'Tài':'Xỉu',
        diem:last.point,
        xuc_xac:last.dices,
        thoi_gian:last.time
      },
      phien_du_doan:{
        id:last.id+1,
        du_doan:result.final==='T'?'Tài':'Xỉu',
        do_tin_cay:result.conf+'%',
        diem_tai:result.sT,
        diem_xiu:result.sX
      },
      phan_tich_cau:{
        loai_cau:cau,
        mo_ta:cauDesc,
        chuoi_15_phien:s15,
        thong_ke:{tai:t,xiu:x,chenh_lech:diff}
      },
      chi_tiet:result.methods,
      tong_pattern:result.total,
      khuyen_nghi:result.conf>=75?`✅ NÊN ĐÁNH ${result.final==='T'?'TÀI':'XỈU'}`:result.conf>=60?`⚠️ CÂN NHẮC ${result.final==='T'?'TÀI':'XỈU'}`:`❌ RỦI RO CAO`
    };
  }
}

// ==========================================
// ROUTES
// ==========================================
const ai = new Max789AI();
let cache=0;

app.get('/vanhoa', async (req, res) => {
  try {
    if(Date.now()-cache>3000){await ai.fetch();cache=Date.now();}
    if(ai.h.length<15)return res.json({status:'error',message:`Cần 15 phiên (hiện: ${ai.h.length})`});
    res.json(ai.predict());
  }catch(e){res.status(500).json({status:'error',message:e.message});}
});

app.get('/health',(req,res)=>res.json({game:'Max789 TXMD5',phien:ai.h.length,latest:ai.h[0]?.id}));

app.get('/',(req,res)=>res.json({
  game:'Max789 TXMD5 AI Predictor V6.0',
  endpoint:'/vanhoa',
  patterns:22,
  thuat_toan:['Cầu Bệt','Cầu 1-1','Cầu 2-1','Cầu 3-1','Cầu 1-2','Cầu Gãy','Đảo Chiều','Cầu Khuôn','Điểm TB 10/20/50','Tần suất 20/50','Momentum','Volatility','MA Cross','Xúc Xắc Nóng/Lạnh','Tổng Xúc Xắc','Pattern Match','Min/Max','Xu Hướng','Bệt Điểm']
}));

app.listen(PORT,()=>console.log(`🚀 Max789 AI: http://localhost:${PORT}/vanhoa`));
