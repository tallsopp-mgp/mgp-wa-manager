import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "mgp-wa-v2";
function loadState() { try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch {} return null; }
function saveState(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {} }

const COST_CODES = [
  { code: "06.100", desc: "Rough Carpentry" }, { code: "06.200", desc: "Finish Carpentry / Millwork" },
  { code: "06.410", desc: "Cabinets" }, { code: "06.410R", desc: "Cabinets — Reserve" },
  { code: "06.420", desc: "Paneling / Wall Treatment" }, { code: "08.710", desc: "Door Hardware" },
  { code: "09.680", desc: "Carpet" }, { code: "09.640", desc: "Wood Flooring" },
  { code: "09.300", desc: "Tile" }, { code: "09.900", desc: "Painting & Finishing" },
  { code: "10.570", desc: "Closet Specialties" }, { code: "10.570R", desc: "Closets — Reserve" },
  { code: "11.450", desc: "Residential Appliances" }, { code: "12.350", desc: "Furniture" },
  { code: "16.100", desc: "Electrical Rough-In" }, { code: "16.500", desc: "Lighting Fixtures" },
  { code: "16.700", desc: "AV / Low Voltage" }, { code: "15.100", desc: "Plumbing" },
  { code: "15.700", desc: "HVAC" }, { code: "02.200", desc: "Demolition" },
  { code: "03.300", desc: "Concrete" }, { code: "04.200", desc: "Masonry" },
  { code: "MG.CONT", desc: "MG Contingency" }, { code: "MG.GC", desc: "General Conditions" }, { code: "MG.FEE", desc: "MG Fee" },
];

const TRADE_SCOPE = {
  "Cabinets & Millwork": ["Kitchen Cabinets","Kitchen Island","Pantry Cabinets","Mudroom Cabinets","Laundry Cabinets","Powder 1 Vanity","Powder 2 Vanity / Base","Powder 2 Wall Cabinets","Bath 1 Vanity","Bath 2 Vanity","Bath 3 Vanity","Bath 4 Vanity","Bath 5 Vanity","Master Bath Vanity","Master Closet","Master Bedroom Built-Ins","Bed 1 Closet","Bed 2 Closet","Bed 3 Closet","Bed 4 Closet","Bed 5 Closet / Bunk Beds","Library / Office Cabinets","Pub / Bar Cabinets","Guitar Room Cabinets","Linen Cabinets","Garage Cabinets","Wall Paneling","Floating Shelves","Cabinet Finishing / Lacquer","Shop Drawings","Delivery / Offloading","Hardware Installation","Reserve — Design Evolution (Cabinets)","Reserve — Design Evolution (Closets)"],
  "AV / Low Voltage": ["Video Distribution / Displays","Audio / Speakers / Amplifiers","Control System (Hardware + Programming)","Networking Infrastructure","Structured Cabling / Rough-In","Rack / Equipment Room","Streaming / Media Sources","Shades / Lighting Control Integration","Intercom / Video Doorbell","Outdoor AV","Programming & Commissioning","Training & Documentation","Warranty / Support"],
  Security: ["IP Cameras (Indoor)","IP Cameras (Outdoor / PTZ)","NVR / Cloud Recording","Cloud Licensing / Recurring Fees","Alarm Panel","Motion Sensors","Door & Window Contacts","Access Control","Video Intercom","Monitoring","UPS / Backup Power","Installation & Commissioning"],
  Electrical: ["Panel Upgrade / Service","Branch Circuit Rough-In","Outlet / Fixture Trim","EV Charging","Generator / Transfer Switch","Exterior Lighting Circuit","Low-Voltage Conduit","Permit & Inspection"],
  Plumbing: ["Supply Rough-In","Drain / Waste / Vent","Fixture Trim","Water Heater / Recirculation","Gas Lines","Exterior / Irrigation Tie-In","Permit & Inspection"],
  HVAC: ["Equipment Supply","Ductwork / Distribution","Controls / Thermostat","Fresh Air / ERV","Balancing","Permit & Inspection"],
  Flooring: ["Demo / Prep","Subfloor","Material Supply","Installation","Transitions"],
  Painting: ["Interior Paint","Exterior Paint","Specialty Finishes","Prep / Prime"],
};
const ALL_TRADES = Object.keys(TRADE_SCOPE);
const WA_STATUSES = ["Draft","Pending Approval","Executed","On Hold","Closed"];

const SEED = {
  waCounter: 2,
  projects: [{
    id: "proj-1", name: "3299 Padaro Lane", address: "3299 Padaro Lane, Carpinteria, CA",
    createdAt: "2026-05-12", files: [], folderName: null,
    budget: [
      { id: "b1", code: "06.410", desc: "Cabinets", amount: 635218, reserve: 30000 },
      { id: "b2", code: "10.570", desc: "Closets", amount: 221195, reserve: 20000 },
    ],
    trades: {
      "Cabinets & Millwork": {
        bids: [
          { id: "bid-fl", vendor: "Fineline", bidDate: "2/18/26", amount: 853831, notes: "Rift White Oak throughout. Finishing by others. Includes delivery $20,606.", scopeFlags: ["Finishing quoted separately ($245,493) — must add for true comparison","Includes Guitar Room which Northstar excluded"], raw: "", files: [] },
          { id: "bid-ns", vendor: "Northstar", bidDate: "2/27/26", amount: 1499687, notes: "White Oak (brushed). Finishing included. Budgetary pricing only.", scopeFlags: ["Budgetary pricing only — not a firm bid","Several rooms NIC","Finishing included — $280,016"], raw: "", files: [] },
          { id: "bid-mh", vendor: "Manor House", bidDate: "4/15/26", amount: 485486, notes: "Rift Oak. Cabinet fabrication only — no finishing, limited closet scope.", scopeFlags: ["No finishing included","Closet scope significantly reduced","Hardware install allowances TBD"], raw: "", files: [] },
        ],
        lflLines: [
          { id: "l1", category: "Kitchen Cabinets", costCode: "06.410", values: { Fineline: 72004, Northstar: 172870, "Manor House": 123335 }, notes: "" },
          { id: "l2", category: "Mudroom Cabinets", costCode: "06.410", values: { Fineline: 58801, Northstar: 131126, "Manor House": 72888 }, notes: "" },
          { id: "l3", category: "Laundry Cabinets", costCode: "06.410", values: { Fineline: 60281, Northstar: 96600, "Manor House": 62072 }, notes: "" },
          { id: "l4", category: "Master Closet", costCode: "10.570", values: { Fineline: 62659, Northstar: 106131, "Manor House": 99554 }, notes: "MH = allowance only" },
          { id: "l5", category: "Cabinet Finishing / Lacquer", costCode: "09.900", values: { Fineline: 245493, Northstar: "incl.", "Manor House": null }, notes: "Northstar finishing included in base. MH: excluded." },
        ],
      },
    },
    tbas: [{ id: "tba-1", name: "TBA_Cabinets_Millwork_v1", trade: "Cabinets & Millwork", status: "In Review", createdAt: "2026-06-05", notes: "Fineline recommended — competitive after adding finishing." }],
    was: [{
      id: "wa-1", waNumber: "WA-001", trade: "Cabinets & Millwork", vendor: "Fineline", tbaRef: "tba-1",
      contractedAmount: 853831, reserveAmount: 50000, issueDate: "2026-06-10", status: "Draft",
      projectName: "3299 Padaro Lane",
      scopeSummary: "Rift White Oak cabinets, closets, and millwork throughout. Finishing by others (see separate WA). Includes delivery and offloading.",
      inclusions: "All rooms per Fineline proposal dated 2/18/26. Shop drawings included. Hardware installation included.",
      exclusions: "Cabinet finishing / lacquer (separate WA). Garage cabinets (TBD). Any scope added after shop drawing approval.",
      paymentTerms: "30% deposit upon WA execution. Progress draws per schedule. 10% retention held until punch list completion.",
      notes: "",
      costCodes: [{ code: "06.410", desc: "Cabinets", amount: 635218 }, { code: "10.570", desc: "Closets", amount: 218613 }],
      files: [],
    }],
    comms: [],
  }],
};

function uid() { return "id-" + Math.random().toString(36).slice(2, 9); }
function today() { return new Date().toISOString().slice(0, 10); }
function fmt(n) {
  if (n === null || n === undefined || n === "") return "—";
  if (typeof n === "string") return n;
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0 });
}
function nextWANum(counter) { return `WA-${String(counter).padStart(3, "0")}`; }

function computeGaps(trade, bids, lflLines) {
  const expected = TRADE_SCOPE[trade] || [];
  const covered = new Set(lflLines.map(l => l.category));
  const vendors = bids.map(b => b.vendor);
  const gaps = [];
  expected.forEach(cat => { if (!covered.has(cat)) gaps.push({ severity: "warn", message: `"${cat}" expected but not in LFL grid.` }); });
  lflLines.forEach(line => { vendors.forEach(v => { if (line.values?.[v] === null || line.values?.[v] === undefined) gaps.push({ severity: "info", vendor: v, message: `${v} has no value for "${line.category}".` }); }); });
  bids.forEach(b => { (b.scopeFlags || []).forEach(f => gaps.push({ severity: "critical", vendor: b.vendor, message: f })); });
  return gaps;
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const S = {
  app: { fontFamily: "'Arial', sans-serif", fontSize: 14, color: "#000", background: "#f2f2f2", minHeight: "100vh" },
  header: { background: "#000", color: "#fff", padding: "0 28px", height: 52, display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 200 },
  body: { maxWidth: 1060, margin: "0 auto", padding: "28px 20px" },
  card: { background: "#fff", border: "1px solid #ddd", borderRadius: 5, marginBottom: 10 },
  sectionCard: { background: "#fff", border: "1px solid #ddd", borderRadius: 5, marginBottom: 16, overflow: "hidden" },
  sectionHead: { background: "#fafafa", borderBottom: "1px solid #eee", padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  label: { display: "block", fontSize: 11, fontWeight: 700, color: "#777", marginBottom: 4, letterSpacing: "0.06em", textTransform: "uppercase" },
  input: { width: "100%", border: "1px solid #ccc", borderRadius: 4, padding: "8px 10px", fontSize: 13, fontFamily: "inherit", outline: "none", boxSizing: "border-box" },
  textarea: { width: "100%", border: "1px solid #ccc", borderRadius: 4, padding: "10px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", boxSizing: "border-box", resize: "vertical", minHeight: 100, lineHeight: 1.6 },
  frow: { marginBottom: 14 },
  btn: { background: "#000", color: "#fff", border: "none", borderRadius: 4, padding: "8px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600 },
  btn2: { background: "#fff", color: "#000", border: "1px solid #ccc", borderRadius: 4, padding: "7px 14px", cursor: "pointer", fontSize: 13 },
  btnGreen: { background: "#1a5c2a", color: "#fff", border: "none", borderRadius: 4, padding: "8px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600 },
  ghost: { background: "transparent", border: "none", cursor: "pointer", color: "#666", fontSize: 13, padding: "4px 6px" },
  add: { background: "transparent", border: "1px dashed #ccc", borderRadius: 4, padding: "6px 12px", cursor: "pointer", fontSize: 12, color: "#777" },
  danger: { background: "transparent", border: "none", cursor: "pointer", color: "#c00", fontSize: 12, padding: "2px 4px" },
  back: { background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 13, padding: "0 0 16px", display: "block" },
  empty: { color: "#bbb", fontStyle: "italic", fontSize: 13, padding: "8px 0" },
  twrap: { overflowX: "auto", borderRadius: 4, border: "1px solid #ddd" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { background: "#000", color: "#fff", padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", whiteSpace: "nowrap" },
  thr: { background: "#000", color: "#fff", padding: "9px 12px", textAlign: "right", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", whiteSpace: "nowrap" },
  td: { padding: "9px 12px", borderBottom: "1px solid #eee", verticalAlign: "top" },
  tdr: { padding: "9px 12px", borderBottom: "1px solid #eee", verticalAlign: "top", textAlign: "right", fontVariantNumeric: "tabular-nums" },
  tda: { padding: "9px 12px", borderBottom: "1px solid #eee", background: "#f7f7f7", verticalAlign: "top" },
  tdra: { padding: "9px 12px", borderBottom: "1px solid #eee", background: "#f7f7f7", verticalAlign: "top", textAlign: "right", fontVariantNumeric: "tabular-nums" },
  ttl: { fontSize: 15, fontWeight: 700, margin: "0 0 12px" },
  divider: { border: "none", borderTop: "1px solid #e8e8e8", margin: "24px 0" },
  sub: { fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "#999", textTransform: "uppercase", marginBottom: 0 },
  modal: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" },
  mbox: { background: "#fff", borderRadius: 6, padding: 28, width: 620, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 12px 48px rgba(0,0,0,0.2)" },
  badge: (s) => ({
    display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
    padding: "2px 8px", borderRadius: 3, border: "1px solid #ddd",
    background: { Draft:"#eee","In Review":"#fff3cd",Approved:"#d4edda",Archived:"#eee","Pending Approval":"#fff3cd",Executed:"#d4edda","On Hold":"#f0e6ff",Closed:"#f0f0f0" }[s]||"#eee",
    color: { Draft:"#555","In Review":"#7a5c00",Approved:"#1a5c2a",Archived:"#888","Pending Approval":"#7a5c00",Executed:"#1a5c2a","On Hold":"#5c3890",Closed:"#888" }[s]||"#555",
  }),
  gapC: { background: "#fff0f0", borderLeft: "3px solid #c00", padding: "7px 10px", borderRadius: "0 3px 3px 0", marginBottom: 6, fontSize: 12 },
  gapW: { background: "#fffbe6", borderLeft: "3px solid #c9920a", padding: "7px 10px", borderRadius: "0 3px 3px 0", marginBottom: 6, fontSize: 12 },
  gapI: { background: "#f0f4ff", borderLeft: "3px solid #3355cc", padding: "7px 10px", borderRadius: "0 3px 3px 0", marginBottom: 6, fontSize: 12 },
  dz: { border: "2px dashed #ccc", borderRadius: 5, padding: "16px", textAlign: "center", color: "#aaa", fontSize: 13, cursor: "pointer", background: "#fafafa" },
  chip: { display: "inline-flex", alignItems: "center", gap: 6, background: "#f0f0f0", border: "1px solid #ddd", borderRadius: 4, padding: "4px 8px", fontSize: 12, marginRight: 6, marginBottom: 6 },
  // AI button bar
  aiBar: { display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" },
  aiBtn: { background: "#f5f5f5", border: "1px solid #e0e0e0", borderRadius: 3, padding: "4px 10px", fontSize: 11, cursor: "not-allowed", color: "#bbb", fontWeight: 600, letterSpacing: "0.04em", display: "flex", alignItems: "center", gap: 5 },
};

// ─── SHARED ───────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.mbox} onClick={e => e.stopPropagation()}>
        <div style={{ ...S.row, marginBottom: 20 }}>
          <span style={{ fontWeight: 700, fontSize: 16 }}>{title}</span>
          <button style={S.ghost} onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function DropZone({ files, onAdd, onRemove }) {
  const [drag, setDrag] = useState(false);
  const ref = useRef();
  function handle(list) {
    Array.from(list).forEach(f => { const r = new FileReader(); r.onload = () => onAdd({ id: uid(), name: f.name, size: f.size }); r.readAsDataURL(f); });
  }
  return (
    <div>
      <div style={drag ? { ...S.dz, borderColor: "#555", color: "#555" } : S.dz}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
        onClick={() => ref.current?.click()}>
        Drop files here or click to upload
        <div style={{ fontSize: 11, color: "#bbb", marginTop: 3 }}>PDFs, images, drawings, specs</div>
      </div>
      <input ref={ref} type="file" multiple style={{ display: "none" }} onChange={e => handle(e.target.files)} />
      {(files || []).map(f => (
        <span key={f.id} style={S.chip}>📄 {f.name}
          <button style={{ ...S.ghost, fontSize: 11, padding: 0, color: "#aaa" }} onClick={() => onRemove(f.id)}>✕</button>
        </span>
      ))}
    </div>
  );
}

// AI placeholder toolbar — shows buttons, disabled until API key is configured
function AIBar({ label }) {
  return (
    <div style={S.aiBar}>
      <span style={{ fontSize: 10, color: "#ccc", letterSpacing: "0.06em", textTransform: "uppercase", alignSelf: "center", marginRight: 2 }}>AI</span>
      {["Concise", "Elaborate", "Formalize", "Bullet Points", "Rewrite"].map(action => (
        <button key={action} style={S.aiBtn} title="Configure Claude API key in Settings to enable" disabled>
          ✦ {action}
        </button>
      ))}
      <span style={{ fontSize: 10, color: "#ddd", alignSelf: "center", marginLeft: 4 }}>— enable in Settings</span>
    </div>
  );
}

// Section card used throughout the WA editor
// templateRef = where this field maps in the MG Partners WA template
function SectionCard({ label, hint, templateRef, children, action }) {
  return (
    <div style={S.sectionCard}>
      <div style={S.sectionHead}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={S.sub}>{label}</div>
            {templateRef && (
              <span style={{ fontSize: 10, color: "#aaa", background: "#f5f5f5", border: "1px solid #e8e8e8", borderRadius: 3, padding: "1px 7px", fontFamily: "monospace", letterSpacing: 0 }}>
                → WA Template: {templateRef}
              </span>
            )}
          </div>
          {hint && <div style={{ fontSize: 11, color: "#bbb", marginTop: 3 }}>{hint}</div>}
        </div>
        {action}
      </div>
      <div style={{ padding: "14px 16px" }}>{children}</div>
    </div>
  );
}

// ─── BUDGET PANEL ─────────────────────────────────────────────────────────────

function BudgetPanel({ project, onUpdate }) {
  const budget = project.budget || [];
  const [editing, setEditing] = useState(false);
  const [rows, setRows] = useState(budget);
  function save() { onUpdate(rows); setEditing(false); }
  const total = budget.reduce((s, b) => s + (b.amount || 0) + (b.reserve || 0), 0);
  return (
    <div style={{ ...S.card, padding: 16, marginBottom: 20 }}>
      <div style={{ ...S.row, marginBottom: 12 }}>
        <div style={S.sub}>PROJECT BUDGET</div>
        <div style={{ display: "flex", gap: 8 }}>
          {editing ? (
            <><button style={S.btn} onClick={save}>Save</button><button style={S.btn2} onClick={() => { setRows(budget); setEditing(false); }}>Cancel</button><button style={S.add} onClick={() => setRows(r => [...r, { id: uid(), code: "", desc: "", amount: 0, reserve: 0 }])}>+ Line</button></>
          ) : <button style={S.btn2} onClick={() => { setRows(budget); setEditing(true); }}>Edit Budget</button>}
        </div>
      </div>
      {budget.length === 0 && !editing ? <div style={S.empty}>No budget lines added yet.</div> : (
        <div style={S.twrap}>
          <table style={S.table}>
            <thead><tr><th style={S.th}>COST CODE</th><th style={S.th}>DESCRIPTION</th><th style={S.thr}>BUDGET</th><th style={S.thr}>RESERVE</th><th style={S.thr}>TOTAL LINE</th>{editing && <th style={S.th}></th>}</tr></thead>
            <tbody>
              {(editing ? rows : budget).map((b, i) => {
                const alt = i % 2 !== 0;
                const td = alt ? S.tda : S.td; const tdr = alt ? S.tdra : S.tdr;
                return editing ? (
                  <tr key={b.id}>
                    <td style={S.td}><select style={{ ...S.input, fontSize: 12 }} value={b.code} onChange={e => setRows(rs => rs.map(r => r.id === b.id ? { ...r, code: e.target.value } : r))}><option value="">Select…</option>{COST_CODES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.desc}</option>)}</select></td>
                    <td style={S.td}><input style={{ ...S.input, fontSize: 12 }} value={b.desc} onChange={e => setRows(rs => rs.map(r => r.id === b.id ? { ...r, desc: e.target.value } : r))} /></td>
                    <td style={S.tdr}><input style={{ ...S.input, fontSize: 12, textAlign: "right" }} type="number" value={b.amount} onChange={e => setRows(rs => rs.map(r => r.id === b.id ? { ...r, amount: parseFloat(e.target.value) || 0 } : r))} /></td>
                    <td style={S.tdr}><input style={{ ...S.input, fontSize: 12, textAlign: "right" }} type="number" value={b.reserve || 0} onChange={e => setRows(rs => rs.map(r => r.id === b.id ? { ...r, reserve: parseFloat(e.target.value) || 0 } : r))} /></td>
                    <td style={S.tdr}>{fmt((b.amount || 0) + (b.reserve || 0))}</td>
                    <td style={S.td}><button style={S.danger} onClick={() => setRows(rs => rs.filter(r => r.id !== b.id))}>✕</button></td>
                  </tr>
                ) : (
                  <tr key={b.id}><td style={td}><span style={{ fontFamily: "monospace", fontSize: 12 }}>{b.code}</span></td><td style={td}>{b.desc || COST_CODES.find(c => c.code === b.code)?.desc || "—"}</td><td style={tdr}>{fmt(b.amount)}</td><td style={{ ...tdr, color: "#888" }}>{b.reserve ? fmt(b.reserve) : "—"}</td><td style={{ ...tdr, fontWeight: 600 }}>{fmt((b.amount || 0) + (b.reserve || 0))}</td></tr>
                );
              })}
              {!editing && <tr><td colSpan={2} style={{ ...S.td, background: "#000", color: "#fff", fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>TOTAL APPROVED BUDGET</td><td style={{ ...S.tdr, background: "#000" }}></td><td style={{ ...S.tdr, background: "#000" }}></td><td style={{ ...S.tdr, background: "#000", color: "#fff", fontWeight: 700 }}>{fmt(total)}</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── LFL TABLE ────────────────────────────────────────────────────────────────

function LFLTable({ trade, bids, lflLines, budget, onAddLine, onEditLine, onDeleteLine }) {
  const vendors = bids.map(b => b.vendor);
  const gaps = computeGaps(trade, bids, lflLines);
  const codedLines = lflLines.reduce((acc, l) => { const k = l.costCode || "—"; if (!acc[k]) acc[k] = []; acc[k].push(l); return acc; }, {});
  const vendorTotals = {};
  vendors.forEach(v => { vendorTotals[v] = lflLines.reduce((s, l) => s + (typeof l.values?.[v] === "number" ? l.values[v] : 0), 0); });
  const budgetByCode = {};
  (budget || []).forEach(b => { budgetByCode[b.code] = (budgetByCode[b.code] || 0) + (b.amount || 0) + (b.reserve || 0); });
  function lineVariance(line) { const ns = vendors.map(v => line.values?.[v]).filter(v => typeof v === "number"); return ns.length < 2 ? null : Math.max(...ns) - Math.min(...ns); }

  return (
    <div>
      <div style={S.twrap}>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={{ ...S.th, width: 90 }}>COST CODE</th>
              <th style={{ ...S.th, minWidth: 180 }}>CATEGORY</th>
              {vendors.map(v => <th key={v} style={S.thr}>{v.toUpperCase()}</th>)}
              <th style={S.thr}>VARIANCE</th><th style={S.thr}>BUDGET</th>
              <th style={{ ...S.th, minWidth: 140 }}>NOTES</th><th style={{ ...S.th, width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {lflLines.length === 0 && <tr><td colSpan={vendors.length + 6} style={{ ...S.td, color: "#bbb", fontStyle: "italic" }}>No line items yet.</td></tr>}
            {Object.keys(codedLines).map(code => codedLines[code].map((line, li) => {
              const v2 = lineVariance(line);
              const nums = vendors.map(v => line.values?.[v]).filter(v => typeof v === "number");
              const maxVal = nums.length ? Math.max(...nums) : null;
              const alt = li % 2 !== 0; const td = alt ? S.tda : S.td; const tdr = alt ? S.tdra : S.tdr;
              return (
                <tr key={line.id}>
                  <td style={{ ...td, fontSize: 11, fontFamily: "monospace", color: "#555" }}>{li === 0 ? code : ""}</td>
                  <td style={{ ...td, fontWeight: 500 }}>{line.category}</td>
                  {vendors.map(v => { const val = line.values?.[v]; const hi = typeof val === "number" && maxVal !== null && val === maxVal && v2 > 0; return <td key={v} style={{ ...tdr, color: hi ? "#c00" : undefined }}>{val === null || val === undefined ? <span style={{ color: "#ccc" }}>—</span> : val === "incl." ? <span style={{ color: "#888", fontStyle: "italic" }}>incl.</span> : fmt(val)}</td>; })}
                  <td style={{ ...tdr, color: v2 > 10000 ? "#c00" : "#888" }}>{v2 !== null ? fmt(v2) : <span style={{ color: "#ccc" }}>—</span>}</td>
                  <td style={{ ...tdr, color: "#888" }}>{li === 0 && budgetByCode[code] ? fmt(budgetByCode[code]) : ""}</td>
                  <td style={{ ...td, fontSize: 11, color: "#666" }}>{line.notes}</td>
                  <td style={td}><span style={{ display: "flex", gap: 2 }}><button style={S.ghost} onClick={() => onEditLine(line)}>✎</button><button style={S.danger} onClick={() => onDeleteLine(line.id)}>✕</button></span></td>
                </tr>
              );
            }))}
            {lflLines.length > 0 && <tr style={{ background: "#f0f0f0" }}><td colSpan={2} style={{ ...S.td, background: "#f0f0f0", fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>SUBTOTAL (ITEMIZED)</td>{vendors.map(v => <td key={v} style={{ ...S.tdr, background: "#f0f0f0", fontWeight: 700 }}>{fmt(vendorTotals[v])}</td>)}<td colSpan={4} style={{ background: "#f0f0f0" }}></td></tr>}
            <tr><td colSpan={2} style={{ ...S.td, background: "#000", color: "#fff", fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>TOTAL BID (AS SUBMITTED)</td>{vendors.map(v => { const bid = bids.find(b => b.vendor === v); return <td key={v} style={{ ...S.tdr, background: "#000", color: "#fff", fontWeight: 700 }}>{fmt(bid?.amount)}</td>; })}<td colSpan={4} style={{ background: "#000" }}></td></tr>
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button style={S.add} onClick={() => onAddLine(null)}>+ Add Line Item</button>
        <button style={{ ...S.add, borderColor: "#c9920a", color: "#7a5c00", borderStyle: "solid" }} onClick={() => onAddLine("checklist")}>+ Add from Scope Checklist</button>
      </div>
      <div style={{ marginTop: 16, background: "#fafafa", border: "1px solid #e8e8e8", borderRadius: 4, padding: 14 }}>
        <div style={{ ...S.sub, marginBottom: 10 }}>SCOPE GAP ANALYSIS <span style={{ fontWeight: 400, color: "#aaa", textTransform: "none", letterSpacing: 0, fontSize: 11 }}>{gaps.filter(g => g.severity === "critical").length} critical · {gaps.filter(g => g.severity === "warn").length} missing · {gaps.filter(g => g.severity === "info").length} blank values</span></div>
        {gaps.length === 0 ? <div style={{ fontSize: 12, color: "#bbb", fontStyle: "italic" }}>No gaps flagged.</div> : gaps.map((g, i) => <div key={i} style={g.severity === "critical" ? S.gapC : g.severity === "warn" ? S.gapW : S.gapI}>{g.severity === "critical" && <strong>[{g.vendor}] </strong>}{g.message}</div>)}
      </div>
    </div>
  );
}

// ─── WA DOCUMENT (print view) ─────────────────────────────────────────────────

function WADocument({ wa, project, onClose }) {
  const total = (wa.contractedAmount || 0) + (wa.reserveAmount || 0);
  return (
    <div style={S.modal} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 6, padding: 32, width: 820, maxWidth: "96vw", maxHeight: "92vh", overflowY: "auto", boxShadow: "0 12px 48px rgba(0,0,0,0.2)" }} onClick={e => e.stopPropagation()}>
        <div style={{ borderBottom: "3px solid #000", paddingBottom: 20, marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div><div style={{ fontWeight: 900, fontSize: 22, letterSpacing: "-0.02em" }}>MG PARTNERS</div><div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>Work Authorization</div></div>
            <div style={{ textAlign: "right" }}><div style={{ fontWeight: 800, fontSize: 18, fontFamily: "monospace" }}>{wa.waNumber}</div><div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>Issued: {wa.issueDate}</div><span style={S.badge(wa.status)}>{wa.status}</span></div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
          <div style={{ background: "#f8f8f8", border: "1px solid #e0e0e0", borderRadius: 4, padding: 16 }}><div style={{ ...S.sub, marginBottom: 8 }}>PROJECT</div><div style={{ fontWeight: 700, fontSize: 14 }}>{project.name}</div><div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{project.address}</div></div>
          <div style={{ background: "#f8f8f8", border: "1px solid #e0e0e0", borderRadius: 4, padding: 16 }}><div style={{ ...S.sub, marginBottom: 8 }}>VENDOR / TRADE PARTNER</div><div style={{ fontWeight: 700, fontSize: 14 }}>{wa.vendor}</div><div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{wa.trade}</div></div>
        </div>
        <div style={{ background: "#000", color: "#fff", borderRadius: 4, padding: "14px 18px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", marginBottom: 4 }}>Contracted Amount</div><div style={{ fontSize: 26, fontWeight: 800 }}>{fmt(wa.contractedAmount)}</div></div>
          {wa.reserveAmount > 0 && <div style={{ textAlign: "center" }}><div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", marginBottom: 4 }}>Reserve</div><div style={{ fontSize: 20, fontWeight: 700, color: "#aaa" }}>{fmt(wa.reserveAmount)}</div></div>}
          <div style={{ textAlign: "right" }}><div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", marginBottom: 4 }}>Total Authorization</div><div style={{ fontSize: 26, fontWeight: 800 }}>{fmt(total)}</div></div>
        </div>
        {(wa.costCodes || []).length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ ...S.sub, marginBottom: 10 }}>BUDGET LINE ALLOCATION</div>
            <div style={S.twrap}><table style={S.table}><thead><tr><th style={S.th}>COST CODE</th><th style={S.th}>DESCRIPTION</th><th style={S.thr}>AMOUNT</th></tr></thead><tbody>{wa.costCodes.map((cc, i) => <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f7f7f7" }}><td style={S.td}><span style={{ fontFamily: "monospace", fontSize: 12 }}>{cc.code}</span></td><td style={S.td}>{cc.desc || COST_CODES.find(c => c.code === cc.code)?.desc}</td><td style={S.tdr}>{fmt(cc.amount)}</td></tr>)}<tr><td colSpan={2} style={{ ...S.td, background: "#000", color: "#fff", fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>TOTAL</td><td style={{ ...S.tdr, background: "#000", color: "#fff", fontWeight: 700 }}>{fmt(wa.costCodes.reduce((s, cc) => s + (cc.amount || 0), 0))}</td></tr></tbody></table></div>
          </div>
        )}
        {wa.scopeSummary && <div style={{ marginBottom: 20 }}><div style={{ ...S.sub, marginBottom: 8 }}>SCOPE OF WORK</div><div style={{ fontSize: 13, lineHeight: 1.7, color: "#222", background: "#fafafa", border: "1px solid #eee", borderRadius: 4, padding: "12px 14px", whiteSpace: "pre-wrap" }}>{wa.scopeSummary}</div></div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          {wa.inclusions && <div><div style={{ ...S.sub, marginBottom: 6, color: "#1a5c2a" }}>INCLUSIONS</div><div style={{ fontSize: 12, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{wa.inclusions}</div></div>}
          {wa.exclusions && <div><div style={{ ...S.sub, marginBottom: 6, color: "#c00" }}>EXCLUSIONS</div><div style={{ fontSize: 12, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{wa.exclusions}</div></div>}
        </div>
        {wa.paymentTerms && <div style={{ marginBottom: 20 }}><div style={{ ...S.sub, marginBottom: 6 }}>PAYMENT TERMS</div><div style={{ fontSize: 12, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{wa.paymentTerms}</div></div>}
        {wa.notes && <div style={{ marginBottom: 20 }}><div style={{ ...S.sub, marginBottom: 6 }}>NOTES</div><div style={{ fontSize: 12, color: "#555", whiteSpace: "pre-wrap" }}>{wa.notes}</div></div>}
        <div style={{ borderTop: "2px solid #000", marginTop: 28, paddingTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
          <div><div style={{ ...S.sub, marginBottom: 12 }}>MG PARTNERS</div><div style={{ borderBottom: "1px solid #000", height: 36, marginBottom: 6 }}></div><div style={{ fontSize: 11, color: "#888" }}>Authorized Signature / Date</div></div>
          <div><div style={{ ...S.sub, marginBottom: 12 }}>{wa.vendor?.toUpperCase()}</div><div style={{ borderBottom: "1px solid #000", height: 36, marginBottom: 6 }}></div><div style={{ fontSize: 11, color: "#888" }}>Authorized Signature / Date</div></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
          <button style={S.btn2} onClick={onClose}>Close</button>
          <button style={S.btn} onClick={() => window.print()}>Print / Export PDF</button>
        </div>
      </div>
    </div>
  );
}

// ─── WA EDITOR (full page, section cards) ────────────────────────────────────

function WAEditor({ pid, waId, projects, onSave, onBack, state }) {
  const project = projects.find(p => p.id === pid);
  const existing = waId ? (project?.was || []).find(w => w.id === waId) : null;
  const isNew = !existing;

  const allTrades = Object.keys(project?.trades || {});

  const [trade, setTrade] = useState(existing?.trade || "");
  const [vendor, setVendor] = useState(existing?.vendor || "");
  const [tbaRef, setTbaRef] = useState(existing?.tbaRef || "");
  const [contractedAmount, setContractedAmount] = useState(existing?.contractedAmount || "");
  const [reserveAmount, setReserveAmount] = useState(existing?.reserveAmount || "");
  const [issueDate, setIssueDate] = useState(existing?.issueDate || today());
  const [status, setStatus] = useState(existing?.status || "Draft");
  const [scopeSummary, setScopeSummary] = useState(existing?.scopeSummary || "");
  const [inclusions, setInclusions] = useState(existing?.inclusions || "");
  const [exclusions, setExclusions] = useState(existing?.exclusions || "");
  const [paymentTerms, setPaymentTerms] = useState(existing?.paymentTerms || "30% deposit upon WA execution. Progress draws per schedule. 10% retention held until punch list completion.");
  const [notes, setNotes] = useState(existing?.notes || "");
  const [costCodes, setCostCodes] = useState(existing?.costCodes || []);
  const [files, setFiles] = useState(existing?.files || []);
  const [showDoc, setShowDoc] = useState(false);

  // Template sections: Schedule Review & Comments
  const [scheduleReview, setScheduleReview] = useState(existing?.scheduleReview || "");

  // Template sections: Other Notes (zero-balance calc)
  const [otherNotes, setOtherNotes] = useState(existing?.otherNotes || "");

  // Template sections: Deadline
  const [deadlineDate, setDeadlineDate] = useState(existing?.deadlineDate || "ASAP");
  const [deadlineReasons, setDeadlineReasons] = useState(existing?.deadlineReasons || []);
  const [deadlineOther, setDeadlineOther] = useState(existing?.deadlineOther || "");

  // Template sections: Cost Analysis
  const [budgetSource, setBudgetSource] = useState(existing?.budgetSource || "");
  const [budgetEstablished, setBudgetEstablished] = useState(existing?.budgetEstablished || "");
  const [priorWARef, setPriorWARef] = useState(existing?.priorWARef || "");
  const [priorWAAmount, setPriorWAAmount] = useState(existing?.priorWAAmount || "");
  const [changeImpact, setChangeImpact] = useState(existing?.changeImpact || "");

  // Template sections: Allocation to WA Log
  const [allocDiscretionary, setAllocDiscretionary] = useState(existing?.allocDiscretionary || []);
  const [allocNonDisc, setAllocNonDisc] = useState(existing?.allocNonDisc || []);
  const [allocBuyout, setAllocBuyout] = useState(existing?.allocBuyout || "");
  const [allocSOV, setAllocSOV] = useState(existing?.allocSOV || "");
  const [allocReserves, setAllocReserves] = useState(existing?.allocReserves || "");
  const [allocBudget, setAllocBudget] = useState(existing?.allocBudget || "");

  // Auto-generate zero-balance notes from cost codes + project budget
  function generateZeroBalanceNotes() {
    const projectBudget = project?.budget || [];
    const lines = costCodes.map(cc => {
      const budgetLine = projectBudget.find(b => b.code === cc.code);
      const budgetAmt = budgetLine ? (budgetLine.amount || 0) + (budgetLine.reserve || 0) : 0;
      const committed = cc.amount || 0;
      const remaining = budgetAmt - committed;
      const codeDesc = cc.desc || COST_CODES.find(c => c.code === cc.code)?.desc || cc.code;
      if (budgetAmt > 0) {
        return `${cc.code} ${codeDesc} ($${committed.toLocaleString()} committed). ${cc.code} ($${budgetAmt.toLocaleString()} - $${committed.toLocaleString()} = $${remaining.toLocaleString()}).`;
      }
      return `${cc.code} ${codeDesc} ($${committed.toLocaleString()} committed).`;
    });
    const result = `After this WA there will be remaining in the following lines:\n${lines.join("\n")}`;
    setOtherNotes(result);
  }

  function toggleDeadlineReason(reason) {
    setDeadlineReasons(prev => prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]);
  }

  const tradeBids = project?.trades?.[trade]?.bids || [];
  const selectedBid = tradeBids.find(b => b.vendor === vendor);

  function handleTradeChange(t) {
    setTrade(t);
    const bids = project?.trades?.[t]?.bids || [];
    if (bids.length === 1) setVendor(bids[0].vendor);
  }
  function handleVendorChange(v) {
    setVendor(v);
    if (!contractedAmount) {
      const bid = tradeBids.find(b => b.vendor === v);
      if (bid) setContractedAmount(bid.amount);
    }
  }

  const waObj = {
    id: existing?.id || uid(),
    waNumber: existing?.waNumber || nextWANum(state.waCounter),
    trade, vendor, tbaRef,
    contractedAmount: parseFloat(contractedAmount) || 0,
    reserveAmount: parseFloat(reserveAmount) || 0,
    issueDate, status, scopeSummary, inclusions, exclusions, paymentTerms, notes, costCodes, files,
    scheduleReview, otherNotes,
    deadlineDate, deadlineReasons, deadlineOther,
    budgetSource, budgetEstablished: parseFloat(budgetEstablished) || 0,
    priorWARef, priorWAAmount: parseFloat(priorWAAmount) || 0,
    changeImpact: parseFloat(changeImpact) || 0,
    allocDiscretionary, allocNonDisc, allocBuyout: parseFloat(allocBuyout) || 0,
    allocSOV, allocReserves, allocBudget,
  };

  const allocTotal = costCodes.reduce((s, cc) => s + (cc.amount || 0), 0);
  const contractAmt = parseFloat(contractedAmount) || 0;
  const allocDiff = contractAmt > 0 ? contractAmt - allocTotal : null;

  return (
    <div>
      {showDoc && <WADocument wa={waObj} project={project} onClose={() => setShowDoc(false)} />}

      <button style={S.back} onClick={onBack}>← Work Authorizations</button>

      {/* Page header */}
      <div style={{ ...S.row, marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{isNew ? "New Work Authorization" : waObj.waNumber}</h2>
            {!isNew && <span style={S.badge(status)}>{status}</span>}
          </div>
          <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>{project.name} · {project.address}</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {!isNew && <button style={S.btn2} onClick={() => setShowDoc(true)}>View WA Document</button>}
          <button style={S.btnGreen} onClick={() => onSave(waObj, isNew)}>
            {isNew ? "Create WA" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* 1. Vendor & Contract */}
      <SectionCard label="Vendor & Contract" templateRef="Header — WA No. / Date / Trade" hint="Select the trade and the vendor chosen from the TBA analysis">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div style={S.frow}>
            <label style={S.label}>Trade / Division</label>
            <select style={S.input} value={trade} onChange={e => handleTradeChange(e.target.value)}>
              <option value="">Select…</option>
              {allTrades.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={S.frow}>
            <label style={S.label}>Selected Vendor</label>
            <select style={S.input} value={vendor} onChange={e => handleVendorChange(e.target.value)}>
              <option value="">Select…</option>
              {(trade ? tradeBids : []).map(b => <option key={b.id}>{b.vendor}</option>)}
            </select>
          </div>
          <div style={S.frow}>
            <label style={S.label}>TBA Reference</label>
            <select style={S.input} value={tbaRef} onChange={e => setTbaRef(e.target.value)}>
              <option value="">None</option>
              {(project?.tbas || []).filter(t => !trade || t.trade === trade).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
        </div>
        {selectedBid && (
          <div style={{ background: "#f0f4ff", border: "1px solid #c0d0ff", borderRadius: 4, padding: "10px 14px", marginBottom: 14, fontSize: 12 }}>
            <strong>{selectedBid.vendor}</strong> submitted <strong>{fmt(selectedBid.amount)}</strong> dated {selectedBid.bidDate}
            {(selectedBid.scopeFlags || []).length > 0 && <span style={{ color: "#c00", marginLeft: 8 }}>⚠ {selectedBid.scopeFlags.length} scope flag{selectedBid.scopeFlags.length !== 1 ? "s" : ""} from TBA</span>}
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
          <div style={S.frow}>
            <label style={S.label}>Contracted Amount ($)</label>
            <input style={S.input} type="number" value={contractedAmount} onChange={e => setContractedAmount(e.target.value)} />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Reserve / Contingency ($)</label>
            <input style={S.input} type="number" value={reserveAmount} onChange={e => setReserveAmount(e.target.value)} placeholder="0" />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Issue Date</label>
            <input style={S.input} type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Status</label>
            <select style={S.input} value={status} onChange={e => setStatus(e.target.value)}>
              {WA_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </SectionCard>

      {/* 2. Budget Line Allocation */}
      <SectionCard
        label="Budget Line Allocation"
        templateRef="Cost Summary — Trade / Cost Code / Estimated Cost"
        hint="Allocate the contract amount across MG cost codes"
        action={<button style={S.add} onClick={() => setCostCodes(cc => [...cc, { code: "", desc: "", amount: 0 }])}>+ Add Line</button>}
      >
        {costCodes.length === 0 ? <div style={S.empty}>No cost code lines added yet.</div> : (
          <div style={S.twrap}>
            <table style={S.table}>
              <thead><tr><th style={S.th}>COST CODE</th><th style={S.thr}>AMOUNT</th><th style={S.th}></th></tr></thead>
              <tbody>
                {costCodes.map((cc, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f7f7f7" }}>
                    <td style={S.td}>
                      <select style={{ ...S.input, fontSize: 12 }} value={cc.code} onChange={e => setCostCodes(prev => prev.map((c, j) => j === i ? { ...c, code: e.target.value } : c))}>
                        <option value="">Select code…</option>
                        {COST_CODES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.desc}</option>)}
                      </select>
                    </td>
                    <td style={S.tdr}>
                      <input style={{ ...S.input, textAlign: "right", fontSize: 12 }} type="number" value={cc.amount || ""} onChange={e => setCostCodes(prev => prev.map((c, j) => j === i ? { ...c, amount: parseFloat(e.target.value) || 0 } : c))} />
                    </td>
                    <td style={S.td}><button style={S.danger} onClick={() => setCostCodes(prev => prev.filter((_, j) => j !== i))}>✕</button></td>
                  </tr>
                ))}
                <tr>
                  <td style={{ ...S.td, background: "#f0f0f0", fontWeight: 700, fontSize: 11, textTransform: "uppercase" }}>ALLOCATED TOTAL</td>
                  <td style={{ ...S.tdr, background: "#f0f0f0", fontWeight: 700 }}>{fmt(allocTotal)}</td>
                  <td style={{ background: "#f0f0f0" }}></td>
                </tr>
                {allocDiff !== null && (
                  <tr>
                    <td style={{ ...S.td, background: Math.abs(allocDiff) < 1 ? "#d4edda" : "#fff0f0", fontSize: 11, textTransform: "uppercase", fontWeight: 700 }}>
                      {Math.abs(allocDiff) < 1 ? "✓ Fully Allocated" : allocDiff > 0 ? "Unallocated" : "Over-Allocated"}
                    </td>
                    <td style={{ ...S.tdr, background: Math.abs(allocDiff) < 1 ? "#d4edda" : "#fff0f0", fontWeight: 700, color: Math.abs(allocDiff) < 1 ? "#1a5c2a" : "#c00" }}>
                      {Math.abs(allocDiff) < 1 ? "—" : fmt(Math.abs(allocDiff))}
                    </td>
                    <td style={{ background: Math.abs(allocDiff) < 1 ? "#d4edda" : "#fff0f0" }}></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* 3. Scope of Work */}
      <SectionCard label="Scope of Work" templateRef="Description of the Work" hint="Full description of what is covered by this WA — paste from TBA or summarise from the accepted bid">
        <textarea style={{ ...S.textarea, minHeight: 120 }} value={scopeSummary} onChange={e => setScopeSummary(e.target.value)} placeholder="Describe the full scope of work covered by this WA…" />
        <AIBar label="scope" />
      </SectionCard>

      {/* 4. Inclusions */}
      <SectionCard label="Inclusions" templateRef="Description of the Work — Inclusions" hint="What is specifically included in this WA">
        <textarea style={{ ...S.textarea, minHeight: 90 }} value={inclusions} onChange={e => setInclusions(e.target.value)} placeholder="e.g. All rooms per proposal dated X. Shop drawings. Hardware installation." />
        <AIBar label="inclusions" />
      </SectionCard>

      {/* 5. Exclusions */}
      <SectionCard label="Exclusions" templateRef="Description of the Work — Exclusions" hint="What is explicitly excluded — gaps or items to be handled under a separate WA">
        <textarea style={{ ...S.textarea, minHeight: 90 }} value={exclusions} onChange={e => setExclusions(e.target.value)} placeholder="e.g. Cabinet finishing (separate WA). Any scope added after shop drawing approval." />
        <AIBar label="exclusions" />
      </SectionCard>

      {/* 6. Schedule Review & Comments */}
      <SectionCard label="Schedule Review & Comments" templateRef="Schedule Review & Comments" hint="Impact on project schedule — note any lead times, sequencing constraints, or milestones affected">
        <textarea style={{ ...S.textarea, minHeight: 90 }} value={scheduleReview} onChange={e => setScheduleReview(e.target.value)} placeholder="e.g. No impact on critical path. Material lead time 8–10 weeks — order by [date] to meet framing milestone." />
        <AIBar label="schedule" />
      </SectionCard>

      {/* 7. Other Notes — zero-balance auto-calc */}
      <SectionCard
        label="Other Notes"
        templateRef="Other Notes"
        hint="Show remaining budget per cost code after this WA — zero-balance format required"
        action={
          <button style={S.btn2} onClick={generateZeroBalanceNotes} title="Auto-generate from cost codes and project budget">
            ↻ Auto-Generate
          </button>
        }
      >
        <textarea style={{ ...S.textarea, minHeight: 100, fontFamily: "monospace", fontSize: 12 }} value={otherNotes} onChange={e => setOtherNotes(e.target.value)} placeholder={`After this WA there will be $0.00 remaining in [code] [description] ($X committed).\n[code] ($budget - $committed = $remaining).`} />
        <div style={{ fontSize: 11, color: "#aaa", marginTop: 6 }}>
          Format: <span style={{ fontFamily: "monospace" }}>21.200 ($34,000 - $34,000 = $0.00)</span> — click Auto-Generate to populate from cost codes above
        </div>
      </SectionCard>

      {/* 8. Deadline */}
      <SectionCard label="Deadline / Response Required" templateRef="Deadline — Response Needed By" hint="When a response is required and the reason this WA is time-sensitive">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16, alignItems: "start" }}>
          <div>
            <label style={S.label}>Response Needed By</label>
            <input style={S.input} value={deadlineDate} onChange={e => setDeadlineDate(e.target.value)} placeholder="ASAP or specific date" />
          </div>
          <div>
            <label style={S.label}>Reason (check all that apply)</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {["Impact on schedule", "Availability of material or subcontractor"].map(reason => (
                <label key={reason} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                  <input type="checkbox" checked={deadlineReasons.includes(reason)} onChange={() => toggleDeadlineReason(reason)} />
                  {reason}
                </label>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                  <input type="checkbox" checked={deadlineReasons.includes("Other")} onChange={() => toggleDeadlineReason("Other")} />
                  Other:
                </label>
                <input style={{ ...S.input, flex: 1 }} value={deadlineOther} onChange={e => setDeadlineOther(e.target.value)} placeholder="Specify…" disabled={!deadlineReasons.includes("Other")} />
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 9. Cost Analysis */}
      <SectionCard label="Cost Analysis" templateRef="Cost Analysis — Established Budget / Prior WA / Change Impact" hint="Budget reference, any prior WA on this line, and the net change impact">
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, marginBottom: 14 }}>
          <div style={S.frow}>
            <label style={S.label}>Established Budget Source</label>
            <input style={S.input} value={budgetSource} onChange={e => setBudgetSource(e.target.value)} placeholder="e.g. Preliminary Budget XII dated 06/10/25" />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Established Budget ($)</label>
            <input style={S.input} type="number" value={budgetEstablished} onChange={e => setBudgetEstablished(e.target.value)} placeholder="0" />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12 }}>
          <div style={S.frow}>
            <label style={S.label}>Prior WA Reference (if any)</label>
            <input style={S.input} value={priorWARef} onChange={e => setPriorWARef(e.target.value)} placeholder="e.g. WA-003 — Electrical Rough-In" />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Prior WA Amount ($)</label>
            <input style={S.input} type="number" value={priorWAAmount} onChange={e => setPriorWAAmount(e.target.value)} placeholder="0" />
          </div>
          <div style={S.frow}>
            <label style={S.label}>"Change" Impact to Budget ($)</label>
            <input style={S.input} type="number" value={changeImpact} onChange={e => setChangeImpact(e.target.value)} placeholder="0" />
            <div style={{ fontSize: 11, color: "#aaa", marginTop: 3 }}>Positive = over budget</div>
          </div>
        </div>
      </SectionCard>

      {/* 10. Allocation to WA Log */}
      <SectionCard
        label="Allocation to WA Log"
        templateRef="Allocation to Work Authorization Log — Discretionary / Non-Discretionary / Buyout"
        hint="Classify the budget impact. Buyout should be $0 if the bid was properly researched against the original estimate."
        action={
          <div style={{ display: "flex", gap: 8 }}>
            <button style={S.add} onClick={() => setAllocDiscretionary(a => [...a, { id: uid(), desc: "", amount: 0 }])}>+ Discretionary</button>
            <button style={S.add} onClick={() => setAllocNonDisc(a => [...a, { id: uid(), desc: "", type: "Add Scope", amount: 0 }])}>+ Non-Discretionary</button>
          </div>
        }
      >
        {/* Discretionary */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ ...S.sub, color: "#3355cc", marginBottom: 8 }}>DISCRETIONARY — client-directed changes</div>
          {allocDiscretionary.length === 0
            ? <div style={S.empty}>None — add any client-directed scope changes here</div>
            : allocDiscretionary.map((row, i) => (
              <div key={row.id} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                <input style={{ ...S.input, flex: 3 }} value={row.desc} onChange={e => setAllocDiscretionary(a => a.map((r, j) => j === i ? { ...r, desc: e.target.value } : r))} placeholder="Description of change" />
                <input style={{ ...S.input, flex: 1, textAlign: "right" }} type="number" value={row.amount || ""} onChange={e => setAllocDiscretionary(a => a.map((r, j) => j === i ? { ...r, amount: parseFloat(e.target.value) || 0 } : r))} placeholder="$" />
                <button style={S.danger} onClick={() => setAllocDiscretionary(a => a.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
        </div>

        {/* Non-Discretionary */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ ...S.sub, color: "#7a5c00", marginBottom: 8 }}>NON-DISCRETIONARY — required scope or cost increases (design evolution)</div>
          {allocNonDisc.length === 0
            ? <div style={S.empty}>None — add any required scope/cost increases here</div>
            : allocNonDisc.map((row, i) => (
              <div key={row.id} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                <select style={{ ...S.input, flex: 1.2 }} value={row.type} onChange={e => setAllocNonDisc(a => a.map((r, j) => j === i ? { ...r, type: e.target.value } : r))}>
                  <option>Add Scope</option>
                  <option>Add Cost Labour</option>
                </select>
                <input style={{ ...S.input, flex: 3 }} value={row.desc} onChange={e => setAllocNonDisc(a => a.map((r, j) => j === i ? { ...r, desc: e.target.value } : r))} placeholder="e.g. Design evolution — system expanded from 10×10 to 20×20" />
                <input style={{ ...S.input, flex: 1, textAlign: "right" }} type="number" value={row.amount || ""} onChange={e => setAllocNonDisc(a => a.map((r, j) => j === i ? { ...r, amount: parseFloat(e.target.value) || 0 } : r))} placeholder="$" />
                <button style={S.danger} onClick={() => setAllocNonDisc(a => a.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
        </div>

        {/* Buyout */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, borderTop: "1px solid #eee", paddingTop: 14 }}>
          <div style={S.frow}>
            <label style={S.label}>"Buyout" Impact ($)</label>
            <input style={{ ...S.input, borderColor: parseFloat(allocBuyout) !== 0 ? "#c9920a" : undefined }} type="number" value={allocBuyout} onChange={e => setAllocBuyout(e.target.value)} placeholder="0" />
            <div style={{ fontSize: 10, color: parseFloat(allocBuyout) !== 0 ? "#c9920a" : "#bbb", marginTop: 3, fontWeight: parseFloat(allocBuyout) !== 0 ? 700 : 400 }}>
              {parseFloat(allocBuyout) !== 0 ? "⚠ Should be $0 if bid was properly researched" : "Should be $0"}
            </div>
          </div>
          <div style={S.frow}>
            <label style={S.label}>SOV Entered</label>
            <input style={S.input} value={allocSOV} onChange={e => setAllocSOV(e.target.value)} placeholder="e.g. WA-001 line 14" />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Reserves Updated</label>
            <input style={S.input} value={allocReserves} onChange={e => setAllocReserves(e.target.value)} placeholder="e.g. 21.200.01 consumed" />
          </div>
          <div style={S.frow}>
            <label style={S.label}>Budget Reference</label>
            <input style={S.input} value={allocBudget} onChange={e => setAllocBudget(e.target.value)} placeholder="e.g. Prelim Budget XII" />
          </div>
        </div>
      </SectionCard>

      {/* 11. Payment Terms */}
      <SectionCard label="Payment Terms" templateRef="Description of the Work — Payment Schedule" hint="Schedule of payments — deposit, progress draws, retention">
        <textarea style={{ ...S.textarea, minHeight: 80 }} value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} />
        <AIBar label="payment terms" />
      </SectionCard>

      {/* 12. Internal Notes */}
      <SectionCard label="Internal Notes" hint="Change order references, open items, internal notes — not transferred to the WA template">
        <textarea style={{ ...S.textarea, minHeight: 70 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional notes, open items, change order references…" />
      </SectionCard>

      {/* 13. Attachments */}
      <SectionCard label="Attachments" hint="Bid documents, drawings, specs referenced in this WA">
        <DropZone files={files} onAdd={f => setFiles(fs => [...fs, f])} onRemove={id => setFiles(fs => fs.filter(f => f.id !== id))} />
      </SectionCard>

      <div style={{ display: "flex", gap: 10, paddingBottom: 40 }}>
        <button style={S.btnGreen} onClick={() => onSave(waObj, isNew)}>{isNew ? "Create WA" : "Save Changes"}</button>
        {!isNew && <button style={S.btn2} onClick={() => setShowDoc(true)}>View WA Document</button>}
        <button style={S.btn2} onClick={onBack}>Cancel</button>
      </div>
    </div>
  );
}

// ─── WA PANEL (list inside project) ──────────────────────────────────────────

function WAPanel({ pid, project, onNew, onEdit, onView, onDelete }) {
  const was = project.was || [];
  const totalExecuted = was.filter(w => w.status === "Executed").reduce((s, w) => s + (w.contractedAmount || 0) + (w.reserveAmount || 0), 0);
  const totalPending = was.filter(w => w.status !== "Executed" && w.status !== "Closed").reduce((s, w) => s + (w.contractedAmount || 0) + (w.reserveAmount || 0), 0);
  return (
    <div>
      <div style={{ ...S.row, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <h3 style={{ ...S.ttl, margin: 0 }}>Work Authorizations</h3>
          {totalExecuted > 0 && <span style={{ fontSize: 12, color: "#1a5c2a", fontWeight: 700 }}>Executed: {fmt(totalExecuted)}</span>}
          {totalPending > 0 && <span style={{ fontSize: 12, color: "#888" }}>Pending: {fmt(totalPending)}</span>}
        </div>
        <button style={S.btn} onClick={onNew}>+ New WA</button>
      </div>
      {was.length === 0 ? (
        <div style={{ ...S.card, padding: "28px 20px", textAlign: "center" }}>
          <div style={{ color: "#bbb", fontSize: 13, marginBottom: 8 }}>No Work Authorizations yet.</div>
          <div style={{ fontSize: 12, color: "#ccc" }}>After reviewing bids in the TBA, create a WA to confirm the selected trade partner, scope, and budget commitment.</div>
        </div>
      ) : (
        was.map(wa => {
          const total = (wa.contractedAmount || 0) + (wa.reserveAmount || 0);
          return (
            <div key={wa.id} style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 5, marginBottom: 10, overflow: "hidden" }}>
              <div style={{ background: "#000", color: "#fff", padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontFamily: "monospace", fontWeight: 800, fontSize: 15 }}>{wa.waNumber}</span>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{wa.trade}</span>
                  <span style={{ fontSize: 13, color: "#aaa" }}>→ {wa.vendor}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={S.badge(wa.status)}>{wa.status}</span>
                  <span style={{ fontWeight: 700, fontSize: 15, fontVariantNumeric: "tabular-nums" }}>{fmt(total)}</span>
                </div>
              </div>
              <div style={{ padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  {wa.scopeSummary && <div style={{ fontSize: 12, color: "#555", marginBottom: 8, lineHeight: 1.6 }}>{wa.scopeSummary.slice(0, 200)}{wa.scopeSummary.length > 200 ? "…" : ""}</div>}
                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#888" }}>
                    <span>Issued: {wa.issueDate || "—"}</span>
                    {wa.contractedAmount > 0 && <span>Contract: {fmt(wa.contractedAmount)}</span>}
                    {wa.reserveAmount > 0 && <span>Reserve: {fmt(wa.reserveAmount)}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginLeft: 20, flexShrink: 0 }}>
                  <button style={S.btn} onClick={() => onEdit(wa.id)}>Edit WA</button>
                  <button style={S.btn2} onClick={() => onView(wa.id)}>View Doc</button>
                  <button style={S.danger} onClick={() => onDelete(wa.id)}>✕</button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function WAManager() {
  const [state, setState] = useState(() => loadState() || SEED);
  const [view, setView] = useState("projects");
  const [activePid, setActivePid] = useState(null);
  const [activeWAId, setActiveWAId] = useState(null);
  const [activeTab, setActiveTab] = useState("trades");
  const [modal, setModal] = useState(null);
  const [expanded, setExpanded] = useState({});

  useEffect(() => { saveState(state); }, [state]);

  const { projects } = state;
  const activeProject = projects.find(p => p.id === activePid);
  const close = () => setModal(null);

  function mutP(pid, fn) { setState(s => ({ ...s, projects: s.projects.map(p => p.id === pid ? fn(p) : p) })); }
  function mutT(pid, trade, fn) { mutP(pid, p => ({ ...p, trades: { ...p.trades, [trade]: fn(p.trades[trade] || { bids: [], lflLines: [] }) } })); }

  function saveWA(pid, waObj, isNew) {
    if (isNew) {
      setState(s => ({
        ...s,
        waCounter: (s.waCounter || 1) + 1,
        projects: s.projects.map(p => p.id === pid ? { ...p, was: [...(p.was || []), waObj] } : p),
      }));
    } else {
      mutP(pid, p => ({ ...p, was: p.was.map(w => w.id === waObj.id ? waObj : w) }));
    }
    setView("detail");
    setActiveTab("was");
    setActiveWAId(null);
  }

  // Folder linking via File System Access API
  async function linkFolder(pid) {
    try {
      const handle = await window.showDirectoryPicker({ mode: "read" });
      const entries = [];
      for await (const [name, entry] of handle.entries()) {
        if (entry.kind === "file" && !name.startsWith(".")) entries.push(name);
      }
      entries.sort();
      mutP(pid, p => ({ ...p, folderName: handle.name, folderFiles: entries }));
    } catch (e) {
      if (e.name !== "AbortError") console.error(e);
    }
  }

  // ─── MODALS ───────────────────────────────────────────────────────────────

  function NewProjectModal() {
    const [name, setName] = useState(""); const [addr, setAddr] = useState(""); const [files, setFiles] = useState([]);
    return (
      <Modal title="New Project" onClose={close}>
        <div style={S.frow}><label style={S.label}>Project Name</label><input style={S.input} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. 3299 Padaro Lane" /></div>
        <div style={S.frow}><label style={S.label}>Address</label><input style={S.input} value={addr} onChange={e => setAddr(e.target.value)} /></div>
        <div style={S.frow}><label style={S.label}>Project Documents</label><DropZone files={files} onAdd={f => setFiles(fs => [...fs, f])} onRemove={id => setFiles(fs => fs.filter(f => f.id !== id))} /></div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={S.btn} onClick={() => {
            if (!name.trim()) return;
            setState(s => ({ ...s, projects: [...s.projects, { id: uid(), name: name.trim(), address: addr.trim(), createdAt: today(), files, folderName: null, folderFiles: [], budget: [], trades: {}, tbas: [], was: [], comms: [] }] }));
            close();
          }}>Create Project</button>
          <button style={S.btn2} onClick={close}>Cancel</button>
        </div>
      </Modal>
    );
  }

  function AddTradeModal({ pid }) {
    const project = projects.find(p => p.id === pid);
    const existing = Object.keys(project?.trades || {});
    const [sel, setSel] = useState("");
    return (
      <Modal title="Add Trade / Division" onClose={close}>
        <div style={S.frow}><label style={S.label}>Trade</label><select style={S.input} value={sel} onChange={e => setSel(e.target.value)}><option value="">Select…</option>{ALL_TRADES.filter(t => !existing.includes(t)).map(t => <option key={t}>{t}</option>)}</select></div>
        {sel && <div style={{ background: "#fafafa", border: "1px solid #eee", borderRadius: 4, padding: 12, marginTop: 4 }}><div style={{ ...S.sub, marginBottom: 6 }}>SCOPE CHECKLIST ({TRADE_SCOPE[sel]?.length} categories)</div><div style={{ fontSize: 12, color: "#555", lineHeight: 1.8 }}>{TRADE_SCOPE[sel]?.map((c, i) => <div key={i}>· {c}</div>)}</div></div>}
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={S.btn} onClick={() => { if (!sel) return; mutT(pid, sel, () => ({ bids: [], lflLines: [] })); close(); }}>Add Trade</button>
          <button style={S.btn2} onClick={close}>Cancel</button>
        </div>
      </Modal>
    );
  }

  function BidModal({ pid, trade, bid }) {
    const isEdit = !!bid;
    const [vendor, setVendor] = useState(bid?.vendor || "");
    const [bidDate, setBidDate] = useState(bid?.bidDate || "");
    const [amount, setAmount] = useState(bid?.amount || "");
    const [notes, setNotes] = useState(bid?.notes || "");
    const [flags, setFlags] = useState((bid?.scopeFlags || []).join("; "));
    const [raw, setRaw] = useState(bid?.raw || "");
    const [files, setFiles] = useState(bid?.files || []);
    return (
      <Modal title={isEdit ? `Edit Bid — ${bid.vendor}` : `Add Bid — ${trade}`} onClose={close}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ ...S.frow, flex: 2 }}><label style={S.label}>Vendor</label><input style={S.input} value={vendor} onChange={e => setVendor(e.target.value)} /></div>
          <div style={{ ...S.frow, flex: 1 }}><label style={S.label}>Bid Date</label><input style={S.input} value={bidDate} onChange={e => setBidDate(e.target.value)} placeholder="e.g. 2/18/26" /></div>
        </div>
        <div style={S.frow}><label style={S.label}>Total Bid Amount ($)</label><input style={S.input} type="number" value={amount} onChange={e => setAmount(e.target.value)} /></div>
        <div style={S.frow}><label style={S.label}>Scope Summary</label><input style={S.input} value={notes} onChange={e => setNotes(e.target.value)} /></div>
        <div style={S.frow}><label style={S.label}>Scope Flags (separate with semicolons)</label><input style={S.input} value={flags} onChange={e => setFlags(e.target.value)} /><div style={{ fontSize: 11, color: "#aaa", marginTop: 3 }}>These surface in the gap analysis.</div></div>
        <div style={S.frow}><label style={S.label}>Raw Quote Text</label><textarea style={{ ...S.textarea, minHeight: 80 }} value={raw} onChange={e => setRaw(e.target.value)} placeholder="Paste quote content here…" /></div>
        <div style={S.frow}><label style={S.label}>Bid Documents</label><DropZone files={files} onAdd={f => setFiles(fs => [...fs, f])} onRemove={id => setFiles(fs => fs.filter(f => f.id !== id))} /></div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={S.btn} onClick={() => {
            if (!vendor.trim()) return;
            const scopeFlags = flags.split(";").map(f => f.trim()).filter(Boolean);
            const nb = { id: bid?.id || uid(), vendor: vendor.trim(), bidDate: bidDate.trim(), amount: parseFloat(amount) || 0, notes: notes.trim(), scopeFlags, raw: raw.trim(), files };
            mutT(pid, trade, td => ({ ...td, bids: isEdit ? td.bids.map(b => b.id === bid.id ? nb : b) : [...(td.bids || []), nb] }));
            close();
          }}>{isEdit ? "Save" : "Add Bid"}</button>
          <button style={S.btn2} onClick={close}>Cancel</button>
        </div>
      </Modal>
    );
  }

  function LFLLineModal({ pid, trade, line }) {
    const td = projects.find(p => p.id === pid)?.trades?.[trade] || {};
    const vendors = (td.bids || []).map(b => b.vendor);
    const isEdit = !!line;
    const [cat, setCat] = useState(line?.category || "");
    const [code, setCode] = useState(line?.costCode || "");
    const [vals, setVals] = useState(line?.values || Object.fromEntries(vendors.map(v => [v, ""])));
    const [notes, setNotes] = useState(line?.notes || "");
    return (
      <Modal title={isEdit ? `Edit — ${line.category}` : `Add Line Item — ${trade}`} onClose={close}>
        <div style={S.frow}><label style={S.label}>Category / Line Item</label><input style={S.input} value={cat} onChange={e => setCat(e.target.value)} /></div>
        <div style={S.frow}><label style={S.label}>Cost Code</label><select style={S.input} value={code} onChange={e => setCode(e.target.value)}><option value="">Select…</option>{COST_CODES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.desc}</option>)}</select></div>
        <div style={{ background: "#fafafa", border: "1px solid #eee", borderRadius: 4, padding: 14, marginBottom: 14 }}>
          <div style={{ ...S.sub, marginBottom: 6 }}>AMOUNTS BY VENDOR</div>
          {vendors.map(v => (
            <div key={v} style={{ ...S.row, marginBottom: 8, gap: 12 }}>
              <label style={{ ...S.label, margin: 0, minWidth: 160 }}>{v}</label>
              <input style={{ ...S.input, maxWidth: 220 }} value={vals[v] ?? ""} onChange={e => setVals(pv => ({ ...pv, [v]: e.target.value }))} placeholder="$ or 'incl.'" />
            </div>
          ))}
        </div>
        <div style={S.frow}><label style={S.label}>Notes</label><input style={S.input} value={notes} onChange={e => setNotes(e.target.value)} /></div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={S.btn} onClick={() => {
            if (!cat.trim()) return;
            const parsed = Object.fromEntries(Object.entries(vals).map(([k, v]) => { const str = String(v).trim().toLowerCase(); if (!str || str === "—") return [k, null]; if (str === "incl." || str === "incl") return [k, "incl."]; const n = parseFloat(str.replace(/[$,]/g, "")); return [k, isNaN(n) ? null : n]; }));
            const nl = { id: line?.id || uid(), category: cat.trim(), costCode: code, values: parsed, notes: notes.trim() };
            mutT(pid, trade, td => ({ ...td, lflLines: isEdit ? td.lflLines.map(l => l.id === line.id ? nl : l) : [...(td.lflLines || []), nl] }));
            close();
          }}>{isEdit ? "Save" : "Add Line Item"}</button>
          <button style={S.btn2} onClick={close}>Cancel</button>
        </div>
      </Modal>
    );
  }

  function ChecklistModal({ pid, trade }) {
    const td = projects.find(p => p.id === pid)?.trades?.[trade] || {};
    const existing = new Set((td.lflLines || []).map(l => l.category));
    const available = (TRADE_SCOPE[trade] || []).filter(c => !existing.has(c));
    const [sel, setSel] = useState(new Set());
    const [defaultCode, setDefaultCode] = useState("");
    return (
      <Modal title={`Scope Checklist — ${trade}`} onClose={close}>
        <div style={S.frow}><label style={S.label}>Default Cost Code</label><select style={S.input} value={defaultCode} onChange={e => setDefaultCode(e.target.value)}><option value="">None</option>{COST_CODES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.desc}</option>)}</select></div>
        {available.length === 0 ? <div style={S.empty}>All checklist items already in the grid.</div> : (
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {available.map(c => <label key={c} style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0", borderBottom: "1px solid #f0f0f0", cursor: "pointer", fontSize: 13 }}><input type="checkbox" checked={sel.has(c)} onChange={() => setSel(prev => { const next = new Set(prev); next.has(c) ? next.delete(c) : next.add(c); return next; })} />{c}</label>)}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={S.btn} disabled={sel.size === 0} onClick={() => {
            const vendors = (td.bids || []).map(b => b.vendor);
            const newLines = [...sel].map(c => ({ id: uid(), category: c, costCode: defaultCode, values: Object.fromEntries(vendors.map(v => [v, null])), notes: "" }));
            mutT(pid, trade, td => ({ ...td, lflLines: [...(td.lflLines || []), ...newLines] }));
            close();
          }}>Add {sel.size} Item{sel.size !== 1 ? "s" : ""}</button>
          <button style={S.btn2} onClick={close}>Cancel</button>
        </div>
      </Modal>
    );
  }

  function TBALogModal({ pid }) {
    const project = projects.find(p => p.id === pid);
    const [name, setName] = useState(""); const [trade, setTrade] = useState(""); const [status, setStatus] = useState("Draft"); const [notes, setNotes] = useState("");
    return (
      <Modal title="Log TBA Document" onClose={close}>
        <div style={S.frow}><label style={S.label}>Document Name</label><input style={S.input} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. TBA_Cabinets_v1" /></div>
        <div style={S.frow}><label style={S.label}>Trade</label><select style={S.input} value={trade} onChange={e => setTrade(e.target.value)}><option value="">Select…</option>{Object.keys(project?.trades || {}).map(t => <option key={t}>{t}</option>)}</select></div>
        <div style={S.frow}><label style={S.label}>Status</label><select style={S.input} value={status} onChange={e => setStatus(e.target.value)}>{["Draft","In Review","Approved","Archived"].map(s => <option key={s}>{s}</option>)}</select></div>
        <div style={S.frow}><label style={S.label}>Notes</label><input style={S.input} value={notes} onChange={e => setNotes(e.target.value)} /></div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button style={S.btn} onClick={() => { if (!name.trim()) return; mutP(pid, p => ({ ...p, tbas: [...(p.tbas || []), { id: uid(), name: name.trim(), trade, status, createdAt: today(), notes: notes.trim() }] })); close(); }}>Log TBA</button>
          <button style={S.btn2} onClick={close}>Cancel</button>
        </div>
      </Modal>
    );
  }

  // ─── TRADE PANEL ──────────────────────────────────────────────────────────

  function TradePanel({ pid, trade }) {
    const project = projects.find(p => p.id === pid);
    const td = project?.trades?.[trade] || {};
    const bids = td.bids || []; const lflLines = td.lflLines || [];
    const key = `${pid}:${trade}`; const isExp = expanded[key];
    const gaps = computeGaps(trade, bids, lflLines);
    const crit = gaps.filter(g => g.severity === "critical").length;
    const warn = gaps.filter(g => g.severity === "warn").length;
    const hasWA = (project?.was || []).some(w => w.trade === trade && w.status === "Executed");
    return (
      <div style={S.card}>
        <div style={{ ...S.row, padding: "12px 16px", background: "#fafafa", borderBottom: isExp ? "1px solid #eee" : "none", borderRadius: isExp ? "5px 5px 0 0" : 5, cursor: "pointer" }} onClick={() => setExpanded(e => ({ ...e, [key]: !isExp }))}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ color: "#aaa", fontSize: 12 }}>{isExp ? "▾" : "▸"}</span>
            <span style={{ fontWeight: 600 }}>{trade}</span>
            <span style={{ fontSize: 12, color: "#aaa" }}>{bids.length} bid{bids.length !== 1 ? "s" : ""} · {lflLines.length} lines</span>
            {hasWA && <span style={{ fontSize: 11, background: "#d4edda", color: "#1a5c2a", borderRadius: 3, padding: "1px 6px", fontWeight: 700, border: "1px solid #b2dfcc" }}>WA Executed</span>}
            {crit > 0 && <span style={{ fontSize: 11, background: "#fff0f0", color: "#c00", border: "1px solid #fcc", borderRadius: 3, padding: "1px 6px", fontWeight: 700 }}>⚠ {crit} critical</span>}
            {warn > 0 && <span style={{ fontSize: 11, background: "#fffbe6", color: "#7a5c00", border: "1px solid #f0d080", borderRadius: 3, padding: "1px 6px" }}>{warn} missing</span>}
          </div>
          {bids.length >= 2 && <span style={{ fontSize: 12, color: "#888" }}>Range: {fmt(Math.min(...bids.map(b => b.amount)))} – {fmt(Math.max(...bids.map(b => b.amount)))}</span>}
        </div>
        {isExp && (
          <div style={{ padding: 16 }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ ...S.row, marginBottom: 10 }}><div style={S.sub}>BIDS / QUOTES</div><button style={S.add} onClick={() => setModal({ type: "bid", pid, trade })}>+ Add Bid</button></div>
              {bids.length === 0 ? <div style={S.empty}>No bids yet. Add quotes from vendors to start comparing.</div> : (
                <div style={S.twrap}>
                  <table style={S.table}>
                    <thead><tr><th style={S.th}>VENDOR</th><th style={S.th}>BID DATE</th><th style={S.thr}>TOTAL BID</th><th style={S.th}>SCOPE SUMMARY</th><th style={S.th}>FLAGS</th><th style={S.th}>DOCS</th><th style={{ ...S.th, width: 60 }}></th></tr></thead>
                    <tbody>
                      {bids.map((b, i) => { const alt = i % 2 !== 0; const tdS = alt ? S.tda : S.td; return (
                        <tr key={b.id}>
                          <td style={tdS}><strong>{b.vendor}</strong></td>
                          <td style={{ ...tdS, fontSize: 12, color: "#666" }}>{b.bidDate || "—"}</td>
                          <td style={alt ? S.tdra : S.tdr}>{fmt(b.amount)}</td>
                          <td style={{ ...tdS, fontSize: 12, color: "#555" }}>{b.notes || "—"}</td>
                          <td style={tdS}>{(b.scopeFlags || []).length === 0 ? <span style={{ color: "#ccc", fontSize: 12 }}>—</span> : b.scopeFlags.map((f, fi) => <div key={fi} style={{ fontSize: 11, color: "#c00", background: "#fff0f0", borderRadius: 3, padding: "2px 6px", marginBottom: 3 }}>⚠ {f}</div>)}</td>
                          <td style={{ ...tdS, fontSize: 12 }}>{(b.files || []).length || "—"}</td>
                          <td style={tdS}><span style={{ display: "flex", gap: 2 }}><button style={S.ghost} onClick={() => setModal({ type: "bid", pid, trade, bid: b })}>✎</button><button style={S.danger} onClick={() => mutT(pid, trade, td => ({ ...td, bids: td.bids.filter(x => x.id !== b.id) }))}>✕</button></span></td>
                        </tr>
                      ); })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {bids.length >= 2 ? (
              <div>
                <div style={{ ...S.sub, marginBottom: 12 }}>LIGHT-FOR-LIGHT COMPARISON (TBA ANALYSIS)</div>
                <LFLTable trade={trade} bids={bids} lflLines={lflLines} budget={project.budget}
                  onAddLine={mode => mode === "checklist" ? setModal({ type: "checklist", pid, trade }) : setModal({ type: "lflLine", pid, trade, line: null })}
                  onEditLine={line => setModal({ type: "lflLine", pid, trade, line })}
                  onDeleteLine={lineId => mutT(pid, trade, td => ({ ...td, lflLines: td.lflLines.filter(l => l.id !== lineId) }))}
                />
                <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end" }}>
                  <button style={S.btnGreen} onClick={() => { setActiveWAId(null); setView("waEdit"); }}>Issue WA for this Trade →</button>
                </div>
              </div>
            ) : <div style={{ fontSize: 12, color: "#aaa", fontStyle: "italic" }}>Add at least 2 bids to enable the light-for-light comparison.</div>}
          </div>
        )}
      </div>
    );
  }

  // ─── VIEWS ────────────────────────────────────────────────────────────────

  function ProjectsView() {
    return (
      <div>
        <div style={{ ...S.row, marginBottom: 20 }}>
          <h2 style={S.ttl}>Projects</h2>
          <button style={S.btn} onClick={() => setModal({ type: "newProject" })}>+ New Project</button>
        </div>
        {projects.length === 0 ? <div style={S.empty}>No projects yet.</div> : projects.map(p => {
          const bidCount = Object.values(p.trades || {}).reduce((a, t) => a + (t.bids?.length || 0), 0);
          const tradeCount = Object.keys(p.trades || {}).length;
          const waCount = (p.was || []).length;
          const executedTotal = (p.was || []).filter(w => w.status === "Executed").reduce((s, w) => s + (w.contractedAmount || 0) + (w.reserveAmount || 0), 0);
          return (
            <div key={p.id} style={{ ...S.card, padding: "16px 18px", cursor: "pointer" }} onClick={() => { setActivePid(p.id); setActiveTab("trades"); setView("detail"); }}>
              <div style={S.row}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: "#888", marginTop: 3 }}>{p.address}</div>
                  {p.folderName && <div style={{ fontSize: 11, color: "#aaa", marginTop: 4 }}>📁 {p.folderName}</div>}
                </div>
                <div style={{ textAlign: "right", fontSize: 12, color: "#888", lineHeight: 2 }}>
                  <div>{tradeCount} trade{tradeCount !== 1 ? "s" : ""} · {bidCount} bid{bidCount !== 1 ? "s" : ""}</div>
                  <div>{waCount} WA{waCount !== 1 ? "s" : ""}{executedTotal > 0 ? ` · Executed: ${fmt(executedTotal)}` : ""}</div>
                  <div style={{ color: "#bbb" }}>Created {p.createdAt}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  function DetailView() {
    if (!activeProject) return null;
    const tabs = [["trades","Trades & Bids"], ["was","Work Authorizations"], ["tbas","TBA Log"], ["comms","Communications"]];
    const viewWA = modal?.type === "viewWA" ? (activeProject.was || []).find(w => w.id === modal.waId) : null;

    return (
      <div>
        {viewWA && <WADocument wa={viewWA} project={activeProject} onClose={close} />}
        {modal?.type === "deleteWA" && (
          <Modal title="Delete WA?" onClose={close}>
            <div style={{ marginBottom: 20 }}>This cannot be undone.</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ ...S.btn, background: "#c00" }} onClick={() => { mutP(activePid, p => ({ ...p, was: p.was.filter(w => w.id !== modal.waId) })); close(); }}>Delete</button>
              <button style={S.btn2} onClick={close}>Cancel</button>
            </div>
          </Modal>
        )}

        <button style={S.back} onClick={() => { setView("projects"); setActivePid(null); }}>← All Projects</button>

        <div style={{ ...S.row, marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{activeProject.name}</h2>
            <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>{activeProject.address} · Created {activeProject.createdAt}</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {activeProject.folderName
              ? <span style={{ fontSize: 12, color: "#555", background: "#f0f0f0", border: "1px solid #ddd", borderRadius: 4, padding: "5px 10px" }}>📁 {activeProject.folderName} ({(activeProject.folderFiles || []).length} files)</span>
              : null}
            <button style={S.btn2} onClick={() => linkFolder(activeProject.id)}>
              {activeProject.folderName ? "Re-link Folder" : "Link Project Folder"}
            </button>
          </div>
        </div>

        {/* Project docs drop zone */}
        <div style={{ ...S.card, padding: 16, marginBottom: 20 }}>
          <div style={{ ...S.sub, marginBottom: 10 }}>PROJECT DOCUMENTS — drawings, specs, plans</div>
          {activeProject.folderName && (activeProject.folderFiles || []).length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 6 }}>FROM LINKED FOLDER — {activeProject.folderName}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {(activeProject.folderFiles || []).slice(0, 20).map(name => <span key={name} style={{ ...S.chip, background: "#f0f4ff", border: "1px solid #c0d0ff" }}>📄 {name}</span>)}
                {(activeProject.folderFiles || []).length > 20 && <span style={{ ...S.chip, color: "#aaa" }}>+{activeProject.folderFiles.length - 20} more</span>}
              </div>
            </div>
          )}
          <DropZone files={activeProject.files || []} onAdd={f => mutP(activeProject.id, p => ({ ...p, files: [...(p.files || []), f] }))} onRemove={id => mutP(activeProject.id, p => ({ ...p, files: p.files.filter(f => f.id !== id) }))} />
        </div>

        <BudgetPanel project={activeProject} onUpdate={rows => mutP(activeProject.id, p => ({ ...p, budget: rows }))} />

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, borderBottom: "2px solid #e0e0e0", marginBottom: 20 }}>
          {tabs.map(([key, label]) => {
            const count = key === "was" ? (activeProject.was || []).length : key === "tbas" ? (activeProject.tbas || []).length : key === "comms" ? (activeProject.comms || []).length : Object.keys(activeProject.trades || {}).length;
            const active = activeTab === key;
            return (
              <button key={key} onClick={() => setActiveTab(key)} style={{ border: "none", background: "none", cursor: "pointer", fontSize: 13, fontWeight: active ? 700 : 400, color: active ? "#000" : "#888", padding: "10px 16px", borderBottom: active ? "3px solid #000" : "3px solid transparent", marginBottom: -2 }}>
                {label}{count > 0 && <span style={{ fontSize: 11, color: active ? "#555" : "#bbb", marginLeft: 4 }}>{count}</span>}
              </button>
            );
          })}
        </div>

        {activeTab === "trades" && (
          <div>
            <div style={{ ...S.row, marginBottom: 14 }}>
              <div style={S.sub}>TRADES & QUOTE COMPARISON</div>
              <button style={S.btn2} onClick={() => setModal({ type: "addTrade", pid: activeProject.id })}>+ Add Trade</button>
            </div>
            {Object.keys(activeProject.trades || {}).length === 0 ? <div style={S.empty}>No trades added yet. Add a trade / division to start dropping in quotes.</div> : Object.keys(activeProject.trades).map(t => <TradePanel key={t} pid={activeProject.id} trade={t} />)}
          </div>
        )}

        {activeTab === "was" && (
          <WAPanel
            pid={activeProject.id} project={activeProject}
            onNew={() => { setActiveWAId(null); setView("waEdit"); }}
            onEdit={id => { setActiveWAId(id); setView("waEdit"); }}
            onView={id => setModal({ type: "viewWA", waId: id })}
            onDelete={id => setModal({ type: "deleteWA", waId: id })}
          />
        )}

        {activeTab === "tbas" && (
          <div>
            <div style={{ ...S.row, marginBottom: 12 }}>
              <h3 style={{ ...S.ttl, margin: 0 }}>TBA Documents</h3>
              <button style={S.btn2} onClick={() => setModal({ type: "tbaLog", pid: activeProject.id })}>+ Log TBA</button>
            </div>
            {(activeProject.tbas || []).length === 0 ? <div style={S.empty}>None logged yet.</div> : (
              <div style={S.twrap}><table style={S.table}><thead><tr><th style={S.th}>DOCUMENT</th><th style={S.th}>TRADE</th><th style={S.th}>STATUS</th><th style={S.th}>CREATED</th><th style={S.th}>NOTES</th></tr></thead><tbody>{activeProject.tbas.map((t, i) => <tr key={t.id} style={{ background: i % 2 === 0 ? "#fff" : "#f7f7f7" }}><td style={S.td}><strong>{t.name}</strong></td><td style={S.td}>{t.trade}</td><td style={S.td}><span style={S.badge(t.status)}>{t.status}</span></td><td style={S.td}>{t.createdAt}</td><td style={{ ...S.td, fontSize: 12, color: "#666" }}>{t.notes}</td></tr>)}</tbody></table></div>
            )}
          </div>
        )}

        {activeTab === "comms" && (
          <div style={S.empty}>Communications log coming soon.</div>
        )}
      </div>
    );
  }

  function WALogView() {
    const all = projects.flatMap(p => (p.was || []).map(w => ({ ...w, projectName: p.name, projectId: p.id }))).sort((a, b) => (b.issueDate || "").localeCompare(a.issueDate || ""));
    const totalExecuted = all.filter(w => w.status === "Executed").reduce((s, w) => s + (w.contractedAmount || 0) + (w.reserveAmount || 0), 0);
    const totalPending = all.filter(w => w.status === "Pending Approval").reduce((s, w) => s + (w.contractedAmount || 0) + (w.reserveAmount || 0), 0);
    return (
      <div>
        <h2 style={{ ...S.ttl, marginBottom: 4 }}>Work Authorization Log</h2>
        <div style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>All WAs across every project.</div>
        <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
          {[{ label: "Total Executed", val: fmt(totalExecuted), color: "#1a5c2a" }, { label: "Pending Approval", val: fmt(totalPending), color: "#7a5c00" }, { label: "Total WAs", val: all.length, color: "#000" }].map(stat => (
            <div key={stat.label} style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 5, padding: "14px 20px", flex: 1 }}>
              <div style={{ ...S.sub, marginBottom: 6 }}>{stat.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: stat.color }}>{stat.val}</div>
            </div>
          ))}
        </div>
        {all.length === 0 ? <div style={S.empty}>No WAs issued yet.</div> : (
          <div style={S.twrap}><table style={S.table}><thead><tr><th style={S.th}>WA #</th><th style={S.th}>PROJECT</th><th style={S.th}>TRADE</th><th style={S.th}>VENDOR</th><th style={S.thr}>CONTRACT</th><th style={S.thr}>RESERVE</th><th style={S.thr}>TOTAL AUTH.</th><th style={S.th}>STATUS</th><th style={S.th}>ISSUED</th><th style={S.th}></th></tr></thead>
            <tbody>{all.map((w, i) => { const total = (w.contractedAmount || 0) + (w.reserveAmount || 0); const alt = i % 2 !== 0; const td = alt ? S.tda : S.td; const tdr = alt ? S.tdra : S.tdr; return (
              <tr key={w.id}>
                <td style={td}><span style={{ fontFamily: "monospace", fontWeight: 700 }}>{w.waNumber}</span></td>
                <td style={td}><button style={{ background: "none", border: "none", cursor: "pointer", color: "#333", fontWeight: 600, fontSize: 13, padding: 0 }} onClick={() => { setActivePid(w.projectId); setActiveTab("was"); setView("detail"); }}>{w.projectName}</button></td>
                <td style={{ ...td, fontSize: 12 }}>{w.trade}</td>
                <td style={td}>{w.vendor}</td>
                <td style={tdr}>{fmt(w.contractedAmount)}</td>
                <td style={{ ...tdr, color: "#888" }}>{w.reserveAmount > 0 ? fmt(w.reserveAmount) : "—"}</td>
                <td style={{ ...tdr, fontWeight: 700 }}>{fmt(total)}</td>
                <td style={td}><span style={S.badge(w.status)}>{w.status}</span></td>
                <td style={{ ...td, fontSize: 12, color: "#888" }}>{w.issueDate}</td>
                <td style={td}><button style={S.ghost} onClick={() => { setActivePid(w.projectId); setActiveWAId(w.id); setView("waEdit"); }}>Edit</button></td>
              </tr>
            ); })}</tbody>
          </table></div>
        )}
      </div>
    );
  }

  // ─── RENDER ───────────────────────────────────────────────────────────────

  return (
    <div style={S.app}>
      <div style={S.header}>
        <span style={{ fontWeight: 900, fontSize: 15, letterSpacing: "-0.01em" }}>MG PARTNERS <span style={{ color: "#555", fontWeight: 400 }}>·</span> WA MANAGER</span>
        <nav style={{ display: "flex", gap: 2 }}>
          {[["projects","Projects"],["walog","WA Log"]].map(([v, label]) => (
            <button key={v} style={(view === v || (v === "projects" && (view === "detail" || view === "waEdit"))) ? { background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", padding: "6px 14px", cursor: "pointer", borderRadius: 3, fontSize: 13, fontWeight: 600 } : { background: "transparent", border: "none", color: "#999", padding: "6px 14px", cursor: "pointer", borderRadius: 3, fontSize: 13 }}
              onClick={() => { setView(v); if (v === "projects") { setActivePid(null); setActiveWAId(null); } }}>
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div style={S.body}>
        {modal?.type === "newProject" && <NewProjectModal />}
        {modal?.type === "addTrade" && <AddTradeModal pid={modal.pid} />}
        {modal?.type === "bid" && <BidModal pid={modal.pid} trade={modal.trade} bid={modal.bid} />}
        {modal?.type === "lflLine" && <LFLLineModal pid={modal.pid} trade={modal.trade} line={modal.line} />}
        {modal?.type === "checklist" && <ChecklistModal pid={modal.pid} trade={modal.trade} />}
        {modal?.type === "tbaLog" && <TBALogModal pid={modal.pid} />}

        {view === "projects" && <ProjectsView />}
        {view === "detail" && <DetailView />}
        {view === "waEdit" && activePid && (
          <WAEditor
            pid={activePid} waId={activeWAId} projects={projects} state={state}
            onSave={(waObj, isNew) => saveWA(activePid, waObj, isNew)}
            onBack={() => { setView("detail"); setActiveTab("was"); setActiveWAId(null); }}
          />
        )}
        {view === "walog" && <WALogView />}
      </div>
    </div>
  );
}
