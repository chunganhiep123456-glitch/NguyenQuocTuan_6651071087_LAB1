'use strict';
/* =========================================================
   VỊ NHÀ – app.js
   Các phần chính:
   1. Dữ liệu sản phẩm & hằng số
   2. Tiện ích (định dạng tiền, localStorage an toàn)
   3. Hiển thị sản phẩm (lọc / tìm kiếm / sắp xếp)
   4. Giỏ hàng (thêm, tăng giảm, xóa, phí ship)
   5. Xem nhanh sản phẩm + yêu thích
   6. Thanh toán (kiểm tra form, mã đơn)
   7. Hiệu ứng giao diện (menu, cuộn, đếm số, newsletter)
   ========================================================= */

/* ---------- 1. DỮ LIỆU ---------- */
const REGION_LABEL = { north: 'Miền Bắc', central: 'Miền Trung', south: 'Miền Nam' };
const FREE_SHIP_FROM = 500000;   // miễn phí ship từ mức này
const SHIP_FEE = 30000;          // phí ship đồng giá
const MAX_QTY = 20;
const PAGE_SIZE = 8;

const products = [
  { id: 1, name: 'Mật ong hoa nhãn', origin: 'Hưng Yên', category: 'north', price: 185000, old: 220000, img: 'mat-ong-hoa-nhan', tint: '#f1dfbd', badge: 'BÁN CHẠY', rating: 4.9, reviews: 32, weight: '500 ml', shelf: '24 tháng', storage: 'Nơi khô ráo, tránh nắng', desc: 'Mật ong nguyên chất thu hoạch vào mùa nhãn, màu vàng hổ phách, vị ngọt thanh và hậu thơm dịu. Dùng pha nước ấm, ăn cùng bánh mì hoặc làm nước chấm.' },
  { id: 2, name: 'Trà sen Tây Hồ', origin: 'Hà Nội', category: 'north', price: 240000, old: 0, img: 'tra-sen-tay-ho', tint: '#dce4c8', badge: 'ĐẶC SẢN', rating: 5.0, reviews: 18, weight: '100 g', shelf: '12 tháng', storage: 'Hộp kín, nơi khô mát', desc: 'Búp trà xanh được ướp thủ công với nhụy sen Tây Hồ qua nhiều ngày, cho hương thơm thanh khiết và hậu vị ngọt nhẹ. Thích hợp để thưởng trà hoặc làm quà biếu.' },
  { id: 3, name: 'Ô mai mơ gừng', origin: 'Hà Nội', category: 'north', price: 98000, old: 0, img: 'o-mai-mo-gung', tint: '#efd9c9', badge: '', rating: 4.8, reviews: 24, weight: '250 g', shelf: '6 tháng', storage: 'Hũ kín, nơi thoáng mát', desc: 'Mơ chín tẩm gừng theo công thức phố cổ: chua, mặn, ngọt và cay nhẹ hòa quyện. Món nhâm nhi trong những ngày se lạnh.' },
  { id: 4, name: 'Cốm làng Vòng', origin: 'Hà Nội', category: 'north', price: 135000, old: 0, img: 'com-lang-vong', tint: '#e0e8c6', badge: 'MÙA THU', rating: 4.7, reviews: 15, weight: '300 g', shelf: '7 ngày', storage: 'Ngăn mát tủ lạnh', desc: 'Cốm dẻo thơm làm từ lúa nếp non, gói trong lá sen. Ăn kèm chuối tiêu hoặc dùng làm chè cốm, xôi cốm.' },
  { id: 5, name: 'Mè xửng Huế', origin: 'Thừa Thiên Huế', category: 'central', price: 125000, old: 145000, img: 'me-xung-hue', tint: '#efdfbd', badge: '-14%', rating: 4.9, reviews: 41, weight: '250 g', shelf: '4 tháng', storage: 'Nơi khô ráo, tránh nóng', desc: 'Kẹo mè giòn dẻo kết hợp nha và mè rang thơm, miếng mỏng tan nhanh trong miệng. Món quà cố đô được yêu thích nhất.' },
  { id: 6, name: 'Tỏi Lý Sơn', origin: 'Quảng Ngãi', category: 'central', price: 160000, old: 0, img: 'toi-ly-son', tint: '#e3e4d5', badge: 'ĐẶC SẢN', rating: 4.8, reviews: 27, weight: '500 g', shelf: '6 tháng', storage: 'Treo nơi thoáng gió', desc: 'Tỏi cô đơn trồng trên đất đảo, củ nhỏ chắc, cay nhẹ và thơm đậm. Dùng ngâm mật ong hoặc nêm nếm hằng ngày.' },
  { id: 7, name: 'Tré Bình Định', origin: 'Bình Định', category: 'central', price: 145000, old: 0, img: 'tre-binh-dinh', tint: '#ecd5bd', badge: '', rating: 4.7, reviews: 16, weight: '300 g', shelf: '10 ngày', storage: 'Ngăn mát tủ lạnh', desc: 'Tré gói lá chuối, chua cay mặn ngọt đậm đà, ăn kèm rau thơm và bánh tráng. Hương vị khó quên của xứ nẫu.' },
  { id: 8, name: 'Cà phê Buôn Ma Thuột', origin: 'Đắk Lắk', category: 'central', price: 210000, old: 0, img: 'ca-phe-buon-ma-thuot', tint: '#e6d6c4', badge: 'MỚI', rating: 4.9, reviews: 22, weight: '500 g', shelf: '12 tháng', storage: 'Túi kín, tránh ẩm', desc: 'Cà phê rang xay từ vùng đất đỏ bazan, hương thơm đậm, vị đắng hài hòa và hậu ngọt. Pha phin hoặc pha máy đều ngon.' },
  { id: 9, name: 'Kẹo dừa Bến Tre', origin: 'Bến Tre', category: 'south', price: 85000, old: 0, img: 'keo-dua-ben-tre', tint: '#e4e6cb', badge: 'YÊU THÍCH', rating: 4.9, reviews: 56, weight: '300 g', shelf: '9 tháng', storage: 'Nơi khô ráo, thoáng mát', desc: 'Kẹo dừa dẻo thơm nấu từ nước cốt dừa tươi và mạch nha, từng viên được gói tay. Có vị truyền thống, lá dứa và sầu riêng.' },
  { id: 10, name: 'Hạt điều rang muối', origin: 'Bình Phước', category: 'south', price: 175000, old: 195000, img: 'hat-dieu-rang-muoi', tint: '#e8d8bf', badge: '-10%', rating: 4.9, reviews: 38, weight: '500 g', shelf: '6 tháng', storage: 'Hũ kín, tránh ẩm', desc: 'Hạt điều vỏ lụa rang củi với muối biển, vị bùi béo giòn tan. Món ăn vặt giàu dinh dưỡng, hợp làm quà Tết.' },
  { id: 11, name: 'Bánh pía Sóc Trăng', origin: 'Sóc Trăng', category: 'south', price: 110000, old: 0, img: 'banh-pia-soc-trang', tint: '#efdcbd', badge: '', rating: 4.8, reviews: 29, weight: '4 cái', shelf: '30 ngày', storage: 'Nơi khô mát', desc: 'Bánh pía vỏ nhiều lớp mỏng, nhân đậu xanh sầu riêng và trứng muối béo ngậy. Bánh đặc trưng của vùng Tây Nam Bộ.' },
  { id: 12, name: 'Xoài sấy Cao Lãnh', origin: 'Đồng Tháp', category: 'south', price: 120000, old: 0, img: 'xoai-say-cao-lanh', tint: '#f3e2b9', badge: '', rating: 4.6, reviews: 19, weight: '250 g', shelf: '8 tháng', storage: 'Túi kín, nơi khô ráo', desc: 'Xoài cát Cao Lãnh sấy dẻo, giữ vị ngọt tự nhiên, ít đường. Ăn vặt hoặc dùng kèm trà chiều.' }
];

/* ---------- 2. TIỆN ÍCH ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const money = n => new Intl.NumberFormat('vi-VN').format(n) + '₫';
const byId = id => products.find(p => p.id === id);
const imgSrc = p => `images/${p.img}.jpg`;
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
const norm = s => s.toLocaleLowerCase('vi').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); // tìm không dấu

// localStorage có thể bị chặn (chế độ riêng tư) nên luôn bọc try/catch
const store = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* bỏ qua */ } }
};

/* ---------- Trạng thái ---------- */
// Làm sạch giỏ hàng đã lưu: bỏ sản phẩm không còn tồn tại, ép số lượng hợp lệ
let cart = store.get('vi-nha-cart', [])
  .filter(x => x && byId(x.id))
  .map(x => ({ id: x.id, qty: Math.min(MAX_QTY, Math.max(1, Number(x.qty) || 1)) }));
let favs = store.get('vi-nha-favs', []).filter(id => byId(id));
let currentUser = store.get('vi-nha-user', null);
let couponApplied = store.get('vi-nha-coupon', '');
let activeCategory = 'all';
let currentPage = 1;
let toastTimer;
let modalProductId = null;
let modalQty = 1;
let lastFocus = null;

const grid = $('#productGrid');
const searchInput = $('#searchInput');
const sortSelect = $('#sortSelect');
const cartDrawer = $('#cartDrawer');
const overlay = $('#overlay');
const productModal = $('#productModal');
const checkoutModal = $('#checkoutModal');
const authModal = $('#authModal');

/* ---------- TÀI KHOẢN DEMO ---------- */
function renderAccountState() {
  const forms = $('#authForms'), panel = $('#accountPanel');
  if (currentUser && currentUser.name && currentUser.email) {
    $('#accountLabel').textContent = currentUser.name.trim().split(/\s+/).slice(-1)[0];
    $('#accountButton').setAttribute('aria-label', `Tài khoản ${currentUser.name}`);
    $('#accountWelcome').textContent = `Xin chào, ${currentUser.name}!`;
    $('#accountEmail').textContent = currentUser.email;
    forms.hidden = true;
    panel.hidden = false;
  } else {
    currentUser = null;
    $('#accountLabel').textContent = 'Tài khoản';
    $('#accountButton').setAttribute('aria-label', 'Đăng nhập hoặc đăng ký');
    forms.hidden = false;
    panel.hidden = true;
    setAuthMode('login');
  }
}

function setAuthMode(mode) {
  const login = mode === 'login';
  $('#loginForm').hidden = !login;
  $('#registerForm').hidden = login;
  $('#loginTab').classList.toggle('active', login);
  $('#registerTab').classList.toggle('active', !login);
  $('#loginTab').setAttribute('aria-selected', login);
  $('#registerTab').setAttribute('aria-selected', !login);
  $('#authTitle').textContent = login ? 'Chào mừng bạn đến Vị Nhà' : 'Tạo tài khoản Vị Nhà';
  $('#authMessage').textContent = '';
}

async function hashPassword(password, salt) {
  if (!window.crypto || !crypto.subtle) throw new Error('secure-crypto-unavailable');
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
  if (!window.crypto || !crypto.getRandomValues) throw new Error('secure-crypto-unavailable');
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function openAccount() {
  renderAccountState();
  openLayer(authModal);
}

$('#accountButton').addEventListener('click', openAccount);
$$('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => setAuthMode(tab.dataset.authTab)));

$('#registerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const name = String(data.get('name')).trim();
  const email = String(data.get('email')).trim().toLocaleLowerCase('vi');
  const password = String(data.get('password'));
  const confirmPassword = String(data.get('confirmPassword'));
  const message = $('#authMessage');
  if (name.length < 2) { message.textContent = 'Nhập họ tên có ít nhất 2 ký tự nhé.'; return; }
  if (password.length < 8) { message.textContent = 'Mật khẩu cần có ít nhất 8 ký tự.'; return; }
  if (password !== confirmPassword) { message.textContent = 'Hai mật khẩu chưa trùng khớp.'; return; }
  const users = store.get('vi-nha-users', []);
  if (users.some(user => user.email === email)) { message.textContent = 'Email này đã có tài khoản. Hãy đăng nhập nhé.'; setAuthMode('login'); $('#loginForm [name="email"]').value = email; return; }
  try {
    const salt = createSalt();
    const passwordHash = await hashPassword(password, salt);
    users.push({ name, email, salt, passwordHash });
    if (!store.set('vi-nha-users', users)) throw new Error('storage-unavailable');
    currentUser = { name, email };
    store.set('vi-nha-user', currentUser);
    e.currentTarget.reset();
    renderAccountState();
    closeLayers();
    showToast(`Tạo tài khoản thành công. Chào mừng ${name}!`);
  } catch (error) {
    message.textContent = error.message === 'secure-crypto-unavailable'
      ? 'Trình duyệt chưa hỗ trợ mã hóa demo. Hãy mở bằng trình duyệt hiện đại.'
      : 'Không thể lưu tài khoản trên trình duyệt này. Bạn thử lại nhé.';
  }
});

$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const email = String(data.get('email')).trim().toLocaleLowerCase('vi');
  const password = String(data.get('password'));
  const message = $('#authMessage');
  const user = store.get('vi-nha-users', []).find(item => item.email === email);
  if (!user) { message.textContent = 'Chưa tìm thấy tài khoản này. Bạn có thể tạo tài khoản mới.'; return; }
  try {
    if (await hashPassword(password, user.salt) !== user.passwordHash) { message.textContent = 'Email hoặc mật khẩu chưa đúng.'; return; }
    currentUser = { name: user.name, email: user.email };
    store.set('vi-nha-user', currentUser);
    e.currentTarget.reset();
    renderAccountState();
    closeLayers();
    showToast(`Bạn đã đăng nhập, ${currentUser.name}.`);
  } catch {
    message.textContent = 'Chưa thể chạy xác thực demo trên trình duyệt này.';
  }
});

$('#logoutButton').addEventListener('click', () => {
  currentUser = null;
  store.remove('vi-nha-user');
  renderAccountState();
  closeLayers();
  showToast('Bạn đã đăng xuất.');
});

/* ---------- 3. DANH SÁCH SẢN PHẨM ---------- */
function getVisibleProducts() {
  const term = norm(searchInput.value.trim());
  const minPrice = Number($('#priceMinRange').value);
  const maxPrice = Number($('#priceMaxRange').value);
  let list = products.filter(p => {
    const inCategory = activeCategory === 'all' || (activeCategory === 'fav' ? favs.includes(p.id) : p.category === activeCategory);
    return inCategory && p.price >= minPrice && p.price <= maxPrice && norm(`${p.name} ${p.origin} ${REGION_LABEL[p.category]}`).includes(term);
  });
  switch (sortSelect.value) {
    case 'price-asc': list.sort((a, b) => a.price - b.price); break;
    case 'price-desc': list.sort((a, b) => b.price - a.price); break;
    case 'rating': list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews); break;
    case 'name': list.sort((a, b) => a.name.localeCompare(b.name, 'vi')); break;
  }
  return list;
}

function productCard(p) {
  const isFav = favs.includes(p.id);
  return `
  <article class="product-card">
    <div class="product-image" style="--tint:${p.tint}">
      ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      <button class="fav-btn card-fav ${isFav ? 'on' : ''}" data-fav="${p.id}" aria-pressed="${isFav}" aria-label="${isFav ? 'Bỏ yêu thích' : 'Yêu thích'} ${p.name}">${isFav ? '♥' : '♡'}</button>
      <button class="image-btn" data-view="${p.id}" aria-label="Xem nhanh ${p.name}">
        <img src="${imgSrc(p)}" alt="${p.name}" width="400" height="400" loading="lazy">
      </button>
      <button class="quick-add" data-add="${p.id}" aria-label="Thêm ${p.name} vào giỏ">+</button>
    </div>
    <div class="product-meta">
      <div class="product-origin">${p.origin} · ${REGION_LABEL[p.category]}</div>
      <h3 class="product-title"><button data-view="${p.id}">${p.name}</button></h3>
      <div class="product-bottom">
        <span class="product-price">${money(p.price)}${p.old ? `<span class="product-old">${money(p.old)}</span>` : ''}</span>
        <span class="rating"><b>★</b> ${p.rating.toFixed(1)} <span>(${p.reviews})</span></span>
      </div>
    </div>
  </article>`;
}

function renderProducts() {
  const filtered = getVisibleProducts();
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, pageCount);
  const first = (currentPage - 1) * PAGE_SIZE;
  const shown = filtered.slice(first, first + PAGE_SIZE);
  grid.innerHTML = shown.map(productCard).join('');
  $('#emptyState').hidden = filtered.length !== 0;
  $('#resultCount').textContent = filtered.length ? `Hiển thị ${first + 1}–${first + shown.length} / ${filtered.length} sản phẩm` : '';
  $('#favCount').textContent = favs.length;
  renderPagination(pageCount, filtered.length);
}

function renderPagination(pageCount, itemCount) {
  const nav = $('#pagination');
  nav.hidden = itemCount <= PAGE_SIZE;
  if (nav.hidden) { nav.innerHTML = ''; return; }
  nav.innerHTML = `<button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Trang trước">‹</button>` +
    Array.from({ length: pageCount }, (_, i) => `<button type="button" data-page="${i + 1}" class="${currentPage === i + 1 ? 'active' : ''}" ${currentPage === i + 1 ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') +
    `<button type="button" data-page="${currentPage + 1}" ${currentPage === pageCount ? 'disabled' : ''} aria-label="Trang sau">›</button>`;
}

function updatePriceLabels() {
  $('#priceMinLabel').textContent = money(Number($('#priceMinRange').value));
  $('#priceMaxLabel').textContent = money(Number($('#priceMaxRange').value));
}

const latestProductIds = [12, 4, 8, 2, 11, 10];
let latestStart = 0;
function renderLatestProducts() {
  const ids = [...latestProductIds.slice(latestStart), ...latestProductIds.slice(0, latestStart)].slice(0, 3);
  $('#latestGrid').innerHTML = ids.map(id => {
    const p = byId(id);
    return `<article class="latest-card"><button class="latest-image" data-view="${p.id}" aria-label="Xem ${p.name}"><img src="${imgSrc(p)}" alt="${p.name}" loading="lazy"></button><div><small>${REGION_LABEL[p.category]} · ${p.origin}</small><h3><button data-view="${p.id}">${p.name}</button></h3><b>${money(p.price)}</b><button class="latest-add" data-add="${p.id}" aria-label="Thêm ${p.name} vào giỏ">+</button></div></article>`;
  }).join('');
}

function setCategory(cat) {
  activeCategory = cat;
  currentPage = 1;
  $$('.filter-chip').forEach(chip => {
    const on = chip.dataset.category === cat;
    chip.classList.toggle('selected', on);
    chip.setAttribute('aria-pressed', on);
  });
  renderProducts();
}

function resetFilters() {
  searchInput.value = '';
  $('#heroSearchInput').value = '';
  sortSelect.value = 'featured';
  $('#priceMinRange').value = $('#priceMinRange').min;
  $('#priceMaxRange').value = $('#priceMaxRange').max;
  updatePriceLabels();
  currentPage = 1;
  setCategory('all');
}

/* ---------- 4. GIỎ HÀNG ---------- */
function cartTotals() {
  const count = cart.reduce((n, x) => n + x.qty, 0);
  const subtotal = cart.reduce((n, x) => n + x.qty * byId(x.id).price, 0);
  const shipping = !cart.length || subtotal >= FREE_SHIP_FROM ? 0 : SHIP_FEE;
  const discount = couponApplied === 'VINHA10' && cart.length ? Math.round(subtotal * .1) : 0;
  return { count, subtotal, shipping, discount, total: subtotal + shipping - discount };
}

function saveCart() {
  store.set('vi-nha-cart', cart);
  if (!cart.length) { couponApplied = ''; store.remove('vi-nha-coupon'); }
  renderCart();
}

function addToCart(id, qty = 1) {
  const item = cart.find(x => x.id === id);
  if (item) item.qty = Math.min(MAX_QTY, item.qty + qty);
  else cart.push({ id, qty: Math.min(MAX_QTY, qty) });
  saveCart();
  bumpCartButton();
  showToast(`Đã thêm “${byId(id).name}” vào giỏ hàng!`);
}

function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty = Math.min(MAX_QTY, item.qty + delta);
  if (item.qty < 1) cart = cart.filter(x => x.id !== id);
  saveCart();
}

function bumpCartButton() {
  const btn = $('#openCart');
  btn.classList.remove('bump');
  void btn.offsetWidth; // khởi động lại animation
  btn.classList.add('bump');
}

function renderCart() {
  const { count, subtotal, shipping, discount, total } = cartTotals();
  $('#cartCount').textContent = count;
  $('#cartCount').classList.toggle('empty', count === 0);
  $('#drawerCount').textContent = `(${count})`;
  $('#cartSubtotal').textContent = money(subtotal);
  $('#cartShip').textContent = cart.length ? (shipping ? money(shipping) : 'Miễn phí') : '—';
  $('#cartDiscount').textContent = `−${money(discount)}`;
  $('#discountRow').hidden = !discount;
  $('#cartTotal').textContent = money(total);

  // Thanh tiến độ miễn phí vận chuyển
  const missing = FREE_SHIP_FROM - subtotal;
  $('#shipProgress').hidden = !cart.length;
  $('#shipText').innerHTML = missing > 0
    ? `Mua thêm <b>${money(missing)}</b> để được <b>miễn phí vận chuyển</b>`
    : '🎉 Bạn đã được <b>miễn phí vận chuyển</b>!';
  $('#shipBar').style.width = Math.min(100, (subtotal / FREE_SHIP_FROM) * 100) + '%';

  $('#cartItems').innerHTML = cart.length ? cart.map(x => {
    const p = byId(x.id);
    return `
    <div class="cart-row">
      <div class="cart-thumb" style="--tint:${p.tint}"><img src="${imgSrc(p)}" alt="" width="64" height="64"></div>
      <div>
        <h4>${p.name}</h4>
        <small>${money(p.price)} · ${p.weight}</small>
        <div class="qty-control">
          <button data-qty="${p.id}" data-delta="-1" aria-label="Giảm số lượng ${p.name}">−</button>
          <span>${x.qty}</span>
          <button data-qty="${p.id}" data-delta="1" aria-label="Tăng số lượng ${p.name}" ${x.qty >= MAX_QTY ? 'disabled' : ''}>+</button>
        </div>
      </div>
      <div class="cart-line">
        <b>${money(p.price * x.qty)}</b>
        <button class="remove-item" data-remove="${p.id}" aria-label="Xóa ${p.name} khỏi giỏ">Xóa</button>
      </div>
    </div>`;
  }).join('') : `<div class="cart-empty"><img src="images/favicon.svg" alt="" width="56" height="56"><p>Giỏ hàng đang chờ món ngon,<br>thêm chút hương vị quê nhà nhé!</p><button class="btn btn-dark" data-close-cart type="button">Chọn món ngay</button></div>`;

  $('#checkoutBtn').disabled = !cart.length;
  $('#clearCart').hidden = !cart.length;
  $('#couponForm').hidden = !cart.length;
  $('#couponMessage').textContent = couponApplied ? `Đã áp dụng mã ${couponApplied}, giảm 10% tiền hàng.` : 'Dùng mã demo VINHA10 để giảm 10% tiền hàng.';
  $('#removeCoupon').hidden = !couponApplied;
}

/* ---------- 5. YÊU THÍCH + XEM NHANH ---------- */
function toggleFav(id) {
  favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
  store.set('vi-nha-favs', favs);
  const nowFav = favs.includes(id);
  showToast(nowFav ? `Đã lưu “${byId(id).name}” vào yêu thích` : 'Đã bỏ khỏi yêu thích');
  renderProducts();
  if (modalProductId === id) syncModalFav();
}

function syncModalFav() {
  const on = favs.includes(modalProductId);
  const btn = $('#pmFav');
  btn.textContent = on ? '♥' : '♡';
  btn.classList.toggle('on', on);
  btn.setAttribute('aria-label', on ? 'Bỏ yêu thích' : 'Thêm vào yêu thích');
}

function openProduct(id) {
  const p = byId(id);
  if (!p) return;
  modalProductId = id;
  modalQty = 1;
  $('#pmImage').style.setProperty('--tint', p.tint);
  $('#pmImage').innerHTML = `<img src="${imgSrc(p)}" alt="${p.name}" width="400" height="400">`;
  $('#pmOrigin').textContent = `${p.origin} · ${REGION_LABEL[p.category]}`;
  $('#pmName').textContent = p.name;
  $('#pmRating').innerHTML = `<span class="stars">${stars(p.rating)}</span> ${p.rating.toFixed(1)} · ${p.reviews} đánh giá`;
  $('#pmPrice').innerHTML = `${money(p.price)}${p.old ? `<span class="product-old">${money(p.old)}</span>` : ''}`;
  $('#pmDesc').textContent = p.desc;
  $('#pmSpecs').innerHTML = `<div><dt>Khối lượng</dt><dd>${p.weight}</dd></div><div><dt>Hạn dùng</dt><dd>${p.shelf}</dd></div><div><dt>Bảo quản</dt><dd>${p.storage}</dd></div>`;
  $('#pmQty').textContent = modalQty;
  syncModalFav();
  openLayer(productModal);
}

/* ---------- Lớp phủ (drawer / modal): mở, đóng, giữ focus ---------- */
function openLayer(el) {
  lastFocus = document.activeElement;
  closeLayers(false);
  el.classList.add(el === cartDrawer ? 'open' : 'visible');
  el.setAttribute('aria-hidden', 'false');
  if (el === cartDrawer) overlay.classList.add('visible');
  document.body.style.overflow = 'hidden';
  setTimeout(() => (focusables(el)[0] || el).focus(), 60);
}

function closeLayers(restoreFocus = true) {
  [cartDrawer, productModal, checkoutModal, authModal].forEach(el => {
    el.classList.remove('open', 'visible');
    el.setAttribute('aria-hidden', 'true');
  });
  overlay.classList.remove('visible');
  document.body.style.overflow = '';
  if (restoreFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

function focusables(root) {
  return $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,summary,[tabindex]:not([tabindex="-1"])', root)
    .filter(el => el.offsetParent !== null);
}

// Giữ phím Tab xoay vòng bên trong lớp đang mở
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeLayers();
  if (e.key !== 'Tab') return;
  const open = [cartDrawer, productModal, checkoutModal, authModal].find(el => el.classList.contains('open') || el.classList.contains('visible'));
  if (!open) return;
  const items = focusables(open);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ---------- 6. THANH TOÁN ---------- */
const checkoutForm = $('#checkoutForm');

function openCheckout() {
  if (!cart.length) return;
  const { subtotal, shipping, discount, total } = cartTotals();
  $('#orderSummary').innerHTML = `
    <ul>${cart.map(x => { const p = byId(x.id); return `<li><span>${p.name} × ${x.qty}</span><b>${money(p.price * x.qty)}</b></li>`; }).join('')}</ul>
    <div class="sum-row"><span>Tạm tính</span><b>${money(subtotal)}</b></div>
    <div class="sum-row"><span>Phí vận chuyển</span><b>${shipping ? money(shipping) : 'Miễn phí'}</b></div>
    ${discount ? `<div class="sum-row discount-row"><span>Ưu đãi ${couponApplied}</span><b>−${money(discount)}</b></div>` : ''}
    <div class="sum-row total"><span>Tổng thanh toán</span><b>${money(total)}</b></div>`;
  $('#checkoutStep').hidden = false;
  $('#checkoutDone').hidden = true;
  openLayer(checkoutModal);
}

const validators = {
  name: v => v.trim().length >= 2 ? '' : 'Vui lòng nhập họ và tên (ít nhất 2 ký tự).',
  phone: v => /^(0|\+84)\d{9}$/.test(v.replace(/[\s.\-()]/g, '')) ? '' : 'Số điện thoại chưa đúng (ví dụ 0901 234 567).',
  email: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Địa chỉ email chưa hợp lệ.',
  city: v => v ? '' : 'Vui lòng chọn tỉnh / thành phố.',
  address: v => v.trim().length >= 8 ? '' : 'Vui lòng nhập địa chỉ đầy đủ (số nhà, đường, phường/xã).'
};

function validateField(input) {
  const rule = validators[input.name];
  if (!rule) return true;
  const msg = rule(input.value);
  const label = input.closest('label');
  const out = label && $('.field-error', label);
  if (out) out.textContent = msg;
  input.classList.toggle('invalid', !!msg);
  input.setAttribute('aria-invalid', !!msg);
  return !msg;
}

checkoutForm.addEventListener('focusout', e => { if (e.target.name in validators) validateField(e.target); });
checkoutForm.addEventListener('input', e => { if (e.target.classList.contains('invalid')) validateField(e.target); });

checkoutForm.addEventListener('submit', e => {
  e.preventDefault();
  const fields = Object.keys(validators).map(n => checkoutForm.elements[n]);
  const results = fields.map(validateField);               // validate hết để hiện mọi lỗi
  if (results.includes(false)) { fields[results.indexOf(false)].focus(); return; }
  if (!cart.length) return;

  const data = new FormData(checkoutForm);
  const { total } = cartTotals();
  const now = new Date();
  const code = 'VN' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000));

  store.set('vi-nha-last-order', { code, total, items: cart, time: now.toISOString() });
  $('#doneName').textContent = data.get('name').trim();
  $('#doneCode').textContent = code;
  $('#donePay').textContent = data.get('pay');
  $('#doneTotal').textContent = money(total);
  $('#doneAddr').textContent = `${data.get('address').trim()}, ${data.get('city')}`;

  cart = [];
  saveCart();
  checkoutForm.reset();
  $$('.invalid', checkoutForm).forEach(i => i.classList.remove('invalid'));
  $$('.field-error', checkoutForm).forEach(i => (i.textContent = ''));
  $('#checkoutStep').hidden = true;
  $('#checkoutDone').hidden = false;
  checkoutModal.querySelector('.modal-card').scrollTop = 0;
  focusables(checkoutModal).find(el => el.matches('.btn'))?.focus();
});

/* ---------- Sự kiện chung ---------- */
$('#filters').addEventListener('click', e => { const b = e.target.closest('[data-category]'); if (b) setCategory(b.dataset.category); });
searchInput.addEventListener('input', () => { currentPage = 1; renderProducts(); });
sortSelect.addEventListener('change', () => { currentPage = 1; renderProducts(); });
$('#resetFilters').addEventListener('click', resetFilters);
$('#emptyReset').addEventListener('click', resetFilters);
$('#pagination').addEventListener('click', e => {
  const button = e.target.closest('[data-page]');
  if (!button || button.disabled) return;
  currentPage = Number(button.dataset.page);
  renderProducts();
});

$('#priceMinRange').addEventListener('input', e => {
  if (Number(e.target.value) >= Number($('#priceMaxRange').value)) $('#priceMaxRange').value = Math.min(Number($('#priceMaxRange').max), Number(e.target.value) + 5000);
  updatePriceLabels(); currentPage = 1; renderProducts();
});
$('#priceMaxRange').addEventListener('input', e => {
  if (Number(e.target.value) <= Number($('#priceMinRange').value)) $('#priceMinRange').value = Math.max(Number($('#priceMinRange').min), Number(e.target.value) - 5000);
  updatePriceLabels(); currentPage = 1; renderProducts();
});
$('#resetPrice').addEventListener('click', () => {
  $('#priceMinRange').value = $('#priceMinRange').min;
  $('#priceMaxRange').value = $('#priceMaxRange').max;
  updatePriceLabels(); currentPage = 1; renderProducts();
});

// Danh mục bên cạnh banner và thanh tìm kiếm theo bố cục cửa hàng Organi
$$('[data-category-link]').forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.categoryLink;
  searchInput.value = '';
  $('#heroSearchInput').value = '';
  setCategory(category);
  $('#products').scrollIntoView({ behavior: 'smooth' });
}));
$('#heroSearchForm').addEventListener('submit', e => {
  e.preventDefault();
  searchInput.value = $('#heroSearchInput').value;
  setCategory($('#heroCategory').value);
  $('#products').scrollIntoView({ behavior: 'smooth' });
});
searchInput.addEventListener('input', () => { $('#heroSearchInput').value = searchInput.value; });

// Cụm sản phẩm nổi bật dạng trượt theo từng nhóm
$('#latestPrev').addEventListener('click', () => { latestStart = (latestStart - 3 + latestProductIds.length) % latestProductIds.length; renderLatestProducts(); });
$('#latestNext').addEventListener('click', () => { latestStart = (latestStart + 3) % latestProductIds.length; renderLatestProducts(); });
$('#latestGrid').addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), view = e.target.closest('[data-view]');
  if (add) addToCart(Number(add.dataset.add));
  else if (view) openProduct(Number(view.dataset.view));
});

grid.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), view = e.target.closest('[data-view]'), fav = e.target.closest('[data-fav]');
  if (add) addToCart(Number(add.dataset.add));
  else if (fav) toggleFav(Number(fav.dataset.fav));
  else if (view) openProduct(Number(view.dataset.view));
});

// Chọn vùng miền ở mục "Ba miền" -> lọc rồi cuộn xuống danh sách
$$('[data-region]').forEach(btn => btn.addEventListener('click', () => {
  searchInput.value = '';
  setCategory(btn.dataset.region);
  $('#products').scrollIntoView({ behavior: 'smooth' });
}));

$('#openCart').addEventListener('click', () => openLayer(cartDrawer));
$('#closeCart').addEventListener('click', () => closeLayers());
overlay.addEventListener('click', () => closeLayers());
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeLayers(); }));

$('#cartItems').addEventListener('click', e => {
  const qty = e.target.closest('[data-qty]'), remove = e.target.closest('[data-remove]');
  if (qty) changeQty(Number(qty.dataset.qty), Number(qty.dataset.delta));
  if (remove) { cart = cart.filter(x => x.id !== Number(remove.dataset.remove)); saveCart(); }
  if (e.target.closest('[data-close-cart]')) { closeLayers(false); $('#products').scrollIntoView({ behavior: 'smooth' }); }
});
$('#clearCart').addEventListener('click', () => { if (confirm('Xóa toàn bộ sản phẩm trong giỏ hàng?')) { cart = []; saveCart(); } });
$('#checkoutBtn').addEventListener('click', openCheckout);
$('#couponForm').addEventListener('submit', e => {
  e.preventDefault();
  const code = $('#couponInput').value.trim().toLocaleUpperCase('vi');
  if (code !== 'VINHA10') {
    $('#couponMessage').textContent = 'Mã chưa hợp lệ. Hãy thử mã demo VINHA10.';
    return;
  }
  couponApplied = code;
  store.set('vi-nha-coupon', couponApplied);
  renderCart();
});
$('#removeCoupon').addEventListener('click', () => {
  couponApplied = '';
  store.remove('vi-nha-coupon');
  renderCart();
});

// Xem nhanh: số lượng + thêm vào giỏ
$('#pmMinus').addEventListener('click', () => { modalQty = Math.max(1, modalQty - 1); $('#pmQty').textContent = modalQty; });
$('#pmPlus').addEventListener('click', () => { modalQty = Math.min(MAX_QTY, modalQty + 1); $('#pmQty').textContent = modalQty; });
$('#pmAdd').addEventListener('click', () => { addToCart(modalProductId, modalQty); closeLayers(false); openLayer(cartDrawer); });
$('#pmFav').addEventListener('click', () => toggleFav(modalProductId));

/* ---------- 7. GIAO DIỆN ---------- */
// Toast
function showToast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// Menu mobile
const nav = $('#mainNav'), menuBtn = $('#menuToggle');
function setMenu(open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); }
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('.main-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Nút kính lúp: cuộn tới ô tìm kiếm
$('#searchToggle').addEventListener('click', () => {
  $('#products').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => searchInput.focus({ preventScroll: true }), 500);
});

// Đổ bóng header + nút lên đầu trang
const header = $('#siteHeader'), toTop = $('#toTop');
function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 10);
  toTop.classList.toggle('show', window.scrollY > 700);
}
window.addEventListener('scroll', onScroll, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
onScroll();

// Đánh dấu mục menu theo vị trí cuộn
if ('IntersectionObserver' in window) {
  const links = $$('.main-nav a');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'regions', 'products', 'story', 'reviews', 'blog', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) sectionObserver.observe(s); });
}

// Hiệu ứng xuất hiện khi cuộn + đếm số
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(el) {
  const target = Number(el.dataset.count), suffix = el.dataset.suffix || '';
  if (reduceMotion) return;
  const start = performance.now(), dur = 1200;
  (function tick(t) {
    const k = Math.min(1, (t - start) / dur);
    el.textContent = new Intl.NumberFormat('vi-VN').format(Math.round(target * (1 - Math.pow(1 - k, 3)))) + suffix;
    if (k < 1) requestAnimationFrame(tick);
  })(start);
}
const revealTargets = $$('.section-heading, .region-card, .benefits > div, .process-steps li, .review, .blog-card, .promo-banner, .latest-card, .contact-copy, .contact-form, .hero-departments, .hero-searchbar, .faq-intro, .faq-list, .story-copy, .story-visual, .newsletter > div, .newsletter form, .product-grid');
if ('IntersectionObserver' in window && !reduceMotion) {
  revealTargets.forEach(el => el.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => revealObserver.observe(el));
}
if ('IntersectionObserver' in window) {
  const countObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => { if (en.isIntersecting) { countUp(en.target); obs.unobserve(en.target); } });
  });
  $$('[data-count]').forEach(el => countObserver.observe(el));
}

// Newsletter
$('#newsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = $('#emailInput'), msg = $('#newsletterMessage');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
  msg.classList.toggle('error', !ok);
  if (!ok) { msg.textContent = 'Vui lòng nhập một địa chỉ email hợp lệ.'; input.focus(); return; }
  msg.textContent = 'Cảm ơn bạn đã đăng ký nhận tin từ Vị Nhà!';
  e.currentTarget.reset();
});

// Biểu mẫu liên hệ là tương tác demo, chưa gửi dữ liệu lên máy chủ
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = String(new FormData(e.currentTarget).get('name')).trim();
  $('#contactMessage').textContent = `Cảm ơn ${name}, lời nhắn demo đã được ghi nhận trên trang này.`;
  e.currentTarget.reset();
});

/* ---------- Khởi tạo ---------- */
renderProducts();
renderCart();
renderAccountState();
renderLatestProducts();
updatePriceLabels();
