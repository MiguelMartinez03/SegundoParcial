
// Theme toggle (uses Bootstrap 5.3 data-bs-theme)
(function() {
  const html = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const stored = localStorage.getItem('theme');
  if (stored) html.setAttribute('data-bs-theme', stored);
  if (btn) {
    btn.addEventListener('click', () => {
      const current = html.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-bs-theme', current);
      localStorage.setItem('theme', current);
      // Small toast-like alert using Bootstrap
      const toastDiv = document.createElement('div');
      toastDiv.className = 'position-fixed bottom-0 end-0 p-3';
      toastDiv.innerHTML = `
        <div class="toast align-items-center text-bg-primary border-0 show" role="status" aria-live="polite" aria-atomic="true">
          <div class="d-flex">
            <div class="toast-body">Tema cambiado a <strong>${current}</strong>.</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
          </div>
        </div>`;
      document.body.appendChild(toastDiv);
      setTimeout(() => toastDiv.remove(), 2500);
    });
  }
})();

// Newsletter alert
const newsletterBtn = document.getElementById('newsletterBtn');
if (newsletterBtn) {
  newsletterBtn.addEventListener('click', () => {
    const email = document.getElementById('newsletterEmail').value.trim();
    const alertBox = document.getElementById('newsletterAlert');
    if (!email) {
      alertBox.classList.remove('d-none', 'alert-success');
      alertBox.classList.add('alert-warning');
      alertBox.textContent = 'Por favor escribe un correo válido.';
      return;
    }
    alertBox.classList.remove('d-none', 'alert-warning');
    alertBox.classList.add('alert-success');
    alertBox.textContent = '¡Listo! Te avisaremos de los próximos trailers 🚀';
  });
}

// Contact form demo
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('contactAlert').classList.remove('d-none');
  });
}

// Cards alert from noticias
function showArticleAlert(title) {
  const alertPlaceholder = document.createElement('div');
  alertPlaceholder.className = 'position-fixed top-0 start-50 translate-middle-x p-3';
  alertPlaceholder.style.zIndex = 1080;
  alertPlaceholder.innerHTML = `
    <div class="alert alert-info alert-dismissible fade show shadow" role="alert">
      Abriendo artículo: <strong>${title}</strong> (demo).
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`;
  document.body.appendChild(alertPlaceholder);
  setTimeout(() => alertPlaceholder.remove(), 3000);
}

// Hover text swap demo for brand
const brand = document.querySelector('.brand-hover');
if (brand) {
  const original = brand.textContent;
  const hoverText = brand.getAttribute('data-hover-text') || original;
  brand.addEventListener('mouseenter', () => brand.textContent = hoverText);
  brand.addEventListener('mouseleave', () => brand.textContent = original);
}


// -------- Interactive Article Modal --------
function slugify(text) {
  return (text || '').toString().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

function openArticleModal(el) {
  const title = el.getAttribute('data-article-title') || 'Artículo';
  const img = el.getAttribute('data-article-img') || '';
  const updated = el.getAttribute('data-article-updated') || '';
  const content = el.getAttribute('data-article-content') || '';
  const key = 'likes:' + slugify(title);

  // Populate fields
  document.getElementById('articleModalTitle').textContent = title;
  const imgEl = document.getElementById('articleModalImg');
  imgEl.src = img;
  imgEl.alt = title;
  document.getElementById('articleModalUpdated').textContent = updated;
  document.getElementById('articleModalContent').textContent = content;

  // Likes
  const likeBtn = document.getElementById('likeBtn');
  const likeCount = document.getElementById('likeCount');
  let likes = parseInt(localStorage.getItem(key) || '0', 10);
  likeCount.textContent = String(likes);
  likeBtn.onclick = () => {
    likes += 1;
    localStorage.setItem(key, String(likes));
    likeCount.textContent = String(likes);
    likeBtn.classList.add('active');
    likeBtn.innerHTML = '<i class="bi bi-heart-fill"></i> ' + likes + ' Me gusta';
  };

  // Bookmark
  const bmKey = 'bookmark:' + slugify(title);
  const bookmarkBtn = document.getElementById('bookmarkBtn');
  const saved = localStorage.getItem(bmKey) === '1';
  function renderBookmark(v) {
    bookmarkBtn.classList.toggle('btn-success', v);
    bookmarkBtn.classList.toggle('btn-outline-secondary', !v);
    bookmarkBtn.innerHTML = v ? '<i class="bi bi-bookmark-check"></i> Guardado' : '<i class="bi bi-bookmark"></i> Guardar';
  }
  renderBookmark(saved);
  bookmarkBtn.onclick = () => {
    const v = !(localStorage.getItem(bmKey) === '1');
    localStorage.setItem(bmKey, v ? '1' : '0');
    renderBookmark(v);
  };

  // Share (copy pseudo-enlace con hash al título)
  const shareBtn = document.getElementById('shareBtn');
  shareBtn.onclick = async () => {
    const pseudo = location.origin + location.pathname + '#articulo-' + slugify(title);
    try {
      await navigator.clipboard.writeText(pseudo);
      shareBtn.innerHTML = '<i class="bi bi-clipboard-check"></i> Copiado';
      setTimeout(()=> shareBtn.innerHTML = '<i class="bi bi-clipboard"></i> Copiar enlace', 1500);
    } catch (e) {
      alert('No se pudo copiar. Copia este enlace: ' + pseudo);
    }
  };

  // Comments (demo en memoria por sesión)
  const commentsList = document.getElementById('commentsList');
  commentsList.innerHTML = '';
  const commentInput = document.getElementById('commentInput');
  const commentAddBtn = document.getElementById('commentAddBtn');

  function addComment(text) {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.textContent = text;
    const del = document.createElement('button');
    del.className = 'btn btn-sm btn-outline-danger';
    del.innerHTML = '<i class="bi bi-x"></i>';
    del.onclick = () => li.remove();
    li.appendChild(del);
    commentsList.prepend(li);
  }

  commentAddBtn.onclick = () => {
    const val = (commentInput.value || '').trim();
    if (!val) return;
    addComment(val);
    commentInput.value = '';
    commentInput.focus();
  };

  commentInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commentAddBtn.click();
    }
  });

  // Show modal
  const modal = new bootstrap.Modal(document.getElementById('articleModal'));
  modal.show();
}


// Delegación: abrir modal desde botones .read-btn sin duplicados
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.read-btn');
  if (!btn) return;
  e.preventDefault();
  openArticleModal(btn);
});


// ---- Trailer en el modal ----
(function(){
  const modalEl = document.getElementById('articleModal');
  if (!modalEl) return;

  const _openArticleModal = window.openArticleModal;
  window.openArticleModal = function(el){
    _openArticleModal(el);

    const videoId = el.getAttribute('data-article-yt') || null;
    const toggleBtn = document.getElementById('toggleTrailer');
    const wrap = document.getElementById('trailerWrap');
    const frame = document.getElementById('trailerFrame');
    const img = document.getElementById('articleModalImg');

    // Reset
    wrap && wrap.classList.add('d-none');
    img && img.classList.remove('d-none');
    if (frame) frame.src = '';

    if (toggleBtn){
      if (videoId){
        toggleBtn.classList.remove('d-none');
        toggleBtn.innerHTML = '<i class="bi bi-play-circle"></i> Ver tráiler';
        toggleBtn.onclick = () => {
          const showing = wrap && !wrap.classList.contains('d-none');
          if (showing){
            frame && (frame.src = '');
            wrap && wrap.classList.add('d-none');
            img && img.classList.remove('d-none');
            toggleBtn.innerHTML = '<i class="bi bi-play-circle"></i> Ver tráiler';
          } else {
            wrap && wrap.classList.remove('d-none');
            img && img.classList.add('d-none');
            if (frame) frame.src = 'https://www.youtube.com/embed/' + videoId + '?autoplay=1&rel=0';
            toggleBtn.innerHTML = '<i class="bi bi-image"></i> Ver imagen';
          }
        };
      } else {
        toggleBtn.classList.add('d-none');
      }
    }
  };

  modalEl.addEventListener('hidden.bs.modal', () => {
    const frame = document.getElementById('trailerFrame');
    if (frame) frame.src = '';
    const wrap = document.getElementById('trailerWrap');
    wrap && wrap.classList.add('d-none');
    const img = document.getElementById('articleModalImg');
    img && img.classList.remove('d-none');
  });
})();
