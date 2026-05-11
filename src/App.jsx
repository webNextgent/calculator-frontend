import { useState, useCallback, useRef, useEffect } from "react";

/* ─── Theme ─────────────────────────────────────────────────── */
const G = {
  bg: "#0a0a0f",
  surface: "#111118",
  surfaceUp: "#16161f",
  border: "rgba(255,255,255,0.07)",
  borderGold: "rgba(226,201,110,0.25)",
  gold: "#e2c96e",
  goldDim: "rgba(226,201,110,0.5)",
  goldFaint: "rgba(226,201,110,0.08)",
  text: "#f0ece0",
  textMuted: "rgba(240,236,224,0.45)",
  textDim: "rgba(240,236,224,0.25)",
  red: "#ff6b6b",
  redFaint: "rgba(255,107,107,0.12)",
  redBorder: "rgba(255,107,107,0.3)",
  green: "#4ecb94",
  greenFaint: "rgba(78,203,148,0.12)",
  greenBorder: "rgba(78,203,148,0.3)",
  radius: "10px",
  radiusLg: "14px",
};

/* ─── safeEval ──────────────────────────────────────────────── */
function safeEval(expr) {
  const t = expr.trim();
  if (!t) return { val: null, err: false };
  const c = t.replace(/[^0-9+\-*/(). ]/g, "");
  if (!c) return { val: null, err: true };
  try {
    // eslint-disable-next-line no-new-func
    const r = Function('"use strict"; return (' + c + ")")();
    if (typeof r !== "number" || !isFinite(r)) return { val: null, err: true };
    return { val: Math.round(r * 100) / 100, err: false };
  } catch {
    return { val: null, err: true };
  }
}

function fmt(n) {
  return n.toLocaleString("en-BD");
}

/* ─── ContactPicker dropdown ────────────────────────────────── */
function ContactPicker({ contacts, onSelect, onClose }) {
  const [q, setQ] = useState("");
  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q)
  );

  return (
    <div
      style={{
        position: "absolute",
        top: "calc(100% + 6px)",
        left: 0,
        right: 0,
        zIndex: 100,
        background: G.surfaceUp,
        border: `1px solid ${G.borderGold}`,
        borderRadius: G.radiusLg,
        overflow: "hidden",
        boxShadow: "0 16px 40px rgba(0,0,0,0.7)",
        maxHeight: "240px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ padding: "8px" }}>
        <input
          autoFocus
          placeholder="নাম বা নম্বর খুঁজুন…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{
            width: "100%",
            background: G.surface,
            border: `1px solid ${G.border}`,
            borderRadius: "7px",
            padding: "7px 10px",
            color: G.text,
            fontSize: "12px",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
      </div>
      <div style={{ overflowY: "auto", flex: 1 }}>
        {filtered.length === 0 ? (
          <div style={{ padding: "14px", textAlign: "center", color: G.textMuted, fontSize: "12px" }}>
            কোনো contact পাওয়া যায়নি
          </div>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              onClick={() => onSelect(c)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "9px 12px",
                cursor: "pointer",
                borderBottom: `1px solid ${G.border}`,
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = G.goldFaint)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <div
                style={{
                  width: "30px", height: "30px", borderRadius: "50%",
                  background: "rgba(226,201,110,0.15)", border: `1px solid ${G.borderGold}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "11px", fontWeight: "bold", color: G.gold, flexShrink: 0,
                }}
              >
                {c.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ color: G.text, fontSize: "13px", fontWeight: "500", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {c.name}
                </div>
                <div style={{ color: G.textMuted, fontSize: "11px" }}>{c.phone}</div>
              </div>
            </div>
          ))
        )}
      </div>
      <div style={{ padding: "8px 12px", borderTop: `1px solid ${G.border}`, display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={onClose}
          style={{
            background: "transparent", border: `1px solid ${G.border}`,
            borderRadius: "6px", color: G.textMuted, fontSize: "11px",
            padding: "4px 10px", cursor: "pointer",
          }}
        >
          বন্ধ করুন
        </button>
      </div>
    </div>
  );
}

/* ─── PhoneCell ─────────────────────────────────────────────── */
function PhoneCell({ value, contacts, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const matched = contacts.find((c) => c.phone === value);

  return (
    <div ref={ref} style={{ position: "relative", flex: "0 0 auto", width: "clamp(110px, 30%, 150px)" }}>
      <div style={{ position: "relative" }}>
        <input
          type="tel"
          placeholder="017XXXXXXXX"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            background: matched ? "rgba(78,203,148,0.08)" : G.surface,
            border: `1px solid ${matched ? G.greenBorder : G.border}`,
            borderRadius: "7px",
            padding: "7px 28px 7px 10px",
            color: G.text,
            fontSize: "12px",
            outline: "none",
            boxSizing: "border-box",
            transition: "border 0.2s",
          }}
          onFocus={(e) => { e.target.style.borderColor = G.goldDim; }}
          onBlur={(e) => { e.target.style.borderColor = matched ? G.greenBorder : G.border; }}
        />
        <button
          onClick={() => setOpen((v) => !v)}
          title="Contact থেকে বেছে নিন"
          style={{
            position: "absolute", right: "6px", top: "50%",
            transform: "translateY(-50%)", background: "transparent",
            border: "none", cursor: "pointer", color: G.goldDim,
            fontSize: "14px", padding: "2px", lineHeight: 1,
          }}
        >
          ▾
        </button>
      </div>
      {matched && (
        <div style={{ fontSize: "10px", color: G.green, marginTop: "2px", paddingLeft: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {matched.name}
        </div>
      )}
      {open && (
        <ContactPicker
          contacts={contacts}
          onSelect={(c) => { onChange(c.phone); setOpen(false); }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

/* ─── RowItem ────────────────────────────────────────────────── */
function RowItem({ row, index, contacts, onUpdate, onDelete }) {
  const [hov, setHov] = useState(false);
  const { val, err } = safeEval(row.expr);
  const hasVal = val !== null && !err;

  return (
    <div
      style={{
        display: "flex", alignItems: "flex-start", gap: "8px",
        padding: "10px 12px", borderBottom: `1px solid ${G.border}`,
        background: hov ? G.goldFaint : "transparent",
        transition: "background 0.15s",
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {/* Serial */}
      <div
        style={{
          width: "22px", height: "22px", borderRadius: "50%",
          background: "rgba(226,201,110,0.1)", border: `1px solid ${G.borderGold}`,
          color: G.gold, fontSize: "10px", fontWeight: "bold",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, marginTop: "7px",
        }}
      >
        {index + 1}
      </div>

      {/* Phone with dropdown */}
      <PhoneCell value={row.phone} contacts={contacts} onChange={(v) => onUpdate(row.id, "phone", v)} />

      {/* Expression + result badge */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <input
          type="text"
          placeholder="500 + 200 - 50 * 2"
          value={row.expr}
          onChange={(e) => onUpdate(row.id, "expr", e.target.value)}
          style={{
            width: "100%", background: G.surface,
            border: `1px solid ${err ? G.redBorder : G.border}`,
            borderRadius: "7px", padding: "7px 10px",
            color: G.text, fontSize: "12px", fontFamily: "monospace",
            outline: "none", boxSizing: "border-box", transition: "border 0.2s",
          }}
          onFocus={(e) => { if (!err) e.target.style.borderColor = G.goldDim; }}
          onBlur={(e) => { e.target.style.borderColor = err ? G.redBorder : G.border; }}
        />
        {row.expr.trim() !== "" && (
          <div style={{ marginTop: "4px", textAlign: "right" }}>
            <span
              style={{
                display: "inline-block", padding: "2px 10px", borderRadius: "20px",
                fontSize: "11px", fontWeight: "600",
                background: err ? G.redFaint : hasVal ? "rgba(226,201,110,0.12)" : "transparent",
                color: err ? G.red : hasVal ? G.gold : G.textMuted,
                border: `1px solid ${err ? G.redBorder : hasVal ? G.borderGold : "transparent"}`,
              }}
            >
              {err ? "Invalid" : hasVal ? "= " + fmt(val) : ""}
            </span>
          </div>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(row.id)}
        style={{
          width: "26px", height: "26px", borderRadius: "50%",
          border: `1px solid ${G.redBorder}`, background: G.redFaint,
          color: G.red, fontSize: "14px", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, opacity: hov ? 1 : 0, transition: "opacity 0.2s",
          marginTop: "4px",
        }}
        aria-label="মুছুন"
      >
        ×
      </button>
    </div>
  );
}

/* ─── ContactsModal ─────────────────────────────────────────── */
function ContactsModal({ contacts, onAdd, onDelete, onImport, onClose }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formErr, setFormErr] = useState("");
  const fileRef = useRef(null);

  function handleAdd() {
    if (!name.trim()) return setFormErr("নাম দিন");
    if (!phone.trim()) return setFormErr("নম্বর দিন");
    onAdd({ id: Date.now(), name: name.trim(), phone: phone.trim() });
    setName(""); setPhone(""); setFormErr("");
  }

  function handleCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = ev.target.result.split("\n").filter(Boolean);
      const imported = [];
      lines.forEach((line) => {
        const parts = line.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
        if (parts.length >= 2 && parts[1]) {
          imported.push({ id: Date.now() + Math.random(), name: parts[0] || parts[1], phone: parts[1] });
        }
      });
      if (imported.length) onImport(imported);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const inputStyle = {
    flex: 1, background: G.surface, border: `1px solid ${G.border}`,
    borderRadius: "7px", padding: "7px 10px", color: G.text,
    fontSize: "12px", outline: "none",
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        zIndex: 200, display: "flex", alignItems: "center",
        justifyContent: "center", padding: "16px",
      }}
    >
      <div
        style={{
          background: G.surfaceUp, border: `1px solid ${G.borderGold}`,
          borderRadius: G.radiusLg, width: "100%", maxWidth: "400px",
          maxHeight: "80vh", display: "flex", flexDirection: "column", overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{ padding: "14px 16px", borderBottom: `1px solid ${G.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: G.gold, fontWeight: "700", fontSize: "14px", letterSpacing: "0.06em" }}>
            আমার Contacts
          </span>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: G.textMuted, fontSize: "20px", cursor: "pointer" }}>×</button>
        </div>

        {/* Add form */}
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${G.border}` }}>
          <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
            <input placeholder="নাম" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
            <input placeholder="017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" style={inputStyle} />
            <button
              onClick={handleAdd}
              style={{
                background: G.goldFaint, border: `1px solid ${G.borderGold}`,
                borderRadius: "7px", color: G.gold, fontSize: "20px",
                cursor: "pointer", width: "36px", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >+</button>
          </div>
          {formErr && <div style={{ color: G.red, fontSize: "11px", marginBottom: "6px" }}>{formErr}</div>}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => fileRef.current?.click()}
              style={{
                background: "transparent", border: `1px solid ${G.border}`,
                borderRadius: "7px", color: G.textMuted, fontSize: "11px",
                padding: "5px 10px", cursor: "pointer",
              }}
            >
              CSV Import
            </button>
            <span style={{ color: G.textDim, fontSize: "10px" }}>নাম, নম্বর — প্রতি লাইনে</span>
            <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleCSV} style={{ display: "none" }} />
          </div>
        </div>

        {/* List */}
        <div style={{ overflowY: "auto", flex: 1 }}>
          {contacts.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", color: G.textMuted, fontSize: "13px" }}>
              এখনো কোনো contact নেই
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", borderBottom: `1px solid ${G.border}` }}
              >
                <div
                  style={{
                    width: "32px", height: "32px", borderRadius: "50%",
                    background: "rgba(226,201,110,0.12)", border: `1px solid ${G.borderGold}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "12px", fontWeight: "bold", color: G.gold, flexShrink: 0,
                  }}
                >
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: G.text, fontSize: "13px", fontWeight: "500" }}>{c.name}</div>
                  <div style={{ color: G.textMuted, fontSize: "11px" }}>{c.phone}</div>
                </div>
                <button
                  onClick={() => onDelete(c.id)}
                  style={{ background: "transparent", border: "none", color: G.redBorder, fontSize: "18px", cursor: "pointer" }}
                >×</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Main App ──────────────────────────────────────────────── */
const initRows = [
  { id: 1, phone: "", expr: "" },
  { id: 2, phone: "", expr: "" },
  { id: 3, phone: "", expr: "" },
];

export default function App() {
  const [rows, setRows] = useState(initRows);
  const [uid, setUid] = useState(4);
  const [contacts, setContacts] = useState([
    { id: 1, name: "রফিক ভাই", phone: "01712345678" },
    { id: 2, name: "করিম", phone: "01987654321" },
    { id: 3, name: "সুমাইয়া", phone: "01611223344" },
  ]);
  const [showContacts, setShowContacts] = useState(false);

  const updateRow = useCallback((id, field, value) => {
    setRows((p) => p.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }, []);

  const deleteRow = useCallback((id) => {
    setRows((p) =>
      p.length === 1
        ? p.map((r) => (r.id === id ? { ...r, phone: "", expr: "" } : r))
        : p.filter((r) => r.id !== id)
    );
  }, []);

  const addRow = useCallback(() => {
    setRows((p) => [...p, { id: uid, phone: "", expr: "" }]);
    setUid((u) => u + 1);
  }, [uid]);

  const grandTotal = rows.reduce((acc, r) => {
    const { val, err } = safeEval(r.expr);
    return acc + (val !== null && !err ? val : 0);
  }, 0);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: G.bg,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        padding: "clamp(16px,4vw,40px) clamp(10px,3vw,20px) 50px",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div style={{ width: "100%", maxWidth: "680px" }}>

        {/* ── Top Bar ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "28px", height: "28px", borderRadius: "8px",
                  background: "linear-gradient(135deg, #e2c96e, #c9a84c)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "13px", fontWeight: "bold", color: "#0a0a0f",
                }}
              >N</div>
              <span style={{ color: G.gold, fontSize: "18px", fontWeight: "700", letterSpacing: "0.1em" }}>NIRU</span>
              <span
                style={{
                  background: "rgba(226,201,110,0.12)", border: `1px solid ${G.borderGold}`,
                  borderRadius: "20px", padding: "2px 8px", fontSize: "10px",
                  color: G.goldDim, letterSpacing: "0.08em",
                }}
              >হিসাব</span>
            </div>
            <div style={{ color: G.textDim, fontSize: "11px", marginTop: "2px", marginLeft: "36px" }}>
              Smart Finance · BD
            </div>
          </div>
          <button
            onClick={() => setShowContacts(true)}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: G.goldFaint, border: `1px solid ${G.borderGold}`,
              borderRadius: G.radius, padding: "8px 14px",
              color: G.gold, fontSize: "12px", cursor: "pointer", transition: "background 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(226,201,110,0.14)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = G.goldFaint)}
          >
            <span>👤</span> Contacts ({contacts.length})
          </button>
        </div>

        {/* ── Summary Cards ── */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
          {[
            { label: "মোট rows", value: `${rows.length} টি` },
            { label: "পূরণ হয়েছে", value: `${rows.filter((r) => r.expr.trim()).length} টি` },
            { label: "Grand Total ৳", value: fmt(Math.round(grandTotal * 100) / 100), highlight: true },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                flex: i === 2 ? "2 1 0" : "1 1 0",
                background: i === 2 ? "rgba(226,201,110,0.07)" : G.surface,
                border: `1px solid ${i === 2 ? G.borderGold : G.border}`,
                borderRadius: G.radiusLg, padding: "12px 14px",
              }}
            >
              <div style={{ color: G.textMuted, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
                {s.label}
              </div>
              <div style={{ color: i === 2 ? G.gold : G.text, fontSize: i === 2 ? "20px" : "16px", fontWeight: "700" }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* ── Main Card ── */}
        <div style={{ background: G.surface, border: `1px solid ${G.border}`, borderRadius: G.radiusLg, overflow: "hidden" }}>

          {/* Column header */}
          <div
            style={{
              display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px",
              background: "rgba(226,201,110,0.05)", borderBottom: `1px solid ${G.borderGold}`,
            }}
          >
            <div style={{ width: "22px", flexShrink: 0 }} />
            <div style={{ width: "clamp(110px,30%,150px)", flexShrink: 0, color: G.goldDim, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Phone / Contact
            </div>
            <div style={{ flex: 1, color: G.goldDim, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Amount Expression &nbsp;( + − × ÷ )
            </div>
            <div style={{ width: "26px", flexShrink: 0 }} />
          </div>

          {/* Rows */}
          {rows.map((row, i) => (
            <RowItem
              key={row.id}
              row={row}
              index={i}
              contacts={contacts}
              onUpdate={updateRow}
              onDelete={deleteRow}
            />
          ))}

          {/* Footer */}
          <div
            style={{
              padding: "10px 14px", borderTop: `1px solid ${G.border}`,
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}
          >
            <button
              onClick={addRow}
              style={{
                display: "flex", alignItems: "center", gap: "5px",
                background: "transparent", border: `1px solid ${G.border}`,
                borderRadius: "7px", padding: "6px 12px",
                color: G.textMuted, fontSize: "12px", cursor: "pointer", transition: "all 0.2s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = G.borderGold; e.currentTarget.style.color = G.gold; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.color = G.textMuted; }}
            >
              <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span>
              নতুন Row যোগ করুন
            </button>
            <span style={{ color: G.textDim, fontSize: "11px" }}>{rows.length} rows</span>
          </div>
        </div>

        {/* ── Hint ── */}
        <div style={{ marginTop: "10px", textAlign: "center", color: G.textDim, fontSize: "11px" }}>
          * = গুণ &nbsp;·&nbsp; / = ভাগ &nbsp;·&nbsp; ( ) সমর্থিত &nbsp;·&nbsp; ▾ চাপলে contact বেছে নেওয়া যাবে
        </div>

        {/* ── Niru Branding ── */}
        <div style={{ marginTop: "36px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
          <div
            style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "10px 22px", borderRadius: "40px",
              border: `1px solid rgba(226,201,110,0.14)`,
              background: "rgba(226,201,110,0.04)",
            }}
          >
            <div
              style={{
                width: "32px", height: "32px", borderRadius: "50%",
                background: "linear-gradient(135deg, #e2c96e, #b8952e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "14px", fontWeight: "bold", color: "#0a0a0f",
              }}
            >N</div>
            <div>
              <div style={{ color: G.gold, fontSize: "14px", fontWeight: "700", letterSpacing: "0.14em" }}>NIRU</div>
              <div style={{ color: G.textDim, fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase" }}>Smart Finance</div>
            </div>
          </div>
          <div style={{ color: "rgba(226,201,110,0.2)", fontSize: "10px", letterSpacing: "0.05em" }}>
            © 2025 Niru — সহজ হিসাব, স্মার্ট জীবন
          </div>
        </div>
      </div>

      {/* ── Contacts Modal ── */}
      {showContacts && (
        <ContactsModal
          contacts={contacts}
          onAdd={(c) => setContacts((p) => [...p, c])}
          onDelete={(id) => setContacts((p) => p.filter((c) => c.id !== id))}
          onImport={(list) => setContacts((p) => [...p, ...list])}
          onClose={() => setShowContacts(false)}
        />
      )}
    </div>
  );
}






// first ui code
// import { useState } from "react";

// const initialRows = [
//   { id: 1, phone: "", expr: "" },
//   { id: 2, phone: "", expr: "" },
//   { id: 3, phone: "", expr: "" },
// ];

// function safeEval(expr) {
//   const trimmed = expr.trim();
//   if (!trimmed) return { val: null, err: false };
//   const cleaned = trimmed.replace(/[^0-9+\-*/(). ]/g, "");
//   if (!cleaned) return { val: null, err: true };
//   try {
//     // eslint-disable-next-line no-new-func
//     const result = Function('"use strict"; return (' + cleaned + ")")();
//     if (typeof result !== "number" || !isFinite(result))
//       return { val: null, err: true };
//     return { val: Math.round(result * 100) / 100, err: false };
//   } catch {
//     return { val: null, err: true };
//   }
// }

// const inputBase = {
//   background: "rgba(255,255,255,0.06)",
//   border: "1px solid rgba(255,255,255,0.1)",
//   borderRadius: "8px",
//   padding: "8px 12px",
//   color: "#f0e6c8",
//   caretColor: "#e2c96e",
//   outline: "none",
//   width: "100%",
//   fontSize: "14px",
//   fontFamily: "inherit",
//   transition: "border 0.2s, background 0.2s",
// };

// function GoldInput({ style = {}, ...props }) {
//   const [focused, setFocused] = useState(false);
//   return (
//     <input
//       {...props}
//       style={{
//         ...inputBase,
//         ...(focused
//           ? {
//               border: "1px solid rgba(226,201,110,0.65)",
//               background: "rgba(255,255,255,0.09)",
//             }
//           : {}),
//         ...style,
//       }}
//       onFocus={(e) => {
//         setFocused(true);
//         props.onFocus && props.onFocus(e);
//       }}
//       onBlur={(e) => {
//         setFocused(false);
//         props.onBlur && props.onBlur(e);
//       }}
//     />
//   );
// }

// export default function App() {
//   const [rows, setRows] = useState(initialRows);
//   const [uid, setUid] = useState(4);

//   const updateRow = (id, field, value) => {
//     setRows((prev) =>
//       prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
//     );
//   };

//   const addRow = () => {
//     setRows((prev) => [...prev, { id: uid, phone: "", expr: "" }]);
//     setUid((u) => u + 1);
//   };

//   const deleteRow = (id) => {
//     setRows((prev) =>
//       prev.length === 1
//         ? prev.map((r) => (r.id === id ? { ...r, phone: "", expr: "" } : r))
//         : prev.filter((row) => row.id !== id)
//     );
//   };

//   const grandTotal = rows.reduce((acc, row) => {
//     const { val, err } = safeEval(row.expr);
//     return acc + (val !== null && !err ? val : 0);
//   }, 0);

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
//         fontFamily: "'Georgia', serif",
//         padding: "48px 16px",
//         display: "flex",
//         alignItems: "flex-start",
//         justifyContent: "center",
//       }}
//     >
//       <div style={{ width: "100%", maxWidth: "860px" }}>
//         {/* Header */}
//         <div style={{ textAlign: "center", marginBottom: "32px" }}>
//           <h1
//             style={{
//               color: "#e2c96e",
//               fontSize: "clamp(22px, 5vw, 36px)",
//               fontWeight: "bold",
//               letterSpacing: "0.2em",
//               textTransform: "uppercase",
//               textShadow: "0 0 24px rgba(226,201,110,0.35)",
//               marginBottom: "8px",
//             }}
//           >
//             হিসাব ক্যালকুলেটর
//           </h1>
//           <div
//             style={{
//               width: "80px",
//               height: "2px",
//               background:
//                 "linear-gradient(90deg, transparent, #e2c96e, transparent)",
//               margin: "0 auto",
//             }}
//           />
//           <p
//             style={{
//               color: "rgba(226,201,110,0.5)",
//               fontSize: "13px",
//               marginTop: "10px",
//               letterSpacing: "0.05em",
//             }}
//           >
//             Expression লিখুন — যেমন: 500 + 200 - 50 * 2 &nbsp;|&nbsp; ( ) সমর্থিত
//           </p>
//         </div>

//         {/* Table Card */}
//         <div
//           style={{
//             borderRadius: "16px",
//             overflow: "hidden",
//             border: "1px solid rgba(226,201,110,0.2)",
//             boxShadow:
//               "0 25px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.05)",
//             backdropFilter: "blur(12px)",
//             background: "rgba(255,255,255,0.03)",
//           }}
//         >
//           <div style={{ overflowX: "auto" }}>
//             <table
//               style={{
//                 width: "100%",
//                 borderCollapse: "collapse",
//                 minWidth: "540px",
//               }}
//             >
//               {/* Head */}
//               <thead>
//                 <tr
//                   style={{
//                     background:
//                       "linear-gradient(90deg, rgba(226,201,110,0.14), rgba(226,201,110,0.04))",
//                     borderBottom: "1px solid rgba(226,201,110,0.22)",
//                   }}
//                 >
//                   {[
//                     { label: "#", w: "48px" },
//                     { label: "Phone Contact", w: "160px" },
//                     { label: "Amount Expression  ( + − × ÷ )", w: "auto" },
//                     { label: "Total", w: "120px" },
//                     { label: "", w: "48px" },
//                   ].map((col, i) => (
//                     <th
//                       key={i}
//                       style={{
//                         padding: "14px 14px",
//                         textAlign: i === 3 ? "right" : "left",
//                         fontSize: "11px",
//                         fontWeight: "bold",
//                         textTransform: "uppercase",
//                         letterSpacing: "0.14em",
//                         color: "#e2c96e",
//                         width: col.w,
//                         whiteSpace: "nowrap",
//                         fontFamily: "'Georgia', serif",
//                       }}
//                     >
//                       {col.label}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>

//               {/* Body */}
//               <tbody>
//                 {rows.map((row, index) => {
//                   const { val, err } = safeEval(row.expr);
//                   const hasVal = val !== null && !err;
//                   const isEven = index % 2 === 0;

//                   return (
//                     <Row
//                       key={row.id}
//                       row={row}
//                       index={index}
//                       isEven={isEven}
//                       hasVal={hasVal}
//                       val={val}
//                       err={err}
//                       onUpdate={updateRow}
//                       onDelete={deleteRow}
//                     />
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>

//           {/* Footer */}
//           <div
//             style={{
//               padding: "14px 18px",
//               borderTop: "1px solid rgba(226,201,110,0.1)",
//               background: "rgba(0,0,0,0.18)",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//               flexWrap: "wrap",
//               gap: "8px",
//             }}
//           >
//             <HoverButton onClick={addRow}>
//               <span style={{ fontSize: "18px", lineHeight: 1 }}>+</span>
//               &nbsp; নতুন Row যোগ করুন
//             </HoverButton>
//             <span
//               style={{ color: "rgba(255,255,255,0.28)", fontSize: "12px" }}
//             >
//               {rows.length} rows
//             </span>
//           </div>
//         </div>

//         {/* Grand Total */}
//         <div
//           style={{
//             marginTop: "16px",
//             display: "flex",
//             justifyContent: "flex-end",
//           }}
//         >
//           <div
//             style={{
//               padding: "14px 24px",
//               borderRadius: "12px",
//               background: "rgba(226,201,110,0.1)",
//               border: "1px solid rgba(226,201,110,0.3)",
//               display: "flex",
//               alignItems: "center",
//               gap: "20px",
//             }}
//           >
//             <span
//               style={{
//                 fontSize: "11px",
//                 textTransform: "uppercase",
//                 letterSpacing: "0.16em",
//                 color: "rgba(226,201,110,0.65)",
//                 fontFamily: "'Georgia', serif",
//               }}
//             >
//               Grand Total
//             </span>
//             <span
//               style={{
//                 fontSize: "clamp(18px, 4vw, 26px)",
//                 fontWeight: "bold",
//                 color: "#e2c96e",
//                 fontFamily: "'Georgia', serif",
//               }}
//             >
//               {(Math.round(grandTotal * 100) / 100).toLocaleString()}
//             </span>
//           </div>
//         </div>

//         {/* Hint */}
//         <p
//           style={{
//             textAlign: "center",
//             marginTop: "16px",
//             fontSize: "12px",
//             color: "rgba(255,255,255,0.22)",
//             letterSpacing: "0.04em",
//           }}
//         >
//           * = গুণ &nbsp;|&nbsp; / = ভাগ &nbsp;|&nbsp; Enter চাপলে হিসাব হবে
//         </p>
//       </div>
//     </div>
//   );
// }

// /* ── Row component ── */
// function Row({ row, index, isEven, hasVal, val, err, onUpdate, onDelete }) {
//   const [hovered, setHovered] = useState(false);

//   const bgColor = hovered
//     ? "rgba(226,201,110,0.07)"
//     : isEven
//     ? "rgba(255,255,255,0.012)"
//     : "rgba(255,255,255,0.026)";

//   let totalBg = "rgba(255,255,255,0.04)";
//   let totalColor = "rgba(255,255,255,0.25)";
//   let totalBorder = "rgba(255,255,255,0.08)";
//   let totalText = "—";

//   if (err) {
//     totalBg = "rgba(255,60,60,0.12)";
//     totalColor = "#ff8080";
//     totalBorder = "rgba(255,80,80,0.3)";
//     totalText = "Invalid";
//   } else if (hasVal) {
//     totalBg = "rgba(226,201,110,0.15)";
//     totalColor = "#e2c96e";
//     totalBorder = "rgba(226,201,110,0.4)";
//     totalText = val.toLocaleString();
//   }

//   return (
//     <tr
//       style={{
//         background: bgColor,
//         borderBottom: "1px solid rgba(255,255,255,0.04)",
//         transition: "background 0.18s",
//       }}
//       onMouseEnter={() => setHovered(true)}
//       onMouseLeave={() => setHovered(false)}
//     >
//       {/* Serial */}
//       <td style={{ padding: "10px 12px", textAlign: "center" }}>
//         <span
//           style={{
//             display: "inline-flex",
//             alignItems: "center",
//             justifyContent: "center",
//             width: "28px",
//             height: "28px",
//             borderRadius: "50%",
//             background: "rgba(226,201,110,0.13)",
//             border: "1px solid rgba(226,201,110,0.28)",
//             color: "#e2c96e",
//             fontSize: "12px",
//             fontWeight: "bold",
//           }}
//         >
//           {index + 1}
//         </span>
//       </td>

//       {/* Phone */}
//       <td style={{ padding: "10px 10px" }}>
//         <GoldInput
//           type="tel"
//           placeholder="017XXXXXXXX"
//           value={row.phone}
//           onChange={(e) => onUpdate(row.id, "phone", e.target.value)}
//         />
//       </td>

//       {/* Expression */}
//       <td style={{ padding: "10px 10px" }}>
//         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//           <GoldInput
//             type="text"
//             placeholder="500 + 200 - 50 * 2"
//             value={row.expr}
//             onChange={(e) => onUpdate(row.id, "expr", e.target.value)}
//             style={{ fontFamily: "monospace", fontSize: "13px" }}
//           />
//         </div>
//       </td>

//       {/* Total */}
//       <td style={{ padding: "10px 10px", textAlign: "right" }}>
//         <span
//           style={{
//             display: "inline-block",
//             padding: "6px 14px",
//             borderRadius: "8px",
//             background: totalBg,
//             color: totalColor,
//             border: `1px solid ${totalBorder}`,
//             fontSize: err ? "11px" : "14px",
//             fontWeight: "bold",
//             minWidth: "80px",
//             textAlign: "center",
//             transition: "all 0.25s ease",
//             fontFamily: "'Georgia', serif",
//           }}
//         >
//           {totalText}
//         </span>
//       </td>

//       {/* Delete */}
//       <td style={{ padding: "10px 8px", textAlign: "center" }}>
//         <DeleteBtn onClick={() => onDelete(row.id)} visible={hovered} />
//       </td>
//     </tr>
//   );
// }

// /* ── Delete button ── */
// function DeleteBtn({ onClick, visible }) {
//   const [hov, setHov] = useState(false);
//   return (
//     <button
//       onClick={onClick}
//       style={{
//         width: "28px",
//         height: "28px",
//         borderRadius: "50%",
//         border: "1px solid rgba(255,80,80,0.3)",
//         background: hov ? "rgba(255,80,80,0.28)" : "rgba(255,80,80,0.12)",
//         color: "#ff8080",
//         fontSize: "16px",
//         cursor: "pointer",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         opacity: visible ? 1 : 0,
//         transition: "opacity 0.2s, background 0.2s",
//         lineHeight: 1,
//       }}
//       onMouseEnter={() => setHov(true)}
//       onMouseLeave={() => setHov(false)}
//     >
//       ×
//     </button>
//   );
// }

// /* ── Gold hover button ── */
// function HoverButton({ onClick, children }) {
//   const [hov, setHov] = useState(false);
//   return (
//     <button
//       onClick={onClick}
//       style={{
//         display: "flex",







//         alignItems: "center",
//         gap: "6px",
//         padding: "8px 16px",
//         borderRadius: "8px",
//         border: "1px solid rgba(226,201,110,0.28)",
//         background: hov
//           ? "rgba(226,201,110,0.18)"
//           : "rgba(226,201,110,0.08)",
//         color: "#e2c96e",
//         fontSize: "14px",
//         cursor: "pointer",
//         fontFamily: "'Georgia', serif",
//         transition: "background 0.2s",
//       }}
//       onMouseEnter={() => setHov(true)}
//       onMouseLeave={() => setHov(false)}
//     >
//       {children}
//     </button>
//   );
// }