/* ================================================================
   JERSEY GIRL SEASONING — SETTINGS (edit these few lines only)
   ================================================================ */
const SETTINGS = {
  // Paste your PayPal Business "Client ID" here (developer.paypal.com > Apps & Credentials > Live).
  // "sb" = test mode. Customers can pay with PayPal, Venmo, Pay Later, or any debit/credit card.
  PAYPAL_CLIENT_ID: "sb",
  // While PayPal is in test mode, checkout sends customers to the store that already takes real payments.
  LIVE_STORE_URL: "https://www.jerseygirlseasoning.net/shop",
  BUSINESS_EMAIL: "jerseygirlseasoning@gmail.com", // orders, reviews & contact messages go here
  SHIPPING_FLAT: 4.95,          // flat shipping per order
  FREE_SHIPPING_OVER: 30,       // free shipping when subtotal reaches this (set 0 to turn off)
};

const PRODUCTS = [
  { id: "best-seller", name: "Jersey Girl Seasoning", sub: "Best Seller", price: 6, img: "assets/bestseller.jpg", tag: "Best Seller",
    desc: "The can everybody's talking about. Bold, savory, all-purpose flavor for any dish.",
    info: "Organic, non-GMO, chemical-free and halal. All-purpose. Great on chicken, seafood, veggies, potatoes and more." },
  { id: "original", name: "Jersey Girl Seasoning", sub: "Original Recipe", price: 6, img: "assets/original.jpg", tag: "Original",
    desc: "Bold, savory and versatile. Perfect for grilling, roasting, sautéing, meats, vegetables and soups.",
    info: "A carefully crafted organic, non-GMO, chemical-free all-purpose blend that transforms everyday meals. Created by a passionate Black woman-owned company, it's a celebration of flavor, culture and quality." },
  { id: "no-salt", name: "Jersey Girl Seasoning", sub: "No-Salt", price: 6, img: "assets/nosalt.jpg", tag: "No Salt", purple: true,
    desc: "All the bold taste of the original, without the salt. Made for my mom's heart-healthy, no-salt diet.",
    info: "The blend that started it all: created for my mom, Wendy Bennett, when heart failure put her on a no-salt diet. Organic, non-GMO, chemical-free and salt-free. Perfect for low-sodium diets, heart-healthy cooking, or anyone who prefers less salt. Great for meats, veggies and more." },
];

/* ---------------- helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const money = n => "$" + n.toFixed(2);
let cart = {}; // id -> qty (in-memory)
const qtyPick = {}; PRODUCTS.forEach(p => qtyPick[p.id] = 1);

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }

/* ---------------- products ---------------- */
function renderProducts() {
  $("#products").innerHTML = PRODUCTS.map(p => `
    <article class="product">
      <div class="product__img"><img src="${p.img}" alt="${p.name} ${p.sub} can" loading="lazy"><span class="tag ${p.purple ? "tag--purple" : ""}">${p.tag}</span></div>
      <div class="product__body">
        <h3>${p.name}<br><small style="color:var(--pink-600);font-family:var(--font-b);font-weight:700;font-size:.95rem">${p.sub}</small></h3>
        <p>${p.desc}</p>
        <details class="details"><summary>Product info</summary><p>${p.info}</p></details>
        <div class="product__row">
          <span class="price">${money(p.price)}</span>
          <div class="qty" aria-label="Quantity">
            <button type="button" data-q="-1" data-id="${p.id}" aria-label="Less">&minus;</button>
            <span id="q-${p.id}">1</span>
            <button type="button" data-q="1" data-id="${p.id}" aria-label="More">+</button>
          </div>
        </div>
        <button class="btn btn--primary btn--block" data-add="${p.id}">Add to cart</button>
      </div>
    </article>`).join("");
}
document.addEventListener("click", e => {
  const q = e.target.closest("[data-q]");
  if (q) { const id = q.dataset.id; qtyPick[id] = Math.max(1, Math.min(48, qtyPick[id] + +q.dataset.q)); $("#q-" + id).textContent = qtyPick[id]; }
  const a = e.target.closest("[data-add]");
  if (a) { const id = a.dataset.add; cart[id] = (cart[id] || 0) + qtyPick[id]; qtyPick[id] = 1; $("#q-" + id).textContent = 1; updateCart(); openCart(); }
  const c = e.target.closest("[data-cq]");
  if (c) { const id = c.dataset.id; cart[id] = (cart[id] || 0) + +c.dataset.cq; if (cart[id] <= 0) delete cart[id]; updateCart(); }
  const r = e.target.closest("[data-remove]");
  if (r) { delete cart[r.dataset.remove]; updateCart(); }
  if (e.target.closest("[data-close]")) closeCart();
});

/* ---------------- cart ---------------- */
function totals() {
  const subtotal = Object.entries(cart).reduce((s, [id, q]) => s + PRODUCTS.find(p => p.id === id).price * q, 0);
  const free = SETTINGS.FREE_SHIPPING_OVER > 0 && subtotal >= SETTINGS.FREE_SHIPPING_OVER;
  const shipping = subtotal === 0 || free ? 0 : SETTINGS.SHIPPING_FLAT;
  return { subtotal, shipping, total: subtotal + shipping, free };
}
function updateCart() {
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const b = $("#cartCount"); b.textContent = count; b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  const items = Object.entries(cart);
  $("#cartItems").innerHTML = items.length ? items.map(([id, q]) => {
    const p = PRODUCTS.find(x => x.id === id);
    return `<div class="cart-item"><img src="${p.img}" alt="">
      <div><h4>${p.sub}</h4>
        <div class="qty"><button data-cq="-1" data-id="${id}" aria-label="Less">&minus;</button><span>${q}</span><button data-cq="1" data-id="${id}" aria-label="More">+</button></div>
        <button class="remove" data-remove="${id}">Remove</button></div>
      <span class="amt">${money(p.price * q)}</span></div>`;
  }).join("") : `<div class="cart-empty"><p><b>Your cart is empty.</b></p><p>Add a can or two of flavor.</p><a href="#shop" class="btn btn--primary" data-close>Shop seasonings</a></div>`;
  const t = totals();
  $("#subtotal").textContent = money(t.subtotal);
  $("#shipping").textContent = t.subtotal === 0 ? money(0) : (t.free ? "FREE" : money(t.shipping));
  $("#total").textContent = money(t.total);
  const left = SETTINGS.FREE_SHIPPING_OVER - t.subtotal;
  $("#shipNote").textContent = t.subtotal > 0 && SETTINGS.FREE_SHIPPING_OVER > 0 ? (t.free ? "You've got free shipping." : `Add ${money(left)} more for free shipping.`) : "";
  $("#cartFoot").style.display = items.length ? "" : "none";
}
function openCart() { $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); $("#overlay").hidden = false; loadPayPal(); $("#cartClose").focus(); }
function closeCart() { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); $("#overlay").hidden = true; }
$("#cartOpen").onclick = openCart; $("#cartClose").onclick = closeCart; $("#overlay").onclick = closeCart;
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeCart(); $("#thanks").hidden = true; } });

/* ---------------- PayPal / Venmo / Pay Later / Cards ---------------- */
let ppLoading = false, ppReady = false;
function loadPayPal() {
  if (ppReady || ppLoading) return;
  if (SETTINGS.PAYPAL_CLIENT_ID === "sb") {
    ppReady = true;
    document.querySelectorAll("#cartFoot > p").forEach(p => { if (p.textContent.includes("Secure checkout by PayPal")) p.hidden = true; });
    $("#paypal-buttons").innerHTML = `<a class="btn btn--primary" style="width:100%;justify-content:center;text-align:center" href="${SETTINGS.LIVE_STORE_URL}">Continue to secure checkout</a><p class="small" style="margin-top:10px">You'll choose your cans and pay in our current store. Shipping is confirmed there.</p>`;
    return;
  }
  ppLoading = true;
  const s = document.createElement("script");
  s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(SETTINGS.PAYPAL_CLIENT_ID)}&currency=USD&intent=capture&enable-funding=venmo,paylater,card&components=buttons`;
  s.onload = () => { ppReady = true; renderPayPal(); };
  s.onerror = () => { $("#payFallback").hidden = false; };
  document.head.appendChild(s);
  setTimeout(() => { if (!ppReady) $("#payFallback").hidden = false; }, 9000);
}
function orderSummary() {
  return Object.entries(cart).map(([id, q]) => { const p = PRODUCTS.find(x => x.id === id); return `${q} x ${p.name} (${p.sub})`; }).join(", ");
}
function renderPayPal() {
  if (!window.paypal) return;
  paypal.Buttons({
    style: { layout: "vertical", shape: "pill", color: "gold", label: "checkout", height: 46 },
    createOrder: (data, actions) => {
      const t = totals();
      return actions.order.create({
        purchase_units: [{
          description: "Jersey Girl Seasoning order",
          amount: { currency_code: "USD", value: t.total.toFixed(2),
            breakdown: { item_total: { currency_code: "USD", value: t.subtotal.toFixed(2) }, shipping: { currency_code: "USD", value: t.shipping.toFixed(2) } } },
          items: Object.entries(cart).map(([id, q]) => { const p = PRODUCTS.find(x => x.id === id); return { name: `${p.name} - ${p.sub}`.slice(0, 127), quantity: String(q), unit_amount: { currency_code: "USD", value: p.price.toFixed(2) }, category: "PHYSICAL_GOODS" }; })
        }],
        application_context: { shipping_preference: "GET_FROM_FILE", brand_name: "Jersey Girl Seasoning" }
      });
    },
    onApprove: (data, actions) => actions.order.capture().then(details => {
      const name = details?.payer?.name?.given_name || "friend";
      const summary = orderSummary(); const total = money(totals().total);
      notify("New order", { order_id: details.id, customer: name, email: details?.payer?.email_address || "", items: summary, total });
      cart = {}; updateCart(); closeCart();
      $("#thanksMsg").textContent = `Thank you, ${name}! Your order (${summary}) is confirmed. A receipt is on its way to your email.`;
      $("#thanks").hidden = false; $("#thanksClose").focus();
    }),
    onError: () => toast("Payment didn't go through. Please try again."),
  }).render("#paypal-buttons").catch(() => { $("#payFallback").hidden = false; });
}
$("#thanksClose").onclick = () => $("#thanks").hidden = true;

/* ---------------- email delivery (FormSubmit, free) ---------------- */
function notify(subject, fields) {
  return fetch(`https://formsubmit.co/ajax/${SETTINGS.BUSINESS_EMAIL}`, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ _subject: `Jersey Girl Seasoning: ${subject}`, _template: "table", _captcha: "false", ...fields })
  }).then(r => r.ok);
}

function validate(form) {
  let ok = true;
  form.querySelectorAll("[required]").forEach(el => {
    const bad = !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
    el.classList.toggle("invalid", bad); if (bad) ok = false;
  });
  return ok;
}
function wireForm(id, subject, onDone) {
  const f = $(id), msg = f.querySelector(".form__msg"), btn = f.querySelector("button[type=submit]");
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f._honey && f._honey.value) return;
    if (!validate(f)) { msg.className = "form__msg err"; msg.textContent = "Please fill in the highlighted fields."; return; }
    const data = Object.fromEntries(new FormData(f)); delete data._honey;
    btn.disabled = true; const label = btn.textContent; btn.textContent = "Sending…";
    let sent = false; try { sent = await notify(subject, data); } catch (_) {}
    btn.disabled = false; btn.textContent = label;
    if (!sent) { msg.className = "form__msg err"; msg.innerHTML = `Couldn't send right now. Please email <a href="mailto:${SETTINGS.BUSINESS_EMAIL}">${SETTINGS.BUSINESS_EMAIL}</a>.`; return; }
    onDone && onDone(data);
    msg.className = "form__msg ok";
    msg.textContent = id === "#reviewForm" ? "Thank you! Your review was sent and will appear after approval." : "Thank you! Your message was sent. I'll get back to you soon.";
    f.reset();
  });
}

/* ---------------- reviews ----------------
   Approved testimonials go in this list. To publish one, copy it from your email into APPROVED_REVIEWS. */
const APPROVED_REVIEWS = [
  // { name: "Tasha M.", city: "Sacramento, CA", rating: 5, product: "Original Recipe", message: "Put it on my wings and my family wiped the plate clean." },
];
const sessionReviews = [];
function renderReviews() {
  const all = [...sessionReviews, ...APPROVED_REVIEWS];
  $("#reviewList").innerHTML = all.length ? all.map(r => `
    <article class="review"><div class="stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
    <p>"${esc(r.message)}"</p><small><b>${esc(r.name)}</b>${r.city ? " · " + esc(r.city) : ""} · ${esc(r.product)}${r.pending ? " · pending approval" : ""}</small></article>`).join("")
    : `<div class="empty"><b>Be the first to share your story.</b>Tell everyone what you cooked with Jersey Girl Seasoning.</div>`;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------- nav ---------------- */
$("#menuBtn").onclick = () => { const m = $("#mobileNav"); const o = m.classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); };
document.querySelectorAll("#mobileNav a").forEach(a => a.onclick = () => { $("#mobileNav").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false"); });

/* ---------------- init ---------------- */
$("#yr").textContent = new Date().getFullYear();
renderProducts(); updateCart(); renderReviews();
wireForm("#reviewForm", "New testimonial (approve to publish)", d => { sessionReviews.unshift({ ...d, rating: +d.rating, pending: true }); renderReviews(); });
wireForm("#contactForm", "New contact message");
