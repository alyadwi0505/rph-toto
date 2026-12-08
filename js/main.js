/**
 * RPH TOTO - Interactive Web Application Logic
 * Precision-crafted for seamless customer experience and WhatsApp order generation.
 */

// Configuration
const OFFICIAL_WA_NUMBER = "6281380327256"; // RPH TOTO WhatsApp contact

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initCategoryFilter();
  initCalculator();
  initSmoothScroll();
});

/* ==========================================================================
   Header Scroll & Active Link
   ========================================================================== */
function initHeaderScroll() {
  const header = document.getElementById('mainHeader');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // ScrollSpy active link
    let current = 'beranda';
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10) {
      current = 'kontak';
    } else {
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        const sectionHeight = section.offsetHeight;
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
          current = section.getAttribute('id');
        }
      });
    }

    const activeCatBtn = document.querySelector('.cat-btn.active');
    const activeFilter = activeCatBtn ? activeCatBtn.getAttribute('data-filter') : 'all';

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (current === 'kategori' || current === 'kalkulator') {
        const targetFilter = link.getAttribute('data-filter-target');
        if (activeFilter === 'ekoran' && targetFilter === 'ekoran') {
          link.classList.add('active');
        } else if (activeFilter !== 'ekoran' && targetFilter === 'daging') {
          link.classList.add('active');
        }
      } else if (href === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   Mobile Navigation Toggle
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileToggle');
  const header = document.getElementById('mainHeader');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    header.classList.toggle('mobile-open');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      header.classList.remove('mobile-open');
    });
  });
}

/* ==========================================================================
   Category Filter Tabs
   ========================================================================== */
function initCategoryFilter() {
  const filterBtns = document.querySelectorAll('.cat-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      productCards.forEach(card => {
        const categories = card.getAttribute('data-category');
        if (filterVal === 'all' || categories.includes(filterVal)) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   Interactive Calculator & Estimator
   ========================================================================== */
function initCalculator() {
  const typeSelect = document.getElementById('calcTipe');
  const qtySlider = document.getElementById('calcQty');
  const qtyLabel = document.getElementById('calcQtyLabel');
  const qtyValue = document.getElementById('calcQtyValue');
  const addonSelect = document.getElementById('calcLayanan');

  const breakdownName = document.getElementById('breakdownItemName');
  const breakdownSubtotal = document.getElementById('breakdownSubtotal');
  const breakdownAddon = document.getElementById('breakdownAddon');
  const breakdownPorsi = document.getElementById('breakdownPorsi');
  const totalPriceEl = document.getElementById('calcTotalPrice');

  function updateCalculation() {
    const selectedOption = typeSelect.options[typeSelect.selectedIndex];
    const rate = parseInt(selectedOption.getAttribute('data-rate'), 10) || 0;
    const unit = selectedOption.getAttribute('data-unit') || 'kg';
    const isEkorOrPaket = unit === 'ekor' || unit === 'paket';

    // Adjust slider range based on type
    if (isEkorOrPaket) {
      qtySlider.min = 1;
      qtySlider.max = 20;
      qtySlider.step = 1;
      if (parseInt(qtySlider.value, 10) > 20) qtySlider.value = 2;
      qtyLabel.textContent = `Jumlah (${unit}):`;
      qtyValue.textContent = `${qtySlider.value} ${unit}`;
    } else {
      qtySlider.min = 5;
      qtySlider.max = 150;
      qtySlider.step = 1;
      qtyLabel.textContent = `Jumlah / Bobot (${unit}):`;
      qtyValue.textContent = `${qtySlider.value} ${unit}`;
    }

    const qty = parseInt(qtySlider.value, 10) || 1;
    const addonPrice = parseInt(addonSelect.value, 10) || 0;
    const subtotal = rate * qty;
    const grandTotal = subtotal + addonPrice;

    // Estimate portions
    let porsiText = '';
    if (unit === 'kg') {
      const tusukSate = qty * 10;
      const porsiGulai = Math.round(qty * 4);
      porsiText = `~ ${tusukSate} Tusuk Sate / ${porsiGulai} Porsi Gulai`;
    } else {
      const porsi = qty * 80;
      porsiText = `~ Estimasi ${porsi} Porsi Prasmanan Hajatan`;
    }

    // Update UI elements
    breakdownName.textContent = `${selectedOption.text.split('(')[0].trim()} (${qty} ${unit})`;
    breakdownSubtotal.textContent = formatRupiah(subtotal);
    breakdownAddon.textContent = addonPrice > 0 ? formatRupiah(addonPrice) : 'Gratis';
    breakdownPorsi.textContent = porsiText;
    totalPriceEl.textContent = formatRupiah(grandTotal);
  }

  typeSelect.addEventListener('change', updateCalculation);
  qtySlider.addEventListener('input', updateCalculation);
  addonSelect.addEventListener('change', updateCalculation);

  updateCalculation();
}

function sendCalculatorToWA() {
  const typeSelect = document.getElementById('calcTipe');
  const selectedOption = typeSelect.options[typeSelect.selectedIndex];
  const qtySlider = document.getElementById('calcQty');
  const unit = selectedOption.getAttribute('data-unit') || 'kg';
  const addonSelect = document.getElementById('calcLayanan');
  const addonText = addonSelect.options[addonSelect.selectedIndex].text;
  const totalPrice = document.getElementById('calcTotalPrice').textContent;

  const msg = `Halo Admin RPH TOTO, saya ingin konfirmasi pesanan melalui kalkulator website:\n\n` +
    `• Produk: ${selectedOption.text.split('(')[0].trim()}\n` +
    `• Jumlah: ${qtySlider.value} ${unit}\n` +
    `• Layanan: ${addonText}\n` +
    `• Estimasi Total: ${totalPrice}\n\n` +
    `Mohon info ketersediaan stok & jadwal pengiriman. Terima kasih!`;

  window.open(`https://wa.me/${OFFICIAL_WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  showToast("Membuka WhatsApp untuk mengirim rincian...");
}

/* ==========================================================================
   Order Modal Logic
   ========================================================================== */
let activeModalProduct = '';

function openOrderModal(productName) {
  activeModalProduct = productName;
  const modal = document.getElementById('orderModal');
  const title = document.getElementById('modalProductTitle');
  if (title) title.textContent = `Pesan: ${productName}`;
  if (modal) modal.classList.add('active');
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  if (modal) modal.classList.remove('active');
}

function handleModalSubmit(e) {
  e.preventDefault();
  const nama = document.getElementById('modalNama').value.trim();
  const jumlah = document.getElementById('modalJumlah').value.trim();
  const catatan = document.getElementById('modalKebutuhan').value.trim();

  const msg = `Halo RPH TOTO, saya ingin memesan:\n\n` +
    `• Produk: ${activeModalProduct}\n` +
    `• Nama Pemesan: ${nama}\n` +
    `• Jumlah: ${jumlah}\n` +
    (catatan ? `• Catatan: ${catatan}\n\n` : `\n`) +
    `Mohon informasi harga dan cara pembayaran. Terima kasih.`;

  closeOrderModal();
  window.open(`https://wa.me/${OFFICIAL_WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  showToast("Mengalihkan pemesanan ke WhatsApp resmi RPH TOTO...");
}

// Close on outside click
window.addEventListener('click', (e) => {
  const modal = document.getElementById('orderModal');
  if (e.target === modal) {
    closeOrderModal();
  }
});

/* ==========================================================================
   Quick Form Submit
   ========================================================================== */
function handleQuickFormSubmit(e) {
  e.preventDefault();
  const nama = document.getElementById('formNama').value.trim();
  const hp = document.getElementById('formHp').value.trim();
  const produk = document.getElementById('formProduk').value;
  const catatan = document.getElementById('formCatatan').value.trim();

  const msg = `Halo RPH TOTO, saya ingin konsultasi pesanan:\n\n` +
    `• Nama: ${nama}\n` +
    `• No. HP/WA: ${hp}\n` +
    `• Pilihan Produk: ${produk}\n` +
    (catatan ? `• Keterangan: ${catatan}\n\n` : `\n`) +
    `Mohon respon mengenai ketersediaan dan detail harga. Terima kasih.`;

  window.open(`https://wa.me/${OFFICIAL_WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  showToast("Mengirim pesan cepat ke WhatsApp RPH TOTO...");
}

/* ==========================================================================
   Helpers
   ========================================================================== */
function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(number);
}

function showToast(message) {
  const toast = document.getElementById('toastMsg');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

function initSmoothScroll() {
  const navLinks = document.querySelectorAll('.nav-link');

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const filterTarget = this.getAttribute('data-filter-target');
      if (filterTarget) {
        const filterBtn = document.querySelector(`.cat-btn[data-filter="${filterTarget}"]`);
        if (filterBtn) filterBtn.click();
      }

      if (this.classList.contains('nav-link')) {
        navLinks.forEach(link => link.classList.remove('active'));
        this.classList.add('active');
      }

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}
