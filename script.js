// Loading Screen
window.addEventListener('load', () => {
    const loader = document.querySelector('.loader');
    setTimeout(() => {
        loader.classList.add('hide');
    }, 800);

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log('Service Worker registered successfully:', registration);
            })
            .catch((error) => {
                console.log('Service Worker registration failed:', error);
            });
    }
});

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');

    // Toggle menu on hamburger click
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Scroll Animation - Fade in elements as they come into view
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);

    // Observe all sections
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        section.classList.add('fade-out');
        observer.observe(section);
    });

    // Animated Counter for Statistics
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasAnimated = false;

    const animateCounter = (element) => {
        const target = parseInt(element.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                element.textContent = Math.floor(current) + '+';
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target + '+';
            }
        };
        updateCounter();
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                statNumbers.forEach(statNumber => {
                    animateCounter(statNumber);
                });
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    // Lightbox for Gallery
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const galleryImages = document.querySelectorAll('.gallery-grid img');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');
    let currentImageIndex = 0;

    galleryImages.forEach((img, index) => {
        img.addEventListener('click', () => {
            lightbox.style.display = 'block';
            lightboxImg.src = img.src.replace('w=400', 'w=1200');
            currentImageIndex = index;
        });
    });

    closeBtn.addEventListener('click', () => {
        lightbox.style.display = 'none';
    });

    prevBtn.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
        lightboxImg.src = galleryImages[currentImageIndex].src.replace('w=400', 'w=1200');
    });

    nextBtn.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
        lightboxImg.src = galleryImages[currentImageIndex].src.replace('w=400', 'w=1200');
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = 'none';
        }
    });

    // Booking Form Handling
    const bookingForm = document.getElementById('bookingForm');
    const formMessage = document.getElementById('formMessage');
    const API_URL = 'http://localhost:3000/api';

    // Date input - set minimum date to today
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    // Load available time slots when date changes
    dateInput.addEventListener('change', (e) => {
        const selectedDate = e.target.value;
        const timeSelect = document.getElementById('time');

        if (!selectedDate) return;

        // All possible time slots (9:00 AM to 8:00 PM, every 30 minutes)
        const allSlots = [
            '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
            '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
            '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
            '18:00', '18:30', '19:00', '19:30', '20:00'
        ];

        // Get booked appointments from localStorage
        const bookedAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');

        // Filter out booked time slots for the selected date
        const bookedTimesForDate = bookedAppointments
            .filter(apt => apt.date === selectedDate)
            .map(apt => apt.time);

        const availableSlots = allSlots.filter(slot => !bookedTimesForDate.includes(slot));

        // Populate time slots
        if (availableSlots.length === 0) {
            timeSelect.innerHTML = '<option value="">אין תורים פנויים בתאריך זה</option>';
            timeSelect.disabled = true;
        } else {
            timeSelect.innerHTML = '<option value="">בחר שעה</option>' +
                availableSlots.map(slot => `<option value="${slot}">${slot}</option>`).join('');
            timeSelect.disabled = false;
        }
    });

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const email = document.getElementById('email')?.value || '';
        const date = document.getElementById('date').value;
        const time = document.getElementById('time').value;
        const service = document.getElementById('service').value;

        // Validate time selection
        if (!time) {
            formMessage.textContent = 'יש לבחור שעה לתור';
            formMessage.style.color = '#dc3545';
            return;
        }

        formMessage.textContent = 'שולח...';
        formMessage.style.color = '#d4af37';

        try {
            // Get service name from select element
            const serviceElement = document.getElementById('service');
            const serviceName = serviceElement.options[serviceElement.selectedIndex].text;

            // Save appointment to localStorage
            const bookedAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
            bookedAppointments.push({
                name,
                phone,
                email,
                service: serviceName,
                date,
                time,
                timestamp: new Date().toISOString()
            });
            localStorage.setItem('appointments', JSON.stringify(bookedAppointments));

            // Build WhatsApp message
            const message = `היי! אני רוצה לקבוע תור 📅

📝 פרטים:
שם: ${name}
טלפון: ${phone}
${email ? `אימייל: ${email}` : ''}
שירות: ${serviceName}
תאריך: ${date}
שעה: ${time}

תודה!`;

            // Open WhatsApp with the message
            const whatsappURL = `https://wa.me/972506777626?text=${encodeURIComponent(message)}`;
            window.open(whatsappURL, '_blank');

            // Show success message
            formMessage.textContent = 'התור נקבע! פותח WhatsApp לאישור...';
            formMessage.style.color = '#28a745';

            // Reset form
            setTimeout(() => {
                bookingForm.reset();
                formMessage.textContent = '';
                document.getElementById('time').disabled = true;
            }, 2000);

        } catch (error) {
            console.error('Error:', error);
            formMessage.textContent = 'אירעה שגיאה. נסה שוב.';
            formMessage.style.color = '#dc3545';
        }
    });

    // Load Reviews
    async function loadReviews() {
        try {
            const response = await fetch(`${API_URL}/reviews`);
            if (response.ok) {
                const reviews = await response.json();
                const container = document.getElementById('testimonialsContainer');

                if (reviews.length > 0) {
                    container.innerHTML = reviews.map(review => `
                        <div class="testimonial-card">
                            <div class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div>
                            <p class="testimonial-text">"${review.comment}"</p>
                            <p class="testimonial-author">- ${review.customer_name}</p>
                        </div>
                    `).join('');
                }
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    }

    // Load reviews on page load
    loadReviews();

    // Review Form Handling
    const reviewForm = document.getElementById('reviewForm');
    const reviewMessage = document.getElementById('reviewMessage');

    reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const phone = document.getElementById('reviewPhone').value;
        const rating = document.querySelector('input[name="rating"]:checked')?.value;
        const comment = document.getElementById('reviewComment').value;

        if (!rating) {
            reviewMessage.textContent = 'יש לבחור דירוג';
            reviewMessage.style.color = '#dc3545';
            return;
        }

        reviewMessage.textContent = 'שולח...';
        reviewMessage.style.color = '#d4af37';

        try {
            const response = await fetch(`${API_URL}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    phone,
                    rating: parseInt(rating),
                    comment
                })
            });

            const data = await response.json();

            if (response.ok) {
                reviewMessage.textContent = data.message;
                reviewMessage.style.color = '#28a745';

                setTimeout(() => {
                    reviewForm.reset();
                    reviewMessage.textContent = '';
                }, 3000);
            } else {
                reviewMessage.textContent = data.error || 'שגיאה בשליחת ההמלצה';
                reviewMessage.style.color = '#dc3545';
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            reviewMessage.textContent = 'שגיאת חיבור לשרת';
            reviewMessage.style.color = '#dc3545';
        }
    });

    // Back to Top Button
    const backToTopBtn = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Club Registration Form
    const clubForm = document.getElementById('clubForm');
    const clubFormMessage = document.getElementById('clubFormMessage');

    if (clubForm) {
        clubForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Collect form data
            const formData = {
                firstName: document.getElementById('clubFirstName').value,
                lastName: document.getElementById('clubLastName').value,
                phone: document.getElementById('clubPhone').value,
                email: document.getElementById('clubEmail').value,
                birthday: document.getElementById('clubBirthday').value,
                gender: document.getElementById('clubGender').value,
                preferences: document.getElementById('clubPreferences').value,
                smsUpdates: document.getElementById('clubSMS').checked,
                emailUpdates: document.getElementById('clubEmail2').checked,
                registrationDate: new Date().toISOString(),
                membershipStatus: 'active'
            };

            try {
                // Save VIP member to localStorage
                const vipMembers = JSON.parse(localStorage.getItem('vipMembers') || '[]');
                const newMember = {
                    ...formData,
                    id: Date.now(),
                    paymentStatus: 'pending', // pending, paid
                    membershipFee: 250,
                    joinDate: new Date().toISOString()
                };
                vipMembers.push(newMember);
                localStorage.setItem('vipMembers', JSON.stringify(vipMembers));

                // Build WhatsApp message for VIP club registration
                const message = `היי! אני רוצה להצטרף למועדון VIP ⭐

📝 פרטי הרשמה:
שם מלא: ${formData.firstName} ${formData.lastName}
טלפון: ${formData.phone}
אימייל: ${formData.email}
תאריך לידה: ${formData.birthday || 'לא צוין'}
${formData.preferences ? `העדפות: ${formData.preferences}` : ''}

💳 דמי הצטרפות: ₪250 (חד-פעמי)

אשמח לקבל פרטי תשלום. תודה!`;

                // Open WhatsApp with the message
                const whatsappURL = `https://wa.me/972506777626?text=${encodeURIComponent(message)}`;
                window.open(whatsappURL, '_blank');

                // Show success message
                clubFormMessage.textContent = 'פותח WhatsApp... תקבל פרטי תשלום ואישור הצטרפות!';
                clubFormMessage.style.color = '#4CAF50';

                // Reset form
                clubForm.reset();

                // Hide message after 5 seconds
                setTimeout(() => {
                    clubFormMessage.textContent = '';
                }, 5000);

            } catch (error) {
                console.error('Registration error:', error);
                clubFormMessage.textContent = 'אירעה שגיאה בהרשמה. אנא נסה שוב.';
                clubFormMessage.style.color = '#f44336';
            }
        });
    }

    // ============================================
    // Before/After Image Comparison Slider
    // ============================================
    const imageComparisons = document.querySelectorAll('.image-comparison');

    imageComparisons.forEach(comparison => {
        const slider = comparison.querySelector('.comparison-slider');
        const afterImage = comparison.querySelector('.after-image');
        let isActive = false;

        // Mouse events
        comparison.addEventListener('mousedown', startSliding);
        document.addEventListener('mouseup', stopSliding);
        document.addEventListener('mousemove', slide);

        // Touch events for mobile
        comparison.addEventListener('touchstart', startSliding);
        document.addEventListener('touchend', stopSliding);
        document.addEventListener('touchmove', slide);

        function startSliding(e) {
            isActive = true;
            e.preventDefault();
        }

        function stopSliding() {
            isActive = false;
        }

        function slide(e) {
            if (!isActive) return;

            let x;
            const rect = comparison.getBoundingClientRect();

            if (e.type.includes('touch')) {
                x = e.touches[0].clientX - rect.left;
            } else {
                x = e.clientX - rect.left;
            }

            // Constrain x to be within the comparison container
            x = Math.max(0, Math.min(x, rect.width));

            // Calculate percentage
            const percentage = (x / rect.width) * 100;

            // Update slider position
            slider.style.left = percentage + '%';

            // Update clip path for after image
            afterImage.style.clipPath = `inset(0 0 0 ${percentage}%)`;
        }
    });
});
