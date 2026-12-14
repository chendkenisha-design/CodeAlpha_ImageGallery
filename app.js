const categories = ["nature", "travel", "technology", "animals"];
const sizeDistribution = ["normal", "normal", "wide", "normal", "tall", "normal", "large", "normal"]; // Pattern for Bento Layout variety

const photographers = [
  "Kilian Schroeder", "Luca Bravo", "Jeffrey Keen", "Francesco Carucci",
  "David Marcu", "Sven Scheuermeier", "Heidi Kaden", "Alex Knight",
  "Taylor Vick", "Arian Darvishi", "Jr Korpa", "Mario La Pergola",
  "Sven-Erik Arndt", "Ray Hennessy", "Elena Rostova", "Marcus Aurelius"
];

const adjectives = ["Whispering", "Alpine", "Gilded", "Vernal", "Misty", "Golden", "Silent", "Vibrant", "Ethereal", "Rustic", "Urban", "Quantum", "Cyber", "Abstract", "Sly", "Majestic"];

const subKeywords = {
  nature: [
    "forest", "mountain", "lake", "river", "waterfall", "sea", "ocean", "beach", "sunrise", "sunset",
    "canyon", "desert", "valley", "glacier", "flowers", "autumn", "winter", "spring", "summer", "jungle",
    "tree", "leaf", "rain", "storm", "snow", "ice", "cliff", "cave", "volcano", "meadow",
    "island", "coast", "wave", "sand", "dune", "path", "trail", "woods", "stream", "pond"
  ],
  travel: [
    "city", "street", "alley", "bazaar", "market", "cafe", "museum", "cathedral", "temple", "castle",
    "ruins", "pyramid", "monument", "square", "plaza", "harbor", "port", "bridge", "train", "road",
    "path", "tourist", "luggage", "passport", "flight", "cruise", "hotel", "resort", "historic", "architecture",
    "landmarks", "tower", "canals", "gondola", "torii", "eiffel", "skyline", "panoramic", "map", "souvenir"
  ],
  technology: [
    "computer", "coding", "server", "motherboard", "circuit", "processor", "silicon", "robotic", "synapse", "cyber",
    "code", "keyboard", "monitor", "laptop", "tablet", "phone", "smart", "screen", "network", "cloud",
    "database", "security", "encryption", "blockchain", "ai", "vr", "drone", "camera", "lens", "microchip",
    "setup", "cable", "fiber", "laser", "futuristic", "satellite", "console", "gaming", "neon", "tech"
  ],
  animals: [
    "lion", "tiger", "leopard", "jaguar", "wolf", "fox", "bear", "panda", "deer", "stag",
    "eagle", "owl", "parrot", "peacock", "chameleon", "frog", "turtle", "snake", "lizard", "dolphin",
    "whale", "shark", "seal", "otter", "penguin", "koala", "kangaroo", "monkey", "ape", "squirrel",
    "rabbit", "hedgehog", "badger", "beaver", "raccoon", "cheetah", "elephant", "giraffe", "zebra", "rhino"
  ]
};

const images = [];
let idCounter = 1;

for (let i = 0; i < 550; i++) {
  categories.forEach(cat => {
    const indexStr = `${i + 1}`;
    
    const subList = subKeywords[cat];
    const sub = subList[i % subList.length];
    
    const adj = adjectives[i % adjectives.length];
    const title = `${adj} ${sub.charAt(0).toUpperCase() + sub.slice(1)}`;
    
    const photographer = photographers[idCounter % photographers.length];
    const size = sizeDistribution[idCounter % sizeDistribution.length];

    const url = `https://loremflickr.com/800/600/${cat},${sub}?lock=${idCounter}`;

    images.push({
      id: idCounter,
      title: `${title} (Vol. ${indexStr})`,
      category: cat,
      description: `A unique photographic documentation of a ${title.toLowerCase()} in its natural element. Captured by ${photographer} for the creative archive.`,
      photographer: photographer,
      url: url,
      size: size
    });
    
    idCounter++;
  });
}

let activeCategory = "all";
let searchFilter = "";
let currentFilteredIds = []; 
let currentLightboxIndex = 0; 
let transitionTimeout;

const BATCH_SIZE = 60;
let renderedCount = 0;
let isFiltering = false;

let touchStartX = 0;
let touchEndX = 0;

const galleryGrid = document.getElementById("galleryGrid");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const emptyState = document.getElementById("emptyState");
const resetFilters = document.getElementById("resetFilters");
const filterChips = document.querySelectorAll(".filter-chip");

const lightbox = document.getElementById("lightbox");
const lightboxOverlay = document.getElementById("lightboxOverlay");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxLoader = document.getElementById("lightboxLoader");
const lightboxCategory = document.getElementById("lightboxCategory");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxDesc = document.getElementById("lightboxDesc");
const lightboxAuthor = document.getElementById("lightboxAuthor");
const lightboxDownload = document.getElementById("lightboxDownload");

// Lightbox action buttons
const lbEditBtn     = document.getElementById("lbEditBtn");
const lbArchiveBtn  = document.getElementById("lbArchiveBtn");
const lbFilterBtn   = document.getElementById("lbFilterBtn");
const lbDeleteBtn   = document.getElementById("lbDeleteBtn");

// Edit panel
const lbEditPanel       = document.getElementById("lbEditPanel");
const lbEditClose       = document.getElementById("lbEditClose");
const editTitleInput    = document.getElementById("editTitleInput");
const editDescInput     = document.getElementById("editDescInput");
const editCategorySelect = document.getElementById("editCategorySelect");
const saveEditBtn       = document.getElementById("saveEditBtn");
const cancelEditBtn     = document.getElementById("cancelEditBtn");

// Filter panel
const lbFilterPanel   = document.getElementById("lbFilterPanel");
const lbFilterClose   = document.getElementById("lbFilterClose");
const filterBrightness = document.getElementById("filterBrightness");
const filterContrast   = document.getElementById("filterContrast");
const filterSaturation = document.getElementById("filterSaturation");
const filterGrayscale  = document.getElementById("filterGrayscale");
const filterSepia      = document.getElementById("filterSepia");
const filterBlur       = document.getElementById("filterBlur");
const resetFiltersBtn  = document.getElementById("resetFiltersBtn");

const openCameraBtn = document.getElementById("openCameraBtn");
const cameraModal = document.getElementById("cameraModal");
const cameraOverlay = document.getElementById("cameraOverlay");
const cameraClose = document.getElementById("cameraClose");
const cameraVideo = document.getElementById("cameraVideo");
const cameraCanvas = document.getElementById("cameraCanvas");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const cameraStatusText = document.getElementById("cameraStatusText");
const cameraSourceSelect = document.getElementById("cameraSourceSelect");
const captureBtn = document.getElementById("captureBtn");
const uploadBtn = document.getElementById("uploadBtn");
const uploadFileInput = document.getElementById("uploadFileInput");

let cameraStream = null;

function initGallery() {
  updateBadgeCounts();
  filterGallery();
  initInfiniteScroll();
}

function initInfiniteScroll() {
  const sentinel = document.getElementById("scrollSentinel");
  if (!sentinel) return;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !isFiltering) {
      if (renderedCount < currentFilteredIds.length) {
        renderNextBatch();
      }
    }
  }, {
    rootMargin: "300px" 
  });
  
  observer.observe(sentinel);
}

function renderNextBatch() {
  const nextSliceIds = currentFilteredIds.slice(renderedCount, renderedCount + BATCH_SIZE);
  if (nextSliceIds.length === 0) return;

  const html = nextSliceIds.map(id => {
    const img = images.find(item => item.id === id);
    return `
      <div class="gallery-card card-${img.size}" data-category="${img.category}" data-id="${img.id}" tabindex="0">
        <div class="card-img-wrapper">
          <img class="card-img" src="${img.url}" alt="${img.title}" loading="lazy">
          <div class="card-overlay">
            <span class="card-category">${img.category}</span>
            <h3 class="card-title">${img.title}</h3>
            <p class="card-desc">${img.description}</p>
          </div>
          <div class="expand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 3 21 3 21 9"></polyline>
              <polyline points="9 21 3 21 3 15"></polyline>
              <line x1="21" y1="3" x2="14" y2="10"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
          </div>
          <!-- Delete Button -->
          <button class="card-delete-btn" data-delete-id="${img.id}" aria-label="Delete ${img.title}" title="Delete image">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>
          </button>
        </div>
      </div>
    `;
  }).join("");

  galleryGrid.insertAdjacentHTML("beforeend", html);

  const newCards = galleryGrid.querySelectorAll(`.gallery-card[data-id]`);
  newCards.forEach(card => {
    if (!card.dataset.listenerBound) {
      card.dataset.listenerBound = "true";
      card.addEventListener("click", (e) => {
        // Don't open lightbox if delete button was clicked
        if (e.target.closest(".card-delete-btn")) return;
        openLightbox(parseInt(card.dataset.id));
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(parseInt(card.dataset.id));
        }
      });
    }
  });

  renderedCount += nextSliceIds.length;
}

function updateBadgeCounts() {
  const counts = { all: images.length, nature: 0, travel: 0, technology: 0, animals: 0, captured: 0, archived: 0 };
  
  images.forEach(img => {
    if (counts[img.category] !== undefined) {
      counts[img.category]++;
    }
  });
  // "all" should exclude archived from the default view count display
  counts.all = images.filter(img => img.category !== "archived").length;

  Object.keys(counts).forEach(cat => {
    const badge = document.getElementById(`count-${cat}`);
    if (badge) badge.textContent = counts[cat].toLocaleString(); 
  });
}

// Delete an image by ID
function deleteImage(imageId) {
  const idx = images.findIndex(img => img.id === imageId);
  if (idx === -1) return;

  const deletedImg = images[idx];

  // If lightbox is open on this image, close it first
  if (lightbox.classList.contains("active") && currentFilteredIds[currentLightboxIndex] === imageId) {
    closeLightbox();
  }

  // Remove from array
  images.splice(idx, 1);

  // Remove card from DOM immediately for instant feedback
  const cardEl = galleryGrid.querySelector(`.gallery-card[data-id="${imageId}"]`);
  if (cardEl) {
    cardEl.classList.add("card-deleting");
    setTimeout(() => cardEl.remove(), 320);
  }

  // Sync filtered list and badge counts
  currentFilteredIds = currentFilteredIds.filter(id => id !== imageId);
  renderedCount = Math.max(0, renderedCount - 1);
  updateBadgeCounts();

  // Show empty state if nothing left
  if (currentFilteredIds.length === 0) {
    emptyState.style.display = "flex";
    setTimeout(() => emptyState.style.opacity = "1", 50);
  }

  showToast(`"${deletedImg.title}" deleted`);
}

// Brief toast notification
function showToast(message) {
  let toast = document.getElementById("deleteToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "deleteToast";
    toast.className = "delete-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("toast-visible");
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove("toast-visible"), 2800);
}

function filterGallery() {
  const query = searchInput.value.toLowerCase().trim();
  isFiltering = true;


  const matchedIds = [];
  images.forEach(img => {
    const matchesCategory = activeCategory === "all"
      ? img.category !== "archived"          // "All" hides archived items by default
      : img.category === activeCategory;
    const matchesSearch = img.title.toLowerCase().includes(query) ||
                          img.description.toLowerCase().includes(query) ||
                          img.category.toLowerCase().includes(query) ||
                          img.photographer.toLowerCase().includes(query);

    if (matchesCategory && matchesSearch) {
      matchedIds.push(img.id);
    }
  });

  currentFilteredIds = matchedIds;

  
  galleryGrid.classList.add("fade-out");

  
  if (transitionTimeout) clearTimeout(transitionTimeout);
  transitionTimeout = setTimeout(() => {
    galleryGrid.innerHTML = "";
    renderedCount = 0;

    if (currentFilteredIds.length > 0) {
      emptyState.style.display = "none";
      renderNextBatch();
    } else {
      emptyState.style.display = "flex";
      setTimeout(() => emptyState.style.opacity = "1", 50);
    }

    
    galleryGrid.classList.remove("fade-out");
    isFiltering = false;
  }, 200); 
}



function openLightbox(imageId) {
  
  currentLightboxIndex = currentFilteredIds.indexOf(imageId);
  if (currentLightboxIndex === -1) return;

  lightbox.classList.add("active");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; 

  loadLightboxImage(imageId);
  

  setTimeout(() => lightboxClose.focus(), 100);
}

function loadLightboxImage(imageId) {
  const imgData = images.find(img => img.id === imageId);
  if (!imgData) return;


  lightboxLoader.style.display = "block";
  lightboxImage.classList.remove("loaded");
  lightboxImage.src = "";

  
  lightboxImage.src = imgData.url;
  lightboxImage.alt = imgData.title;
  lightboxCategory.textContent = imgData.category;
  lightboxTitle.textContent = imgData.title;
  lightboxDesc.textContent = imgData.description;
  lightboxAuthor.textContent = `Captured by ${imgData.photographer}`;
  lightboxDownload.href = imgData.url;


  lightboxImage.onload = () => {
    lightboxLoader.style.display = "none";
    lightboxImage.classList.add("loaded");
  };

  // Close panels when navigating to a new image
  closeLightboxPanels();
  resetLightboxFilters();

  if (currentFilteredIds.length <= 1) {
    lightboxPrev.style.display = "none";
    lightboxNext.style.display = "none";
  } else {
    lightboxPrev.style.display = "flex";
    lightboxNext.style.display = "flex";
  }
}

function closeLightbox() {
  lightbox.classList.remove("active");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = ""; 
  
  
  lightboxImage.src = "";
  lightboxImage.classList.remove("loaded");
  lightboxImage.style.filter = ""; // Clear any applied CSS filters
  closeLightboxPanels();


  if (currentFilteredIds[currentLightboxIndex]) {
    const activeCard = document.querySelector(`.gallery-card[data-id="${currentFilteredIds[currentLightboxIndex]}"]`);
    if (activeCard) activeCard.focus();
  }
}

// Close both side panels without closing the lightbox
function closeLightboxPanels() {
  lbEditPanel.hidden = true;
  lbFilterPanel.hidden = true;
  lbEditBtn.classList.remove("active");
  lbFilterBtn.classList.remove("active");
}

// ==========================================================================
// LIGHTBOX — EDIT
// ==========================================================================

function openEditPanel() {
  const imgData = images.find(img => img.id === currentFilteredIds[currentLightboxIndex]);
  if (!imgData) return;

  // Pre-fill form with current values
  editTitleInput.value = imgData.title;
  editDescInput.value = imgData.description;
  editCategorySelect.value = imgData.category;

  // Toggle panel
  const isOpen = !lbEditPanel.hidden;
  closeLightboxPanels();
  if (!isOpen) {
    lbEditPanel.hidden = false;
    lbEditBtn.classList.add("active");
    editTitleInput.focus();
  }
}

function saveEdit() {
  const imgData = images.find(img => img.id === currentFilteredIds[currentLightboxIndex]);
  if (!imgData) return;

  const newTitle    = editTitleInput.value.trim() || imgData.title;
  const newDesc     = editDescInput.value.trim()  || imgData.description;
  const newCategory = editCategorySelect.value;

  // Write back to data store
  imgData.title       = newTitle;
  imgData.description = newDesc;
  imgData.category    = newCategory;

  // Refresh lightbox info display
  lightboxTitle.textContent    = newTitle;
  lightboxDesc.textContent     = newDesc;
  lightboxCategory.textContent = newCategory;

  // Refresh the card in the grid if visible
  const cardEl = galleryGrid.querySelector(`.gallery-card[data-id="${imgData.id}"]`);
  if (cardEl) {
    const titleEl = cardEl.querySelector(".card-title");
    const descEl  = cardEl.querySelector(".card-desc");
    const catEl   = cardEl.querySelector(".card-category");
    if (titleEl) titleEl.textContent = newTitle;
    if (descEl)  descEl.textContent  = newDesc;
    if (catEl)   catEl.textContent   = newCategory;
    cardEl.dataset.category = newCategory;
  }

  updateBadgeCounts();
  closeLightboxPanels();
  showToast(`Changes saved to "${newTitle}"`);
}

// ==========================================================================
// LIGHTBOX — ARCHIVE
// ==========================================================================

function archiveCurrentImage() {
  const imgData = images.find(img => img.id === currentFilteredIds[currentLightboxIndex]);
  if (!imgData) return;

  const wasArchived = imgData.category === "archived";

  if (wasArchived) {
    // Un-archive: restore to "captured" (most neutral writable category)
    imgData.category = "captured";
    showToast(`"${imgData.title}" restored to Captured`);
  } else {
    imgData.category = "archived";
    // Remove from current filtered list
    const removedId = currentFilteredIds[currentLightboxIndex];
    currentFilteredIds = currentFilteredIds.filter(id => id !== removedId);
    renderedCount = Math.max(0, renderedCount - 1);

    // Remove the card from grid
    const cardEl = galleryGrid.querySelector(`.gallery-card[data-id="${removedId}"]`);
    if (cardEl) {
      cardEl.classList.add("card-deleting");
      setTimeout(() => cardEl.remove(), 320);
    }

    updateBadgeCounts();

    if (currentFilteredIds.length === 0) {
      closeLightbox();
      emptyState.style.display = "flex";
      setTimeout(() => emptyState.style.opacity = "1", 50);
    } else {
      // Navigate to next available image
      currentLightboxIndex = Math.min(currentLightboxIndex, currentFilteredIds.length - 1);
      loadLightboxImage(currentFilteredIds[currentLightboxIndex]);
    }

    showToast(`"${imgData.title}" archived`);
    return;
  }

  updateBadgeCounts();
}

// ==========================================================================
// LIGHTBOX — CSS IMAGE FILTERS
// ==========================================================================

function applyLightboxFilter() {
  const brightness = filterBrightness.value;
  const contrast   = filterContrast.value;
  const saturation = filterSaturation.value;
  const grayscale  = filterGrayscale.value;
  const sepia      = filterSepia.value;
  const blur       = filterBlur.value;

  lightboxImage.style.filter =
    `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ` +
    `grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;

  document.getElementById("brightnessVal").textContent = `${brightness}%`;
  document.getElementById("contrastVal").textContent   = `${contrast}%`;
  document.getElementById("saturationVal").textContent = `${saturation}%`;
  document.getElementById("grayscaleVal").textContent  = `${grayscale}%`;
  document.getElementById("sepiaVal").textContent      = `${sepia}%`;
  document.getElementById("blurVal").textContent       = `${blur}px`;
}

function resetLightboxFilters() {
  filterBrightness.value = 100;
  filterContrast.value   = 100;
  filterSaturation.value = 100;
  filterGrayscale.value  = 0;
  filterSepia.value      = 0;
  filterBlur.value       = 0;
  lightboxImage.style.filter = "";
  applyLightboxFilter(); // Sync displayed values
}

function navigateLightbox(direction) {
  if (currentFilteredIds.length <= 1) return;

  if (direction === "next") {
    currentLightboxIndex = (currentLightboxIndex + 1) % currentFilteredIds.length;
  } else if (direction === "prev") {
    currentLightboxIndex = (currentLightboxIndex - 1 + currentFilteredIds.length) % currentFilteredIds.length;
  }

  const nextId = currentFilteredIds[currentLightboxIndex];
  loadLightboxImage(nextId);
}


function handleSwipeGesture() {
  const swipeThreshold = 50;
  const diffX = touchEndX - touchStartX;

  if (Math.abs(diffX) > swipeThreshold) {
    if (diffX > 0) {
      
      navigateLightbox("prev");
    } else {
      
      navigateLightbox("next");
    }
  }
}



async function startCamera() {
  cameraModal.classList.add("active");
  cameraModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; // Prevent body scroll

  cameraPlaceholder.classList.remove("hidden");
  cameraStatusText.textContent = "Requesting webcam permission...";
  captureBtn.disabled = true;
  cameraSourceSelect.innerHTML = "<option>Detecting cameras...</option>";

  try {
    // 1. Initial permission check & stream capture
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 960, facingMode: "user" }
    });
    
    cameraVideo.srcObject = cameraStream;
    cameraPlaceholder.classList.add("hidden");
    captureBtn.disabled = false;

    // 2. Enumerate video inputs for source selection
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(d => d.kind === "videoinput");

    cameraSourceSelect.innerHTML = "";
    if (videoDevices.length === 0) {
      cameraSourceSelect.innerHTML = "<option value=''>Default Camera</option>";
    } else {
      videoDevices.forEach((device, index) => {
        const option = document.createElement("option");
        option.value = device.deviceId;
        option.textContent = device.label || `Camera ${index + 1}`;
        cameraSourceSelect.appendChild(option);
      });
      // Set value to currently active track device ID
      const currentTrack = cameraStream.getVideoTracks()[0];
      if (currentTrack) {
        const settings = currentTrack.getSettings();
        if (settings.deviceId) {
          cameraSourceSelect.value = settings.deviceId;
        }
      }
    }
  } catch (err) {
    console.error("Camera access failed:", err);
    cameraStatusText.textContent = "Camera access denied. Please check permissions.";
    cameraSourceSelect.innerHTML = "<option value=''>Access Denied</option>";
  }
}

// Switch stream source on user choice
async function switchCamera(deviceId) {
  if (cameraStream) {
    stopCameraStream();
  }

  cameraPlaceholder.classList.remove("hidden");
  cameraStatusText.textContent = "Switching camera track...";
  captureBtn.disabled = true;

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: { exact: deviceId }, width: 1280, height: 960 }
    });
    cameraVideo.srcObject = cameraStream;
    cameraPlaceholder.classList.add("hidden");
    captureBtn.disabled = false;
  } catch (err) {
    console.error("Failed to switch camera source:", err);
    cameraStatusText.textContent = "Failed to open selected camera.";
  }
}

function stopCamera() {
  cameraModal.classList.remove("active");
  cameraModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = ""; // Re-enable body scroll
  stopCameraStream();
}

function stopCameraStream() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
}

// Process uploaded image files from the file picker or drag-and-drop
function uploadPhotosFromDevice(files) {
  if (!files || files.length === 0) return;

  const imageFiles = Array.from(files).filter(f => f.type.startsWith("image/"));
  if (imageFiles.length === 0) return;

  let loadedCount = 0;

  imageFiles.forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      const snapId = idCounter++;
      const capturedCount = images.filter(img => img.category === "captured").length + 1;

      const newImg = {
        id: snapId,
        title: `Uploaded Photo (No. ${capturedCount})`,
        category: "captured",
        description: `Uploaded from device: "${file.name}". Added on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}.`,
        photographer: "You (Upload)",
        url: dataUrl,
        size: "normal"
      };

      images.unshift(newImg);
      loadedCount++;

      // After last file is processed, refresh gallery
      if (loadedCount === imageFiles.length) {
        updateBadgeCounts();

        // Switch to Captured filter
        filterChips.forEach(c => {
          if (c.dataset.category === "captured") c.classList.add("active");
          else c.classList.remove("active");
        });
        activeCategory = "captured";
        searchInput.value = "";

        filterGallery();
        stopCamera();
      }
    };
    reader.readAsDataURL(file);
  });
}

function capturePhoto() {
  if (!cameraStream) return;

  const width = cameraVideo.videoWidth || 640;
  const height = cameraVideo.videoHeight || 480;
  
  cameraCanvas.width = width;
  cameraCanvas.height = height;

  const ctx = cameraCanvas.getContext("2d");
  // Mirror frame if user camera is facing user
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(cameraVideo, 0, 0, width, height);

  try {
    const dataUrl = cameraCanvas.toDataURL("image/jpeg", 0.9);
    
    // Create new image object
    const snapId = idCounter++;
    const snapTitle = `Captured Work (No. ${images.filter(img => img.category === "captured").length + 1})`;
    
    const newImg = {
      id: snapId,
      title: snapTitle,
      category: "captured",
      description: `A live photograph captured via webcam interface. Recorded on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}.`,
      photographer: "You (Live Snap)",
      url: dataUrl,
      size: "normal"
    };

    // Prepend to database
    images.unshift(newImg);

    // Refresh layout
    updateBadgeCounts();
    
    // Automatically switch filter category to "captured" so user sees their snapped image immediately!
    filterChips.forEach(c => {
      if (c.dataset.category === "captured") c.classList.add("active");
      else c.classList.remove("active");
    });
    activeCategory = "captured";
    searchInput.value = ""; // Clear search so it doesn't filter out our new image

    filterGallery();
    stopCamera();
  } catch (err) {
    console.error("Failed to capture image:", err);
  }
}

// ==========================================================================
// 6. EVENT LISTENERS
// ==========================================================================

// Category Chip Selection
filterChips.forEach(chip => {
  chip.addEventListener("click", () => {
    // Toggle active state
    filterChips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");

    // Update active category and trigger gallery filter
    activeCategory = chip.dataset.category;
    filterGallery();
  });
});

// Search input handling
searchInput.addEventListener("input", () => {
  searchFilter = searchInput.value;
  
  // Show / Hide Clear button
  if (searchFilter.length > 0) {
    clearSearch.style.display = "flex";
  } else {
    clearSearch.style.display = "none";
  }
  
  filterGallery();
});

// Clear Search click
clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  clearSearch.style.display = "none";
  searchFilter = "";
  filterGallery();
  searchInput.focus();
});

// Reset filter state (empty state button)
resetFilters.addEventListener("click", () => {
  searchInput.value = "";
  clearSearch.style.display = "none";
  searchFilter = "";
  activeCategory = "all";
  
  filterChips.forEach(c => {
    if (c.dataset.category === "all") c.classList.add("active");
    else c.classList.remove("active");
  });

  filterGallery();
});

// Lightbox Navigation Events
lightboxClose.addEventListener("click", closeLightbox);
lightboxOverlay.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => navigateLightbox("prev"));
lightboxNext.addEventListener("click", () => navigateLightbox("next"));

// Lightbox — Edit button
lbEditBtn.addEventListener("click", openEditPanel);
lbEditClose.addEventListener("click", closeLightboxPanels);
saveEditBtn.addEventListener("click", saveEdit);
cancelEditBtn.addEventListener("click", closeLightboxPanels);

// Lightbox — Archive button
lbArchiveBtn.addEventListener("click", archiveCurrentImage);

// Lightbox — Filters button
lbFilterBtn.addEventListener("click", () => {
  const isOpen = !lbFilterPanel.hidden;
  closeLightboxPanels();
  if (!isOpen) {
    lbFilterPanel.hidden = false;
    lbFilterBtn.classList.add("active");
  }
});
lbFilterClose.addEventListener("click", closeLightboxPanels);

// Lightbox — Delete button
lbDeleteBtn.addEventListener("click", () => {
  const id = currentFilteredIds[currentLightboxIndex];
  closeLightbox();
  if (id !== undefined) deleteImage(id);
});

// Filter sliders — live update
[filterBrightness, filterContrast, filterSaturation, filterGrayscale, filterSepia, filterBlur]
  .forEach(slider => slider.addEventListener("input", applyLightboxFilter));

// Reset all filters
resetFiltersBtn.addEventListener("click", resetLightboxFilters);

// Keyboard Navigation Support
window.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("active")) return;

  if (e.key === "Escape") {
    closeLightbox();
  } else if (e.key === "ArrowRight" || e.key === "Right") {
    navigateLightbox("next");
  } else if (e.key === "ArrowLeft" || e.key === "Left") {
    navigateLightbox("prev");
  }
});

// Touch Events for swipes on Image wrapper
const imageWrapper = document.querySelector(".lightbox-image-wrapper");
imageWrapper.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

imageWrapper.addEventListener("touchend", (e) => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipeGesture();
}, { passive: true });

// Camera System Event Listeners
openCameraBtn.addEventListener("click", startCamera);
cameraClose.addEventListener("click", stopCamera);
cameraOverlay.addEventListener("click", stopCamera);
cameraSourceSelect.addEventListener("change", (e) => {
  if (e.target.value) {
    switchCamera(e.target.value);
  }
});
captureBtn.addEventListener("click", capturePhoto);

// Upload button triggers hidden file input
uploadBtn.addEventListener("click", () => uploadFileInput.click());

// Handle file selection from file picker
uploadFileInput.addEventListener("change", (e) => {
  uploadPhotosFromDevice(e.target.files);
  // Reset input so same file can be re-selected if needed
  uploadFileInput.value = "";
});

// Drag-and-Drop support on the upload area
const uploadArea = document.getElementById("uploadArea");
uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.classList.add("drag-active");
});
uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("drag-active");
});
uploadArea.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadArea.classList.remove("drag-active");
  uploadPhotosFromDevice(e.dataTransfer.files);
});

// Delete button event delegation (one listener for the entire grid)
galleryGrid.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".card-delete-btn");
  if (!deleteBtn) return;
  e.stopPropagation();
  const id = parseInt(deleteBtn.dataset.deleteId);
  if (!isNaN(id)) deleteImage(id);
});

// ==========================================================================
// 7. INITIAL STARTUP
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initGallery();
});
