// Lightbox Gallery Script

const images = [
    '/img/home.png',
    '/img/mobile.png',
    '/img/contact.png',
    '/img/blog.png'
];

let currentIndex = 0;
let currentZoom = 1;
let isDragging = false;
let startX, startY, translateX = 0, translateY = 0;

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const currentImageSpan = document.getElementById('current-image');
const totalImagesSpan = document.getElementById('total-images');

// Initialize
totalImagesSpan.textContent = images.length;

// Open lightbox when clicking on gallery items
document.querySelectorAll('.gallery-trigger').forEach(item => {
    item.addEventListener('click', function() {
        currentIndex = parseInt(this.getAttribute('data-index'));
        openLightbox();
    });
});

// Open lightbox
function openLightbox() {
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    updateImage();
}

// Close lightbox
function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    resetZoom();
}

// Update image
function updateImage() {
    lightboxImg.src = images[currentIndex];
    currentImageSpan.textContent = currentIndex + 1;
    resetZoom();
}

// Navigate to previous image
function prevImage() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateImage();
}

// Navigate to next image
function nextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    updateImage();
}

// Zoom functions
function zoomIn() {
    if (currentZoom < 3) {
        currentZoom += 0.25;
        applyZoom();
    }
}

function zoomOut() {
    if (currentZoom > 0.5) {
        currentZoom -= 0.25;
        applyZoom();
    }
}

function resetZoom() {
    currentZoom = 1;
    translateX = 0;
    translateY = 0;
    applyZoom();
}

function applyZoom() {
    lightboxImg.style.transform = `scale(${currentZoom}) translate(${translateX}px, ${translateY}px)`;
}

// Event Listeners
document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
document.querySelector('.lightbox-prev').addEventListener('click', prevImage);
document.querySelector('.lightbox-next').addEventListener('click', nextImage);
document.getElementById('zoom-in').addEventListener('click', zoomIn);
document.getElementById('zoom-out').addEventListener('click', zoomOut);
document.getElementById('zoom-reset').addEventListener('click', resetZoom);

// Close lightbox when clicking outside the image
lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

// Keyboard navigation
document.addEventListener('keydown', function(e) {
    if (!lightbox.classList.contains('active')) return;
    
    switch(e.key) {
        case 'Escape':
            closeLightbox();
            break;
        case 'ArrowLeft':
            prevImage();
            break;
        case 'ArrowRight':
            nextImage();
            break;
        case '+':
        case '=':
            zoomIn();
            break;
        case '-':
        case '_':
            zoomOut();
            break;
        case '0':
            resetZoom();
            break;
    }
});

// Mouse wheel zoom
lightboxImg.addEventListener('wheel', function(e) {
    e.preventDefault();
    if (e.deltaY < 0) {
        zoomIn();
    } else {
        zoomOut();
    }
}, { passive: false });

// Drag to pan when zoomed
lightboxImg.addEventListener('mousedown', function(e) {
    if (currentZoom > 1) {
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        lightboxImg.style.cursor = 'grabbing';
    }
});

document.addEventListener('mousemove', function(e) {
    if (isDragging && currentZoom > 1) {
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        applyZoom();
    }
});

document.addEventListener('mouseup', function() {
    if (isDragging) {
        isDragging = false;
        lightboxImg.style.cursor = 'grab';
    }
});

// Touch support for mobile
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

lightboxImg.addEventListener('touchstart', function(e) {
    if (currentZoom > 1) {
        touchStartX = e.touches[0].clientX - translateX;
        touchStartY = e.touches[0].clientY - translateY;
    } else {
        touchStartX = e.touches[0].clientX;
    }
}, { passive: true });

lightboxImg.addEventListener('touchmove', function(e) {
    if (currentZoom > 1) {
        e.preventDefault();
        translateX = e.touches[0].clientX - touchStartX;
        translateY = e.touches[0].clientY - touchStartY;
        applyZoom();
    }
}, { passive: false });

lightboxImg.addEventListener('touchend', function(e) {
    if (currentZoom === 1) {
        touchEndX = e.changedTouches[0].clientX;
        const swipeDistance = touchEndX - touchStartX;
        
        if (Math.abs(swipeDistance) > 50) {
            if (swipeDistance > 0) {
                prevImage();
            } else {
                nextImage();
            }
        }
    }
});

// Pinch to zoom on mobile
let initialDistance = 0;
let currentDistance = 0;

lightboxImg.addEventListener('touchstart', function(e) {
    if (e.touches.length === 2) {
        initialDistance = getDistance(e.touches[0], e.touches[1]);
    }
}, { passive: true });

lightboxImg.addEventListener('touchmove', function(e) {
    if (e.touches.length === 2) {
        e.preventDefault();
        currentDistance = getDistance(e.touches[0], e.touches[1]);
        const scale = currentDistance / initialDistance;
        
        currentZoom = Math.max(0.5, Math.min(3, currentZoom * scale));
        initialDistance = currentDistance;
        applyZoom();
    }
}, { passive: false });

function getDistance(touch1, touch2) {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
}