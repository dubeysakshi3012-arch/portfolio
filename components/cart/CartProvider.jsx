'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from 'react';

const FORMSPREE =
  process.env.NEXT_PUBLIC_FORMSPREE_URL || 'https://formspree.io/f/xpqblnjj';

// price strings like "1,20,000" or "70,000+" or "+30%" or "2,000/mo"
function parseRupees(p) {
  if (!p) return 0;
  if (p.startsWith('+')) return 0; // percentage uplift
  const n = parseInt(p.replace(/[^\d]/g, ''), 10);
  return isNaN(n) ? 0 : n;
}

function fmtINR(n) {
  return n.toLocaleString('en-IN');
}

const CartContext = createContext(null);

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);

  const add = (item) => {
    setItems((prev) => {
      // unique key per item
      const exists = prev.find((x) => x.id === item.id);
      if (exists) return prev; // already in cart
      // restriction: only one retainer plan at a time
      if (item.kind === 'retainer') {
        const filtered = prev.filter((x) => x.kind !== 'retainer');
        return [...filtered, item];
      }
      return [...prev, item];
    });
    setOpen(true);
  };

  const remove = (id) => setItems((prev) => prev.filter((x) => x.id !== id));
  const clear = () => { setItems([]); setCheckout(false); };
  const has = (id) => items.some((x) => x.id === id);

  const total = useMemo(() => items.reduce((s, x) => s + (x.priceNum || 0), 0), [items]);

  return (
    <CartContext.Provider value={{ items, add, remove, clear, has, open, setOpen, checkout, setCheckout, total }}>
      {children}
      <FloatingCartBtn />
      <CartDrawer />
    </CartContext.Provider>
  );
}

// helper: turn a raw price string into addable item
export function makeCartItem(kind, group, name, priceStr, meta = {}) {
  const num = parseRupees(priceStr);
  return {
    id: `${kind}::${group}::${name}`,
    kind,         // 'retainer' | 'trial' | 'dev' | 'addon'
    group,        // platform combo / dev category / etc.
    name,         // tier or item name
    price: priceStr,
    priceNum: num,
    ...meta,
  };
}

// ─── Floating cart button ───
const FloatingCartBtn = () => {
  const { items, total, open, setOpen } = useContext(CartContext);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mq.matches);
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (open) return null;
  return (
    <button
      onClick={() => setOpen(true)}
      style={{
        position: 'fixed',
        zIndex: 1000,
        right: isMobile ? 20 : 'auto',
        top: isMobile ? 20 : 'auto',
        left: isMobile ? 'auto' : '43%',
        bottom: isMobile ? 'auto' : 'max(20px, env(safe-area-inset-bottom, 20px))',
        transform: isMobile ? 'none' : 'translateX(290px)',
        background: 'var(--ink)', color: 'var(--paper)',
        border: 'none', cursor: 'pointer',
        padding: '14px 20px', borderRadius: 999,
        display: 'flex', alignItems: 'center', gap: 14,
        fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase',
        boxShadow: '0 12px 28px -10px rgba(0,0,0,0.4)',
      }}
    >
      <span style={{ position: 'relative' }}>
        🛒
        {items.length > 0 && (
          <span style={{
            position: 'absolute', top: -8, right: -10,
            background: 'var(--accent)', color: 'var(--ink)',
            borderRadius: 999, padding: '2px 6px',
            fontSize: 10, fontWeight: 700, minWidth: 18, textAlign: 'center',
          }}>{items.length}</span>
        )}
      </span>
      {items.length > 0 && (
        <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-serif)', fontSize: 16, letterSpacing: 0, textTransform: 'none' }}>
          ₹{fmtINR(total)}
        </span>
      )}
    </button>
  );
};

// ─── Cart Drawer ───
const CartDrawer = () => {
  const { items, remove, open, setOpen, checkout, setCheckout, total, clear } = useContext(CartContext);

  if (!open) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={() => setOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(20,15,8,0.5)', backdropFilter: 'blur(2px)' }} />

      <div style={{
        position: 'relative', width: 'min(540px, 100%)', height: '100%',
        background: 'var(--paper)', boxShadow: '-30px 0 60px -20px rgba(0,0,0,0.4)',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* header */}
        <div style={{ padding: '24px 28px', borderBottom: '1px solid var(--rule)', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>
              {checkout ? 'Step 2 — Your details' : 'Step 1 — Your cart'}
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 32, marginTop: 4 }}>
              {checkout ? 'Almost there.' : items.length === 0 ? 'Your cart is empty' : `${items.length} item${items.length>1?'s':''} picked`}
            </div>
          </div>
          <button onClick={() => setOpen(false)} style={{ background: 'transparent', border: 'none', fontSize: 28, cursor: 'pointer', color: 'var(--ink)', lineHeight: 1 }}>×</button>
        </div>

        {/* body */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px 28px' }}>
          {!checkout && items.length === 0 && (
            <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--ink-soft)', fontSize: 16 }}>
              Browse the pricing section and tap "Add" on anything that looks right. You can mix the trial, a retainer, dev work, and add-ons.
            </div>
          )}

          {!checkout && items.map((it) => (
            <div key={it.id} style={{ padding: '18px 0', borderBottom: '1px solid var(--rule)', display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>
                  {it.group}
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginTop: 2 }}>{it.name}</div>
                {it.subtitle && (
                  <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>{it.subtitle}</div>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
                  {it.price.startsWith('+') ? it.price : '₹' + it.price}
                </div>
                <button onClick={() => remove(it.id)} style={{ marginTop: 6, background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-soft)', padding: 0 }}>
                  Remove
                </button>
              </div>
            </div>
          ))}

          {checkout && <CheckoutForm />}
        </div>

        {/* footer */}
        {!checkout && items.length > 0 && (
          <div style={{ padding: '20px 28px 24px', borderTop: '1px solid var(--rule)', background: 'var(--paper-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>Subtotal · starting</span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 32 }}>₹{fmtINR(total)}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 12, color: 'var(--ink-soft)', marginBottom: 14 }}>
              Final quote confirmed on the discovery call. GST extra.
            </div>
            <button onClick={() => setCheckout(true)} style={{
              width: '100%', padding: '16px', background: 'var(--ink)', color: 'var(--paper)',
              border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)',
              fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase',
            }}>
              Book appointment →
            </button>
            <button onClick={clear} style={{ width: '100%', marginTop: 8, padding: 8, background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>
              Clear cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Checkout Form ───
const CheckoutForm = () => {
  const { items, total, clear, setOpen } = useContext(CartContext);
  const [form, setForm] = useState({ name: '', email: '', mobile: '', brand: '', date: '', notes: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.mobile) return;
    setStatus('sending');
    try {
      const cartSummary = items.map(i => `• ${i.group} — ${i.name} (${i.price.startsWith('+') ? i.price : '₹' + i.price})`).join('\n');
      const res = await fetch(FORMSPREE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `New booking from ${form.name} — ₹${fmtINR(total)}`,
          name: form.name,
          email: form.email,
          mobile: form.mobile,
          brand: form.brand,
          preferred_date: form.date,
          notes: form.notes,
          cart: cartSummary,
          subtotal: '₹' + fmtINR(total),
          item_count: items.length,
        }),
      });
      if (res.ok) {
        setStatus('sent');
        setTimeout(() => { clear(); setOpen(false); setStatus('idle'); }, 3500);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 56, color: 'var(--accent)' }}>✓</div>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 28, margin: '14px 0 8px' }}>Booking sent!</div>
        <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 16, color: 'var(--ink-soft)', maxWidth: 360, margin: '0 auto' }}>
          Thanks {form.name.split(' ')[0]} — Sakshi will get back to you on WhatsApp or email within 24 hours to confirm the slot.
        </p>
      </div>
    );
  }

  const fld = {
    width: '100%', padding: '10px 0', border: 'none', borderBottom: '1px solid var(--ink)',
    background: 'transparent', fontFamily: 'var(--font-serif)', fontSize: 17, color: 'var(--ink)', outline: 'none',
  };
  const lbl = { display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-soft)', marginBottom: 6 };

  return (
    <form onSubmit={submit}>
      <div style={{ marginBottom: 24, padding: 14, background: 'var(--paper-2)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.06em', color: 'var(--ink-soft)' }}>
        {items.length} item{items.length>1?'s':''} · ₹{fmtINR(total)} subtotal
      </div>

      <div style={{ display: 'grid', gap: 18 }}>
        <label><span style={lbl}>Your name *</span><input required value={form.name} onChange={update('name')} style={fld} /></label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <label><span style={lbl}>Email *</span><input required type="email" value={form.email} onChange={update('email')} style={fld} /></label>
          <label><span style={lbl}>Mobile / WhatsApp *</span><input required type="tel" value={form.mobile} onChange={update('mobile')} style={fld} /></label>
        </div>
        <label><span style={lbl}>Brand / business name</span><input value={form.brand} onChange={update('brand')} style={fld} /></label>
        <label><span style={lbl}>Preferred date for the call</span><input type="date" value={form.date} onChange={update('date')} style={fld} /></label>
        <label><span style={lbl}>Anything else?</span><textarea rows={3} value={form.notes} onChange={update('notes')} style={{ ...fld, resize: 'none' }} /></label>
      </div>

      {status === 'error' && (
        <div style={{ marginTop: 16, padding: 12, background: '#f3d8c8', color: '#7a2d10', fontFamily: 'var(--font-serif)', fontSize: 14 }}>
          Couldn't send — please try again or message +91 75006 73358 directly.
        </div>
      )}

      <button type="submit" disabled={status === 'sending'} style={{
        marginTop: 24, width: '100%', padding: '16px',
        background: 'var(--ink)', color: 'var(--paper)', border: 'none', cursor: status === 'sending' ? 'wait' : 'pointer',
        fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase',
        opacity: status === 'sending' ? 0.6 : 1,
      }}>
        {status === 'sending' ? 'Sending…' : 'Confirm & send →'}
      </button>
    </form>
  );
};

// ─── AddBtn — used inside pricing cells ───
export function AddBtn({ item, label = 'Add to cart', dark = false }) {
  const { add, has } = useContext(CartContext);
  const inCart = has(item.id);
  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (!inCart) add(item); }}
      disabled={inCart}
      style={{
        width: '100%', padding: '11px 14px',
        background: inCart ? 'transparent' : (dark ? 'var(--paper)' : 'var(--ink)'),
        color: inCart ? 'var(--ink-soft)' : (dark ? 'var(--ink)' : 'var(--paper)'),
        border: inCart ? '1px dashed var(--rule)' : 'none',
        fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase',
        cursor: inCart ? 'default' : 'pointer', borderRadius: 2,
      }}
    >
      {inCart ? '✓ In cart' : label + ' +'}
    </button>
  );
}
