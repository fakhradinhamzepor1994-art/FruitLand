
import './style.css';
import { createClient } from '@supabase/supabase-js';
const SUPABASE_URL = 'https://sqtnlubppjagdwoedqoo.supabase.co';
const SUPABASE_KEY = 'کلید واقعی Publishable';

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

window.supabase = supabase;


const categories = ['همه', 'سیب', 'گیلاس', 'آلبالو', 'هلو', 'زردآلو', 'آلو', 'گردو', 'گلابی'];

const icons = {
  'همه': '🌳', 'سیب': '🍎', 'گیلاس': '🍒',
  'آلبالو': '🍒', 'هلو': '🍑', 'زردآلو': '🍑',
  'آلو': '🫐', 'گردو': '🌰', 'گلابی': '🍐'
};

const products = [
  {id:1,name:'سیب قرمز درجه یک',type:'سیب',price:45000,weight:'۲۰ تن',place:'اشنویه',status:'برداشت‌شده',image:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700'},
  {id:2,name:'گیلاس تازه باغی',type:'گیلاس',price:180000,weight:'۲ تن',place:'پیرانشهر',status:'روی درخت',image:'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=700'},
  {id:3,name:'گردوی مرغوب',type:'گردو',price:220000,weight:'۵ تن',place:'اشنویه',status:'برداشت‌شده',image:'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=700'},
  {id:4,name:'هلو تازه و آبدار',type:'هلو',price:75000,weight:'۳ تن',place:'پیرانشهر',status:'برداشت‌شده',image:'https://images.unsplash.com/photo-1629828874514-c1e5103e7e5e?w=700'},
  {id:5,name:'زردآلوی باغی',type:'زردآلو',price:95000,weight:'۴ تن',place:'اشنویه',status:'روی درخت',image:'https://images.unsplash.com/photo-1629828874514-c1e5103e7e5e?w=700'},
  {id:6,name:'آلبالوی تازه',type:'آلبالو',price:110000,weight:'۱ تن',place:'اشنویه',status:'برداشت‌شده',image:'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=700'},
  {id:7,name:'آلو باغی',type:'آلو',price:65000,weight:'۲ تن',place:'پیرانشهر',status:'برداشت‌شده',image:'https://images.unsplash.com/photo-1596363505729-4190a9506133?w=700'},
  {id:8,name:'گلابی تازه',type:'گلابی',price:85000,weight:'۳ تن',place:'اشنویه',status:'روی درخت',image:'https://images.unsplash.com/photo-1519996529931-28324d7a630e?w=700'}
];

const readStorage = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

let favorites = readStorage('fruitland-favorites', []);
let listings = readStorage('fruitland-listings', []);
let activeCategory = 'همه';
let activeTab = 'home';
let searchText = '';
let sortMode = 'new';
let selectedProduct = null;

const app = document.querySelector('#app');

const save = () => {
  localStorage.setItem('fruitland-favorites', JSON.stringify(favorites));
  localStorage.setItem('fruitland-listings', JSON.stringify(listings));
};

const allProducts = () => [...listings, ...products];

const money = value =>
  Number(value).toLocaleString('fa-IR') + ' تومان';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function getFiltered() {
  let result = allProducts().filter(product => {
    const categoryMatch =
      activeCategory === 'همه' || product.type === activeCategory;

    const search = searchText.trim().toLowerCase();

    const searchMatch = !search ||
      [product.name, product.type, product.place]
        .some(value => String(value).toLowerCase().includes(search));

    return categoryMatch && searchMatch;
  });

  if (sortMode === 'low') {
    result.sort((a, b) => a.price - b.price);
  }

  if (sortMode === 'high') {
    result.sort((a, b) => b.price - a.price);
  }

  return result;
}

function productCard(product) {
  const favorite = favorites.includes(product.id);

  return `
    <article class="product-card">
      <div class="product-image" onclick="openProduct(${product.id})">
        <img src="${escapeHtml(product.image)}"
          alt="${escapeHtml(product.name)}"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700'">
        <span class="product-status">${escapeHtml(product.status)}</span>
      </div>

      <button class="favorite-btn ${favorite ? 'is-favorite' : ''}"
        onclick="toggleFavorite(${product.id})">
        ${favorite ? '♥' : '♡'}
      </button>

      <div class="product-info">
        <span class="product-location">⌖ ${escapeHtml(product.place)}</span>
        <h3 onclick="openProduct(${product.id})">
          ${escapeHtml(product.name)}
        </h3>

        <div class="product-weight">
          مقدار محصول: ${escapeHtml(product.weight)}
        </div>

        <div class="product-price">
          <strong>${money(product.price)}</strong>
          <small>هر کیلوگرم</small>
        </div>

        <button class="details-btn" onclick="openProduct(${product.id})">
          مشاهده جزئیات
        </button>
      </div>
    </article>
  `;
}

function emptyMessage() {
  return `
    <div class="empty-state">
      <div>🍃</div>
      <h3>محصولی پیدا نشد</h3>
      <p>عبارت جست‌وجو یا دسته‌بندی را تغییر بده.</p>
    </div>
  `;
}

function homePage() {
  return `
    <section class="hero">
      <div class="hero-content">
        <span class="hero-label">بازار تازه محصولات باغی</span>
        <h2>ثمره زحمت باغت،<br>مستقیم به دست خریدار</h2>
        <p>خرید و فروش آسان محصولات باغی، مستقیم از تولیدکننده.</p>
        <button onclick="openListing()">فروش محصول من ←</button>
      </div>
      <div class="hero-fruit">🍎</div>
      <div class="hero-bottom">🌿 تازه از باغ، مستقیم به بازار</div>
    </section>

    <section class="stats">
      <div><strong>۸</strong><span>دسته محصول</span></div>
      <div><strong>مستقیم</strong><span>ارتباط خریدار و فروشنده</span></div>
      <div><strong>رایگان</strong><span>ثبت آگهی اولیه</span></div>
    </section>

    <section class="section">
      <div class="section-title">
        <div>
          <span class="eyebrow">انتخاب محصول</span>
          <h2>دسته‌بندی میوه‌ها</h2>
        </div>
      </div>

      <div class="categories">
        ${categories.map(category => `
          <button class="category ${activeCategory === category ? 'selected' : ''}"
            onclick="chooseCategory('${category}')">
            <span>${icons[category]}</span>
            <small>${category}</small>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-title">
        <div>
          <span class="eyebrow">بازار محصولات</span>
          <h2>آگهی‌های فروش</h2>
        </div>
        <button class="text-button" onclick="chooseCategory('همه')">
          مشاهده همه ←
        </button>
      </div>

      <div class="filter-row">
        <span>محصولات موجود در بازار</span>
        <select onchange="sortProducts(this.value)">
          <option value="new">جدیدترین</option>
          <option value="low">ارزان‌ترین</option>
          <option value="high">گران‌ترین</option>
        </select>
      </div>

      <div class="product-grid" id="product-grid">
        ${getFiltered().map(productCard).join('') || emptyMessage()}
      </div>
    </section>

    <section class="seller-banner">
      <div>
        <span>باغدار هستی؟</span>
        <h2>محصولت را به بازار معرفی کن</h2>
        <p>آگهی فروش خودت را به سادگی ثبت کن.</p>
      </div>
      <button onclick="openListing()">ثبت آگهی +</button>
    </section>
  `;
}

function favoritesPage() {
  const items = allProducts().filter(p => favorites.includes(p.id));

  return `
    <section class="page-heading">
      <span class="eyebrow">محصولات مورد علاقه</span>
      <h2>علاقه‌مندی‌های من</h2>
    </section>
    <div class="product-grid">
      ${items.map(productCard).join('') || emptyMessage()}
    </div>
  `;
}

function messagesPage() {
  return `
    <section class="page-heading">
      <span class="eyebrow">ارتباط با فروشندگان</span>
      <h2>پیام‌های من</h2>
    </section>
    <div class="empty-state">
      <div>💬</div>
      <h3>هنوز پیامی نداری</h3>
      <p>بخش پیام‌رسانی پس از اتصال سرویس گفتگو فعال می‌شود.</p>
    </div>
  `;
}

function accountPage() {
  return `
    <section class="page-heading">
      <span class="eyebrow">حساب کاربری</span>
      <h2>حساب من</h2>
    </section>

    <div class="account-card">
      <div class="account-icon">♙</div>
      <h3>به سرزمین میوه خوش آمدی</h3>
      <p>برای ورود یا ثبت‌نام، شماره موبایل خود را وارد کن.</p>
      <input id="loginPhone" type="tel" placeholder="مثلاً 09123456789">
      <button onclick="sendLoginCode()">دریافت کد پیامکی</button>
      <input id="loginOtp" type="text" inputmode="numeric" placeholder="کد پیامکی" style="display:none">
      <button id="verifyLoginBtn" onclick="verifyLoginCode()" style="display:none">تأیید کد و ورود</button>
      <p id="loginMessage"></p>
    </div>

    <div class="account-menu">
      <button onclick="showMyListings()">📦 آگهی‌های من</button>
      <button onclick="changeTab('favorites')">♡ علاقه‌مندی‌ها</button>
      <button onclick="showNotice('تنظیمات زبان در نسخه چندزبانه فعال می‌شود.')">🌐 زبان برنامه</button>
      <button onclick="showNotice('سرزمین میوه؛ بازار محصولات باغی')">ℹ️ درباره ما</button>
    </div>
  `;
}
  return `
    <section class="page-heading">
      <span class="eyebrow">حساب کاربری</span>
      <h2>حساب من</h2>
    </section>

    <div class="account-card">
      <div class="account-icon">♙</div>
      <h3>به سرزمین میوه خوش آمدی</h3>
      <p>برای استفاده از امکانات حساب کاربری، در نسخه بعد ثبت‌نام را تکمیل می‌کنیم.</p>
      <button onclick="showNotice('سیستم ورود و ثبت‌نام در مرحله اتصال سرور فعال می‌شود.')">
        ورود و ثبت‌نام
      </button>
    </div>

    <div class="account-menu">
      <button onclick="showMyListings()">📦 آگهی‌های من</button>
      <button onclick="changeTab('favorites')">♡ علاقه‌مندی‌ها</button>
      <button onclick="showNotice('تنظیمات زبان در نسخه چندزبانه فعال می‌شود.')">🌐 زبان برنامه</button>
      <button onclick="showNotice('سرزمین میوه؛ بازار محصولات باغی')">ℹ️ درباره ما</button>
    </div>
  `;
}

function render() {
  app.innerHTML = `
    <header class="header">
      <div class="topbar">
        <div class="brand">
          <div class="brand-icon">🌳</div>
          <div>
            <h1>سرزمین میوه</h1>
            <span>بازار مستقیم محصولات باغی</span>
          </div>
        </div>
        <button class="location" onclick="showLocation()">
          ⌖ <span>انتخاب شهرستان</span>
        </button>
      </div>

      <div class="search">
        <span>⌕</span>
        <input id="search" placeholder="جست‌وجوی میوه یا شهرستان..."
          value="${escapeHtml(searchText)}">
        <button onclick="searchNow()">جست‌وجو</button>
      </div>
    </header>

    <main>
      ${activeTab === 'home' ? homePage() : ''}
      ${activeTab === 'favorites' ? favoritesPage() : ''}
      ${activeTab === 'messages' ? messagesPage() : ''}
      ${activeTab === 'account' ? accountPage() : ''}
    </main>

    <nav class="bottom-nav">
      <button class="${activeTab === 'home' ? 'active' : ''}"
        onclick="changeTab('home')"><span>⌂</span>خانه</button>

      <button class="${activeTab === 'favorites' ? 'active' : ''}"
        onclick="changeTab('favorites')"><span>♡</span>علاقه‌مندی</button>

      <button class="add-button" onclick="openListing()">
        <span>＋</span>ثبت آگهی
      </button>

      <button class="${activeTab === 'messages' ? 'active' : ''}"
        onclick="changeTab('messages')"><span>☏</span>پیام‌ها</button>

      <button class="${activeTab === 'account' ? 'active' : ''}"
        onclick="changeTab('account')"><span>♙</span>حساب من</button>
    </nav>

    <div id="modal"></div>
  `;

  document.querySelector('#search')?.addEventListener('keydown', event => {
    if (event.key === 'Enter') searchNow();
  });
}

function changeTab(tab) {
  activeTab = tab;
  render();
  window.scrollTo(0, 0);
}

function chooseCategory(category) {
  activeCategory = category;
  activeTab = 'home';
  render();
  document.querySelector('#product-grid')?.scrollIntoView({behavior:'smooth'});
}

function searchNow() {
  searchText = document.querySelector('#search')?.value || '';
  activeTab = 'home';
  render();
}

function sortProducts(mode) {
  sortMode = mode;
  render();
}

function toggleFavorite(id) {
  favorites = favorites.includes(id)
    ? favorites.filter(item => item !== id)
    : [...favorites, id];

  save();
  render();
}

function openProduct(id) {
  const product = allProducts().find(p => p.id === id);
  if (!product) return;

  selectedProduct = product;

  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>
        <img class="detail-image" src="${escapeHtml(product.image)}"
          alt="${escapeHtml(product.name)}">
        <div class="modal-content">
          <span class="eyebrow">${escapeHtml(product.place)}</span>
          <h2>${escapeHtml(product.name)}</h2>
          <div class="detail-price">${money(product.price)} / کیلوگرم</div>
          <p>مقدار محصول: ${escapeHtml(product.weight)}</p>
          <p>وضعیت محصول: ${escapeHtml(product.status)}</p>
          <p>محل محصول: ${escapeHtml(product.place)}</p>
          <button class="primary-btn"
            onclick="showNotice('برای ارتباط واقعی با فروشنده، ابتدا باید سیستم کاربران و پیام‌رسانی فعال شود.')">
            ارتباط با فروشنده
          </button>
        </div>
      </div>
    </div>
  `;
}

function openListing() {
  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box form-box" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>

        <div class="modal-content">
          <span class="eyebrow">فروش محصول</span>
          <h2>ثبت آگهی جدید</h2>

          <form id="listing-form">
            <label>نام محصول</label>
            <select name="type" required>
              <option value="">انتخاب محصول</option>
              ${categories.slice(1).map(c =>
                `<option value="${c}">${c}</option>`
              ).join('')}
            </select>

            <label>عنوان آگهی</label>
            <input name="name" maxlength="80" required
              placeholder="مثلاً سیب قرمز درجه یک">

            <label>قیمت هر کیلوگرم (تومان)</label>
            <input name="price" type="number" min="1" required>

            <label>مقدار محصول (کیلوگرم)</label>
            <input name="weight" type="number" min="1" required>

            <label>شهرستان</label>
            <input name="place" maxlength="60" required
              placeholder="مثلاً اشنویه">

            <label>وضعیت محصول</label>
            <select name="status" required>
              <option value="روی درخت">روی درخت (پیش از برداشت)</option>
              <option value="برداشت‌شده">برداشت‌شده و آماده فروش</option>
            </select>

            <label>نشانی عکس محصول</label>
            <input name="image" type="url"
              placeholder="https://example.com/photo.jpg">

            <label>توضیحات فروشنده</label>
            <textarea name="description" maxlength="1000"
              placeholder="توضیحات محصول خود را بنویس..."></textarea>

            <button type="submit" class="primary-btn">ثبت آگهی</button>
          </form>
        </div>
      </div>
    </div>
  `;

  document.querySelector('#listing-form').addEventListener('submit', event => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const type = String(form.get('type'));
    const name = String(form.get('name')).trim();
    const price = Number(form.get('price'));
    const weightKg = Number(form.get('weight'));
    const place = String(form.get('place')).trim();
    const image = String(form.get('image')).trim();

    if (!name || !place || !Number.isSafeInteger(price) ||
        price < 1 || !Number.isSafeInteger(weightKg) || weightKg < 1) {
      showNotice('لطفاً اطلاعات محصول را به‌درستی وارد کن.');
      return;
    }

    const product = {
      id: Date.now(),
      type,
      name,
      price,
      weight: weightKg.toLocaleString('fa-IR') + ' کیلوگرم',
      place,
      status: String(form.get('status')),
      image: image || 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700',
      description: String(form.get('description') || '')
    };

    listings.unshift(product);
    save();
    closeModal();
    activeTab = 'home';
    activeCategory = 'همه';
    searchText = '';
    render();
    showNotice('آگهی در این دستگاه ذخیره شد.');
  });
}

function showMyListings() {
  const html = listings.length
    ? listings.map(p => `
      <div class="my-listing">
        <span>${escapeHtml(p.name)}</span>
        <button onclick="deleteListing(${p.id})">حذف</button>
      </div>
    `).join('')
    : '<p>هنوز آگهی ثبت نکرده‌ای.</p>';

  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box modal-content" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>
        <h2>آگهی‌های من</h2>
        ${html}
      </div>
    </div>
  `;
}

function deleteListing(id) {
  listings = listings.filter(p => p.id !== id);
  favorites = favorites.filter(item => item !== id);
  save();
  closeModal();
  showMyListings();
}

function showLocation() {
  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box modal-content" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>
        <h2>انتخاب شهرستان</h2>
        <p>شهرستان موردنظر را جست‌وجو کن.</p>
        <input id="location-input" placeholder="نام شهرستان">
        <button class="primary-btn" onclick="
          searchText = document.querySelector('#location-input').value;
          closeModal();
          searchNow();
        ">جست‌وجو</button>
      </div>
    </div>
  `;
}

function showNotice(message) {
  const modal = document.querySelector('#modal');
  modal.innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="notice-box" onclick="event.stopPropagation()">
        <div>🌿</div>
        <p>${escapeHtml(message)}</p>
        <button class="primary-btn" onclick="closeModal()">متوجه شدم</button>
      </div>
    </div>
  `;
}

function closeModal(event) {
  if (event && event.target !== event.currentTarget) return;
  document.querySelector('#modal').innerHTML = '';
}
async function sendLoginCode() {
  const phoneInput = document.getElementById('loginPhone');
  const message = document.getElementById('loginMessage');

  let phone = phoneInput.value.trim();

  if (phone.startsWith('09')) {
    phone = '+98' + phone.slice(1);
  } else if (phone.startsWith('9')) {
    phone = '+98' + phone;
  }

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    message.textContent = 'شماره موبایل را با پیش‌شماره کشور وارد کن.';
    return;
  }

  message.textContent = 'در حال ارسال کد...';

  const { error } = await supabase.auth.signInWithOtp({ phone });

  if (error) {
    message.textContent = 'خطا: ' + error.message;
    return;
  }

  phoneInput.value = phone;
  document.getElementById('loginOtp').style.display = 'block';
  document.getElementById('verifyLoginBtn').style.display = 'block';
  message.textContent = 'کد پیامکی ارسال شد.';
}

async function verifyLoginCode() {
  const phone = document.getElementById('loginPhone').value.trim();
  const token = document.getElementById('loginOtp').value.trim();
  const message = document.getElementById('loginMessage');

  message.textContent = 'در حال بررسی کد...';

  const { error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms'
  });

  message.textContent = error
    ? 'کد تأیید نشد: ' + error.message
    : 'ورود با موفقیت انجام شد.';
}
Object.assign(window, {async function sendLoginCode() {
  const phoneInput = document.getElementById('loginPhone');
  const message = document.getElementById('loginMessage');

  let phone = phoneInput.value.trim();

  if (phone.startsWith('09')) {
    phone = '+98' + phone.slice(1);
  } else if (phone.startsWith('9')) {
    phone = '+98' + phone;
  }

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    message.textContent = 'شماره موبایل را با پیش‌شماره کشور وارد کن.';
    return;
  }

  message.textContent = 'در حال ارسال کد...';

  const { error } = await supabase.auth.signInWithOtp({ phone });

  if (error) {
    message.textContent = 'خطا: ' + error.message;
    return;
  }

  phoneInput.value = phone;
  document.getElementById('loginOtp').style.display = 'block';
  document.getElementById('verifyLoginBtn').style.display = 'block';
  message.textContent = 'کد پیامکی ارسال شد.';
}

async function verifyLoginCode() {
  const phone = document.getElementById('loginPhone').value.trim();
  const token = document.getElementById('loginOtp').value.trim();
  const message = document.getElementById('loginMessage');

  message.textContent = 'در حال بررسی کد...';

  const { error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms'
  });

  message.textContent = error
    ? 'کد تأیید نشد: ' + error.message
    : 'ورود با موفقیت انجام شد.';
}
  changeTab,
  chooseCategory,
  searchNow,
  sortProducts,
  toggleFavorite,
  openProduct,
  openListing,
  closeModal,
  showNotice,
  showLocation,
  showMyListings,
  deleteListing
});

render();
