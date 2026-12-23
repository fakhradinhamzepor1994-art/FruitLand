
import './style.css';
import { createClient } from '@supabase/supabase-js';

// اتصال Supabase
const SUPABASE_URL = 'https://sqtnlubppjagdwoedqoo.supabase.co';
const SUPABASE_KEY =' sb_publishable_TdieGMJhMzxAVghNrfjE-g_E8JeTLb3 ';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
window.supabase = supabase;

// دسته‌بندی محصولات
const categories = [
  'همه', 'سیب', 'گیلاس', 'آلبالو',
  'هلو', 'زردآلو', 'آلو', 'گردو', 'گلابی'
];

// نمادهای دسته‌بندی
const icons = {
  'همه': '🧺',
  'سیب': '🍎',
  'گیلاس': '🍒',
  'آلبالو': '🍒',
  'هلو': '🍑',
  'زردآلو': '🟠',
  'آلو': '🟣',
  'گردو': '🥜',
  'گلابی': '🍐'
};

const app = document.querySelector('#app');

let products = [];
let favorites = readStorage('fruitland-favorites', []);
let activeCategory = 'همه';
let activeTab = 'home';
let searchText = '';
let sortMode = 'new';
let currentUser = null;
let selectedProduct = null;
let loading = false;

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveFavorites() {
  localStorage.setItem('fruitland-favorites', JSON.stringify(favorites));
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function money(value) {
  return Number(value || 0).toLocaleString('fa-IR') + ' تومان';
}

function formatWeight(value) {
  return Number(value || 0).toLocaleString('fa-IR') + ' کیلوگرم';
}

// دریافت محصولات واقعی از پایگاه داده
async function loadProducts() {
  loading = true;
  render();

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  loading = false;

  if (error) {
    console.error('خطای دریافت محصولات:', error.message);
    products = [];
    render();
    showNotice('دریافت محصولات با خطا روبه‌رو شد: ' + error.message);
    return;
  }

  products = data || [];
  render();
}

function getFiltered() {
  let result = products.filter(product => {
    const categoryMatch =
      activeCategory === 'همه' || product.type === activeCategory;

    const search = searchText.trim().toLowerCase();

    const searchMatch = !search ||
      [
        product.name,
        product.type,
        product.place
      ].some(value => String(value || '').toLowerCase().includes(search));

    return categoryMatch && searchMatch;
  });

  if (sortMode === 'low') {
    result.sort((a, b) => Number(a.price) - Number(b.price));
  }

  if (sortMode === 'high') {
    result.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return result;
}

function productCard(product) {
  const favorite = favorites.includes(product.id);
  const image = product.image_url || '';

  return `
    <article class="product-card">
      <div class="product-image" onclick="openProduct(${Number(product.id)})">
        ${
          image
            ? `<img src="${escapeHtml(image)}"
                 alt="${escapeHtml(product.name)}"
                 loading="lazy"
                 onerror="this.style.display='none'">`
            : `<div class="fruit-placeholder">${icons[product.type] || '🍃'}</div>`
        }
        <span class="product-status">${escapeHtml(product.status)}</span>
      </div>

      <button class="favorite-btn ${favorite ? 'is-favorite' : ''}"
        onclick="toggleFavorite(${Number(product.id)})">
        ${favorite ? '♥' : '♡'}
      </button>

      <div class="product-info">
        <span class="product-location">⌖ ${escapeHtml(product.place)}</span>

        <h3 onclick="openProduct(${Number(product.id)})">
          ${escapeHtml(product.name)}
        </h3>

        <div class="product-weight">
          مقدار محصول: ${formatWeight(product.weight_kg)}
        </div>

        <div class="product-price">
          <strong>${money(product.price)}</strong>
          <small>هر کیلوگرم</small>
        </div>

        <button class="details-btn" onclick="openProduct(${Number(product.id)})">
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
      <p>هنوز آگهی‌ای در این دسته ثبت نشده است.</p>
    </div>
  `;
}

function homePage() {
  const filtered = getFiltered();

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
          <option value="new" ${sortMode === 'new' ? 'selected' : ''}>جدیدترین</option>
          <option value="low" ${sortMode === 'low' ? 'selected' : ''}>ارزان‌ترین</option>
          <option value="high" ${sortMode === 'high' ? 'selected' : ''}>گران‌ترین</option>
        </select>
      </div>

      <div class="product-grid" id="product-grid">
        ${loading ? '<p>در حال دریافت محصولات...</p>' : filtered.map(productCard).join('') || emptyMessage()}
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
  const items = products.filter(p => favorites.includes(p.id));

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
      <h3>بخش پیام‌رسانی هنوز فعال نیست</h3>
      <p>این بخش در مرحله بعد به سیستم گفتگو متصل می‌شود.</p>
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

      ${
        currentUser
          ? `
            <h3>حساب شما فعال است</h3>
            <p>${escapeHtml(currentUser.phone || '')}</p>
            <button onclick="showMyListings()">مشاهده آگهی‌های من</button>
            <button onclick="logoutUser()">خروج از حساب</button>
          `
          : `
            <h3>به سرزمین میوه خوش آمدی</h3>
            <p>برای ورود یا ثبت‌نام، شماره موبایل خود را وارد کن.</p>
            <input id="loginPhone" type="tel" placeholder="مثلاً 09123456789">
            <button onclick="sendLoginCode()">دریافت کد پیامکی</button>
            <input id="loginOtp" type="text" inputmode="numeric"
              placeholder="کد پیامکی" style="display:none">
            <button id="verifyLoginBtn" onclick="verifyLoginCode()"
              style="display:none">تأیید کد و ورود</button>
            <p id="loginMessage"></p>
          `
      }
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
  if (!app) return;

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
  document.querySelector('#product-grid')?.scrollIntoView({ behavior: 'smooth' });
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

  saveFavorites();
  render();
}

function openProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  selectedProduct = product;

  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>

        ${
          product.image_url
            ? `<img class="detail-image" src="${escapeHtml(product.image_url)}"
                alt="${escapeHtml(product.name)}">`
            : `<div class="fruit-placeholder">${icons[product.type] || '🍃'}</div>`
        }

        <div class="modal-content">
          <span class="eyebrow">${escapeHtml(product.place)}</span>
          <h2>${escapeHtml(product.name)}</h2>
          <div class="detail-price">${money(product.price)} / کیلوگرم</div>
          <p>مقدار محصول: ${formatWeight(product.weight_kg)}</p>
          <p>وضعیت محصول: ${escapeHtml(product.status)}</p>
          <p>محل محصول: ${escapeHtml(product.place)}</p>
          <p>${escapeHtml(product.description || '')}</p>
          <button class="primary-btn"
            onclick="showNotice('بخش ارتباط با فروشنده در مرحله بعد فعال می‌شود.')">
            ارتباط با فروشنده
          </button>
        </div>
      </div>
    </div>
  `;
}

function openListing() {
  if (!currentUser) {
    changeTab('account');
    showNotice('برای ثبت آگهی ابتدا وارد حساب کاربری شو.');
    return;
  }

  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box form-box" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>

        <div class="modal-content">
          <span class="eyebrow">فروش محصول</span>
          <h2>ثبت آگهی جدید</h2>

          <form id="listing-form">
            <label>نوع محصول</label>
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
            <input name="price" type="number" min="1" step="1" required>

            <label>مقدار محصول (کیلوگرم)</label>
            <input name="weight" type="number" min="1" step="1" required>

            <label>شهرستان</label>
            <input name="place" maxlength="60" required
              placeholder="مثلاً اشنویه">

            <label>وضعیت محصول</label>
            <select name="status" required>
              <option value="روی درخت">روی درخت (پیش از برداشت)</option>
              <option value="برداشت‌شده و آماده فروش">برداشت‌شده و آماده فروش</option>
            </select>

            <label>عکس واقعی محصول</label>
            <input name="image" type="file" accept="image/*" required>

            <label>توضیحات فروشنده</label>
            <textarea name="description" maxlength="1000"
              placeholder="توضیحات محصول خود را بنویس..."></textarea>

            <button type="submit" class="primary-btn">ثبت آگهی</button>
          </form>
        </div>
      </div>
    </div>
  `;

  document.querySelector('#listing-form').addEventListener('submit', submitListing);
}

async function submitListing(event) {
  event.preventDefault();

  if (!currentUser) {
    showNotice('ابتدا وارد حساب کاربری شو.');
    return;
  }

  const formElement = event.currentTarget;
  const form = new FormData(formElement);

  const type = String(form.get('type') || '');
  const name = String(form.get('name') || '').trim();
  const price = Number(form.get('price'));
  const weightKg = Number(form.get('weight'));
  const place = String(form.get('place') || '').trim();
  const status = String(form.get('status') || '');
  const description = String(form.get('description') || '').trim();
  const imageFile = form.get('image');

  if (!categories.slice(1).includes(type)) {
    showNotice('نوع محصول را درست انتخاب کن.');
    return;
  }

  if (!name || !place || !Number.isSafeInteger(price) || price < 1 ||
      !Number.isSafeInteger(weightKg) || weightKg < 1) {
    showNotice('لطفاً اطلاعات محصول را به‌درستی وارد کن.');
    return;
  }

  if (!(imageFile instanceof File) || !imageFile.size) {
    showNotice('لطفاً عکس واقعی محصول را انتخاب کن.');
    return;
  }

  if (!imageFile.type.startsWith('image/')) {
    showNotice('فایل انتخاب‌شده باید عکس باشد.');
    return;
  }

  const submitButton = formElement.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'در حال ثبت آگهی...';

  const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${currentUser.id}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, imageFile, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    submitButton.disabled = false;
    submitButton.textContent = 'ثبت آگهی';
    showNotice('خطا در بارگذاری عکس: ' + uploadError.message);
    return;
  }

  const { data: publicUrlData } = supabase.storage
    .from('product-images')
    .getPublicUrl(filePath);

  const imageUrl = publicUrlData.publicUrl;

  const { error: insertError } = await supabase
    .from('products')
    .insert({
      seller_id: currentUser.id,
      name,
      type,
      price,
      weight_kg: weightKg,
      place,
      status,
      description,
      image_url: imageUrl
    });

  if (insertError) {
    await supabase.storage.from('product-images').remove([filePath]);
    submitButton.disabled = false;
    submitButton.textContent = 'ثبت آگهی';
    showNotice('خطا در ثبت آگهی: ' + insertError.message);
    return;
  }

  closeModal();
  activeTab = 'home';
  activeCategory = 'همه';
  searchText = '';

  await loadProducts();
  showNotice('آگهی با موفقیت ثبت شد.');
}

async function showMyListings() {
  if (!currentUser) {
    changeTab('account');
    showNotice('برای دیدن آگهی‌ها ابتدا وارد حساب شو.');
    return;
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('seller_id', currentUser.id)
    .order('id', { ascending: false });

  if (error) {
    showNotice('خطا در دریافت آگهی‌ها: ' + error.message);
    return;
  }

  const html = data?.length
    ? data.map(p => `
        <div class="my-listing">
          <span>${escapeHtml(p.name)}</span>
          <button onclick="deleteListing(${Number(p.id)})">حذف</button>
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

async function deleteListing(id) {
  if (!currentUser) return;

  const { data: product, error: findError } = await supabase
    .from('products')
    .select('id,seller_id,image_url')
    .eq('id', id)
    .eq('seller_id', currentUser.id)
    .maybeSingle();

  if (findError || !product) {
    showNotice('آگهی پیدا نشد یا اجازه حذف آن را نداری.');
    return;
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
    .eq('seller_id', currentUser.id);

  if (error) {
    showNotice('خطا در حذف آگهی: ' + error.message);
    return;
  }

  if (product.image_url) {
    const marker = '/storage/v1/object/public/product-images/';
    const index = product.image_url.indexOf(marker);

    if (index >= 0) {
      const filePath = product.image_url.slice(index + marker.length);
      await supabase.storage.from('product-images').remove([filePath]);
    }
  }

  favorites = favorites.filter(item => item !== id);
  saveFavorites();

  await loadProducts();
  await showMyListings();
}

function showLocation() {
  document.querySelector('#modal').innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-box modal-content" onclick="event.stopPropagation()">
        <button class="close-btn" onclick="closeModal()">×</button>
        <h2>جست‌وجوی شهرستان</h2>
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
  if (!modal) return;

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
  const modal = document.querySelector('#modal');
  if (modal) modal.innerHTML = '';
}

// ورود پیامکی
async function sendLoginCode() {
  const phoneInput = document.getElementById('loginPhone');
  const message = document.getElementById('loginMessage');

  if (!phoneInput || !message) return;

  let phone = phoneInput.value.trim().replace(/\s/g, '');

  if (phone.startsWith('09')) {
    phone = '+98' + phone.slice(1);
  } else if (phone.startsWith('9') && phone.length === 10) {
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
  const phone = document.getElementById('loginPhone')?.value.trim();
  const token = document.getElementById('loginOtp')?.value.trim();
  const message = document.getElementById('loginMessage');

  if (!phone || !token || !message) return;

  message.textContent = 'در حال بررسی کد...';

  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms'
  });

  if (error) {
    message.textContent = 'کد تأیید نشد: ' + error.message;
    return;
  }

  currentUser = data.user;
  render();
  showNotice('ورود با موفقیت انجام شد.');
}

async function logoutUser() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    showNotice('خطا در خروج: ' + error.message);
    return;
  }

  currentUser = null;
  render();
  showNotice('از حساب خارج شدی.');
}

// توابع مورد استفاده دکمه‌های صفحه
Object.assign(window, {
  changeTab,
  chooseCategory,
  searchNow,
  sortProducts,
  toggleFavorite,
  openProduct,
  openListing,
  showMyListings,
  deleteListing,
  showLocation,
  showNotice,
  closeModal,
  sendLoginCode,
  verifyLoginCode,
  logoutUser
});

// بررسی نشست قبلی و شروع برنامه
async function initializeApp() {
  const { data } = await supabase.auth.getSession();
  currentUser = data.session?.user || null;

  supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    render();
  });

  render();
  await loadProducts();
}

initializeApp();
