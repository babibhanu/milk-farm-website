/**
 * MilkyWay Farms - Interactive Client Application
 * Standard HTML5 + Vanilla JS logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. Data Store & Configuration
    // -------------------------------------------------------------------------
    
    // Happy Cows Database
    const COWS_DATABASE = {
        daisy: {
            name: "Daisy",
            role: "Herd Leader",
            avatar: "🌻",
            bio: "Daisy is the oldest A2 milk cow on MilkyWay Farms. She is extremely relaxed, guides the younger heifers to fresh sweet-grass fields, and absolutely loves forehead scratches after afternoon milk sessions.",
            yield: "28 Liters",
            treat: "Sweet Clover",
            happiness: "100% Guaranteed"
        },
        bella: {
            name: "Bella",
            role: "Pasture Socialite",
            avatar: "🐄",
            bio: "Bella is our energetic socialite. She loves hanging out near the paddock gates to welcome human visitors, is highly playful, and stands in the middle of any herd selfie. She produces sweet, premium milk.",
            yield: "24 Liters",
            treat: "Wild Alfalfa",
            happiness: "98% High-Energy"
        },
        luna: {
            name: "Luna",
            role: "Dreamy Wanderer",
            avatar: "🥛",
            bio: "Luna gets her name from her habit of star-gazing during warm summer nights on the pasture. She prefers quiet meadows, wanders the furthest up our hills, and produces milk with the highest butterfat rating.",
            yield: "22 Liters",
            treat: "Orchard Grass",
            happiness: "99% Blissful"
        }
    };

    // State Variables
    let cart = JSON.parse(localStorage.getItem('milkyway_cart')) || [];
    
    // -------------------------------------------------------------------------
    // 2. DOM Elements Cache
    // -------------------------------------------------------------------------
    
    // Navigation Toggles
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartDrawer = document.getElementById('cart-drawer');
    const startShoppingBtn = document.getElementById('start-shopping-btn');
    
    const mobileToggle = document.getElementById('mobile-toggle');
    const closeMobileMenu = document.getElementById('close-mobile-menu');
    const mobileOverlay = document.getElementById('mobile-overlay');
    
    // Cart Components
    const cartCount = document.getElementById('cart-count');
    const cartEmpty = document.getElementById('cart-empty');
    const cartContents = document.getElementById('cart-contents');
    const cartItems = document.getElementById('cart-items');
    const cartTotalVal = document.getElementById('cart-total-val');
    const cartDeliveryVal = document.getElementById('cart-delivery-val');
    
    // Subscription Calculator Inputs
    const subForm = document.getElementById('subscription-form');
    const milkSelectCards = document.querySelectorAll('.milk-select-card');
    const qtySlider = document.getElementById('qty-slider');
    const qtyVal = document.getElementById('qty-val');
    const freqBtns = document.querySelectorAll('.freq-btn');
    const singleCostEl = document.getElementById('single-cost');
    const weeklyTotalEl = document.getElementById('weekly-total');
    const addSubBtn = document.getElementById('add-subscription-btn');
    
    // Cow Selector Components
    const cowSelectorCards = document.querySelectorAll('.cow-selector-card');
    const cowPanel = document.getElementById('cow-panel');
    const displayCowName = document.getElementById('display-cow-name');
    const displayCowRole = document.getElementById('display-cow-role');
    const displayCowBio = document.getElementById('display-cow-bio');
    const displayCowYield = document.getElementById('display-cow-yield');
    const displayCowTreat = document.getElementById('display-cow-treat');
    const displayCowHappiness = document.getElementById('display-cow-happiness');
    const cowPanelAvatar = document.querySelector('.cow-avatar');
    
    // Checkout & General Elements
    const checkoutForm = document.getElementById('checkout-form');
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    const toastIcon = document.querySelector('.toast-icon');
    const timelineItems = document.querySelectorAll('.timeline-item');
    const custDate = document.getElementById('cust-date');

    // -------------------------------------------------------------------------
    // 3. Navigation Drawer & Modal Listeners
    // -------------------------------------------------------------------------
    
    // Open & Close Shopping Cart
    const toggleCartDrawer = (isOpen) => {
        if (isOpen) {
            cartDrawer.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent scroll under drawer
            renderCart();
        } else {
            cartDrawer.classList.remove('active');
            document.body.style.overflow = '';
        }
    };
    
    cartToggle.addEventListener('click', () => toggleCartDrawer(true));
    closeCart.addEventListener('click', () => toggleCartDrawer(false));
    if (startShoppingBtn) {
        startShoppingBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCartDrawer(false);
            const productsSec = document.getElementById('products');
            if (productsSec) productsSec.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Close cart drawer clicking outside
    cartDrawer.addEventListener('click', (e) => {
        if (e.target === cartDrawer) toggleCartDrawer(false);
    });

    // Mobile Navigation Drawer Toggles
    const toggleMobileMenu = (isOpen) => {
        if (isOpen) {
            mobileOverlay.classList.add('active');
        } else {
            mobileOverlay.classList.remove('active');
        }
    };

    mobileToggle.addEventListener('click', () => toggleMobileMenu(true));
    closeMobileMenu.addEventListener('click', () => toggleMobileMenu(false));
    mobileOverlay.addEventListener('click', (e) => {
        if (e.target === mobileOverlay) toggleMobileMenu(false);
    });

    // Close mobile nav drawer when links clicked
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => toggleMobileMenu(false));
    });

    // Logo Click resets back to top smoothly
    document.getElementById('logo-link').addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // -------------------------------------------------------------------------
    // 4. Shopping Cart & State Operations
    // -------------------------------------------------------------------------

    // Save cart state
    const saveCart = () => {
        localStorage.setItem('milkyway_cart', JSON.stringify(cart));
        updateCartCountBubble();
    };

    // Update floating cart numbers
    const updateCartCountBubble = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCount.textContent = totalItems;
        
        // Add a soft pop bounce to cart badge if greater than 0
        if (totalItems > 0) {
            cartCount.style.transform = 'scale(1.2)';
            setTimeout(() => cartCount.style.transform = 'scale(1)', 200);
        }
    };

    // Add normal store items or custom subscriptions
    const addItemToCart = (item) => {
        // Check if item already exists with matching ID (subscriptions have structured IDs)
        const existingItem = cart.find(i => i.id === item.id);
        
        if (existingItem) {
            existingItem.qty += item.qty || 1;
        } else {
            cart.push({
                id: item.id,
                name: item.name,
                price: parseFloat(item.price),
                unit: item.unit || 'Unit',
                qty: item.qty || 1,
                emoji: item.emoji || '🥛',
                isSubscription: item.isSubscription || false
            });
        }
        
        saveCart();
        showToast(`Added ${item.name} to your Dairy Box!`, '✨');
        renderCart();
    };

    // Remove item entirely
    const removeItemFromCart = (itemId) => {
        cart = cart.filter(item => item.id !== itemId);
        saveCart();
        renderCart();
        showToast('Item removed from Dairy Box.', '🗑');
    };

    // Adjust quantities (+/-)
    const updateItemQty = (itemId, change) => {
        const item = cart.find(i => i.id === itemId);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                removeItemFromCart(itemId);
                return;
            }
            saveCart();
            renderCart();
        }
    };

    // Compute cart price total
    const getCartTotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    };

    // Render cart items to panel
    const renderCart = () => {
        if (cart.length === 0) {
            cartEmpty.classList.remove('hidden');
            cartContents.classList.add('hidden');
            return;
        }

        cartEmpty.classList.add('hidden');
        cartContents.classList.remove('hidden');
        cartItems.innerHTML = '';

        cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <div class="cart-item-visual">${item.emoji}</div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-meta">${item.unit}</div>
                    <div class="cart-item-price">₹${(item.price * item.qty).toFixed(2)}</div>
                </div>
                <div class="cart-item-actions">
                    <button class="qty-btn minus-qty" data-id="${item.id}">&minus;</button>
                    <span class="cart-item-qty">${item.qty}</span>
                    <button class="qty-btn plus-qty" data-id="${item.id}">+</button>
                    <button class="remove-item-btn" data-id="${item.id}" aria-label="Remove">&times;</button>
                </div>
            `;
            
            // Quantity action listeners
            itemElement.querySelector('.minus-qty').addEventListener('click', () => updateItemQty(item.id, -1));
            itemElement.querySelector('.plus-qty').addEventListener('click', () => updateItemQty(item.id, 1));
            itemElement.querySelector('.remove-item-btn').addEventListener('click', () => removeItemFromCart(item.id));
            
            cartItems.appendChild(itemElement);
        });

        const hasSubscription = cart.some(item => item.isSubscription);
        const deliveryCharge = hasSubscription ? 0 : 50;

        if (cartDeliveryVal) {
            if (deliveryCharge === 0) {
                cartDeliveryVal.textContent = 'FREE';
                cartDeliveryVal.className = 'free-text';
            } else {
                cartDeliveryVal.textContent = `₹${deliveryCharge.toFixed(2)}`;
                cartDeliveryVal.className = '';
            }
        }

        const cartTotal = getCartTotal() + deliveryCharge;
        cartTotalVal.textContent = `₹${cartTotal.toFixed(2)}`;
    };

    // Setup catalog store clicks
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (card) {
                const id = card.getAttribute('data-product-id');
                const name = card.getAttribute('data-name');
                const price = card.getAttribute('data-price');
                const unit = card.getAttribute('data-unit');
                const img = card.getAttribute('data-img');
                
                let emoji = '🥛';
                if (img === 'paneer') emoji = '🧀';
                if (img === 'ghee') emoji = '🍯';

                addItemToCart({
                    id, name, price, unit, emoji, qty: 1
                });
            }
        });
    });

    // -------------------------------------------------------------------------
    // 5. Subscription Planner Logic
    // -------------------------------------------------------------------------
    
    // Initial active properties mapping UI state
    let selectedMilk = {
        name: "Organic A2 Cow Milk",
        type: "cow",
        price: 360,
        emoji: "🥛"
    };
    
    let activeFreqMultiplier = 7; // Daily multiplier
    let activeFreqLabel = "Daily";

    // Handle Milk Selection Switcher
    milkSelectCards.forEach(card => {
        card.addEventListener('click', () => {
            milkSelectCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            const type = card.getAttribute('data-type');
            const price = parseFloat(card.getAttribute('data-price'));
            
            selectedMilk.type = type;
            selectedMilk.price = price;
            
            if (type === 'cow') {
                selectedMilk.name = "Organic A2 Cow Milk";
                selectedMilk.emoji = "🥛";
            } else {
                selectedMilk.name = "Creamy Buffalo Milk";
                selectedMilk.emoji = "🍼";
            }
            
            calculateSubscriptionTotals();
        });
    });

    // Qty Range Slider Listener
    qtySlider.addEventListener('input', (e) => {
        const val = e.target.value;
        qtyVal.textContent = `${val} Liter${val > 1 ? 's' : ''}`;
        calculateSubscriptionTotals();
    });

    // Frequency Button Selector Switcher
    freqBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            freqBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            activeFreqMultiplier = parseFloat(btn.getAttribute('data-multiplier'));
            activeFreqLabel = btn.textContent;
            
            calculateSubscriptionTotals();
        });
    });

    // Calculate real-time totals
    const calculateSubscriptionTotals = () => {
        const qty = parseInt(qtySlider.value);
        const singleDeliveryCost = qty * selectedMilk.price;
        const weeklyTotalCost = singleDeliveryCost * activeFreqMultiplier;
        
        singleCostEl.textContent = `₹${singleDeliveryCost.toFixed(2)}`;
        weeklyTotalEl.textContent = `₹${weeklyTotalCost.toFixed(2)}`;
    };

    // Add Created Subscription Plan to Cart
    addSubBtn.addEventListener('click', () => {
        const qty = parseInt(qtySlider.value);
        const subscriptionCost = qty * selectedMilk.price;
        
        // Formulate a clean sub label: e.g. "Cow Milk Subscription (2L, Alternate Days)"
        const subName = `${selectedMilk.name === 'Organic A2 Cow Milk' ? 'A2 Cow Milk' : 'Buffalo Milk'} Sub (${qty}L, ${activeFreqLabel})`;
        const subId = `sub-${selectedMilk.type}-${qty}-${activeFreqLabel.toLowerCase().replace(/\s+/g, '')}`;
        
        addItemToCart({
            id: subId,
            name: subName,
            price: subscriptionCost,
            unit: `Dawn Delivery • Scheduled Weekly`,
            emoji: selectedMilk.emoji,
            qty: 1,
            isSubscription: true
        });
    });

    // Run once initially to display baseline values
    calculateSubscriptionTotals();

    // -------------------------------------------------------------------------
    // 6. Meet The Happy Herd Switcher
    // -------------------------------------------------------------------------
    cowSelectorCards.forEach(card => {
        card.addEventListener('click', () => {
            cowSelectorCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            const cowId = card.getAttribute('data-cow');
            const data = COWS_DATABASE[cowId];
            
            if (data) {
                // Apply a quick CSS class fade transition
                cowPanel.style.opacity = '0';
                cowPanel.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    displayCowName.textContent = data.name;
                    displayCowRole.textContent = data.role;
                    displayCowBio.textContent = data.bio;
                    displayCowYield.textContent = data.yield;
                    displayCowTreat.textContent = data.treat;
                    displayCowHappiness.textContent = data.happiness;
                    cowPanelAvatar.textContent = data.avatar;
                    
                    cowPanel.style.opacity = '1';
                    cowPanel.style.transform = 'translateY(0)';
                }, 300);
            }
        });
    });

    // -------------------------------------------------------------------------
    // 7. Timeline Scroll Indicators (Intersection Observer)
    // -------------------------------------------------------------------------
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.5 // Trigger when element is half visible
        };

        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                }
            });
        }, observerOptions);

        timelineItems.forEach(item => {
            timelineObserver.observe(item);
        });
    } else {
        // Fallback: make all items active immediately
        timelineItems.forEach(item => item.classList.add('active'));
    }

    // -------------------------------------------------------------------------
    // 8. Form Handling, Mock Checkout, and Toast Alerts
    // -------------------------------------------------------------------------

    // Establish tomorrow's date as min delivery start date in checkout input
    if (custDate) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const dd = String(tomorrow.getDate()).padStart(2, '0');
        custDate.min = `${yyyy}-${mm}-${dd}`;
        custDate.value = `${yyyy}-${mm}-${dd}`;
    }

    // Elegant alert popup
    const showToast = (message, icon = '✨') => {
        toastText.textContent = message;
        toastIcon.textContent = icon;
        toast.classList.add('active');
        
        setTimeout(() => {
            toast.classList.remove('active');
        }, 3200);
    };

    // Checkout Submit Listener
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = document.getElementById('checkout-btn');
        const nameVal = document.getElementById('cust-name').value;
        const addressVal = document.getElementById('cust-address').value;
        const dateVal = document.getElementById('cust-date').value;
        
        // Visual indicator on checkout button
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <svg class="animate-spin" viewBox="0 0 24 24" fill="none" style="width:16px;height:16px;display:inline-block;margin-right:8px;animation:spin 1s linear infinite;">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" style="opacity:0.25;"></circle>
                <path fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Scheduling Delivery...
        `;
        
        // Add animated spinning style to head if missing
        if (!document.getElementById('spin-keyframes')) {
            const style = document.createElement('style');
            style.id = 'spin-keyframes';
            style.innerHTML = '@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }';
            document.head.appendChild(style);
        }

        setTimeout(() => {
            // Clear order details
            cart = [];
            saveCart();
            renderCart();
            toggleCartDrawer(false);
            
            // Re-enable button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Confirm Dawn Delivery';
            checkoutForm.reset();
            
            // Show custom large victory alert
            setTimeout(() => {
                alert(`🥛 Order Confirmed!\n\nThank you, ${nameVal}! Your organic dawn-fresh delivery box is scheduled to arrive at:\n📍 ${addressVal}\n📅 Starting: ${dateVal}\n\nOur electric delivery drivers will place your fresh glass bottles in your porch box before 6:00 AM!`);
            }, 500);

        }, 2200);
    });

    // Populate baseline numbers on load
    updateCartCountBubble();
});
