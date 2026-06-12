const form = document.getElementById('interestForm');
const toast = document.getElementById('toast');
const modal = document.getElementById('modal');
const watchBtn = document.getElementById('watchVideo');
const closeModal = document.getElementById('closeModal');
const launchButton = document.getElementById('launchButton');
const FAVORITES_KEY = 'solarSystemFavorites';
const favoriteList = document.getElementById('favoriteList');
const favoriteCount = document.getElementById('favoriteCount');
const favoriteButton = document.getElementById('favoriteButton');
const currentPlanet = document.body.dataset.planet;
const exportPdfButton = document.getElementById('exportPdfButton');

function generatePDF() {
  if (!currentPlanet) {
    showToast('Planet data missing.');
    return;
  }
  
  try {
    // Check if jsPDF library is loaded
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('PDF library not loaded. Please try again.');
      return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPosition = margin;
    
    // Header
    doc.setFontSize(24);
    doc.setTextColor(0, 0, 0);
    doc.text(currentPlanet, margin, yPosition);
    yPosition += 15;
    
    // Separator line
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPosition - 2, pageWidth - margin, yPosition - 2);
    yPosition += 5;
    
    // Extract content from page
    const heroSection = document.querySelector('.hero');
    const statCards = document.querySelectorAll('.stat-card');
    const missionCard = document.querySelector('.mission-card');
    
    // Hero section info
    doc.setFontSize(14);
    doc.setTextColor(60, 60, 60);
    const heroText = heroSection?.querySelector('.hero-copy p:not(.eyebrow)')?.textContent || '';
    if (heroText) {
      const wrappedHero = doc.splitTextToSize(heroText, pageWidth - 2 * margin);
      doc.text(wrappedHero, margin, yPosition);
      yPosition += wrappedHero.length * 6 + 10;
    }
    
    if (statCards.length > 0) {
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Key Facts:', margin, yPosition);
      yPosition += 8;
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      statCards.forEach((card) => {
        const title = card.querySelector('h3')?.textContent || '';
        const desc = card.querySelector('p')?.textContent || '';
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = margin;
        }
        doc.text(`${title}: ${desc}`, margin + 5, yPosition);
        yPosition += 8;
      });
    }
    
    yPosition += 5;
    
    if (missionCard) {
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Mission Info:', margin, yPosition);
      yPosition += 8;
      const missionTitle = missionCard.querySelector('h3')?.textContent || '';
      const missionDesc = missionCard.querySelector('p')?.textContent || '';
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      const wrappedMission = doc.splitTextToSize(`${missionTitle}: ${missionDesc}`, pageWidth - 2 * margin);
      doc.text(wrappedMission, margin, yPosition);
    }
    
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('© 2026 Solar System Explorer', margin, pageHeight - 10);
    

    const filename = `${currentPlanet.toLowerCase()}-details.pdf`;
    doc.save(filename);
    showToast(`${currentPlanet} details downloaded as PDF.`);
  } catch (error) {
    console.error('PDF generation error:', error);
    showToast('Error generating PDF. Please try again.');
  }
}

function getFavorites() {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function renderFavorites() {
  if (!favoriteCount || !favoriteList) return;
  const favorites = getFavorites();
  if (!favorites.length) {
    favoriteCount.textContent = 'No planets saved yet. Add favorites from any planet page.';
    favoriteList.innerHTML = '';
    return;
  }
  favoriteCount.textContent = `${favorites.length} favorite planet${favorites.length === 1 ? '' : 's'}`;
  favoriteList.innerHTML = favorites
    .map(
      (name) =>
        `<li><a href="${name.toLowerCase()}.html">${name}</a></li>`
    )
    .join('');
}

function updateFavoriteButton() {
  if (!favoriteButton || !currentPlanet) return;
  const favorites = getFavorites();
  if (favorites.includes(currentPlanet)) {
    favoriteButton.textContent = 'Saved to Favorites';
    favoriteButton.disabled = true;
  } else {
    favoriteButton.textContent = 'Add to Favorites';
    favoriteButton.disabled = false;
  }
}

function addFavorite(planet) {
  const favorites = getFavorites();
  if (!favorites.includes(planet)) {
    favorites.push(planet);
    saveFavorites(favorites);
    showToast(`${planet} added to favorites.`);
    renderFavorites();
    updateFavoriteButton();
  } else {
    showToast(`${planet} is already in favorites.`);
  }
}

function initFavorites() {
  renderFavorites();
  updateFavoriteButton();
  if (favoriteButton && currentPlanet) {
    favoriteButton.addEventListener('click', () => addFavorite(currentPlanet));
  }
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3400);
}

if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showToast('Thanks! You’re subscribed for mission updates.');
    form.reset();
  });
}

if (watchBtn && modal) {
  watchBtn.addEventListener('click', () => {
    modal.classList.add('open');
  });
}

if (closeModal && modal) {
  closeModal.addEventListener('click', () => {
    modal.classList.remove('open');
  });
}

if (modal) {
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.classList.remove('open');
    }
  });
}

if (launchButton) {
  launchButton.addEventListener('click', () => {
    const nextSection = document.querySelector('#solar-system');
    nextSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

const animatedItems = document.querySelectorAll('[data-animation]');
if (animatedItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  animatedItems.forEach((item) => observer.observe(item));
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal?.classList.contains('open')) {
    modal.classList.remove('open');
  }
});

if (exportPdfButton) {
  exportPdfButton.addEventListener('click', function(e) {
    e.preventDefault();
    // Add a small delay to ensure jsPDF is fully loaded
    setTimeout(() => {
      generatePDF();
    }, 100);
  });
}

// Initialize favorites when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFavorites);
} else {
  initFavorites();
}
