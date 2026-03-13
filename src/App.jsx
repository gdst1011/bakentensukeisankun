import { useState, useMemo, useEffect } from "react";

// ─── Font loader ───────────────────────────────────────────────────────────────
function useFonts() {
  useEffect(() => {
    const id = "keiba-gfonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800;900&family=Noto+Sans+JP:wght@400;500;700;800;900&display=swap";
    document.head.appendChild(link);
  }, []);
}

// ─── Constants ────────────────────────────────────────────────────────────────
const TICKETS = [
  { id:"tansho",    label:"単勝",   desc:"1着を当てる",              legs:1, ordered:false },
  { id:"fukusho",   label:"複勝",   desc:"3着以内を当てる",          legs:1, ordered:false },
  { id:"wakuren",   label:"枠連",   desc:"1・2着の枠番（順不同）",   legs:2, ordered:false, frame:true },
  { id:"umaren",    label:"馬連",   desc:"1・2着の馬番（順不同）",   legs:2, ordered:false },
  { id:"wide",      label:"ワイド", desc:"3着以内2頭（順不同）",     legs:2, ordered:false },
  { id:"umatan",    label:"馬単",   desc:"1・2着の馬番（順序あり）", legs:2, ordered:true, multi:true },
  { id:"sanrenfuku",label:"3連複",  desc:"1〜3着の馬番（順不同）",   legs:3, ordered:false },
  { id:"sanrentan", label:"3連単",  desc:"1〜3着の馬番（順序あり）", legs:3, ordered:true, multi:true },
];
const MODES = [
  { id:"formation", label:"フォーメーション" },
  { id:"nagashi",   label:"流し" },
  { id:"box",       label:"ボックス" },
];
const VENUES = ["札幌","函館","福島","新潟","東京","中山","中京","京都","阪神","小倉"];
const EMPTY_IMG = "data:image/png;base64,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";

// JRA枠色
const FRAME_BG = ["#fff","#111","#e00","#00c","#ffe600","#0a0","#f60","#f9c"];
const FRAME_FG = ["#333","#fff","#fff","#fff","#333","#fff","#fff","#333"];

// 馬番カラー（JRA公式カラー風・18頭対応）
const HORSE_COLORS = [
  // 1枠（白）1-2
  { bg:"#f5f5f5", fg:"#333", border:"#bbb" },
  { bg:"#f5f5f5", fg:"#333", border:"#bbb" },
  // 2枠（黒）3-4
  { bg:"#222",    fg:"#fff", border:"#444" },
  { bg:"#222",    fg:"#fff", border:"#444" },
  // 3枠（赤）5-6
  { bg:"#cc0000", fg:"#fff", border:"#ee0000" },
  { bg:"#cc0000", fg:"#fff", border:"#ee0000" },
  // 4枠（青）7-8
  { bg:"#0000cc", fg:"#fff", border:"#3333ff" },
  { bg:"#0000cc", fg:"#fff", border:"#3333ff" },
  // 5枠（黄）9-10
  { bg:"#d4a000", fg:"#111", border:"#f5c000" },
  { bg:"#d4a000", fg:"#111", border:"#f5c000" },
  // 6枠（緑）11-12
  { bg:"#007744", fg:"#fff", border:"#00aa55" },
  { bg:"#007744", fg:"#fff", border:"#00aa55" },
  // 7枠（橙）13-15
  { bg:"#dd5500", fg:"#fff", border:"#ff7700" },
  { bg:"#dd5500", fg:"#fff", border:"#ff7700" },
  { bg:"#dd5500", fg:"#fff", border:"#ff7700" },
  // 8枠（桃）16-18
  { bg:"#cc4488", fg:"#fff", border:"#ee66aa" },
  { bg:"#cc4488", fg:"#fff", border:"#ee66aa" },
  { bg:"#cc4488", fg:"#fff", border:"#ee66aa" },
];

function getHorseColor(num) {
  return HORSE_COLORS[Math.min(num - 1, HORSE_COLORS.length - 1)];
}

// ─── Permutations ─────────────────────────────────────────────────────────────
function permutations(arr) {
  if (arr.length <= 1) return [[...arr]];
  const res = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0,i), ...arr.slice(i+1)];
    for (const p of permutations(rest)) res.push([arr[i], ...p]);
  }
  return res;
}

// ─── Ticket computation ───────────────────────────────────────────────────────
function computeTickets(ticketId, mode, multiOn, sel, horseCount, nagashiAxis, nagashiAxis2) {
  const t = TICKETS.find(x => x.id === ticketId);
  const { axis=[], second=[], third=[] } = sel;
  let result = [];

  if (t.legs === 1) return axis.map(n => [n]);

  if (mode === "box") {
    const box = [...axis].sort((a,b)=>a-b);
    if (t.legs === 2) {
      if (t.ordered) {
        for (let i=0;i<box.length;i++) for (let j=0;j<box.length;j++)
          if (box[i]!==box[j]) result.push([box[i],box[j]]);
      } else {
        for (let i=0;i<box.length;i++) for (let j=i+1;j<box.length;j++)
          result.push([box[i],box[j]]);
      }
    } else {
      if (t.ordered) {
        for (let i=0;i<box.length;i++) for (let j=0;j<box.length;j++) for (let k=0;k<box.length;k++)
          if (box[i]!==box[j]&&box[j]!==box[k]&&box[i]!==box[k]) result.push([box[i],box[j],box[k]]);
      } else {
        for (let i=0;i<box.length;i++) for (let j=i+1;j<box.length;j++) for (let k=j+1;k<box.length;k++)
          result.push([box[i],box[j],box[k]]);
      }
    }
    return result;
  }

  if (mode === "nagashi") {
    const a1 = nagashiAxis, a2 = nagashiAxis2;
    if (t.legs === 2) {
      if (a1 == null) return [];
      const seen = new Set();
      for (const b of second) {
        if (b === a1) continue;
        if (t.ordered) { result.push([a1, b]); }
        else {
          const key = [Math.min(a1,b),Math.max(a1,b)].join("-");
          if (!seen.has(key)) { seen.add(key); result.push([Math.min(a1,b),Math.max(a1,b)]); }
        }
      }
    } else if (t.id === "sanrenfuku") {
      if (a1 == null) return [];
      const seen = new Set();
      if (a2 == null) {
        const aite = second.filter(x => x !== a1);
        for (let i=0;i<aite.length;i++) for (let j=i+1;j<aite.length;j++) {
          const key = [a1,aite[i],aite[j]].sort((x,y)=>x-y).join("-");
          if (!seen.has(key)) { seen.add(key); result.push([a1,aite[i],aite[j]].sort((x,y)=>x-y)); }
        }
      } else {
        for (const c of second) {
          if (c===a1||c===a2) continue;
          const key = [a1,a2,c].sort((x,y)=>x-y).join("-");
          if (!seen.has(key)) { seen.add(key); result.push([a1,a2,c].sort((x,y)=>x-y)); }
        }
      }
    } else {
      if (a1 == null) return [];
      if (a2 == null) {
        const aite = second.filter(x => x !== a1);
        for (let i=0;i<aite.length;i++) for (let j=0;j<aite.length;j++) {
          if (i===j) continue;
          result.push([a1, aite[i], aite[j]]);
        }
      } else {
        for (const c of second) {
          if (c===a1||c===a2) continue;
          result.push([a1, a2, c]);
        }
      }
    }
    if (t.ordered && multiOn && result.length > 0) {
      const seen = new Set(); const expanded = [];
      for (const combo of result) {
        const perms = t.legs===2 ? [[combo[0],combo[1]],[combo[1],combo[0]]] : permutations(combo);
        for (const p of perms) { const key=p.join("-"); if (!seen.has(key)){seen.add(key);expanded.push(p);} }
      }
      return expanded;
    }
    return result;
  }

  // formation
  if (t.legs === 2) {
    if (t.ordered) {
      for (const a of axis) for (const b of second) if (a!==b) result.push([a,b]);
    } else {
      const seen = new Set();
      for (const a of axis) for (const b of second) {
        if (a===b) continue;
        const key=[Math.min(a,b),Math.max(a,b)].join("-");
        if (!seen.has(key)){seen.add(key);result.push([Math.min(a,b),Math.max(a,b)]);}
      }
    }
  } else {
    if (t.ordered) {
      for (const a of axis) for (const b of second) for (const c of third)
        if (a!==b&&b!==c&&a!==c) result.push([a,b,c]);
    } else {
      const seen = new Set();
      for (const a of axis) for (const b of second) for (const c of third) {
        if (a===b||b===c||a===c) continue;
        const key=[a,b,c].sort((x,y)=>x-y).join("-");
        if (!seen.has(key)){seen.add(key);result.push([a,b,c].sort((x,y)=>x-y));}
      }
    }
  }
  if (t.ordered && multiOn && result.length > 0) {
    const seen = new Set(); const expanded = [];
    for (const combo of result) {
      const perms = t.legs===2 ? [[combo[0],combo[1]],[combo[1],combo[0]]] : permutations(combo);
      for (const p of perms) { const key=p.join("-"); if (!seen.has(key)){seen.add(key);expanded.push(p);} }
    }
    return expanded;
  }
  return result;
}

// ─── HorseBadge (display only) ───────────────────────────────────────────────
function HorseBadge({ num, isFrame, size=28 }) {
  const c = isFrame ? { bg: FRAME_BG[num-1], fg: FRAME_FG[num-1], border:"#aaa" } : getHorseColor(num);
  return (
    <div style={{
      width:size, height:size,
      borderRadius: isFrame ? Math.round(size*0.22) : "50%",
      background:c.bg, color:c.fg,
      border:`2px solid ${c.border}`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontWeight:700, fontSize:Math.round(size*0.46),
      flexShrink:0, lineHeight:1,
    }}>{num}</div>
  );
}

// ─── HorseBtn (selectable) ────────────────────────────────────────────────────
function HorseBtn({ num, selected, disabled, onClick, isFrame }) {
  const c = isFrame
    ? { bg: FRAME_BG[num-1], fg: FRAME_FG[num-1], border: FRAME_BG[num-1] }
    : getHorseColor(num);
  const baseBg = selected ? c.bg : (disabled ? "#f0f0f0" : "#f4f5f8");
  const baseFg = selected ? c.fg : (disabled ? "#ccc" : "#777");
  return (
    <button onClick={disabled ? undefined : onClick} style={{
      width:36, height:36,
      borderRadius: isFrame ? 7 : "50%",
      background: baseBg,
      color: baseFg,
      border: selected
        ? `2.5px solid ${isFrame ? "#888" : c.border}`
        : disabled ? "2px solid #e0e0e0" : "2px solid transparent",
      fontWeight:700, fontSize:13,
      cursor: disabled ? "default" : "pointer",
      transition:"all .12s",
      transform: selected ? "scale(1.1)" : "scale(1)",
      boxShadow: selected ? `0 2px 8px ${c.bg}66` : "none",
      fontFamily:"inherit", flexShrink:0, lineHeight:1,
      opacity: disabled ? .35 : 1,
    }}>{num}</button>
  );
}

// ─── RowBlock ─────────────────────────────────────────────────────────────────
function RowBlock({ label, color, group, sel, onToggle, pool, isFrame, onAll, onClear, disabledNums=[] }) {
  return (
    <div style={{ marginBottom:16 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
          <div style={{ width:8, height:8, borderRadius:"50%", background:color, flexShrink:0 }} />
          <span style={{ fontWeight:600, fontSize:13, color:"#111" }}>{label}</span>
          <span style={{ background:"#eee", borderRadius:20, padding:"1px 8px", fontSize:11, fontWeight:700, color:"#555" }}>
            {sel.length}頭
          </span>
        </div>
        <div style={{ display:"flex", gap:5 }}>
          <button onClick={onAll} style={{
            fontSize:11, padding:"2px 10px", borderRadius:20,
            border:"1.5px solid #ccc", background:"#fff", color:"#333",
            cursor:"pointer", fontFamily:"inherit",
          }}>全選択</button>
          <button onClick={onClear} style={{
            fontSize:11, padding:"2px 10px", borderRadius:20,
            border:"1.5px solid #f5b8b8", background:"#fff7f7", color:"#c00",
            cursor:"pointer", fontFamily:"inherit",
          }}>クリア</button>
        </div>
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
        {pool.map(n => (
          <HorseBtn key={n} num={n}
            selected={sel.includes(n)}
            disabled={disabledNums.includes(n)}
            onClick={() => onToggle(group, n)}
            isFrame={isFrame}
          />
        ))}
      </div>
    </div>
  );
}

// ─── NagashiAxisRow ───────────────────────────────────────────────────────────
function NagashiAxisRow({ label, color, selected, onSelect, pool, isFrame, disabledNums=[] }) {
  return (
    <div style={{ marginBottom:16 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
          <div style={{ width:8, height:8, borderRadius:"50%", background:color, flexShrink:0 }} />
          <span style={{ fontWeight:600, fontSize:13, color:"#111" }}>{label}</span>
          <span style={{ background:"#eee", borderRadius:20, padding:"1px 8px", fontSize:11, fontWeight:700, color:"#555" }}>
            {selected != null ? "1頭" : "未選択"}
          </span>
        </div>
        {selected != null && (
          <button onClick={() => onSelect(null)} style={{
            fontSize:11, padding:"2px 10px", borderRadius:20,
            border:"1.5px solid #f5b8b8", background:"#fff7f7", color:"#c00",
            cursor:"pointer", fontFamily:"inherit",
          }}>クリア</button>
        )}
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
        {pool.map(n => (
          <HorseBtn key={n} num={n}
            selected={selected === n}
            disabled={disabledNums.includes(n)}
            onClick={() => onSelect(selected === n ? null : n)}
            isFrame={isFrame}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Consolidated Ticket Card ─────────────────────────────────────────────────
function TicketGroupCard({ tickets, ticket, unit, isFrame, mode, sel, nagashiAxis, nagashiAxis2, is2head, multiOn, onSave }) {

  // ── 流し：軸と相手 ────────────────────────────────────────────────
  const nagashiView = useMemo(() => {
    if (mode !== "nagashi") return null;
    if (ticket.legs === 2) {
      const aite = [...new Set(tickets.flatMap(c => c))].filter(n => n !== nagashiAxis).sort((a,b)=>a-b);
      return { type:"2leg", axis: nagashiAxis != null ? [nagashiAxis] : [], aite,
        labels: ticket.ordered ? ["1着（軸）","2着（相手）"] : ["軸","相手"] };
    }
    if (is2head) {
      const axes = [nagashiAxis, nagashiAxis2].filter(n => n != null);
      const himo = [...new Set(tickets.flatMap(c => c))].filter(n => !axes.includes(n)).sort((a,b)=>a-b);
      return { type:"2head", axis: axes, aite: himo,
        labels: ticket.ordered ? ["1着（軸）","2着（軸）","3着（ヒモ）"] : ["軸1","軸2","ヒモ"] };
    }
    const aite = [...new Set(tickets.flatMap(c => c))].filter(n => n !== nagashiAxis).sort((a,b)=>a-b);
    return { type:"1head", axis: nagashiAxis != null ? [nagashiAxis] : [], aite,
      labels: ticket.ordered ? ["1着（軸）","相手（2・3着）"] : ["軸","相手"] };
  }, [mode, ticket, tickets, nagashiAxis, nagashiAxis2, is2head]);

  // ── フォーメーション列 ─────────────────────────────────────────────
  const formationCols = useMemo(() => {
    if (mode !== "formation" || ticket.legs < 2) return null;
    const col0 = [...new Set(tickets.map(c => c[0]))].sort((a,b)=>a-b);
    const col1 = ticket.legs >= 2 ? [...new Set(tickets.map(c => c[1]))].sort((a,b)=>a-b) : [];
    const col2 = ticket.legs >= 3 ? [...new Set(tickets.map(c => c[2]))].sort((a,b)=>a-b) : [];
    const labels = ticket.legs === 2
      ? (ticket.ordered ? ["1着","2着"] : ["軸","相手"])
      : (ticket.ordered ? ["1着","2着","3着"] : ["1列目","2列目","3列目"]);
    return { cols: [col0, col1, col2].filter(c => c.length > 0), labels };
  }, [mode, ticket, tickets]);

  // 列データに統一
  const columns = (() => {
    if (formationCols) return formationCols.cols.map((nums, i) => ({ label: formationCols.labels[i], nums }));
    if (nagashiView) {
      if (nagashiView.type === "2head") return [
        { label: nagashiView.labels[0], nums: [nagashiView.axis[0]].filter(Boolean) },
        { label: nagashiView.labels[1], nums: [nagashiView.axis[1]].filter(Boolean) },
        { label: nagashiView.labels[2], nums: nagashiView.aite },
      ];
      return [
        { label: nagashiView.labels[0], nums: nagashiView.axis },
        { label: nagashiView.labels[1], nums: nagashiView.aite },
      ];
    }
    const allNums = [...new Set(tickets.flatMap(c=>c))].sort((a,b)=>a-b);
    return [{ label: mode === "box" ? "ボックス" : "選択馬番", nums: allNums }];
  })();

  // 馬番バッジ（黒丸・白文字）
  const NumBadge = ({ n }) => (
    <div style={{
      width: 28, height: 28, borderRadius: "50%",
      background: "#111", color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 700, fontSize: 12, flexShrink: 0, lineHeight: 1,
      fontFamily: "'Inter', sans-serif",
    }}>{n}</div>
  );

  return (
    <div style={{
      background: "#fff",
      borderRadius: 4,
      overflow: "hidden",
      boxShadow: "0 1px 6px #0002, 0 0 0 1px #ddd",
      fontFamily: "'Noto Sans JP','Hiragino Kaku Gothic ProN',sans-serif",
    }}>

      {/* ── 上部帯：アプリのプライマリカラーに統一 ── */}
      <div style={{
        background: "#4B9460",
        padding: "8px 14px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 14, letterSpacing: 0.5 }}>
            {ticket.label}
          </span>
          <span style={{ color: "rgba(255,255,255,.6)", fontSize: 10 }}>
            {MODES.find(m => m.id === mode)?.label}
            {mode !== "box" && multiOn ? "・マルチ" : ""}
          </span>
        </div>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 12, fontFamily: "'Inter',sans-serif" }}>
          {tickets.length}<span style={{ fontSize: 10, marginLeft: 2 }}>点</span>
        </span>
      </div>

      {/* ── ミシン目 ── */}
      <div style={{ height: 1, background: "repeating-linear-gradient(90deg,#ccc 0,#ccc 4px,transparent 4px,transparent 8px)" }} />

      {/* ── 馬番エリア ── */}
      <div style={{ padding: "12px 14px 10px" }}>
        <div style={{ display: "flex", gap: 0 }}>
          {columns.map((col, ci) => (
            <div key={ci} style={{
              flex: 1,
              borderRight: ci < columns.length - 1 ? "1px dashed #ddd" : "none",
              paddingRight: ci < columns.length - 1 ? 12 : 0,
              paddingLeft: ci > 0 ? 12 : 0,
            }}>
              <div style={{
                fontSize: 9, fontWeight: 700, color: "#999",
                letterSpacing: 1, marginBottom: 7,
                borderLeft: "2px solid #111", paddingLeft: 6,
              }}>{col.label}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {col.nums.map(n => <NumBadge key={n} n={n} />)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── ミシン目 ── */}
      <div style={{ height: 1, background: "repeating-linear-gradient(90deg,#ccc 0,#ccc 4px,transparent 4px,transparent 8px)" }} />

      {/* ── フッター ── */}
      <div style={{
        padding: "9px 14px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "#fafafa",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 10, color: "#999" }}>¥{unit.toLocaleString()}</span>
          <span style={{ fontSize: 10, color: "#bbb" }}>×</span>
          <span style={{ fontSize: 10, color: "#999" }}>{tickets.length}点</span>
          <span style={{ fontSize: 10, color: "#bbb" }}>=</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: "#111", fontFamily: "'Inter',sans-serif" }}>
            ¥{(tickets.length * unit).toLocaleString()}
          </span>
        </div>
        <button onClick={onSave} style={{
          padding: "10px 20px",
          background: "#4B9460", color: "#fff",
          border: "none", borderRadius: 6,
          fontWeight: 700, fontSize: 13, cursor: "pointer",
          fontFamily: "inherit", letterSpacing: 0.5,
        }}>馬券を保存する</button>
      </div>
    </div>
  );
}

// ─── Save Modal（通常馬券 & WIN5共用） ────────────────────────────────────────
function SaveModal({ tickets, ticket, unit, isFrame, mode, onClose, onConfirm, isWin5=false, win5Sels=null }) {
  const today = new Date();
  const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const [date, setDate]   = useState(fmt(today));
  const [venue, setVenue] = useState(VENUES[4]);
  const [race, setRace]   = useState("1");
  const [memo, setMemo]   = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 280);
  };

  return (
    <div style={{
      position:"fixed", inset:0,
      background: visible ? "rgba(0,0,0,.5)" : "rgba(0,0,0,0)",
      zIndex:999, display:"flex", alignItems:"flex-end", justifyContent:"center",
      transition:"background .28s ease",
    }} onClick={handleClose}>
      <div style={{
        background:"#fff", borderRadius:"20px 20px 0 0",
        padding:"24px 18px 36px", width:"100%", maxWidth:480,
        boxShadow:"0 -4px 30px #0003", maxHeight:"90vh", overflowY:"auto",
        transform: visible ? "translateY(0)" : "translateY(100%)",
        transition:"transform .28s cubic-bezier(.32,1.1,.56,1)",
      }} onClick={e=>e.stopPropagation()}>

        {/* ドラッグバー */}
        <div style={{
          width:36, height:4, borderRadius:2, background:"#ddd",
          margin:"-8px auto 18px",
        }} />

        <div style={{ fontWeight:600, fontSize:17, color:"#111", marginBottom:18 }}>
          {isWin5 ? "WIN5を保存" : "馬券を保存"}
        </div>

        <div style={{ display:"grid", gridTemplateColumns: isWin5 ? "1fr" : "1fr 1fr", gap:10, marginBottom:12 }}>
          <div>
            <div style={{ fontSize:11, color:"#666", fontWeight:600, marginBottom:5 }}>日付</div>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{
              width:"100%", height:42, padding:"0 10px", borderRadius:8,
              border:"1.5px solid #e0e0e0", fontSize:13, fontFamily:"inherit", color:"#111",
              background:"#f8f8f8", boxSizing:"border-box",
            }} />
          </div>
          {!isWin5 && (
            <div>
              <div style={{ fontSize:11, color:"#666", fontWeight:600, marginBottom:5 }}>開催会場</div>
              <select value={venue} onChange={e=>setVenue(e.target.value)} style={{
                width:"100%", height:42, padding:"0 10px", borderRadius:8,
                border:"1.5px solid #e0e0e0", fontSize:13, fontFamily:"inherit", color:"#111",
                background:"#f8f8f8", boxSizing:"border-box",
              }}>
                {VENUES.map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          )}
        </div>

        {/* 通常馬券のみレース番号 */}
        {!isWin5 && (
          <div style={{ marginBottom:12 }}>
            <div style={{ fontSize:11, color:"#666", fontWeight:600, marginBottom:5 }}>レース番号</div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {Array.from({length:12},(_,i)=>String(i+1)).map(r => (
                <button key={r} onClick={()=>setRace(r)} style={{
                  width:38, height:38, borderRadius:8,
                  border: race===r ? "2px solid #4B9460" : "1.5px solid #e0e0e0",
                  background: race===r ? "#4B9460" : "#f8f8f8",
                  color: race===r ? "#fff" : "#555",
                  fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit",
                  transition:"all .15s",
                }}>{r}R</button>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom:18 }}>
          <div style={{ fontSize:11, color:"#666", fontWeight:600, marginBottom:5 }}>メモ（任意）</div>
          <textarea value={memo} onChange={e=>setMemo(e.target.value)}
            placeholder="予想メモを入力..."
            rows={3} style={{
              width:"100%", padding:"10px", borderRadius:8,
              border:"1.5px solid #e0e0e0", fontSize:13, fontFamily:"inherit",
              background:"#f8f8f8", resize:"none", boxSizing:"border-box", color:"#111",
            }} />
        </div>

        <div style={{ display:"flex", gap:10 }}>
          <button onClick={handleClose} style={{
            flex:1, padding:"13px", borderRadius:10,
            border:"1.5px solid #e0e0e0", background:"#f5f5f5",
            fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:"inherit", color:"#555",
          }}>キャンセル</button>
          <button onClick={() => onConfirm({ date, venue, race, memo })} style={{
            flex:2, padding:"13px", borderRadius:10,
            border:"none", background:"linear-gradient(135deg,#2d6a42,#4B9460)",
            color:"#fff",
            fontWeight:600, fontSize:14, cursor:"pointer", fontFamily:"inherit",
          }}>保存する</button>
        </div>
      </div>
    </div>
  );
}



// ─── Memo Page（WIN5含む） ────────────────────────────────────────────────────
function MemoPage({ memos, onDelete }) {
  if (memos.length === 0) return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      minHeight:"calc(100vh - 120px)",
      textAlign:"center", padding:"20px", color:"#aaa",
    }}>
      <img src={EMPTY_IMG} alt="保存した馬券はありません"
        style={{ width:"min(150px, 40vw)", height:"auto", display:"block", margin:"0 auto 16px", opacity:.7 }} />
      <div style={{ fontWeight:700, fontSize:16, marginBottom:6, color:"#888" }}>保存した馬券はありません</div>
      <div style={{ fontSize:13 }}>各計算画面で「馬券を保存する」してください</div>
    </div>
  );

  // TicketGroupCard と同じ列計算ロジック
  const buildColumns = (m) => {
    if (m.isWin5) return null;
    const { tickets, mode, ticket, nagashiAxis, nagashiAxis2, is2head } = m;
    if (!tickets || !ticket) return null;

    // フォーメーション
    if (mode === "formation" && ticket.legs >= 2) {
      const col0 = [...new Set(tickets.map(c => c[0]))].sort((a,b)=>a-b);
      const col1 = ticket.legs >= 2 ? [...new Set(tickets.map(c => c[1]))].sort((a,b)=>a-b) : [];
      const col2 = ticket.legs >= 3 ? [...new Set(tickets.map(c => c[2]))].sort((a,b)=>a-b) : [];
      const labels = ticket.legs === 2
        ? (ticket.ordered ? ["1着","2着"] : ["軸","相手"])
        : (ticket.ordered ? ["1着","2着","3着"] : ["1列目","2列目","3列目"]);
      return [col0, col1, col2].filter(c=>c.length>0).map((nums,i)=>({ label: labels[i], nums }));
    }

    // 流し
    if (mode === "nagashi") {
      if (ticket.legs === 2) {
        const aite = [...new Set(tickets.flatMap(c=>c))].filter(n=>n!==nagashiAxis).sort((a,b)=>a-b);
        const labels = ticket.ordered ? ["1着（軸）","2着（相手）"] : ["軸","相手"];
        return [{ label: labels[0], nums: nagashiAxis != null ? [nagashiAxis] : [] }, { label: labels[1], nums: aite }];
      }
      if (is2head) {
        const axes = [nagashiAxis, nagashiAxis2].filter(n=>n!=null);
        const himo = [...new Set(tickets.flatMap(c=>c))].filter(n=>!axes.includes(n)).sort((a,b)=>a-b);
        const labels = ticket.ordered ? ["1着（軸）","2着（軸）","3着（ヒモ）"] : ["軸1","軸2","ヒモ"];
        return [
          { label: labels[0], nums: [nagashiAxis].filter(n=>n!=null) },
          { label: labels[1], nums: [nagashiAxis2].filter(n=>n!=null) },
          { label: labels[2], nums: himo },
        ];
      }
      const aite = [...new Set(tickets.flatMap(c=>c))].filter(n=>n!==nagashiAxis).sort((a,b)=>a-b);
      const labels = ticket.ordered ? ["1着（軸）","相手（2・3着）"] : ["軸","相手"];
      return [{ label: labels[0], nums: nagashiAxis != null ? [nagashiAxis] : [] }, { label: labels[1], nums: aite }];
    }

    // ボックス・単複
    const allNums = [...new Set(tickets.flatMap(c=>c))].sort((a,b)=>a-b);
    return [{ label: mode === "box" ? "ボックス" : "選択馬番", nums: allNums }];
  };

  const NumBadge = ({ n }) => (
    <div style={{
      width: 28, height: 28, borderRadius: "50%",
      background: "#111", color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 700, fontSize: 12, flexShrink: 0,
      fontFamily: "'Inter',sans-serif",
    }}>{n}</div>
  );

  const Perfs = () => (
    <div style={{ height: 1, background: "repeating-linear-gradient(90deg,#ccc 0,#ccc 4px,transparent 4px,transparent 8px)" }} />
  );

  return (
    <div style={{ padding:"14px 12px calc(100px + env(safe-area-inset-bottom, 0px))", display:"flex", flexDirection:"column", gap:14 }}>
      {[...memos].reverse().map((m) => {
        const columns = buildColumns(m);
        return (
          <div key={m.id} style={{
            background: "#fff", borderRadius: 4,
            boxShadow: "0 1px 6px #0002, 0 0 0 1px #ddd", overflow: "hidden",
          }}>
            {/* ── 上部帯 ── */}
            <div style={{
              background: "#4B9460", padding: "8px 14px",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>
                  {m.isWin5 ? "WIN5" : m.ticketLabel}
                </span>
                {!m.isWin5 && m.mode && (
                  <span style={{ color: "rgba(255,255,255,.6)", fontSize: 10 }}>
                    {MODES.find(md=>md.id===m.mode)?.label}
                    {m.multiOn ? "・マルチ" : ""}
                  </span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {/* 会場・レース番号バッジ */}
                <span style={{
                  background: "rgba(255,255,255,.2)",
                  color: "#fff", fontSize: 12, fontWeight: 700,
                  padding: "3px 9px", borderRadius: 4,
                  border: "1px solid rgba(255,255,255,.35)",
                }}>
                  {m.isWin5 ? m.date : `${m.venue}　${m.race}R`}
                </span>
                <span style={{ color: "#fff", fontWeight: 700, fontSize: 12, fontFamily: "'Inter',sans-serif" }}>
                  {m.count}<span style={{ fontSize: 10, marginLeft: 2 }}>点</span>
                </span>
                <button onClick={() => onDelete(m.id)} style={{
                  width: 24, height: 24, borderRadius: "50%",
                  border: "1.5px solid rgba(255,255,255,.4)", background: "rgba(255,255,255,.15)",
                  color: "#fff", fontSize: 13, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>×</button>
              </div>
            </div>

            <Perfs />

            {/* ── 馬番エリア ── */}
            <div style={{ padding: "12px 14px 10px" }}>
              {!m.isWin5 && <div style={{ fontSize: 9, color: "#888", marginBottom: 8 }}>{m.date}</div>}

              {/* WIN5 */}
              {m.isWin5 && m.win5Sels && (
                <div style={{ display: "flex", gap: 0 }}>
                  {m.win5Sels.map((sels, ri) => (
                    <div key={ri} style={{
                      flex: 1,
                      borderRight: ri < 4 ? "1px dashed #ddd" : "none",
                      paddingRight: ri < 4 ? 8 : 0,
                      paddingLeft: ri > 0 ? 8 : 0,
                    }}>
                      <div style={{
                        fontSize: 9, fontWeight: 700, color: "#999",
                        letterSpacing: 1, marginBottom: 6,
                        borderLeft: "2px solid #111", paddingLeft: 6,
                      }}>R{ri+1}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {sels.map(n => <NumBadge key={n} n={n} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 通常馬券：TicketGroupCardと同じ列レイアウト */}
              {columns && (
                <div style={{ display: "flex", gap: 0 }}>
                  {columns.map((col, ci) => (
                    <div key={ci} style={{
                      flex: 1,
                      borderRight: ci < columns.length - 1 ? "1px dashed #ddd" : "none",
                      paddingRight: ci < columns.length - 1 ? 12 : 0,
                      paddingLeft: ci > 0 ? 12 : 0,
                    }}>
                      <div style={{
                        fontSize: 9, fontWeight: 700, color: "#999",
                        letterSpacing: 1, marginBottom: 7,
                        borderLeft: "2px solid #111", paddingLeft: 6,
                      }}>{col.label}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {col.nums.map(n => <NumBadge key={n} n={n} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* メモ */}
              {m.memo && (
                <div style={{
                  marginTop: 10, borderLeft: "2px solid #4B9460", paddingLeft: 8,
                  fontSize: 12, color: "#555", lineHeight: 1.6,
                }}>{m.memo}</div>
              )}
            </div>

            <Perfs />

            {/* ── フッター ── */}
            <div style={{
              padding: "9px 14px",
              display: "flex", alignItems: "baseline", gap: 4,
              background: "#fafafa",
            }}>
              <span style={{ fontSize: 10, color: "#999" }}>¥{m.unit.toLocaleString()}</span>
              <span style={{ fontSize: 10, color: "#bbb" }}>×</span>
              <span style={{ fontSize: 10, color: "#999" }}>{m.count}点</span>
              <span style={{ fontSize: 10, color: "#bbb" }}>=</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#111", fontFamily: "'Inter',sans-serif" }}>
                ¥{(m.unit * m.count).toLocaleString()}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Win5 Page ────────────────────────────────────────────────────────────────
const WIN5_RACE_LABELS = ["第1R","第2R","第3R","第4R","第5R"];

function Win5Page({ memos, onSaveMemo }) {
  const [sels, setSels]           = useState([[], [], [], [], []]);
  const [unit, setUnit]           = useState(100);
  const [unitInput, setUnitInput] = useState("100");
  const [showSave, setShowSave]   = useState(false);
  const [activeRace, setActiveRace] = useState(0);

  const pool = Array.from({length:18}, (_, i) => i + 1);

  const toggle = (ri, n) => {
    setSels(prev => prev.map((s, i) =>
      i !== ri ? s : s.includes(n) ? s.filter(x => x !== n) : [...s, n]
    ));
  };

  // 点数 = 各R選択頭数の積
  const count = sels.every(s => s.length > 0)
    ? sels.reduce((acc, s) => acc * s.length, 1)
    : 0;
  const total = count * unit;

  const handleUnitBlur = () => {
    const v = parseInt(unitInput.replace(/[,，]/g,""), 10);
    if (!isNaN(v) && v > 0) { setUnit(v); setUnitInput(v.toLocaleString()); }
    else setUnitInput(unit.toLocaleString());
  };

  const handleSave = ({ date, venue, memo }) => {
    onSaveMemo({
      id: Date.now(),
      isWin5: true,
      date, venue,
      memo,
      ticketLabel: "WIN5",
      win5Sels: sels,
      tickets: [], count, unit,
      ordered: false, isFrame: false,
    });
    setShowSave(false);
  };

  return (
    <div style={{ padding:"14px 12px calc(100px + env(safe-area-inset-bottom, 0px))" }}>
      {showSave && (
        <SaveModal
          isWin5={true}
          onClose={() => setShowSave(false)}
          onConfirm={handleSave}
        />
      )}

      {/* タイトル説明 */}
      <div style={{
        background:"linear-gradient(135deg,#2d6a42,#3a7d52,#4B9460)",
        borderRadius:14, padding:"14px 16px", marginBottom:14,
      }}>
        <div style={{ color:"#c8efd4", fontSize:11, marginBottom:4 }}>WIN5 点数計算</div>
        <div style={{ display:"flex", alignItems:"baseline", gap:6 }}>
          <span style={{ color:"#fff", fontSize:52, fontWeight:700, lineHeight:1, letterSpacing:-2, fontFamily:"'Inter',sans-serif" }}>{count}</span>
          <span style={{ color:"#c8efd4", fontSize:16, fontWeight:600 }}>点</span>
          <div style={{ marginLeft:"auto", textAlign:"right" }}>
            <div style={{ color:"#c8efd4", fontSize:10 }}>合計投資額</div>
            <div style={{ color:"#fff", fontSize:22, fontWeight:700, fontFamily:"'Inter',sans-serif" }}>¥{total.toLocaleString()}</div>
          </div>
        </div>
        {/* 単価：±ステッパー */}
        <div style={{
          background:"rgba(255,255,255,.15)", borderRadius:10, padding:"10px 12px",
          display:"flex", alignItems:"center", gap:10, marginTop:10,
        }}>
          <span style={{ color:"#c8efd4", fontSize:12 }}>購入単価</span>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginLeft:"auto" }}>
            <button
              onClick={() => { const v = Math.max(100, unit - 100); setUnit(v); setUnitInput(v.toLocaleString()); }}
              style={{
                width:30, height:30, borderRadius:8,
                border:"1.5px solid rgba(255,255,255,.4)",
                background:"rgba(255,255,255,.15)",
                color:"#fff", fontWeight:700, fontSize:18,
                cursor:"pointer", fontFamily:"inherit",
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>－</button>
            <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
              <input type="text" inputMode="numeric" value={unitInput}
                onChange={e => setUnitInput(e.target.value)}
                onBlur={handleUnitBlur}
                onKeyDown={e => e.key === "Enter" && handleUnitBlur()}
                style={{
                  width:72, padding:"5px 22px 5px 8px", borderRadius:8,
                  border:"1.5px solid rgba(255,255,255,.4)",
                  background:"rgba(255,255,255,.2)",
                  color:"#fff", fontWeight:700, fontSize:13,
                  fontFamily:"'Inter',sans-serif", textAlign:"right", outline:"none",
                }}
              />
              <span style={{ position:"absolute", right:6, color:"rgba(255,255,255,.7)", fontSize:11, pointerEvents:"none" }}>円</span>
            </div>
            <button
              onClick={() => { const v = unit + 100; setUnit(v); setUnitInput(v.toLocaleString()); }}
              style={{
                width:30, height:30, borderRadius:8,
                border:"1.5px solid rgba(255,255,255,.4)",
                background:"rgba(255,255,255,.15)",
                color:"#fff", fontWeight:700, fontSize:18,
                cursor:"pointer", fontFamily:"inherit",
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>＋</button>
          </div>
        </div>
      </div>

      {/* レースタブ */}
      <div style={{
        display:"flex", gap:6, marginBottom:12,
      }}>
        {WIN5_RACE_LABELS.map((lbl, ri) => {
          const cnt = sels[ri].length;
          return (
            <button key={ri} onClick={() => setActiveRace(ri)} style={{
              flex:1, padding:"9px 2px", borderRadius:10,
              border: activeRace===ri ? "2px solid #4B9460" : "2px solid transparent",
              background: activeRace===ri ? "#4B9460" : "#f4f5f8",
              color: activeRace===ri ? "#fff" : "#777",
              fontWeight: activeRace===ri ? 700 : 500,
              fontSize:11, cursor:"pointer", fontFamily:"inherit",
              transition:"all .15s", position:"relative",
            }}>
              {lbl}
              {cnt > 0 && (
                <div style={{
                  position:"absolute", top:3, right:3,
                  background: activeRace===ri ? "rgba(255,255,255,.4)" : "#4B9460",
                  color:"#fff",
                  borderRadius:"50%", width:14, height:14,
                  fontSize:9, fontWeight:600,
                  display:"flex", alignItems:"center", justifyContent:"center",
                }}>{cnt}</div>
              )}
            </button>
          );
        })}
      </div>

      {/* 馬番選択 */}
      <div style={{
        background:"#fff", borderRadius:14, padding:"16px 14px",
        marginBottom:12, boxShadow:"0 1px 6px #0001",
      }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontWeight:600, fontSize:14, color:"#111" }}>{WIN5_RACE_LABELS[activeRace]}</span>
            <span style={{ background:"#eee", borderRadius:20, padding:"1px 9px", fontSize:11, fontWeight:700, color:"#555" }}>
              {sels[activeRace].length}頭選択
            </span>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={() => setSels(prev => prev.map((s,i) => i===activeRace ? [...pool] : s))} style={{
              fontSize:11, padding:"2px 10px", borderRadius:20,
              border:"1.5px solid #ccc", background:"#fff", color:"#333",
              cursor:"pointer", fontFamily:"inherit",
            }}>全選択</button>
            <button onClick={() => setSels(prev => prev.map((s,i) => i===activeRace ? [] : s))} style={{
              fontSize:11, padding:"2px 10px", borderRadius:20,
              border:"1.5px solid #f5b8b8", background:"#fff7f7", color:"#c00",
              cursor:"pointer", fontFamily:"inherit",
            }}>クリア</button>
          </div>
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
          {pool.map(n => {
            const selected = sels[activeRace].includes(n);
            const c = getHorseColor(n);
            return (
              <button key={n} onClick={() => toggle(activeRace, n)} style={{
                width:36, height:36, borderRadius:"50%",
                background: selected ? c.bg : "#f4f5f8",
                color: selected ? c.fg : "#777",
                border: selected ? `2.5px solid ${c.border}` : "2px solid transparent",
                fontWeight:700, fontSize:13,
                cursor:"pointer", fontFamily:"inherit",
                transition:"all .12s",
                transform: selected ? "scale(1.1)" : "scale(1)",
                boxShadow: selected ? `0 2px 8px ${c.bg}66` : "none",
              }}>{n}</button>
            );
          })}
        </div>
      </div>

      {/* 各R選択状況サマリー */}
      <div style={{
        background:"#fff", borderRadius:14, padding:"14px",
        marginBottom:12, boxShadow:"0 1px 6px #0001",
      }}>
        <div style={{ fontWeight:600, fontSize:13, color:"#111", marginBottom:10 }}>選択状況</div>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {WIN5_RACE_LABELS.map((lbl, ri) => (
            <div key={ri} style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{
                minWidth:36, fontSize:10, fontWeight:600,
                color: sels[ri].length > 0 ? "#4B9460" : "#bbb",
                background: sels[ri].length > 0 ? "#e8f5ec" : "#f5f5f5",
                borderRadius:6, padding:"3px 6px", textAlign:"center",
              }}>{lbl}</div>
              {sels[ri].length === 0 ? (
                <span style={{ fontSize:12, color:"#bbb" }}>未選択</span>
              ) : (
                <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
                  {sels[ri].map(n => (
                    <div key={n} style={{
                      background:"#e8f5ec", borderRadius:5,
                      padding:"2px 8px", fontSize:13, fontWeight:600, color:"#2d6a42",
                    }}>{n}</div>
                  ))}
                  <span style={{ fontSize:11, color:"#aaa", alignSelf:"center" }}>
                    {sels[ri].length}頭
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* すべてクリア */}
      <button onClick={() => setSels([[], [], [], [], []])} style={{
        width:"100%", padding:"10px", borderRadius:10, marginBottom:10,
        border:"1.5px solid #f5b8b8", background:"#fff7f7",
        color:"#c00", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit",
      }}>すべてクリア</button>

      {/* 保存ボタン */}
      {count > 0 && (
        <button onClick={() => setShowSave(true)} style={{
          width:"100%", padding:"14px",
          background:"#4B9460",
          color:"#fff", border:"none", borderRadius:10,
          fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:"inherit",
          display:"flex", alignItems:"center", justifyContent:"center", gap:6,
        }}>
          <span>🎫</span> WIN5を保存する（{count}点）
        </button>
      )}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  useFonts();
  const [tab, setTab]               = useState("calc");
  const [ticketId, setTicketId]     = useState("sanrentan");
  const [mode, setMode]             = useState("formation");
  const [horseCount, setHorseCount] = useState(16);
  const [sel, setSel]               = useState({ axis:[], second:[], third:[] });
  const [unit, setUnit]             = useState(100);
  const [unitInput, setUnitInput]   = useState("100");
  const [multiOn, setMultiOn]       = useState(false);
  const [nagashiAxis, setNagashiAxis]   = useState(null);
  const [nagashiAxis2, setNagashiAxis2] = useState(null);
  const [nagashiType, setNagashiType]   = useState("1head");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [memos, setMemos] = useState(() => {
    try {
      const saved = localStorage.getItem("keiba_memos");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem("keiba_memos", JSON.stringify(memos)); }
    catch {}
  }, [memos]);

  const ticket  = TICKETS.find(t => t.id === ticketId);
  const isFrame = !!ticket.frame;
  const pool    = isFrame ? Array.from({length:8},(_,i)=>i+1) : Array.from({length:horseCount},(_,i)=>i+1);
  const canMulti = !!ticket.multi && mode !== "box";
  const can2head = mode === "nagashi" && ticket.legs === 3;
  const is2head  = can2head && nagashiType === "2head";

  const rowDefs = useMemo(() => {
    if (ticket.legs === 1) return [{ group:"axis", label:"馬番を選択", color:"#3182ce" }];
    if (mode === "box")    return [{ group:"axis", label:"ボックス馬番", color:"#d69e2e" }];
    if (mode === "nagashi") {
      if (ticket.legs === 2) return [{ group:"second", label:"相手", color:"#3182ce" }];
      return [{ group:"second", label: nagashiType==="2head" ? "ヒモ（相手）" : "相手", color:"#3182ce" }];
    }
    if (ticket.legs === 2) {
      if (ticket.ordered) return [{ group:"axis", label:"1着", color:"#e00" }, { group:"second", label:"2着", color:"#00c" }];
      return [{ group:"axis", label:"軸", color:"#e00" }, { group:"second", label:"相手", color:"#3182ce" }];
    }
    if (ticket.ordered) return [
      { group:"axis",   label:"1着",    color:"#e00" },
      { group:"second", label:"2着",    color:"#00c" },
      { group:"third",  label:"3着",    color:"#096" },
    ];
    return [
      { group:"axis",   label:"1列目", color:"#e00" },
      { group:"second", label:"2列目", color:"#00c" },
      { group:"third",  label:"3列目", color:"#096" },
    ];
  }, [ticketId, mode, nagashiType]);

  const toggle = (group, num) =>
    setSel(p => ({ ...p, [group]: p[group].includes(num)
      ? p[group].filter(x=>x!==num) : [...p[group], num] }));

  const reset = () => { setSel({ axis:[], second:[], third:[] }); setNagashiAxis(null); setNagashiAxis2(null); };
  const changeTicket = id => {
    const t = TICKETS.find(x => x.id === id);
    if (t.legs === 1) setMode("formation");
    setTicketId(id); reset(); setMultiOn(false);
  };
  const changeMode   = m  => { setMode(m); reset(); };
  const changeNagashiType = t => { setNagashiType(t); reset(); };

  const availModes = ticket.legs === 1 ? [] : MODES;

  const tickets      = useMemo(() => computeTickets(ticketId, mode, false, sel, horseCount, nagashiAxis, is2head?nagashiAxis2:null), [ticketId, mode, sel, horseCount, nagashiAxis, nagashiAxis2, is2head]);
  const multiTickets = useMemo(() => computeTickets(ticketId, mode, true,  sel, horseCount, nagashiAxis, is2head?nagashiAxis2:null), [ticketId, mode, sel, horseCount, nagashiAxis, nagashiAxis2, is2head]);
  const displayTickets = canMulti && multiOn ? multiTickets : tickets;
  const count = displayTickets.length;
  const total = count * unit;

  const handleUnitBlur = () => {
    const v = parseInt(unitInput.replace(/[,，]/g,""), 10);
    if (!isNaN(v) && v > 0) { setUnit(v); setUnitInput(v.toLocaleString()); }
    else setUnitInput(unit.toLocaleString());
  };

  const handleSave = ({ date, venue, race, memo: memoText }) => {
    setMemos(prev => [...prev, {
      id: Date.now(),
      date, venue, race,
      memo: memoText,
      ticketLabel: ticket.label,
      ticket,
      tickets: displayTickets,
      count, unit,
      ordered: ticket.ordered,
      isFrame,
      mode,
      multiOn: canMulti && multiOn,
      nagashiAxis, nagashiAxis2,
      is2head: nagashiType === "2head",
    }]);
    setShowSaveModal(false);
  };

  return (
    <div style={{
      maxWidth:480, margin:"0 auto", minHeight:"100vh",
      background:"#F4F5F8",
      fontFamily:"'Inter','Noto Sans JP','Hiragino Kaku Gothic ProN',sans-serif",
      color:"#111",
    }}>

      {/* ── SAVE MODAL ── */}
      {showSaveModal && (
        <SaveModal
          tickets={displayTickets} ticket={ticket} unit={unit} isFrame={isFrame} mode={mode}
          onClose={() => setShowSaveModal(false)}
          onConfirm={handleSave}
        />
      )}

      {/* ── HEADER ── */}
      <div style={{
        background:"#fff",
        paddingTop:"calc(20px + env(safe-area-inset-top, 0px))",
        paddingBottom:"20px",
        paddingLeft:"16px",
        paddingRight:"16px",
        position:"sticky", top:0, zIndex:100,
        boxShadow:"0 1px 0 #e8e8e8",
        textAlign:"center",
      }}>
        {/* タイトル */}
        <div style={{
          fontWeight:600, fontSize:17, color:"#111",
          marginBottom: tab==="calc" ? 14 : 0,
          fontFamily:"'Inter','Noto Sans JP',sans-serif",
        }}>
          {tab === "calc" ? "馬券点数計算くん" : tab === "win5" ? "WIN5点数計算くん" : "保存した馬券"}
        </div>
        {/* 券種グリッド（calcタブのみ） */}
        {tab === "calc" && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6 }}>
            {TICKETS.map(t => (
              <button key={t.id} onClick={() => changeTicket(t.id)} style={{
                padding:"9px 4px", borderRadius:10,
                border: ticketId===t.id ? "2px solid #4B9460" : "2px solid transparent",
                background: ticketId===t.id ? "#4B9460" : "#f4f5f8",
                color: ticketId===t.id ? "#ffffff" : "#555",
                fontWeight: ticketId===t.id ? 800 : 500,
                fontSize:13, cursor:"pointer", fontFamily:"inherit",
                transition:"all .15s",
              }}>
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── MEMO TAB ── */}
      {tab === "memo" && (
        <MemoPage memos={memos} onDelete={id => setMemos(prev => prev.filter(m=>m.id!==id))} />
      )}

      {/* ── WIN5 TAB ── */}
      {tab === "win5" && (
        <Win5Page onSaveMemo={entry => setMemos(prev => [...prev, entry])} />
      )}

      {/* ── CALC TAB ── */}
      {tab === "calc" && (
        <div style={{ padding:"14px 12px calc(100px + env(safe-area-inset-bottom, 0px))" }}>

          {/* 出走頭数 */}
          {!isFrame && (
            <div style={{
              background:"#fff", borderRadius:14, padding:"12px 14px",
              marginBottom:12, boxShadow:"0 1px 6px #0001",
              display:"flex", alignItems:"center", gap:10,
            }}>
              <span style={{ fontSize:12, color:"#666", whiteSpace:"nowrap" }}>出走頭数</span>
              <input type="range" min={ticket.legs+1} max={18} value={horseCount}
                onChange={e=>{ setHorseCount(Number(e.target.value)); reset(); }}
                style={{ flex:1, accentColor:"#111" }} />
              <span style={{
                background:"#4B9460", color:"#fff",
                borderRadius:8, padding:"4px 12px",
                fontWeight:600, fontSize:16, minWidth:30, textAlign:"center",
              }}>{horseCount}</span>
            </div>
          )}

          {/* モード */}
          {availModes.length > 0 && (
            <div style={{
              display:"flex", gap:6, marginBottom:12,
              background:"#fff", borderRadius:12, padding:5,
              boxShadow:"0 1px 6px #0001",
            }}>
              {availModes.map(m => (
                <button key={m.id} onClick={() => changeMode(m.id)} style={{
                  flex:1, padding:"10px 4px", borderRadius:8,
                  border:"none",
                  background: mode===m.id ? "#4B9460" : "transparent",
                  color: mode===m.id ? "#fff" : "#555",
                  fontWeight: mode===m.id ? 700 : 500,
                  fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .15s",
                }}>{m.label}</button>
              ))}
            </div>
          )}

          {/* 流し：1頭/2頭サブタブ */}
          {mode === "nagashi" && can2head && (
            <div style={{
              display:"flex", gap:6, marginBottom:12,
              background:"#fff", borderRadius:12, padding:4,
              boxShadow:"0 1px 6px #0001",
            }}>
              {[{id:"1head",label:"1頭流し"},{id:"2head",label:"2頭流し"}].map(t => (
                <button key={t.id} onClick={() => changeNagashiType(t.id)} style={{
                  flex:1, padding:"9px 4px", borderRadius:8,
                  border:"none",
                  background: nagashiType===t.id ? "#4B9460" : "transparent",
                  color: nagashiType===t.id ? "#fff" : "#555",
                  fontWeight: nagashiType===t.id ? 700 : 500,
                  fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .15s",
                }}>{t.label}</button>
              ))}
            </div>
          )}

          {/* マルチ */}
          {canMulti && mode === "nagashi" && (
            <div style={{
              background:"#fff", borderRadius:14, padding:"12px 14px",
              marginBottom:12, boxShadow:"0 1px 6px #0001",
              display:"flex", alignItems:"center", justifyContent:"space-between",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontWeight:700, fontSize:13, color:"#111" }}>マルチ</span>
                {multiOn && tickets.length > 0 && (
                  <span style={{
                    fontSize:11, color:"#c00", fontWeight:700,
                    background:"#fff5f5", borderRadius:20, padding:"1px 8px",
                    border:"1px solid #fca5a5",
                  }}>{tickets.length}点 → {multiTickets.length}点</span>
                )}
              </div>
              <button onClick={() => setMultiOn(v=>!v)} style={{
                width:48, height:26, borderRadius:13,
                background: multiOn ? "#c00" : "#ddd",
                border:"none", cursor:"pointer", position:"relative", transition:"background .2s",
              }}>
                <div style={{
                  width:20, height:20, borderRadius:"50%", background:"#fff",
                  position:"absolute", top:3, left: multiOn ? 25 : 3,
                  transition:"left .2s", boxShadow:"0 1px 4px #0003",
                }} />
              </button>
            </div>
          )}

          {/* 馬番選択 */}
          <div style={{
            background:"#fff", borderRadius:14, padding:"16px 14px 8px",
            marginBottom:12, boxShadow:"0 1px 6px #0001",
          }}>
            {mode === "nagashi" && (
              <>
                <NagashiAxisRow
                  label={is2head ? "軸（1頭目）" : "軸"} color="#e00"
                  selected={nagashiAxis}
                  disabledNums={is2head && nagashiAxis2!=null ? [nagashiAxis2] : []}
                  onSelect={v => { setNagashiAxis(v); if(v===null) setNagashiAxis2(null); }}
                  pool={pool} isFrame={isFrame}
                />
                {is2head && (
                  <NagashiAxisRow
                    label="軸（2頭目）" color="#805ad5"
                    selected={nagashiAxis2}
                    disabledNums={nagashiAxis!=null ? [nagashiAxis] : []}
                    onSelect={v => { setNagashiAxis2(v); setSel(p=>({...p,second:[]})); }}
                    pool={pool} isFrame={isFrame}
                  />
                )}
              </>
            )}
            {rowDefs.map(row => {
              const disabled = mode === "nagashi" && row.group === "second"
                ? [nagashiAxis, nagashiAxis2].filter(x=>x!=null) : [];
              return (
                <RowBlock key={row.group}
                  {...row} sel={sel[row.group]}
                  onToggle={toggle} pool={pool} isFrame={isFrame}
                  disabledNums={disabled}
                  onAll={()=>setSel(p=>({...p,[row.group]:pool.filter(n=>!disabled.includes(n))}))}
                  onClear={()=>setSel(p=>({...p,[row.group]:[]}))}
                />
              );
            })}
            <button onClick={reset} style={{
              width:"100%", padding:"10px", borderRadius:10, marginBottom:8,
              border:"1.5px solid #f5b8b8", background:"#fff7f7",
              color:"#c00", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit",
            }}>すべてクリア</button>
          </div>

          {/* 結果パネル */}
          <div style={{
            background:"linear-gradient(135deg,#2d6a42 0%,#3a7d52 50%,#4B9460 100%)",
            borderRadius:18, padding:"20px 18px 18px",
            boxShadow:"0 8px 30px #4B946033", marginBottom:12,
          }}>
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:16 }}>
              <div>
                <div style={{ color:"#c8efd4", fontSize:11, marginBottom:2 }}>
                  買い目点数{canMulti && multiOn ? "（マルチ）" : ""}
                </div>
                <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
                  <span style={{ color:"#fff", fontSize:56, fontWeight:700, lineHeight:1, letterSpacing:-2, fontFamily:"'Inter',sans-serif" }}>{count}</span>
                  <span style={{ color:"#c8efd4", fontSize:18, fontWeight:600 }}>点</span>
                </div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ color:"#c8efd4", fontSize:10, marginBottom:3 }}>合計投資額</div>
                <div style={{ color:"#fff", fontSize:24, fontWeight:700, fontFamily:"'Inter',sans-serif" }}>¥{total.toLocaleString()}</div>
              </div>
            </div>
            {/* 購入単価：±ステッパー＋自由入力 */}
            <div style={{
              background:"rgba(255,255,255,.15)", borderRadius:12, padding:"12px 14px",
              display:"flex", alignItems:"center", gap:10,
            }}>
              <span style={{ color:"#c8efd4", fontSize:12, whiteSpace:"nowrap" }}>購入単価</span>
              <div style={{ display:"flex", alignItems:"center", gap:6, marginLeft:"auto" }}>
                <button
                  onClick={() => { const v = Math.max(100, unit - 100); setUnit(v); setUnitInput(v.toLocaleString()); }}
                  style={{
                    width:32, height:32, borderRadius:8,
                    border:"1.5px solid rgba(255,255,255,.4)",
                    background:"rgba(255,255,255,.15)",
                    color:"#fff", fontWeight:700, fontSize:18, lineHeight:1,
                    cursor:"pointer", fontFamily:"inherit",
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}>－</button>
                <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
                  <input type="text" inputMode="numeric" value={unitInput}
                    onChange={e => setUnitInput(e.target.value)}
                    onBlur={handleUnitBlur}
                    onKeyDown={e => e.key === "Enter" && handleUnitBlur()}
                    style={{
                      width:76, padding:"6px 24px 6px 8px", borderRadius:8,
                      border:"1.5px solid rgba(255,255,255,.4)",
                      background:"rgba(255,255,255,.2)",
                      color:"#fff", fontWeight:700, fontSize:14,
                      fontFamily:"'Inter',sans-serif", textAlign:"right", outline:"none",
                    }}
                  />
                  <span style={{
                    position:"absolute", right:7,
                    color:"rgba(255,255,255,.7)", fontSize:11, pointerEvents:"none",
                  }}>円</span>
                </div>
                <button
                  onClick={() => { const v = unit + 100; setUnit(v); setUnitInput(v.toLocaleString()); }}
                  style={{
                    width:32, height:32, borderRadius:8,
                    border:"1.5px solid rgba(255,255,255,.4)",
                    background:"rgba(255,255,255,.15)",
                    color:"#fff", fontWeight:700, fontSize:18, lineHeight:1,
                    cursor:"pointer", fontFamily:"inherit",
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}>＋</button>
              </div>
            </div>
          </div>

          {/* 買い目一覧：まとめて1枚カード */}
          {count > 0 && (
            <TicketGroupCard
              tickets={displayTickets}
              ticket={ticket}
              unit={unit}
              isFrame={isFrame}
              mode={mode}
              sel={sel}
              nagashiAxis={nagashiAxis}
              nagashiAxis2={nagashiAxis2}
              is2head={is2head}
              multiOn={canMulti && multiOn}
              onSave={() => setShowSaveModal(true)}
            />
          )}
        </div>
      )}

      {/* ── BOTTOM NAV ── */}
      <div style={{
        position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
        width:"100%", maxWidth:480,
        background:"#F4F5F8",
        borderTop:"1px solid #e0e2e8",
        display:"flex", flexDirection:"column", zIndex:200,
        boxShadow:"0 -2px 12px #0002",
        paddingBottom:"env(safe-area-inset-bottom, 0px)",
      }}>
        <div style={{ display:"flex" }}>
        {[
          { id:"calc", icon:"🏇", label:"馬券点数" },
          { id:"win5", icon:"🏆", label:"WIN5点数" },
          { id:"memo", icon:"🎫", label:"保存した馬券", badge: memos.length },
        ].map(item => (
          <button key={item.id} onClick={() => setTab(item.id)} style={{
            flex:1, padding:"12px 4px 14px",
            display:"flex", flexDirection:"column", alignItems:"center", gap:4,
            background:"none", border:"none", cursor:"pointer", fontFamily:"inherit",
            position:"relative",
          }}>
            {item.badge > 0 && (
              <div style={{
                position:"absolute", top:8, right:"calc(50% - 16px)",
                background:"#c00", color:"#fff",
                borderRadius:"50%", width:16, height:16,
                fontSize:10, fontWeight:600,
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>{item.badge}</div>
            )}
            <span style={{ fontSize:20 }}>{item.icon}</span>
            <span style={{
              fontSize:10, fontWeight: tab===item.id ? 800 : 500,
              color: tab===item.id ? "#4B9460" : "#999",
            }}>{item.label}</span>
            {tab===item.id && (
              <div style={{
                position:"absolute", top:0, left:"15%", right:"15%",
                height:2, background:"#4B9460", borderRadius:"0 0 2px 2px",
              }} />
            )}
          </button>
        ))}
        </div>
      </div>
    </div>
  );
}
