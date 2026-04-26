/* =============================================
   WanderMemory — script.js
============================================= */

// ── Navbar scroll shadow ────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── Hamburger menu ──────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ── Scroll-reveal (data-aos elements) ──────
const revealItems = document.querySelectorAll('[data-aos]');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger delay
      setTimeout(() => entry.target.classList.add('visible'), i * 120);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach(el => revealObserver.observe(el));

// ── Reading progress bar ────────────────────
const bar = document.createElement('div');
Object.assign(bar.style, {
  position: 'fixed', top: '0', left: '0',
  height: '3px', width: '0%',
  background: 'var(--sand)', zIndex: '9999',
  transition: 'width 0.1s linear', pointerEvents: 'none'
});
document.body.prepend(bar);
window.addEventListener('scroll', () => {
  const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
  bar.style.width = pct + '%';
});

// ── Logo → scroll to top ────────────────────
document.querySelector('.nav-brand').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── IMAGE UPLOAD ────────────────────────────
const uploadArea      = document.getElementById('uploadArea');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const fileInput       = document.getElementById('fileInput');
const uploadPreview   = document.getElementById('uploadPreview');
const removePhoto     = document.getElementById('removePhoto');

// Click to browse
uploadArea.addEventListener('click', (e) => {
  if (e.target !== removePhoto) fileInput.click();
});

// File chosen via input
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) loadPreview(fileInput.files[0]);
});

// Drag & drop
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragging');
});
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragging'));
uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragging');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) loadPreview(file);
});

function loadPreview(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    uploadPreview.src = e.target.result;
    uploadPreview.style.display = 'block';
    uploadPlaceholder.style.display = 'none';
    removePhoto.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

removePhoto.addEventListener('click', (e) => {
  e.stopPropagation();
  uploadPreview.src = '';
  uploadPreview.style.display = 'none';
  uploadPlaceholder.style.display = 'block';
  removePhoto.style.display = 'none';
  fileInput.value = '';
});

// ── CHAR COUNT ──────────────────────────────
const feedbackEl = document.getElementById('feedback');
const charCount  = document.getElementById('charCount');
feedbackEl.addEventListener('input', () => {
  const len = feedbackEl.value.length;
  charCount.textContent = `${len} / 300`;
  charCount.style.color = len > 260 ? '#e8a838' : '';
});

// ── STAR RATING ─────────────────────────────
const stars      = document.querySelectorAll('.star');
const ratingLabel= document.getElementById('ratingLabel');
let currentRating = 0;
const labels = ['', 'Decent 😐', 'Good 🙂', 'Loved it 😍', 'Amazing! 🌟', 'Life-changing! 🤩'];

stars.forEach(star => {
  const val = +star.dataset.val;

  star.addEventListener('mouseenter', () => {
    stars.forEach(s => s.classList.toggle('hovered', +s.dataset.val <= val));
  });
  star.addEventListener('mouseleave', () => {
    stars.forEach(s => s.classList.remove('hovered'));
  });
  star.addEventListener('click', () => {
    currentRating = val;
    stars.forEach(s => s.classList.toggle('active', +s.dataset.val <= val));
    ratingLabel.textContent = labels[val];
  });
});

// ── FORM SUBMIT ─────────────────────────────
const memoryForm = document.getElementById('memoryForm');
const cardsGrid  = document.getElementById('cardsGrid');
const toast      = document.getElementById('toast');

memoryForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name   = document.getElementById('userName').value.trim();
  const place  = document.getElementById('placeName').value.trim();
  const review = feedbackEl.value.trim();
  const cat    = document.getElementById('category').value;
  const tagsRaw= document.getElementById('tags').value.trim();
  const imgSrc = uploadPreview.src || '';

  if (!name || !place || !review) {
    shakeForm();
    return;
  }

  // Build tag HTML
  const tagArr = tagsRaw
    .split(',')
    .map(t => t.trim())
    .filter(Boolean)
    .map(t => t.startsWith('#') ? t : '#' + t);

  const starsHTML = '★'.repeat(currentRating || 5) + '☆'.repeat(5 - (currentRating || 5));

  // Default image if no upload
  const defaultImgs = [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop',
  ];
  const img = imgSrc || defaultImgs[Math.floor(Math.random() * defaultImgs.length)];

  // Create new card
  const card = document.createElement('article');
  card.className = 'memory-card';
  card.innerHTML = `
    <div class="card-img-wrap">
      <img src="${img}" alt="${place}" loading="lazy"/>
      <span class="card-badge">${cat || '📍 Place'}</span>
    </div>
    <div class="card-body">
      <h3 class="card-place">${escHtml(place)}</h3>
      <div class="card-stars">${starsHTML}</div>
      <p class="card-author">— ${escHtml(name)}</p>
      <p class="card-review">"${escHtml(review)}"</p>
      <div class="card-tags">${tagArr.map(t => `<span>${escHtml(t)}</span>`).join('')}</div>
    </div>
  `;

  // Animate in at top
  card.style.opacity = '0';
  card.style.transform = 'scale(0.9)';
  cardsGrid.prepend(card);
  requestAnimationFrame(() => {
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    card.style.opacity = '1';
    card.style.transform = 'scale(1)';
  });

  // Show toast
  showToast();

  // Reset form
  memoryForm.reset();
  charCount.textContent = '0 / 300';
  currentRating = 0;
  stars.forEach(s => s.classList.remove('active'));
  ratingLabel.textContent = 'Click to rate';
  removePhoto.click();

  // Scroll to cards
  setTimeout(() => {
    document.getElementById('explore').scrollIntoView({ behavior: 'smooth' });
  }, 500);
});

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function shakeForm() {
  memoryForm.style.animation = 'shake 0.4s ease';
  setTimeout(() => memoryForm.style.animation = '', 400);
}

// Inject shake keyframes
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);

function showToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}