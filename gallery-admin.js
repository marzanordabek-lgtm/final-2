const GalleryAdmin = {
    images: [],
    
    init: function() {
        this.loadImages();
        this.renderGallery();
    },
    
    loadImages: function() {
        this.images = JSON.parse(localStorage.getItem('galleryImages') || '[]');
    },
    
    saveImages: function() {
        localStorage.setItem('galleryImages', JSON.stringify(this.images));
    },
    
    addImage: function(url, category, title) {
        const newImage = {
            id: Date.now(),
            url: url,
            category: category,
            title: title,
            alt: title
        };
        
        this.images.push(newImage);
        this.saveImages();
        this.renderGallery();
    },
    
    deleteImage: function(id) {
        this.images = this.images.filter(img => img.id !== id);
        this.saveImages();
        this.renderGallery();
    },
    
    renderGallery: function() {
        const container = $('.gallery-container');
        container.empty();
        
        this.images.forEach(image => {
            const imageElement = `
                <div class="gallery-item ${image.category}" data-id="${image.id}">
                    <img src="${image.url}" alt="${image.alt}" loading="lazy">
                    <div class="image-overlay">
                        <button class="btn btn-sm btn-danger delete-image" data-id="${image.id}">Delete</button>
                    </div>
                </div>
            `;
            container.append(imageElement);
        });
        
        if (window.location.pathname.includes('gallery.html')) {
            this.updateMainGallery();
        }
    },
    
    updateMainGallery: function() {
        const mainContainer = $('.gallery-container');
        if (mainContainer.length) {
            mainContainer.empty();
            this.images.forEach(image => {
                const imageElement = `
                    <div class="gallery-item ${image.category}">
                        <img src="${image.url}" alt="${image.alt}" loading="lazy">
                    </div>
                `;
                mainContainer.append(imageElement);
            });
        }
    }
};