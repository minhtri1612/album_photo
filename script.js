// Global variables
let albums = [];
let currentAlbumId = null;

// Album Management Functions
function createAlbum() {
    const albumName = document.getElementById('albumName').value.trim();
    if (!albumName) {
        alert('Please enter an album name');
        return;
    }

    const album = {
        id: Date.now(),
        name: albumName,
        photos: [],
        createdAt: new Date().toLocaleDateString()
    };

    albums.push(album);
    document.getElementById('albumName').value = '';
    renderAlbums();
}

function deleteAlbum(albumId) {
    if (confirm('Are you sure you want to delete this album? This action cannot be undone.')) {
        albums = albums.filter(a => a.id !== albumId);
        renderAlbums();
    }
}

function openAlbum(albumId) {
    currentAlbumId = albumId;
    const album = albums.find(a => a.id === albumId);
    if (!album) return;

    document.getElementById('modalTitle').textContent = album.name;
    renderPhotos();
    document.getElementById('albumModal').classList.add('active');
}

function closeModal() {
    document.getElementById('albumModal').classList.remove('active');
    currentAlbumId = null;
}

// Photo Management Functions
function addPhotos() {
    const fileInput = document.getElementById('photoUpload');
    const files = Array.from(fileInput.files);
    
    if (!currentAlbumId) return;
    
    const album = albums.find(a => a.id === currentAlbumId);
    if (!album) return;

    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            album.photos.push(e.target.result);
            renderPhotos();
            renderAlbums(); // Update the album grid to show new cover photo
        };
        reader.readAsDataURL(file);
    });

    fileInput.value = ''; // Clear the file input
}

function deletePhoto(photoIndex) {
    if (!currentAlbumId) return;
    
    const album = albums.find(a => a.id === currentAlbumId);
    if (!album) return;

    if (confirm('Are you sure you want to delete this photo?')) {
        album.photos.splice(photoIndex, 1);
        renderPhotos();
        renderAlbums(); // Update the album grid
    }
}

function viewFullSize(photoSrc) {
    const fullSizeModal = document.createElement('div');
    fullSizeModal.className = 'modal active';
    fullSizeModal.style.zIndex = '1001';
    fullSizeModal.innerHTML = `
        <div style="position: relative; max-width: 90%; max-height: 90%;">
            <img src="${photoSrc}" style="max-width: 100%; max-height: 100%; border-radius: 10px;">
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="position: absolute; top: -10px; right: -10px; background: white; border: none; 
                           border-radius: 50%; width: 40px; height: 40px; font-size: 20px; cursor: pointer; 
                           box-shadow: 0 2px 10px rgba(0,0,0,0.3);">&times;</button>
        </div>
    `;
    document.body.appendChild(fullSizeModal);
}

// Render Functions
function renderAlbums() {
    const container = document.getElementById('albumsContainer');
    
    if (albums.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h2>No albums yet</h2>
                <p>Create your first album to get started!</p>
            </div>
        `;
        return;
    }

    const albumsGrid = document.createElement('div');
    albumsGrid.className = 'albums-grid';
    
    albums.forEach(album => {
        const albumCard = document.createElement('div');
        albumCard.className = 'album-card';
        
        const coverPhoto = album.photos.length > 0 ? 
            `<img src="${album.photos[0]}" alt="Album cover">` : 
            '<span>📁</span>';
        
        albumCard.innerHTML = `
            <div class="album-cover" onclick="openAlbum(${album.id})">
                ${coverPhoto}
            </div>
            <div class="album-info">
                <div class="album-title">${album.name}</div>
                <div class="album-meta">${album.photos.length} photos • Created ${album.createdAt}</div>
                <div class="album-actions">
                    <button class="btn" onclick="openAlbum(${album.id})">View</button>
                    <button class="btn btn-danger" onclick="deleteAlbum(${album.id})">Delete</button>
                </div>
            </div>
        `;
        
        albumsGrid.appendChild(albumCard);
    });
    
    container.innerHTML = '';
    container.appendChild(albumsGrid);
}

function renderPhotos() {
    const container = document.getElementById('photosContainer');
    const album = albums.find(a => a.id === currentAlbumId);
    
    if (!album || album.photos.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No photos in this album yet. Add some photos to get started!</p>';
        return;
    }

    container.innerHTML = '';
    album.photos.forEach((photo, index) => {
        const photoItem = document.createElement('div');
        photoItem.className = 'photo-item';
        photoItem.innerHTML = `
            <img src="${photo}" alt="Photo ${index + 1}" onclick="viewFullSize('${photo}')">
            <button class="photo-delete" onclick="deletePhoto(${index})">&times;</button>
        `;
        container.appendChild(photoItem);
    });
}

// Event Listeners and Initialization
function initializeApp() {
    // Close modal when clicking outside
    document.getElementById('albumModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });

    // Handle Enter key in album name input
    document.getElementById('albumName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            createAlbum();
        }
    });

    // Initialize the app
    renderAlbums();
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}