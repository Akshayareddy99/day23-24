document.addEventListener('DOMContentLoaded', () => {
    // Initialize cart from localStorage or as an empty array
    let cart = JSON.parse(localStorage.getItem('bookstoreCart')) || [];

    // Get references to DOM elements
    const cartCountSpan = document.getElementById('cart-count');
    const addToCartButtons = document.querySelectorAll('.add-to-cart'); // Buttons on index.html
    const cartItemsContainer = document.getElementById('cart-items-container'); // Container on cart.html
    const subtotalPriceSpan = document.getElementById('subtotal-price'); // Subtotal on cart.html
    const shippingPriceSpan = document.getElementById('shipping-price'); // Shipping on cart.html
    const totalPriceSpan = document.getElementById('total-price'); // Total on cart.html
    const checkoutBtn = document.getElementById('checkout-btn'); // Checkout button on cart.html
    const emptyCartMessage = document.getElementById('empty-cart-message'); // Message on cart.html
    const cartSummary = document.getElementById('cart-summary'); // Summary section on cart.html

    /**
     * Updates the cart count displayed in the header navigation.
     */
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountSpan) { // Ensure the element exists on the current page
            cartCountSpan.textContent = totalItems;
        }
    }

    /**
     * Saves the current state of the cart to localStorage and updates UI.
     */
    function saveCart() {
        localStorage.setItem('bookstoreCart', JSON.stringify(cart));
        updateCartCount();
        renderCartItems(); // Re-render cart items on the cart page after any change
    }

    /**
     * Adds a book to the cart or increments its quantity if it already exists.
     * @param {string} bookId - The unique ID of the book.
     * @param {string} bookName - The name of the book.
     * @param {number} bookPrice - The price of the book.
     */
    function addToCart(bookId, bookName, bookPrice) {
        const existingItem = cart.find(item => item.id === bookId);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ id: bookId, name: bookName, price: bookPrice, quantity: 1 });
        }
        saveCart();
        // Provide a simple feedback to the user that the item was added.
        // In a real application, consider a more sophisticated notification (e.g., a toast).
        alert(`${bookName} added to cart!`); // Using alert as per previous instructions
    }

    /**
     * Removes a book item completely from the cart.
     * @param {string} bookId - The ID of the book to remove.
     */
    function removeFromCart(bookId) {
        cart = cart.filter(item => item.id !== bookId);
        saveCart();
    }

    /**
     * Updates the quantity of a specific book in the cart.
     * If newQuantity is 0 or less, the item is removed.
     * @param {string} bookId - The ID of the book to update.
     * @param {number} newQuantity - The new quantity for the book.
     */
    function updateQuantity(bookId, newQuantity) {
        const item = cart.find(item => item.id === bookId);
        if (item) {
            item.quantity = parseInt(newQuantity, 10);
            if (item.quantity <= 0) {
                removeFromCart(bookId);
            } else {
                saveCart();
            }
        }
    }

    /**
     * Renders or re-renders the list of items in the shopping cart on the cart.html page.
     * Calculates and displays subtotal, shipping, and total price.
     */
    function renderCartItems() {
        if (!cartItemsContainer) return; // Exit if not on the cart.html page

        cartItemsContainer.innerHTML = ''; // Clear existing items to re-render

        if (cart.length === 0) {
            emptyCartMessage.classList.remove('hidden'); // Show "cart is empty" message
            cartSummary.classList.add('hidden'); // Hide summary
            return;
        } else {
            emptyCartMessage.classList.add('hidden'); // Hide "cart is empty" message
            cartSummary.classList.remove('hidden'); // Show summary
        }

        let subtotal = 0;
        const shipping = 5.00; // Example fixed shipping fee

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            // Create the HTML structure for a single cart item
            const cartItemDiv = document.createElement('div');
            cartItemDiv.classList.add('flex', 'items-center', 'justify-between', 'border-b', 'pb-4', 'last:border-b-0', 'last:pb-0', 'py-4'); // Added py-4 for spacing
            cartItemDiv.innerHTML = `
                <div class="flex items-center flex-grow">
                    <img src="https://placehold.co/80x120/${Math.floor(Math.random()*16777215).toString(16)}/FFFFFF?text=Book" alt="${item.name}" class="w-20 h-24 object-cover rounded-md mr-4 shadow-sm">
                    <div class="flex-grow">
                        <h3 class="text-xl font-semibold text-gray-800">${item.name}</h3>
                        <p class="text-gray-600">Price: $${item.price.toFixed(2)}</p>
                        <div class="flex items-center mt-2">
                            <label for="quantity-${item.id}" class="text-gray-600 mr-2">Quantity:</label>
                            <input type="number" id="quantity-${item.id}" value="${item.quantity}" min="1" class="w-16 p-1 border border-gray-300 rounded-md text-center text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500">
                        </div>
                    </div>
                </div>
                <div class="text-right flex flex-col items-end">
                    <span class="text-blue-600 text-xl font-bold">$${itemTotal.toFixed(2)}</span>
                    <button class="remove-from-cart mt-2 text-red-500 hover:text-red-700 transition duration-300" data-id="${item.id}">Remove</button>
                </div>
            `;
            cartItemsContainer.appendChild(cartItemDiv);

            // Attach event listener for quantity input change
            const quantityInput = cartItemDiv.querySelector(`#quantity-${item.id}`);
            quantityInput.addEventListener('change', (e) => {
                updateQuantity(item.id, e.target.value);
            });

            // Attach event listener for remove button
            const removeButton = cartItemDiv.querySelector(`.remove-from-cart[data-id="${item.id}"]`);
            removeButton.addEventListener('click', () => {
                removeFromCart(item.id);
            });
        });

        // Calculate and display totals
        const total = subtotal + shipping;
        subtotalPriceSpan.textContent = subtotal.toFixed(2);
        shippingPriceSpan.textContent = shipping.toFixed(2);
        totalPriceSpan.textContent = total.toFixed(2);
    }

    // Event listener for "Add to Cart" buttons on the homepage (index.html)
    if (addToCartButtons.length > 0) {
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const bookCard = e.target.closest('.book-card'); // Find the parent book card
                const bookId = bookCard.dataset.id;
                const bookName = bookCard.dataset.name;
                const bookPrice = parseFloat(bookCard.dataset.price);
                addToCart(bookId, bookName, bookPrice);
            });
        });
    }

    // Event listener for the "Checkout" button on the cart page (cart.html)
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                alert('Proceeding to checkout! (This is a placeholder action)'); // Placeholder for actual checkout logic
                // In a real application, you would send the cart data to a server
                cart = []; // Clear cart after "checkout" for this example
                saveCart();
            } else {
                alert('Your cart is empty!'); // Inform user if cart is empty
            }
        });
    }

    // Initial calls when any page loads
    updateCartCount(); // Update cart count in header on all pages
    renderCartItems(); // Render cart items (only if on cart.html)
});