const GalleryManager = {
    images: [],
    
    init: function() {
        if (typeof AuthSystem !== 'undefined' && !AuthSystem.isLoggedIn) {
            console.log('User not logged in, gallery manager not initialized');
            return; 
        }
        
        this.loadImages();
        this.renderCurrentImages();
        this.setupEventListeners();
        console.log('Gallery Manager initialized successfully');
    },
    
    loadImages: function() {
        try {
            const savedImages = localStorage.getItem('galleryImages');
            this.images = savedImages ? JSON.parse(savedImages) : [];
            console.log('Loaded', this.images.length, 'images from storage');
        } catch (error) {
            console.error('Error loading images from localStorage:', error);
            this.images = [];
        }
    },
    
    saveImages: function() {
        try {
            localStorage.setItem('galleryImages', JSON.stringify(this.images));
            console.log('Saved', this.images.length, 'images to storage');

            this.updateMainGallery();
        } catch (error) {
            console.error('Error saving images to localStorage:', error);
            this.showNotification('Error saving images', 'error');
        }
    },
    
    addImage: function(url, category, title) {
        if (typeof AuthSystem !== 'undefined' && !AuthSystem.isLoggedIn) {
            this.showNotification('Please login to add images', 'error');
            return false;
        }
        
        if (!url || !category || !title) {
            this.showNotification('Please fill all fields', 'error');
            return false;
        }
        
        if (!this.isValidUrl(url)) {
            this.showNotification('Please enter a valid image URL', 'error');
            return false;
        }
        
        if (this.images.some(img => img.url === url)) {
            this.showNotification('This image is already in the gallery', 'warning');
            return false;
        }
        
        const newImage = {
            id: Date.now(),
            url: url,
            category: category,
            title: title,
            alt: title,
            added: new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }),
            addedBy: AuthSystem.currentUser ? AuthSystem.currentUser.name : 'Unknown',
            addedByEmail: AuthSystem.currentUser ? AuthSystem.currentUser.email : 'unknown'
        };
        
        this.images.push(newImage);
        this.saveImages();
        this.renderCurrentImages();
        
        this.showNotification('Image added successfully!', 'success');
        return true;
    },
    
    deleteImage: function(id) {
        if (typeof AuthSystem !== 'undefined' && !AuthSystem.isLoggedIn) {
            this.showNotification('Please login to delete images', 'error');
            return false;
        }
        
        const initialLength = this.images.length;
        this.images = this.images.filter(img => img.id !== id);
        
        if (this.images.length < initialLength) {
            this.saveImages();
            this.renderCurrentImages();
            this.showNotification('Image deleted successfully!', 'warning');
            return true;
        } else {
            this.showNotification('Image not found', 'error');
            return false;
        }
    },
    
    editImage: function(id, newData) {
        if (typeof AuthSystem !== 'undefined' && !AuthSystem.isLoggedIn) {
            this.showNotification('Please login to edit images', 'error');
            return false;
        }
        
        const imageIndex = this.images.findIndex(img => img.id === id);
        if (imageIndex !== -1) {
            this.images[imageIndex] = {
                ...this.images[imageIndex],
                ...newData,
                lastModified: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                modifiedBy: AuthSystem.currentUser ? AuthSystem.currentUser.name : 'Unknown'
            };
            
            this.saveImages();
            this.renderCurrentImages();
            this.showNotification('Image updated successfully!', 'success');
            return true;
        } else {
            this.showNotification('Image not found', 'error');
            return false;
        }
    },
    
    renderCurrentImages: function() {
        const container = $('#currentImages');
        if (!container.length) {
            console.log('Current images container not found');
            return;
        }
        
        container.empty();
        
        if (this.images.length === 0) {
            container.html(`
                <div class="text-center py-5">
                    <div class="text-muted mb-3">
                        <i class="fas fa-images fa-3x opacity-50"></i>
                    </div>
                    <p class="text-muted">No images added yet.</p>
                    <p class="text-muted small">Add your first image using the form above.</p>
                </div>
            `);
            return;
        }
        
        const sortedImages = [...this.images].sort((a, b) => b.id - a.id);
        
        sortedImages.forEach(image => {
            const imageElement = `
                <div class="card mb-3 image-card" data-id="${image.id}">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-2">
                                <img src="${image.url}" class="image-preview" alt="${image.alt}" 
                                     onerror="this.src='https://via.placeholder.com/100x100/EF484C/FFFFFF?text=Error'">
                            </div>
                            <div class="col-md-6">
                                <h6 class="mb-1">${this.escapeHtml(image.title)}</h6>
                                <p class="mb-1 text-muted small">
                                    <span class="badge bg-primary">${image.category}</span>
                                </p>
                                <p class="mb-0 text-muted small">
                                    <i class="fas fa-calendar-plus"></i> Added: ${image.added}
                                    ${image.addedBy ? `<br><i class="fas fa-user"></i> By: ${this.escapeHtml(image.addedBy)}` : ''}
                                    ${image.lastModified ? `<br><i class="fas fa-edit"></i> Modified: ${image.lastModified}` : ''}
                                </p>
                            </div>
                            <div class="col-md-4 text-end">
                                <div class="btn-group" role="group">
                                    <button class="btn btn-sm btn-outline-warning edit-image" data-id="${image.id}">
                                        <i class="fas fa-edit"></i> Edit
                                    </button>
                                    <button class="btn btn-sm btn-outline-danger delete-image" data-id="${image.id}">
                                        <i class="fas fa-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.append(imageElement);
        });
        
        console.log('Rendered', this.images.length, 'images in admin panel');
    },
    
    setupEventListeners: function() {
        $('#imageUrl').on('input', () => {
            const url = $('#imageUrl').val().trim();
            const preview = $('#imagePreview');
            const previewImg = $('#previewImg');
            const previewText = $('#previewText');
            
            if (url && this.isValidUrl(url)) {
                previewImg.attr('src', url);
                previewText.text('Image preview - URL looks valid');
                preview.show();
            } else if (url) {
                previewText.text('Image preview - checking URL...');
                preview.show();
            } else {
                preview.hide();
            }
        });

        $('#addImageForm').on('submit', (e) => {
            e.preventDefault();
            const url = $('#imageUrl').val().trim();
            const category = $('#imageCategory').val();
            const title = $('#imageTitle').val().trim();
            
            if (this.addImage(url, category, title)) {
                $('#addImageForm')[0].reset();
                $('#imagePreview').hide();
            }
        });
        
        $(document).on('click', '.delete-image', (e) => {
            const id = $(e.currentTarget).data('id');
            const image = this.images.find(img => img.id === id);
            
            if (image && confirm(`Are you sure you want to delete "${image.title}"?`)) {
                this.deleteImage(id);
            }
        });
        
        $(document).on('click', '.edit-image', (e) => {
            const id = $(e.currentTarget).data('id');
            const image = this.images.find(img => img.id === id);
            
            if (image) {
                this.openEditModal(image);
            }
        });
        
        $(window).on('storage', (e) => {
            if (e.originalEvent.key === 'galleryImages') {
                console.log('Gallery updated from another tab, reloading...');
                this.loadImages();
                this.renderCurrentImages();
            }
        });
    },
    
    openEditModal: function(image) {
        const modalHtml = `
            <div class="modal fade" id="editImageModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Edit Image</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="editImageForm">
                                <div class="mb-3">
                                    <label class="form-label">Image URL</label>
                                    <input type="url" id="editImageUrl" class="form-control" value="${this.escapeHtml(image.url)}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Category</label>
                                    <select id="editImageCategory" class="form-control" required>
                                        <option value="painting" ${image.category === 'painting' ? 'selected' : ''}>Painting</option>
                                        <option value="sculpture" ${image.category === 'sculpture' ? 'selected' : ''}>Sculpture</option>
                                        <option value="digital" ${image.category === 'digital' ? 'selected' : ''}>Digital</option>
                                        <option value="photography" ${image.category === 'photography' ? 'selected' : ''}>Photography</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Title</label>
                                    <input type="text" id="editImageTitle" class="form-control" value="${this.escapeHtml(image.title)}" required>
                                </div>
                            </form>
                            <div class="text-center mt-3">
                                <img src="${image.url}" class="image-preview" alt="${image.alt}"
                                     onerror="this.src='https://via.placeholder.com/150x150/EF484C/FFFFFF?text=Error'">
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" id="saveEditImage" data-id="${image.id}">Save Changes</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        $('#editImageModal').remove();
        $('body').append(modalHtml);

        const editModal = new bootstrap.Modal(document.getElementById('editImageModal'));
        editModal.show();

        $('#saveEditImage').on('click', () => {
            const newUrl = $('#editImageUrl').val().trim();
            const newCategory = $('#editImageCategory').val();
            const newTitle = $('#editImageTitle').val().trim();
            
            if (newUrl && newCategory && newTitle) {
                if (this.isValidUrl(newUrl)) {
                    this.editImage(image.id, {
                        url: newUrl,
                        category: newCategory,
                        title: newTitle,
                        alt: newTitle
                    });
                    editModal.hide();
                } else {
                    this.showNotification('Please enter a valid image URL', 'error');
                }
            } else {
                this.showNotification('Please fill all fields', 'error');
            }
        });
    },
    
    updateMainGallery: function() {
        const event = new CustomEvent('galleryUpdated', {
            detail: { images: this.images }
        });
        window.dispatchEvent(event);
        
        console.log('Dispatched gallery update event');
    },
    
    isValidUrl: function(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    },
    
    escapeHtml: function(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    },
    
    showNotification: function(message, type) {
        const alertClass = type === 'success' ? 'alert-success' : 
                          type === 'warning' ? 'alert-warning' : 'alert-danger';
        
        const icon = type === 'success' ? 'fa-check-circle' :
                    type === 'warning' ? 'fa-exclamation-triangle' : 'fa-exclamation-circle';
        
        const notification = $(`
            <div class="alert ${alertClass} alert-dismissible fade show position-fixed" 
                 style="top: 100px; right: 20px; z-index: 1050; min-width: 300px;">
                <i class="fas ${icon} me-2"></i>
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `);
        
        $('body').append(notification);
        
        setTimeout(() => {
            notification.alert('close');
        }, 4000);
    },
    
    getImages: function() {
        return this.images;
    },
    
    clearAllImages: function() {
        if (confirm('Are you sure you want to delete ALL images? This action cannot be undone.')) {
            this.images = [];
            this.saveImages();
            this.renderCurrentImages();
            this.showNotification('All images have been deleted', 'warning');
        }
    }
};

$(document).ready(function() {

    setTimeout(() => {
        GalleryManager.init();
    }, 100);
});

window.GalleryManager = GalleryManager;