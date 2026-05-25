document.addEventListener('DOMContentLoaded', () => {
    
    // Set Guest Name from URL Parameter
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to');
    if (guestName) {
        const decodedName = decodeURIComponent(guestName.replace(/\+/g, ' '));
        const guestNameDisplay = document.getElementById('guest-name-display');
        if (guestNameDisplay) {
            guestNameDisplay.innerText = decodedName;
        }
        
        // Auto-fill the name input in RSVP form
        const nameInput = document.getElementById('name');
        if (nameInput) {
            nameInput.value = decodedName;
        }
    }

    /* ==========================================================================
       1. Cover System
       ========================================================================== */
    const cover = document.getElementById('cover');
    const mainContent = document.getElementById('main-content');
    const btnOpen = document.getElementById('btn-open-invitation');
    const musicToggle = document.getElementById('music-toggle');
    const body = document.body;

    const sideNav = document.getElementById('side-nav');
    const sideNavToggle = document.getElementById('side-nav-toggle');

    btnOpen.addEventListener('click', () => {
        // Remove scroll lock
        body.classList.remove('stop-scrolling');
        
        // Show main content
        mainContent.style.display = 'block';
        
        // Fade out cover
        cover.classList.add('fade-out');
        
        // Remove cover from DOM after animation
        setTimeout(() => {
            cover.style.display = 'none';
        }, 1000);

        // Show side navigation
        if (sideNav) sideNav.style.display = 'flex';

        // Start music animation (UI only)
        isPlaying = true;
        updateMusicUI();
    });

    // Side nav toggle
    if (sideNavToggle && sideNav) {
        sideNavToggle.addEventListener('click', () => {
            sideNav.classList.toggle('open');
            const icon = sideNavToggle.querySelector('i');
            if (sideNav.classList.contains('open')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });

        // Close nav when a link is clicked
        document.querySelectorAll('.side-nav-item').forEach(link => {
            link.addEventListener('click', () => {
                sideNav.classList.remove('open');
                sideNavToggle.querySelector('i').className = 'fas fa-bars';
            });
        });
    }

    /* ==========================================================================
       2. Scroll Reveal Animation
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    };

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Trigger reveal for cover elements immediately
    setTimeout(() => {
        document.querySelectorAll('#cover .reveal').forEach(el => el.classList.add('active'));
        document.querySelectorAll('#desktop-left-panel .reveal').forEach(el => el.classList.add('active'));
    }, 100);

    // Highlight active side-nav link on scroll
    const sections = document.querySelectorAll('main section[id]');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 120) current = sec.getAttribute('id');
        });
        document.querySelectorAll('.side-nav-item').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) link.classList.add('active');
        });
    });


    /* ==========================================================================
       3. Countdown Timer (Target: 6 Juni 2026 08:00 WITA)
       ========================================================================== */
    // UTC+8 for WITA
    const targetDate = new Date("June 6, 2026 08:00:00 GMT+0800").getTime();
    
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    // SVG ring elements
    const CIRCUMFERENCE = 2 * Math.PI * 44; // ~276.46
    const ringDays = document.getElementById('ring-days');
    const ringHours = document.getElementById('ring-hours');
    const ringMinutes = document.getElementById('ring-minutes');
    const ringSeconds = document.getElementById('ring-seconds');

    const setRingProgress = (el, fraction) => {
        if (!el) return;
        const offset = CIRCUMFERENCE * (1 - fraction);
        el.style.strokeDashoffset = offset;
    };

    if (daysEl && hoursEl && minutesEl && secondsEl) {
        const countdownInterval = setInterval(() => {
            const now = new Date().getTime();
            const distance = targetDate - now;

            if (distance < 0) {
                clearInterval(countdownInterval);
                daysEl.innerText = "00";
                hoursEl.innerText = "00";
                minutesEl.innerText = "00";
                secondsEl.innerText = "00";
                setRingProgress(ringDays, 0);
                setRingProgress(ringHours, 0);
                setRingProgress(ringMinutes, 0);
                setRingProgress(ringSeconds, 0);
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            daysEl.innerText = days < 10 ? '0' + days : days;
            hoursEl.innerText = hours < 10 ? '0' + hours : hours;
            minutesEl.innerText = minutes < 10 ? '0' + minutes : minutes;
            secondsEl.innerText = seconds < 10 ? '0' + seconds : seconds;

            // Animate rings (fraction of max)
            setRingProgress(ringDays, Math.min(days / 365, 1));
            setRingProgress(ringHours, hours / 24);
            setRingProgress(ringMinutes, minutes / 60);
            setRingProgress(ringSeconds, seconds / 60);
        }, 1000);
    }


    /* ==========================================================================
       4. Copy to Clipboard
       ========================================================================== */
    const copyBtns = document.querySelectorAll('.copy-btn');

    copyBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const textToCopy = this.getAttribute('data-copy');
            const originalHTML = this.innerHTML;
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                // Success
                this.innerHTML = '<i class="fas fa-check"></i> Berhasil disalin!';
                this.classList.add('btn-primary');
                this.classList.remove('btn-outline-white');
                
                setTimeout(() => {
                    this.innerHTML = originalHTML;
                    this.classList.remove('btn-primary');
                    this.classList.add('btn-outline-white');
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy: ', err);
                alert("Gagal menyalin teks.");
            });
        });
    });


    /* ==========================================================================
       5. RSVP System (LocalStorage)
       ========================================================================== */
    const rsvpForm = document.getElementById('rsvp-form');
    const messagesList = document.getElementById('messages-list');
    const msgCount = document.getElementById('msg-count');
    
    // Default dummy messages
    const defaultMessages = [
        { name: "Andi", message: "Selamat menempuh hidup baru Astri & Abdul! Semoga samawa.", attendance: "Hadir", date: "22 Mei 2026" },
        { name: "Budi", message: "Maaf belum bisa hadir, semoga lancar acaranya.", attendance: "Tidak Hadir", date: "22 Mei 2026" },
        { name: "Citra", message: "Happy wedding! Doa terbaik untuk kalian berdua.", attendance: "Masih Ragu", date: "22 Mei 2026" }
    ];

    // Load messages - will be updated by Firestore listener
    let messages = JSON.parse(localStorage.getItem('wedding_messages')) || defaultMessages;

    const getBadgeClass = (attendance) => {
        if (attendance === 'Hadir') return 'badge-hadir';
        if (attendance === 'Tidak Hadir') return 'badge-tidak-hadir';
        return 'badge-ragu';
    };

    const renderMessages = () => {
        if (!messagesList) return;
        
        messagesList.innerHTML = '';
        
        // Hide the count header if no messages
        const msgCountHeader = msgCount.parentElement;
        if (messages.length === 0) {
            msgCountHeader.style.display = 'none';
        } else {
            msgCountHeader.style.display = '';
            msgCount.innerText = messages.length;
        }

        // Render from newest to oldest
        [...messages].reverse().forEach(msg => {
            const msgHtml = `
                <div class="message-item">
                    <div class="message-header">
                        <span class="message-name">${msg.name}</span>
                        <span class="badge ${getBadgeClass(msg.attendance)}">${msg.attendance}</span>
                    </div>
                    <div class="message-text">${msg.message}</div>
                    <div class="message-date"><i class="far fa-clock"></i> ${msg.date}</div>
                </div>
            `;
            messagesList.insertAdjacentHTML('beforeend', msgHtml);
        });
    };

    // Load messages dari Firestore real-time
    const loadMessagesFromFirestore = async () => {
        try {
            const { collection, query, orderBy, onSnapshot } = await import('https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js');
            
            const db = window.firebaseApp.db;
            const q = query(collection(db, 'ucapan'), orderBy('timestamp', 'desc'));
            
            onSnapshot(q, (snapshot) => {
                messages = [];
                snapshot.forEach((doc) => {
                    const data = doc.data();
                    messages.push({
                        name: data.nama || '',
                        message: data.pesan || '',
                        attendance: data.kehadiran || '',
                        date: data.tanggal || ''
                    });
                });
                
                // Simpan ke localStorage sebagai backup untuk load awal yang lebih cepat
                localStorage.setItem('wedding_messages', JSON.stringify(messages));
                
                renderMessages();
                console.log(`Loaded ${messages.length} messages dari Firestore`);
            });
        } catch (error) {
            console.error('Error loading Firestore messages:', error);
            // Fallback ke localStorage
            renderMessages();
        }
    };

    // Initial render dari localStorage, lalu load dari Firestore
    renderMessages();
    loadMessagesFromFirestore();

    if (rsvpForm) {
        rsvpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('name');
            const messageInput = document.getElementById('message');
            const attendanceInput = document.getElementById('attendance');
            const submitBtn = rsvpForm.querySelector('button[type="submit"]');

            if (!nameInput.value.trim() || !messageInput.value.trim() || !attendanceInput.value) {
                alert("Mohon lengkapi semua field.");
                return;
            }

            // Disable button & show loading state
            submitBtn.disabled = true;
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengirim...';

            const today = new Date();
            const dateStr = today.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

            const newMsg = {
                name: nameInput.value.trim(),
                message: messageInput.value.trim(),
                attendance: attendanceInput.value,
                date: dateStr,
                timestamp: new Date()
            };

            try {
                // Import Firestore functions
                const { addDoc, collection } = await import('https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js');
                
                // Get Firestore DB dari window (initialized di index.html)
                const db = window.firebaseApp.db;
                
                // Add to Firestore collection 'ucapan'
                await addDoc(collection(db, 'ucapan'), {
                    nama: newMsg.name,
                    pesan: newMsg.message,
                    kehadiran: newMsg.attendance,
                    tanggal: newMsg.date,
                    timestamp: newMsg.timestamp
                });

                console.log('Data berhasil disimpan ke Firestore');
                
                // Reset form
                rsvpForm.reset();
                
                // Success message
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Terima kasih!';
                submitBtn.style.backgroundColor = '#28a745';
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.backgroundColor = '';
                }, 3000);

                // Scroll to messages
                setTimeout(() => {
                    document.getElementById('messages-list').scrollIntoView({ behavior: 'smooth' });
                }, 500);
            } catch (error) {
                console.error('Error Firestore:', error);
                alert('Gagal mengirim ucapan.\n\nError: ' + error.message);
                
                // Reset button
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        });
    }


    /* ==========================================================================
       6. Lightbox Gallery
       ========================================================================== */
    const galleryItems = document.querySelectorAll('.gallery-item img');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (lightbox && galleryItems.length > 0) {
        galleryItems.forEach(item => {
            item.addEventListener('click', function() {
                lightbox.classList.add('active');
                lightboxImg.src = this.src;
                body.style.overflow = 'hidden'; // prevent background scrolling
            });
        });

        lightboxClose.addEventListener('click', () => {
            lightbox.classList.remove('active');
            body.style.overflow = 'auto';
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.classList.remove('active');
                body.style.overflow = 'auto';
            }
        });
    }


    /* ==========================================================================
       7. Music Player
       ========================================================================== */
    const bgMusic = document.getElementById('bg-music');
    let isPlaying = false;
    
    const updateMusicUI = () => {
        if (!musicToggle) return;
        
        if (isPlaying) {
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fas fa-compact-disc"></i>';
            if (bgMusic) bgMusic.play().catch(e => console.log("Autoplay prevented:", e));
        } else {
            musicToggle.classList.remove('playing');
            musicToggle.innerHTML = '<i class="fas fa-pause"></i>';
            if (bgMusic) bgMusic.pause();
        }
    };

    if (musicToggle) {
        musicToggle.addEventListener('click', () => {
            isPlaying = !isPlaying;
            updateMusicUI();
        });
    }

});
