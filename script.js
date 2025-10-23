let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let logos = JSON.parse(localStorage.getItem('logos')) || [
    {
        id: 1,
        title: "Modern Tech Logo",
        price: 2500,
        category: "Технологии",
        image: "💻",
        description: "Современный логотип для IT компании",
        authorId: 0,
        authorName: "Система",
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        title: "Creative Agency",
        price: 3200,
        category: "Креатив",
        image: "🎨",
        description: "Креативный логотип для рекламного агентства",
        authorId: 0,
        authorName: "Система",
        createdAt: new Date().toISOString()
    },
    {
        id: 3,
        title: "Business Corp",
        price: 1800,
        category: "Бизнес",
        image: "🏢",
        description: "Профессиональный логотип для корпорации",
        authorId: 0,
        authorName: "Система",
        createdAt: new Date().toISOString()
    },
    {
        id: 4,
        title: "Food Delivery",
        price: 2100,
        category: "Еда",
        image: "🍕",
        description: "Аппетитный логотип для доставки еды",
        authorId: 0,
        authorName: "Система",
        createdAt: new Date().toISOString()
    },
    {
        id: 5,
        title: "Fashion Brand",
        price: 2800,
        category: "Креатив",
        image: "👗",
        description: "Стильный логотип для модного бренда",
        authorId: 0,
        authorName: "Система",
        createdAt: new Date().toISOString()
    },
    {
        id: 6,
        title: "Startup Logo",
        price: 1500,
        category: "Технологии",
        image: "🚀",
        description: "Динамичный логотип для стартапа",
        authorId: 0,
        authorName: "Система",
        createdAt: new Date().toISOString()
    }
];


document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    renderLogos();
});


function initializeApp() {

    loadLogosFromStorage();
    
    
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainContent();
        updateUserInfo();
        updateCartCount();
    }
}


function loadLogosFromStorage() {
    const savedLogos = localStorage.getItem('logos');
    if (savedLogos) {
        logos = JSON.parse(savedLogos);
    }
}


function saveLogosToStorage() {
    localStorage.setItem('logos', JSON.stringify(logos));
}


function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}


function saveOrdersToStorage() {
    localStorage.setItem('orders', JSON.stringify(orders));
}

function addToCart(logo) {
    if (!currentUser) {
        showMessage('Пожалуйста, войдите в систему', 'error');
        return;
    }

    if (logo.authorId === currentUser.id) {
        showMessage('Вы не можете добавить в корзину свой собственный логотип', 'error');
        return;
    }

    
    if (cart.find(item => item.id === logo.id)) {
        showMessage('Логотип уже в корзине', 'error');
        return;
    }

    cart.push(logo);
    saveCartToStorage();
    updateCartCount();
    showMessage('Логотип добавлен в корзину!', 'success');
}


function removeFromCart(logoId) {
    cart = cart.filter(item => item.id !== logoId);
    saveCartToStorage();
    updateCartCount();
    renderCart();
}


function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = cart.length;
    }
}


function showCart() {
    if (!currentUser) {
        showMessage('Пожалуйста, войдите в систему', 'error');
        return;
    }
    
    document.getElementById('cart-modal').classList.remove('hidden');
    renderCart();
}


function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    if (!cartItems || !cartTotal) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #a0a0a0;">Корзина пуста</p>';
        cartTotal.textContent = '0 тенге';
        return;
    }

    cartItems.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">${item.image}</div>
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-author">by ${item.authorName}</div>
                <div class="cart-item-price">${item.price} тенге</div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Удалить</button>
        `;
        cartItems.appendChild(cartItem);
    });

    cartTotal.textContent = total + ' тенге';
}


function checkout() {
    if (cart.length === 0) {
        showMessage('Корзина пуста', 'error');
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    const confirmed = confirm(`Оформить заказ на сумму ${total} тенге?`);
    
    if (confirmed) {
       
        const order = {
            id: Date.now(),
            buyerId: currentUser.id,
            buyerName: currentUser.name,
            items: [...cart],
            total: total,
            status: 'completed',
            createdAt: new Date().toISOString()
        };

        orders.push(order);
        saveOrdersToStorage();

        
        cart.forEach(item => {
           
            const user = users.find(u => u.id === currentUser.id);
            if (user) {
                if (!user.purchasedLogos) user.purchasedLogos = [];
                user.purchasedLogos.push(item.id);
            }

            
            const author = users.find(u => u.id === item.authorId);
            if (author) {
                author.earnings = (author.earnings || 0) + item.price;
            }
        });

        localStorage.setItem('users', JSON.stringify(users));

        
        cart = [];
        saveCartToStorage();
        updateCartCount();
        closeModal('cart-modal');
        
        showMessage('Заказ успешно оформлен!', 'success');
        updateUserStats();
    }
}


function setupEventListeners() {
    
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);
            showSection(target);
            updateActiveNavLink(this);
        });
    });

  
    const searchBtn = document.querySelector('.search-btn');
    const searchInput = document.getElementById('search-input');
    const priceFilter = document.getElementById('price-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    if (priceFilter) {
        priceFilter.addEventListener('change', performSearch);
    }

    if (sortFilter) {
        sortFilter.addEventListener('change', performSearch);
    }

    
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');

    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = '#ffffff';
            this.style.backgroundColor = '#1a1a1a';
        });

        uploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.borderColor = '#333333';
            this.style.backgroundColor = 'transparent';
        });

        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = '#333333';
            this.style.backgroundColor = 'transparent';
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileUpload(files[0]);
            }
        });

        fileInput.addEventListener('change', function(e) {
            if (e.target.files.length > 0) {
                handleFileUpload(e.target.files[0]);
            }
        });
    }

   
    const loginForm = document.querySelector('#login-modal .auth-form');
    const registerForm = document.querySelector('#register-modal .auth-form');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

   
    const uploadForm = document.getElementById('upload-form');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleUpload);
    }

    
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.querySelector('h3').textContent;
            filterLogosByCategory(category);
        });
    });
}


function showMainContent() {
    document.getElementById('landing').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
}


function showSection(sectionName) {
    
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.add('hidden'));

    
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.remove('hidden');
    }
}


function updateActiveNavLink(activeLink) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    activeLink.classList.add('active');
}


function showLogin() {
    document.getElementById('login-modal').classList.remove('hidden');
}


function showRegister() {
    document.getElementById('register-modal').classList.remove('hidden');
}


function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}


function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}


function showMessage(message, type = 'info') {
    
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

   
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
        word-wrap: break-word;
    `;

   
    if (type === 'success') {
        notification.style.backgroundColor = '#4CAF50';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#f44336';
    } else {
        notification.style.backgroundColor = '#2196F3';
    }

    document.body.appendChild(notification);

    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }, 4000);
}


function handleLogin(e) {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value.trim();
    const password = e.target.querySelector('input[type="password"]').value;

    
    if (!email || !password) {
        showMessage('Пожалуйста, заполните все поля', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showMessage('Пожалуйста, введите корректный email', 'error');
        return;
    }

   
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            registeredAt: user.registeredAt
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserInfo();
        showMainContent();
        closeModal('login-modal');
        showMessage('Добро пожаловать!', 'success');
        
      
        e.target.reset();
    } else {
        showMessage('Неверный email или пароль', 'error');
    }
}


function handleRegister(e) {
    e.preventDefault();
    const name = e.target.querySelector('input[placeholder="Имя"]').value.trim();
    const email = e.target.querySelector('input[type="email"]').value.trim();
    const password = e.target.querySelectorAll('input[type="password"]')[0].value;
    const confirmPassword = e.target.querySelectorAll('input[type="password"]')[1].value;

    if (!name || !email || !password || !confirmPassword) {
        showMessage('Пожалуйста, заполните все поля', 'error');
        return;
    }

    if (name.length < 2) {
        showMessage('Имя должно содержать минимум 2 символа', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showMessage('Пожалуйста, введите корректный email', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Пароль должен содержать минимум 6 символов', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Пароли не совпадают', 'error');
        return;
    }

   
    if (users.find(u => u.email === email)) {
        showMessage('Пользователь с таким email уже существует', 'error');
        return;
    }

  
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        registeredAt: new Date().toISOString(),
        uploadedLogos: [],
        purchasedLogos: [],
        earnings: 0
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    currentUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        registeredAt: newUser.registeredAt
    };
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateUserInfo();
    showMainContent();
    closeModal('register-modal');
    showMessage('Регистрация успешна! Добро пожаловать!', 'success');
    
   
    e.target.reset();
}


function updateUserInfo() {
    if (currentUser) {
        const userNameElement = document.getElementById('user-name');
        const profileNameElement = document.getElementById('profile-name');
        const profileEmailElement = document.getElementById('profile-email');
        
        if (userNameElement) userNameElement.textContent = currentUser.name;
        if (profileNameElement) profileNameElement.textContent = currentUser.name;
        if (profileEmailElement) profileEmailElement.textContent = currentUser.email;

        
        updateUserStats();
    }
}


function updateUserStats() {
    if (!currentUser) return;

    const user = users.find(u => u.id === currentUser.id);
    if (!user) return;

    const uploadedCount = user.uploadedLogos ? user.uploadedLogos.length : 0;
    const soldCount = user.purchasedLogos ? user.purchasedLogos.length : 0;
    const earnedAmount = user.earnings || 0;

    const uploadedCountElement = document.getElementById('uploaded-count');
    const soldCountElement = document.getElementById('sold-count');
    const earnedAmountElement = document.getElementById('earned-amount');

    if (uploadedCountElement) uploadedCountElement.textContent = uploadedCount;
    if (soldCountElement) soldCountElement.textContent = soldCount;
    if (earnedAmountElement) earnedAmountElement.textContent = earnedAmount + ' тенге';
}


function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('main-content').classList.add('hidden');
    document.getElementById('landing').classList.remove('hidden');
}


function renderLogos(logosToRender = logos) {
    const logoGrid = document.getElementById('logo-grid');
    if (!logoGrid) return;

    logoGrid.innerHTML = '';

    logosToRender.forEach(logo => {
        const logoCard = document.createElement('div');
        logoCard.className = 'logo-card';
        logoCard.innerHTML = `
            <div class="logo-image">${logo.image}</div>
            <div class="logo-info">
                <div class="logo-title">${logo.title}</div>
                <div class="logo-author">by ${logo.authorName}</div>
                <div class="logo-price">${logo.price} тенге</div>
                <div class="logo-category">${logo.category}</div>
                <button class="btn btn-primary" style="width: 100%; margin-top: 10px;" onclick="event.stopPropagation(); addToCart(${JSON.stringify(logo).replace(/"/g, '&quot;')})">В корзину</button>
            </div>
        `;
        
        logoCard.addEventListener('click', () => showLogoDetails(logo));
        logoGrid.appendChild(logoCard);
    });
}


function showLogoDetails(logo) {
    if (!currentUser) {
        showMessage('Пожалуйста, войдите в систему для покупки логотипа', 'error');
        return;
    }


    if (logo.authorId === currentUser.id) {
        showMessage('Вы не можете купить свой собственный логотип', 'error');
        return;
    }

    const confirmed = confirm(`Купить "${logo.title}" за ${logo.price} тенге?`);
    if (confirmed) {
       
        const user = users.find(u => u.id === currentUser.id);
        if (user) {
            if (!user.purchasedLogos) user.purchasedLogos = [];
            user.purchasedLogos.push(logo.id);
            localStorage.setItem('users', JSON.stringify(users));
        }

        
        const author = users.find(u => u.id === logo.authorId);
        if (author) {
            author.earnings = (author.earnings || 0) + logo.price;
            localStorage.setItem('users', JSON.stringify(users));
        }

        updateUserStats();
        showMessage('Покупка успешно завершена! Спасибо за покупку!', 'success');
    }
}


function performSearch() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const priceFilter = document.getElementById('price-filter').value;
    const sortFilter = document.getElementById('sort-filter').value;
    
    let filteredLogos = [...logos];
    
    
    if (query.trim()) {
        filteredLogos = filteredLogos.filter(logo => 
            logo.title.toLowerCase().includes(query) ||
            logo.category.toLowerCase().includes(query) ||
            logo.description.toLowerCase().includes(query) ||
            logo.authorName.toLowerCase().includes(query)
        );
    }
    
    
    if (priceFilter) {
        const [min, max] = priceFilter.split('-').map(p => p === '+' ? Infinity : parseInt(p));
        filteredLogos = filteredLogos.filter(logo => {
            if (max === Infinity) return logo.price >= min;
            return logo.price >= min && logo.price <= max;
        });
    }
    
    
    switch (sortFilter) {
        case 'newest':
            filteredLogos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'oldest':
            filteredLogos.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            break;
        case 'price-low':
            filteredLogos.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredLogos.sort((a, b) => b.price - a.price);
            break;
        case 'popular':
            
            filteredLogos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
    }
    
    renderLogos(filteredLogos);
}


function clearFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('price-filter').value = '';
    document.getElementById('sort-filter').value = 'newest';
    renderLogos();
}


function searchLogos(query) {
    if (!query.trim()) {
        renderLogos();
        return;
    }

    const filteredLogos = logos.filter(logo => 
        logo.title.toLowerCase().includes(query) ||
        logo.category.toLowerCase().includes(query) ||
        logo.description.toLowerCase().includes(query) ||
        logo.authorName.toLowerCase().includes(query)
    );

    renderLogos(filteredLogos);
}


function filterLogosByCategory(category) {
    if (category === 'Все') {
        renderLogos();
        return;
    }

    const filteredLogos = logos.filter(logo => logo.category === category);
    renderLogos(filteredLogos);
    
   
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.classList.remove('active');
        if (card.querySelector('h3').textContent === category) {
            card.classList.add('active');
        }
    });
}


function handleFileUpload(file) {
    if (!currentUser) {
        showMessage('Пожалуйста, войдите в систему для загрузки логотипа', 'error');
        return;
    }

    if (!file.type.startsWith('image/')) {
        showMessage('Пожалуйста, выберите изображение', 'error');
        return;
    }

    
    if (file.size > 5 * 1024 * 1024) {
        showMessage('Размер файла не должен превышать 5MB', 'error');
        return;
    }


    const reader = new FileReader();
    reader.onload = function(e) {
        const uploadArea = document.getElementById('upload-area');
        uploadArea.classList.add('has-file');
        uploadArea.innerHTML = `
            <div class="upload-content">
                <img src="${e.target.result}" style="max-width: 200px; max-height: 200px; border-radius: 8px; object-fit: cover;">
                <p>Файл: ${file.name}</p>
                <p style="font-size: 0.9rem; color: #a0a0a0;">Размер: ${(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <button type="button" onclick="clearFile()" style="margin-top: 10px; padding: 5px 10px; background: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer;">Удалить файл</button>
            </div>
        `;
        
        
        window.selectedFile = file;
    };
    reader.readAsDataURL(file);
}


function clearFile() {
    window.selectedFile = null;
    const uploadArea = document.getElementById('upload-area');
    uploadArea.classList.remove('has-file');
    uploadArea.innerHTML = `
        <div class="upload-content">
            <div class="upload-icon">📁</div>
            <p>Перетащите файл сюда или нажмите для выбора</p>
        </div>
    `;
}


function handleUpload(e) {
    e.preventDefault();
    
    if (!currentUser) {
        showMessage('Пожалуйста, войдите в систему', 'error');
        return;
    }

    const formData = new FormData(e.target);
    const title = formData.get('title').trim();
    const description = formData.get('description').trim();
    const price = formData.get('price');
    const category = formData.get('category');

    
    if (!title || !price || !category) {
        showMessage('Пожалуйста, заполните все обязательные поля', 'error');
        return;
    }

    if (title.length < 3) {
        showMessage('Название должно содержать минимум 3 символа', 'error');
        return;
    }

    if (isNaN(price) || parseInt(price) < 100) {
        showMessage('Цена должна быть числом не менее 100 тенге', 'error');
        return;
    }

    
    let logoImage = '🆕'; 
    if (window.selectedFile) {
        
        
        const categoryEmojis = {
            'Бизнес': '🏢',
            'Креатив': '🎨',
            'Технологии': '💻',
            'Еда': '🍕'
        };
        logoImage = categoryEmojis[category] || '🆕';
    }

    const newLogo = {
        id: Date.now(),
        title: title,
        price: parseInt(price),
        category: category,
        image: logoImage,
        description: description || 'Новый логотип',
        authorId: currentUser.id,
        authorName: currentUser.name,
        createdAt: new Date().toISOString(),
        fileName: window.selectedFile ? window.selectedFile.name : null
    };

    logos.unshift(newLogo);
    
    
    saveLogosToStorage();
    
    
    const user = users.find(u => u.id === currentUser.id);
    if (user) {
        if (!user.uploadedLogos) user.uploadedLogos = [];
        user.uploadedLogos.push(newLogo.id);
        localStorage.setItem('users', JSON.stringify(users));
    }

    renderLogos();
    updateUserStats();
    showMessage('Логотип успешно загружен и опубликован!', 'success');
    e.target.reset();
    
    
    window.selectedFile = null;
    
    
    const uploadArea = document.getElementById('upload-area');
    uploadArea.classList.remove('has-file');
    uploadArea.innerHTML = `
        <div class="upload-content">
            <div class="upload-icon">📁</div>
            <p>Перетащите файл сюда или нажмите для выбора</p>
        </div>
    `;
}

function showOrdersTab(tab) {
    const purchasedTab = document.getElementById('purchased-orders');
    const soldTab = document.getElementById('sold-orders');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    
    purchasedTab.classList.add('hidden');
    soldTab.classList.add('hidden');
    
    
    tabBtns.forEach(btn => btn.classList.remove('active'));

    if (tab === 'purchased') {
        purchasedTab.classList.remove('hidden');
        tabBtns[0].classList.add('active');
        renderPurchasedOrders();
    } else if (tab === 'sold') {
        soldTab.classList.remove('hidden');
        tabBtns[1].classList.add('active');
        renderSoldOrders();
    }
}


function renderPurchasedOrders() {
    const purchasedList = document.getElementById('purchased-list');
    if (!purchasedList) return;
    
    const userOrders = orders.filter(order => order.buyerId === currentUser.id);
    
    if (userOrders.length === 0) {
        purchasedList.innerHTML = '<p style="text-align: center; color: #a0a0a0;">У вас пока нет покупок</p>';
        return;
    }
    
    purchasedList.innerHTML = '';
    
    userOrders.forEach(order => {
        order.items.forEach(item => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <div class="order-header">
                    <h3>${item.title}</h3>
                    <span class="order-status completed">Завершен</span>
                </div>
                <div class="order-details">
                    <p><strong>Автор:</strong> ${item.authorName}</p>
                    <p><strong>Цена:</strong> ${item.price} тенге</p>
                    <p><strong>Дата покупки:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
            `;
            purchasedList.appendChild(orderItem);
        });
    });
}


function renderSoldOrders() {
    const soldList = document.getElementById('sold-list');
    if (!soldList) return;
    
    const userSoldOrders = orders.filter(order => 
        order.items.some(item => item.authorId === currentUser.id)
    );
    
    if (userSoldOrders.length === 0) {
        soldList.innerHTML = '<p style="text-align: center; color: #a0a0a0;">У вас пока нет продаж</p>';
        return;
    }
    
    soldList.innerHTML = '';
    
    userSoldOrders.forEach(order => {
        const userItems = order.items.filter(item => item.authorId === currentUser.id);
        
        userItems.forEach(item => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <div class="order-header">
                    <h3>${item.title}</h3>
                    <span class="order-status completed">Продан</span>
                </div>
                <div class="order-details">
                    <p><strong>Покупатель:</strong> ${order.buyerName}</p>
                    <p><strong>Цена:</strong> ${item.price} тенге</p>
                    <p><strong>Дата продажи:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
            `;
            soldList.appendChild(orderItem);
        });
    });
}


document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.add('hidden');
    }
});


function animateOnScroll() {
    const elements = document.querySelectorAll('.logo-card, .category-card');
    
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}


document.addEventListener('DOMContentLoaded', function() {
    const elements = document.querySelectorAll('.logo-card, .category-card');
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); 
});
