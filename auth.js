const AuthSystem = {
    currentUser: null,
    isLoggedIn: false,

    init: function() {
        this.loadUser();
        this.updateUI();
        this.setupEventListeners();
    },

    register: function(name, email, password, confirmPassword) {
        if (password.length < 8) {
            return { success: false, message: 'Password must be at least 8 characters long' };
        }

        if (password !== confirmPassword) {
            return { success: false, message: 'Passwords do not match' };
        }

        const users = JSON.parse(localStorage.getItem('galleryUsers') || '[]');

        if (users.find(user => user.email === email)) {
            return { success: false, message: 'User with this email already exists' };
        }

        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('galleryUsers', JSON.stringify(users));

        return { success: true, message: 'Registration successful! You can now login.' };
    },

    login: function(email, password) {
        const users = JSON.parse(localStorage.getItem('galleryUsers') || '[]');
        const user = users.find(user => user.email === email && user.password === password);

        if (user) {
            this.currentUser = user;
            this.isLoggedIn = true;
            localStorage.setItem('currentGalleryUser', JSON.stringify(user));
            this.updateUI();
            return { success: true, message: 'Login successful!' };
        }

        return { success: false, message: 'Invalid email or password' };
    },

    logout: function() {
        this.currentUser = null;
        this.isLoggedIn = false;
        localStorage.removeItem('currentGalleryUser');
        this.updateUI();
    },

    loadUser: function() {
        const user = localStorage.getItem('currentGalleryUser');
        if (user) {
            this.currentUser = JSON.parse(user);
            this.isLoggedIn = true;
        }
    },

    updateUI: function() {
        if (this.isLoggedIn) {
            $('.auth-section').hide();
            $('.admin-section').show();
            $('.user-info').text(`Welcome, ${this.currentUser.name}`);
        } else {
            $('.auth-section').show();
            $('.admin-section').hide();
            $('.user-info').text('');
        }
    },

    setupEventListeners: function() {
        $('#registerBtn').on('click', () => {
            const name = $('#regName').val().trim();
            const email = $('#regEmail').val().trim();
            const password = $('#regPassword').val();
            const confirmPassword = $('#regConfirmPassword').val();

            const result = this.register(name, email, password, confirmPassword);
            this.showMessage(result.message, result.success ? 'success' : 'error');

            if (result.success) {
                $('#registerForm')[0].reset();
                $('#showLogin').click();
                this.updatePasswordStrength('empty');
            }
        });

        $('#loginBtn').on('click', () => {
            const email = $('#loginEmail').val().trim();
            const password = $('#loginPassword').val();

            const result = this.login(email, password);
            this.showMessage(result.message, result.success ? 'success' : 'error');

            if (result.success) {
                $('#loginForm')[0].reset();
            }
        });

        $('#logoutBtn').on('click', () => {
            this.logout();
            this.showMessage('Logged out successfully', 'success');
        });

        $('#showRegister').on('click', (e) => {
            e.preventDefault();
            $('#loginForm').hide();
            $('#registerForm').show();
            this.updatePasswordStrength('empty');
        });

        $('#showLogin').on('click', (e) => {
            e.preventDefault();
            $('#registerForm').hide();
            $('#loginForm').show();
        });

        $('#regPassword').on('input', function() {
            const password = $(this).val();
            const strength = AuthSystem.checkPasswordStrength(password);
            AuthSystem.updatePasswordStrength(strength);
            
            AuthSystem.checkPasswordMatch();
        });

        $('#regConfirmPassword').on('input', function() {
            AuthSystem.checkPasswordMatch();
        });
    },

    checkPasswordStrength: function(password) {
        if (password.length === 0) return 'empty';
        if (password.length < 8) return 'weak';
        
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        let score = 0;
        if (hasUpperCase) score++;
        if (hasLowerCase) score++;
        if (hasNumbers) score++;
        if (hasSpecial) score++;

        if (score >= 3 && password.length >= 12) return 'very-strong';
        if (score >= 3) return 'strong';
        if (score >= 2) return 'medium';
        return 'weak';
    },

    updatePasswordStrength: function(strength) {
        const indicator = $('#passwordStrength');
        const text = $('#passwordStrengthText');
        
        indicator.removeClass('password-weak password-medium password-strong password-very-strong');
        text.removeClass('text-danger text-warning text-success');
        
        if (strength !== 'empty') {
            indicator.addClass(`password-${strength}`);
            
            const messages = {
                'weak': { text: 'Weak password', class: 'text-danger' },
                'medium': { text: 'Medium strength', class: 'text-warning' },
                'strong': { text: 'Strong password', class: 'text-success' },
                'very-strong': { text: 'Very strong password!', class: 'text-success' }
            };
            
            const message = messages[strength];
            text.text(message.text).addClass(message.class);
        } else {
            text.text('').removeClass('text-danger text-warning text-success');
        }
    },

    checkPasswordMatch: function() {
        const password = $('#regPassword').val();
        const confirmPassword = $('#regConfirmPassword').val();
        const matchText = $('#passwordMatchText');
        
        if (confirmPassword.length === 0) {
            matchText.text('').removeClass('text-success text-danger');
            return;
        }
        
        if (password === confirmPassword) {
            matchText.text('✓ Passwords match').removeClass('text-danger').addClass('text-success');
        } else {
            matchText.text('✗ Passwords do not match').removeClass('text-success').addClass('text-danger');
        }
    },

    showMessage: function(message, type) {
        const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
        const messageDiv = $(`
            <div class="alert ${alertClass} alert-dismissible fade show mt-3">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `);
        
        $('#authMessages').empty().append(messageDiv);
        
        setTimeout(() => {
            messageDiv.alert('close');
        }, 5000);
    }
};

$(document).ready(function() {
    AuthSystem.init();
});