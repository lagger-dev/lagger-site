const backTop = document.querySelector('#backTop');
if (backTop) {
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.stack-grid article, .contact-section, .artist-header, .gallery-heading').forEach((item) => {
  item.classList.add('reveal');
  observer.observe(item);
});

const galleryGrid = document.querySelector('#galleryGrid');
if (galleryGrid) {
  const artCount = document.querySelector('#artCount');
  const emptyState = document.querySelector('#emptyState');
  const lightbox = document.querySelector('#lightbox');
  const lightboxImage = document.querySelector('#lightboxImage');
  const lightboxClose = document.querySelector('#lightboxClose');

  const loadImages = async () => {
    let images = [];

    try {
      const localResponse = await fetch('/arts.json');
      if (localResponse.ok) images = await localResponse.json();
    } catch (_) {}

    if (!images.length) {
      try {
        const apiResponse = await fetch('https://api.github.com/repos/lagger-dev/lagger-site/contents/arts');
        if (apiResponse.ok) {
          const files = await apiResponse.json();
          const formats = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.bmp', '.svg'];
          images = files
            .filter((file) => file.type === 'file' && formats.some((format) => file.name.toLowerCase().endsWith(format)))
            .map((file) => file.download_url);
        }
      } catch (_) {}
    }

    if (!images.length) return;
    emptyState?.remove();
    artCount.textContent = `${images.length} ${images.length === 1 ? 'work' : 'works'}`;

    images.forEach((image) => {
      const item = document.createElement('article');
      item.className = 'gallery-item reveal';

      const picture = document.createElement('img');
      picture.src = image;
      picture.alt = 'Работа lagger-dev';
      picture.loading = 'lazy';

      item.appendChild(picture);
      item.addEventListener('click', () => {
        lightboxImage.src = image;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
      galleryGrid.appendChild(item);
      observer.observe(item);
    });
  };

  loadImages();

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImage.src = '';
  };

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeLightbox();
  });
}
