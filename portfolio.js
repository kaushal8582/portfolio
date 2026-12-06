const filters = document.querySelector('.filters');
const projectGroups = [...document.querySelectorAll('[data-platform]')];
const filterStatus = document.querySelector('#filter-status');

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('[data-filter]');
  if (!selected) return;

  const platform = selected.dataset.filter;
  for (const button of filters.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  for (const group of projectGroups) {
    group.hidden = platform !== 'all' && platform !== group.dataset.platform;
  }
  filterStatus.textContent = platform === 'all'
    ? 'Showing all projects.'
    : `Showing ${selected.textContent.trim()} projects.`;
});

const viewer = document.querySelector('#screenshot-viewer');
if (typeof viewer.showModal === 'function') {
  const viewerTitle = document.querySelector('#screenshot-title');
  const viewerImage = document.querySelector('#viewer-image');
  const viewerMessage = document.querySelector('#viewer-message');
  const viewerCount = document.querySelector('#viewer-count');
  const viewerOriginal = document.querySelector('#viewer-original');
  let screenshots = [];
  let currentIndex = 0;
  let opener;

  function showImage() {
    const screenshot = screenshots[currentIndex];
    const preview = screenshot.querySelector('img');
    viewerMessage.hidden = true;
    viewerImage.hidden = false;
    viewerImage.alt = preview.alt;
    viewerImage.src = preview.src;
    viewerCount.textContent = `${currentIndex + 1} of ${screenshots.length}`;
    viewerOriginal.href = screenshot.href;
  }

  function moveImage(direction) {
    currentIndex = (currentIndex + direction + screenshots.length) % screenshots.length;
    showImage();
  }

  document.querySelector('#projects').classList.add('gallery-ready');
  for (const gallery of document.querySelectorAll('.project-card .shots')) {
    const card = gallery.closest('.project-card');
    const trigger = card.querySelector('.gallery-trigger');
    const shots = [...gallery.querySelectorAll('.shot')];

    function openGallery(index, preferredOpener) {
      screenshots = shots;
      currentIndex = index;
      opener = preferredOpener;
      viewerTitle.textContent = card.querySelector('h4').textContent + ' screenshots';
      showImage();
      viewer.showModal();
    }

    trigger.hidden = false;
    trigger.addEventListener('click', () => openGallery(0, trigger));
    gallery.addEventListener('click', (event) => {
      const shot = event.target.closest('.shot');
      if (!shot || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      openGallery(shots.indexOf(shot), shot);
    });
  }

  viewerImage.addEventListener('error', () => {
    viewerImage.hidden = true;
    viewerMessage.hidden = false;
  });
  for (const button of viewer.querySelectorAll('[data-direction]')) {
    button.addEventListener('click', () => moveImage(Number(button.dataset.direction)));
  }
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveImage(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
