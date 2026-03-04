document.addEventListener('DOMContentLoaded', () => {

    // --- State & DOM Elements ---
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    // Tabs (may be empty on simple pages)
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Modals
    const modals = {
        login: document.getElementById('loginModal'),
        history: document.getElementById('historyModal'),
        admin: document.getElementById('adminModal'),
        verify: document.getElementById('verifyModal')
    };
    const loginBtn = document.getElementById('loginBtn');
    const historyBtn = document.getElementById('historyBtn');
    const adminBtn = document.getElementById('adminBtn');
    const closeBtns = document.querySelectorAll('.close-modal');

    // Text Analysis (only on main page)
    const textInput = document.getElementById('textInput');
    const wordCount = document.getElementById('wordCount');
    const checkTextBtn = document.getElementById('checkTextBtn');
    const textResults = document.getElementById('textResults');
    const textAiProgress = document.getElementById('textAiProgress');
    const textFakeProgress = document.getElementById('textFakeProgress');
    const textAiScore = document.getElementById('textAiScore');
    const textFakeScore = document.getElementById('textFakeScore');
    const highlightedText = document.getElementById('highlightedText');
    const textExplanation = document.getElementById('textExplanation');
    const verifiedSourcesList = document.getElementById('verifiedSourcesList');

    // Image Analysis
    const imageDropZone = document.getElementById('imageDropZone');
    const imageInput = document.getElementById('imageInput');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imagePreview = document.getElementById('imagePreview');
    const removeImageBtn = document.getElementById('removeImageBtn');
    const checkImageBtn = document.getElementById('checkImageBtn');
    const imageResults = document.getElementById('imageResults');
    const imageVerdict = document.getElementById('imageVerdict');
    const imageFakeProgress = document.getElementById('imageFakeProgress');
    const imageFakeScore = document.getElementById('imageFakeScore');
    const imageForensicsList = document.getElementById('imageForensicsList');

    // Video/Link Analysis
    const linkInput = document.getElementById('linkInput');
    const checkLinkBtn = document.getElementById('checkLinkBtn');
    const videoDropZone = document.getElementById('videoDropZone');
    const videoInput = document.getElementById('videoInput');
    const videoPreviewContainer = document.getElementById('videoPreviewContainer');
    const videoFileName = document.getElementById('videoFileName');
    const removeVideoBtn = document.getElementById('removeVideoBtn');
    const videoActionBar = document.getElementById('videoActionBar');
    const checkVideoBtn = document.getElementById('checkVideoBtn');
    const mediaResults = document.getElementById('mediaResults');
    const mediaLoader = document.getElementById('mediaLoader');
    const mediaResultData = document.getElementById('mediaResultData');
    const mediaVerdict = document.getElementById('mediaVerdict');
    const mediaExplanation = document.getElementById('mediaExplanation');

    // --- Core Logic ---

    // Theme Toggle (guarded)
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            const icon = themeToggle.querySelector('i');
            if (body.classList.contains('dark-mode')) {
                icon.classList.replace('fa-moon', 'fa-sun');
            } else {
                icon.classList.replace('fa-sun', 'fa-moon');
            }
        });
    }

    // Tab Switching
    if (tabBtns.length && tabContents.length) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                const targetId = btn.getAttribute('data-tab');
                const targetEl = document.getElementById(targetId);
                if (targetEl) targetEl.classList.add('active');
            });
        });
    }
    // helper to stop drag events bubbling
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    // Modal Handling
    function openModal(modal) {
        modal.classList.add('active');
    }

    function closeModal(modalOverlay) {
        modalOverlay.classList.remove('active');
    }

    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            const stored = localStorage.getItem('demoUser');
            if (stored) {
                const { email } = JSON.parse(stored);
                if (confirm(`Logged in as ${email}. Would you like to logout?`)) {
                    localStorage.removeItem('demoUser');
                    loginBtn.textContent = 'Login';
                    loginBtn.classList.remove('secondary');
                    loginBtn.classList.add('primary');
                    alert('You have been logged out.');
                    // send user back to login page
                    window.location.href = 'login.html';
                }
            } else {
                // if there is a standalone login page, go there;
                // fallback to opening modal for demo pages
                if (window.location.pathname.endsWith('login.html')) {
                    openModal(modals.login);
                } else {
                    window.location.href = 'login.html';
                }
            }
        });
    }
    if (historyBtn) {
        historyBtn.addEventListener('click', () => {
            // only attempt to show history when modal element actually exists
            if (modals.history) {
                renderHistory();
                openModal(modals.history);
            } else {
                console.warn('History modal not found; cannot display history.');
            }
        });
    }
    if (adminBtn) {
        adminBtn.addEventListener('click', () => openModal(modals.admin));
    }

    if (closeBtns.length) {
        closeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const overlay = e.target.closest('.modal-overlay');
                if (overlay) closeModal(overlay);
            });
        });
    }

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeModal(overlay);
            }
        });
    });

    // --- Login / Demo Credentials ---
    const loginForm = document.getElementById('loginForm');
    function loadSavedCredentials() {
        const saved = localStorage.getItem('demoUser');
        if (saved) {
            const { email } = JSON.parse(saved);
            loginBtn.textContent = `Logged in (${email})`;
            loginBtn.classList.remove('primary');
            loginBtn.classList.add('secondary');
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = loginForm.querySelector('input[type="email"]');
            const passwordInput = loginForm.querySelector('input[type="password"]');
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            if (!email || !password) {
                alert('Please provide both email and password.');
                return;
            }
            // Demo: store credentials locally (NOT secure)
            localStorage.setItem('demoUser', JSON.stringify({ email, password }));
            alert('Login credentials saved (demo mode).');
            closeModal(modals.login);
            loadSavedCredentials();
        });
    }

    loadSavedCredentials();
    // if user has never logged in, prompt them immediately
    if (!localStorage.getItem('demoUser') && modals.login) {
        openModal(modals.login);
    }

    // --- Gmail Verification Logic ---
    const gmailLoginBtn = document.getElementById('gmailLoginBtn');
    const verifyForm = document.getElementById('verifyForm');
    const verifyEmailDisplay = document.getElementById('verifyEmailDisplay');
    const otpInputs = document.querySelectorAll('.otp-input');

    let pendingGmailAccount = '';

    if (gmailLoginBtn) {
        gmailLoginBtn.addEventListener('click', () => {
            const loginEmail = document.getElementById('loginEmail');
            let email = loginEmail ? loginEmail.value.trim() : '';
            if (!email) {
                // mock google sign in prompt
                email = prompt("Enter your Gmail address to continue:", "youremail@gmail.com");
            }
            if (email && email.includes('@')) {
                pendingGmailAccount = email;
                if (verifyEmailDisplay) verifyEmailDisplay.textContent = email;
                closeModal(modals.login);
                openModal(modals.verify);

                // Clear and autofocus first OTP input
                otpInputs.forEach(input => input.value = '');
                if (otpInputs.length) otpInputs[0].focus();
            } else if (email) {
                alert("Please enter a valid email address.");
            }
        });
    }

    if (otpInputs.length) {
        otpInputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                // Move to next input if filled
                if (e.target.value.length === 1 && index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                }
            });
            input.addEventListener('keydown', (e) => {
                // Move backward on backspace
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    otpInputs[index - 1].focus();
                }
            });
        });
    }

    if (verifyForm) {
        verifyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const code = Array.from(otpInputs).map(i => i.value).join('');
            if (code.length === 6) {
                localStorage.setItem('demoUser', JSON.stringify({ email: pendingGmailAccount, password: 'google_oauth_token_placeholder' }));
                alert('Email verified successfully! You are logged in.');
                closeModal(modals.verify);
                loadSavedCredentials();
            } else {
                alert('Please enter the complete 6-digit verification code.');
            }
        });
    }

    // --- Text Analysis Logic ---
    if (textInput) {
        textInput.addEventListener('input', () => {
            const text = textInput.value.trim();
            const words = text ? text.split(/\s+/).length : 0;
            wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
        });
    }

    // handle PDF report generation (uses print as demo)
    const reportBtn = document.querySelector('.report-btn');
    if (reportBtn) {
        reportBtn.addEventListener('click', () => {
            // ask user to print current page/results; could be replaced by jsPDF later
            window.print();
        });
    }

    if (checkTextBtn) {
        checkTextBtn.addEventListener('click', () => {
            const text = textInput.value.trim();
            if (!text) {
                alert("Please enter some text to analyze.");
                return;
            }

            // Setup loading state
            const originalBtnText = checkTextBtn.innerHTML;
            checkTextBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';
            checkTextBtn.disabled = true;
            textResults.classList.add('hidden');

            // Reset progress bars
            textAiProgress.style.width = '0%';
            textFakeProgress.style.width = '0%';
            textAiScore.textContent = '0%';
            textFakeScore.textContent = '0%';

            // Simulate API Call delay
            setTimeout(() => {
                // Mock Data Generator (balanced values)
                const isLongText = text.split(' ').length > 20;
                // start aiProb in a reasonable range depending on length
                let aiProb = isLongText ? Math.floor(Math.random() * 30) + 60 : Math.floor(Math.random() * 40) + 20;
                aiProb = clampPct(aiProb);
                // derive fakeProb as inverse of aiProb with a little jitter
                let fakeProb = 100 - aiProb + (Math.random() * 20 - 10);
                // if text contains certain buzzwords, nudge fakeProb upward slightly
                if (text.toLowerCase().includes('secret') || text.toLowerCase().includes('shocking')) {
                    fakeProb += 10;
                }
                fakeProb = clampPct(fakeProb);

                // Restoring Button
                checkTextBtn.innerHTML = originalBtnText;
                checkTextBtn.disabled = false;

                // Show Results
                textResults.classList.remove('hidden');

                // Animate Progress Bars
                setTimeout(() => {
                    // use helper for consistent handling and clamping
                    applyPercentage(textAiProgress, textAiScore, aiProb);
                    applyPercentage(textFakeProgress, textFakeScore, fakeProb);
                    animateValue(textAiScore, 0, aiProb, 1500);
                    animateValue(textFakeScore, 0, fakeProb, 1500);
                }, 100);

                // Populate Highlighted Text (Mock up highlighting sentences)
                const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
                let highlightedHTML = "";
                sentences.forEach((sentence, i) => {
                    if (i % 3 === 1 && fakeProb > 50) {
                        highlightedHTML += `<span class="highlight-fake tooltip" title="Flagged: Unsupported Claim">${sentence} </span>`;
                    } else if (i % 2 === 0 && aiProb > 60) {
                        highlightedHTML += `<span class="highlight-ai tooltip" title="Flagged: AI Signature Detected">${sentence} </span>`;
                    } else {
                        highlightedHTML += `<span>${sentence} </span>`;
                    }
                });
                highlightedText.innerHTML = highlightedHTML || text;

                // Update Explanations
                if (fakeProb > 60) {
                    textExplanation.innerHTML = `High likelihood of <strong>manipulated or unsubstantiated claims</strong>. Multiple sentences lack verifiable sources and exhibit emotional manipulation patterns common in disinformation.`;
                } else if (aiProb > 70) {
                    textExplanation.innerHTML = `Strong indicators of <strong>AI-generated text</strong>. The sentence structure has low perplexity and high burstiness consistent with Large Language Models. Factually it appears coherent but should be verified.`;
                } else {
                    textExplanation.innerHTML = `Content appears <strong>authentic and human-written</strong>. No major red flags detected regarding factual integrity or synthetic generation patterns.`;
                }

                // Mock verified sources
                verifiedSourcesList.innerHTML = `
                <li><i class="fa-solid fa-check"></i> global-news-network.org/fact-check</li>
                <li><i class="fa-solid fa-check"></i> academic-database.edu/studies</li>
            `;

                // save to history
                saveHistory({
                    type: 'text',
                    title: text.length > 50 ? text.slice(0, 47) + '...' : text,
                    raw: text,
                    aiProb,
                    fakeProb,
                    timestamp: new Date().toISOString()
                });

            }, 2000);
        });
    }

    // --- Image Analysis Logic ---
    // (preventDefaults defined earlier so both image and video can reuse)
    if (imageDropZone && imageInput) {
        // Drag & Drop
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            imageDropZone.addEventListener(eventName, preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            imageDropZone.addEventListener(eventName, () => imageDropZone.classList.add('drag-active'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            imageDropZone.addEventListener(eventName, () => imageDropZone.classList.remove('drag-active'), false);
        });

        imageDropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            handleFiles(files);
        });

        imageInput.addEventListener('change', function () {
            handleFiles(this.files);
        });
    }

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagePreview.src = e.target.result;
                    imagePreviewContainer.classList.remove('hidden');
                    imageDropZone.querySelector('.upload-ui').classList.add('hidden');
                    checkImageBtn.disabled = false;
                    imageResults.classList.add('hidden');
                };
                reader.readAsDataURL(file);
            } else {
                alert('Please upload an image file format.');
            }
        }
    }

    if (removeImageBtn) {
        removeImageBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            imageInput.value = "";
            imagePreview.src = "";
            imagePreviewContainer.classList.add('hidden');
            if (imageDropZone) {
                imageDropZone.querySelector('.upload-ui').classList.remove('hidden');
            }
            if (checkImageBtn) checkImageBtn.disabled = true;
            if (imageResults) imageResults.classList.add('hidden');
        });
    }

    if (checkImageBtn) {
        checkImageBtn.addEventListener('click', () => {
            const originalBtnText = checkImageBtn.innerHTML;
            checkImageBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing Pixels...';
            checkImageBtn.disabled = true;
            if (imageResults) imageResults.classList.add('hidden');

            if (imageFakeProgress) imageFakeProgress.style.width = '0%';
            if (imageFakeScore) imageFakeScore.textContent = '0%';

            setTimeout(() => {
                checkImageBtn.innerHTML = originalBtnText;
                checkImageBtn.disabled = false;

                // Mock probability
                let fakeProb = Math.floor(Math.random() * 100);
                fakeProb = clampPct(fakeProb);

                if (imageResults) imageResults.classList.remove('hidden');

                setTimeout(() => {
                    applyPercentage(imageFakeProgress, imageFakeScore, fakeProb);
                    animateValue(imageFakeScore, 0, fakeProb, 1500);
                }, 100);

                // Verdict logic
                if (imageVerdict) {
                    imageVerdict.className = 'verdict-banner'; // Reset
                    if (fakeProb > 65) {
                        imageVerdict.classList.add('fake');
                        imageVerdict.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Likely Manipulated / Deepfake';
                    } else if (fakeProb < 35) {
                        imageVerdict.classList.add('real');
                        imageVerdict.innerHTML = '<i class="fa-solid fa-circle-check"></i> Likely Authentic Camera Output';
                    } else {
                        imageVerdict.classList.add('warning');
                        imageVerdict.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Needs Human Review (Mixed Signals)';
                    }
                }

                // Populate Forensics
                const forensicsData = [
                    { label: 'Exif Metadata:', val: fakeProb > 50 ? '<span style="color:var(--danger-color)">Altered Dates Detected</span>' : 'Intact' },
                    { label: 'Noise Analysis (PRNU):', val: fakeProb > 70 ? 'Inconsistent Sensor Signatures' : 'Consistent' },
                    { label: 'Error Level Analysis (ELA):', val: fakeProb > 60 ? 'High Edge Distortion' : 'Normal Compression' },
                    { label: 'Generative AI Signatures:', val: fakeProb > 80 ? 'StyleGAN / Midjourney artifacts found' : 'None detected' }
                ];

                if (imageForensicsList) {
                    imageForensicsList.innerHTML = forensicsData.map(item =>
                        `<li><strong>${item.label}</strong> <span>${item.val}</span></li>`
                    ).join('');
                }

                // history entry for image
                saveHistory({
                    type: 'image',
                    title: imageInput && imageInput.files[0] ? imageInput.files[0].name : 'Unnamed Image',
                    fakeProb,
                    timestamp: new Date().toISOString()
                });

            }, 2500);
        });
    }

    // --- Video / Link Logic ---
    if (videoDropZone && videoInput && linkInput && checkLinkBtn && checkVideoBtn) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            videoDropZone.addEventListener(eventName, preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            videoDropZone.addEventListener(eventName, () => videoDropZone.classList.add('drag-active'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            videoDropZone.addEventListener(eventName, () => videoDropZone.classList.remove('drag-active'), false);
        });

        videoDropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            handleVideoFiles(files);
        });

        videoInput.addEventListener('change', function () {
            handleVideoFiles(this.files);
        });

        function handleVideoFiles(files) {
            if (files.length > 0) {
                const file = files[0];
                if (file.type.startsWith('video/')) {
                    if (videoInput.files !== files) {
                        const dataTransfer = new DataTransfer();
                        dataTransfer.items.add(file);
                        videoInput.files = dataTransfer.files;
                    }
                    videoFileName.textContent = file.name;
                    videoPreviewContainer.classList.remove('hidden');
                    videoDropZone.querySelector('.upload-ui').classList.add('hidden');
                    videoActionBar.classList.remove('hidden');
                    mediaResults.classList.add('hidden');
                } else {
                    alert('Please upload a video file format (e.g., MP4, WebM).');
                }
            }
        }

        if (removeVideoBtn) {
            removeVideoBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                videoInput.value = "";
                videoFileName.textContent = "";
                videoPreviewContainer.classList.add('hidden');
                videoDropZone.querySelector('.upload-ui').classList.remove('hidden');
                videoActionBar.classList.add('hidden');
                mediaResults.classList.add('hidden');
            });
        }

        function runMediaScan(type, query) {
            mediaResults.classList.remove('hidden');
            mediaLoader.classList.remove('hidden');
            mediaResultData.classList.add('hidden');

            setTimeout(() => {
                mediaLoader.classList.add('hidden');
                mediaResultData.classList.remove('hidden');

                mediaVerdict.className = 'verdict-banner';

                const rand = Math.random();
                if (type === 'link') {
                    // record history for link
                    saveHistory({
                        type: 'link',
                        title: query,
                        fakeProb: rand > 0.5 ? 80 : 10,
                        timestamp: new Date().toISOString()
                    });

                    if (rand > 0.5) {
                        mediaVerdict.classList.add('fake');
                        mediaVerdict.innerHTML = `<i class="fa-solid fa-xmark"></i> Domain "<strong>${new URL(query).hostname}</strong>" has a low credibility score.`;
                        mediaExplanation.innerHTML = `This domain has been previously flagged for sensationalism and algorithmic bias. References cross-checked against Snopes and NewsGuard show contradictions.`;
                    } else {
                        mediaVerdict.classList.add('real');
                        mediaVerdict.innerHTML = `<i class="fa-solid fa-check"></i> Source appears credible.`;
                        mediaExplanation.innerHTML = `No known fact-check flags found for this URL. Cross-referencing against trusted databases shows high reliability.`;
                    }
                } else {
                    // record video scan history
                    saveHistory({
                        type: 'video',
                        title: query,
                        fakeProb: rand > 0.6 ? 75 : 20,
                        timestamp: new Date().toISOString()
                    });

                    if (rand > 0.6) {
                        mediaVerdict.classList.add('fake');
                        mediaVerdict.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Deepfake Anomalies Detected.`;
                        mediaExplanation.innerHTML = `Analysis of 120 frames showed inconsistent facial blending masks, irregular blinking rates, and audio-lip sync desynchronization characteristic of face-swap technology.`;
                    } else {
                        mediaVerdict.classList.add('real');
                        mediaVerdict.innerHTML = `<i class="fa-solid fa-check"></i> Video appears structurally intact.`;
                        mediaExplanation.innerHTML = `Frame-by-frame analysis showed consistent encoding vectors and no obvious facial manipulation masks. Audio stream multiplexing matches camera original.`;
                    }
                }
            }, 3000);
        }

        if (checkLinkBtn) {
            checkLinkBtn.addEventListener('click', () => {
                const url = linkInput ? linkInput.value.trim() : '';
                if (url) {
                    try {
                        new URL(url); // validate url structure
                        runMediaScan('link', url);
                    } catch (_) {
                        alert("Please enter a valid URL (e.g., https://example.com)");
                    }
                }
            });
        }

        if (checkVideoBtn) {
            checkVideoBtn.addEventListener('click', () => {
                if (videoInput && videoInput.files.length > 0) {
                    runMediaScan('video', videoInput.files[0].name);
                }
            });
        }
    }

    // --- History Management ---

    // seed sample history if none exists
    (function seedHistory() {
        const history = getHistory();
        if (history.length === 0) {
            saveHistory({
                type: 'text',
                title: '"The moon landing was staged..."',
                fakeProb: 95,
                timestamp: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
                extra: 'Yesterday'
            });
            saveHistory({
                type: 'image',
                title: 'IMG_20231005.jpg',
                fakeProb: 12,
                timestamp: new Date('2023-10-12T12:00:00').toISOString(),
                extra: '(Likely Real)'
            });
        }
    })();

    function getHistory() {
        const data = localStorage.getItem('scanHistory');
        return data ? JSON.parse(data) : [];
    }

    function saveHistory(item) {
        const history = getHistory();
        history.unshift(item); // latest first
        // keep max 50 entries
        if (history.length > 50) history.pop();
        localStorage.setItem('scanHistory', JSON.stringify(history));
    }

    function renderHistory() {
        const list = document.querySelector('.history-list');
        const history = getHistory();
        list.innerHTML = '';
        if (history.length === 0) {
            list.innerHTML = '<p class="no-history">No scan history available.</p>';
            return;
        }
        history.forEach((item, idx) => {
            const iconClass = {
                text: 'fa-align-left text',
                image: 'fa-image image',
                video: 'fa-video video',
                link: 'fa-link link'
            }[item.type] || 'fa-question';

            const title = item.title;
            const date = new Date(item.timestamp).toLocaleString();
            const fakeLabel = item.fakeProb != null ? `${item.fakeProb}% Fake` : '';
            const extra = item.extra || '';

            const html = `
                <div class="history-item" data-index="${idx}">
                    <i class="fa-solid ${iconClass} icon"></i>
                    <div class="history-details">
                        <h4>${title}</h4>
                        <span>${date} ${fakeLabel} ${extra}</span>
                    </div>
                    <button class="view-btn">View</button>
                </div>
            `;
            list.insertAdjacentHTML('beforeend', html);
        });
    }

    // delegate view button clicks (only if history list exists)
    const historyListEl = document.querySelector('.history-list');
    if (historyListEl) {
        historyListEl.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-btn')) {
                const itemEl = e.target.closest('.history-item');
                const idx = parseInt(itemEl.dataset.index, 10);
                viewHistory(idx);
            }
        });
    }

    function viewHistory(idx) {
        const history = getHistory();
        const item = history[idx];
        if (!item) return;

        // switch to appropriate tab
        const tabMap = { text: 'text-tab', image: 'image-tab', video: 'video-tab', link: 'video-tab' };
        const tabBtn = document.querySelector(`.tab-btn[data-tab="${tabMap[item.type]}"]`);
        if (tabBtn) tabBtn.click();

        if (item.type === 'text') {
            textInput.value = item.raw || item.title;
            textInput.dispatchEvent(new Event('input'));
            checkTextBtn.click();
        } else if (item.type === 'image') {
            // we cannot re-populate file input so just show probability in alert
            alert(`Image "${item.title}" was previously scored ${item.fakeProb}% fake.`);
        } else if (item.type === 'link') {
            linkInput.value = item.title;
            checkLinkBtn.click();
        } else if (item.type === 'video') {
            alert(`Video "${item.title}" was previously scanned. Refer to your logs.`);
        }

        closeModal(modals.history);
    }

    // --- Helper functions for working with percentages ---
    const clampPct = (n) => Math.max(0, Math.min(100, Math.round(n)));

    function animateValue(obj, start, end, duration) {
        // ensure values are within bounds before animating
        start = clampPct(start);
        end = clampPct(end);
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start) + "%";
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function applyPercentage(barEl, labelEl, value) {
        const pct = clampPct(value);
        if (barEl) barEl.style.width = `${pct}%`;
        if (labelEl) labelEl.textContent = `${pct}%`;
    }

    // --- Demo Background Canvas Function ---
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            // 3D coordinates
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.z = Math.random() * 500 - 250; // depth around zero

            // velocity components
            this.vx = (Math.random() - 0.5) * 1.2;
            this.vy = (Math.random() - 0.5) * 1.2;
            this.vz = (Math.random() - 0.5) * 0.5;

            this.baseRadius = Math.random() * 2 + 1.5;
            this.radius = this.baseRadius;
            this.hue = Math.random() * 360;
            this.hueSpeed = Math.random() * 0.5 + 0.1;
            this.pulseOffset = Math.random() * Math.PI * 2;

            // screen projection properties
            this.screenX = this.x;
            this.screenY = this.y;
            this.screenRadius = this.radius;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.z += this.vz;

            // bounce off boundaries in each dimension
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
            if (this.z < -250 || this.z > 250) this.vz *= -1;

            // slightly perturb velocities
            this.vx += (Math.random() - 0.5) * 0.02;
            this.vy += (Math.random() - 0.5) * 0.02;
            this.vz += (Math.random() - 0.5) * 0.005;

            // cycle hue
            this.hue = (this.hue + this.hueSpeed) % 360;

            // pulse radius
            this.radius = this.baseRadius + Math.sin(Date.now() / 500 + this.pulseOffset) * 0.5;

            // project to 2D with simple perspective
            const fov = 400;
            const scale = fov / (fov + this.z);
            this.screenX = (this.x - width / 2) * scale + width / 2;
            this.screenY = (this.y - height / 2) * scale + height / 2;
            this.screenRadius = this.radius * scale;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.screenX, this.screenY, this.screenRadius, 0, Math.PI * 2);
            const alpha = body.classList.contains('dark-mode') ? 0.4 : 0.6;
            const lightness = body.classList.contains('dark-mode') ? '80%' : '60%';
            ctx.fillStyle = `hsla(${this.hue}, 70%, ${lightness}, ${alpha})`;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const numParticles = Math.floor((width * height) / 8000); // denser
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }

    // animation control flag (not tied to theme anymore, but kept
    // if future conditional pauses are required)
    let animationEnabled = true;

    function animateParticles() {
        if (!animationEnabled) return; // stop looping when disabled

        // draw translucent overlay for trail effect
        ctx.fillStyle = body.classList.contains('dark-mode') ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                // use projected coordinates for distance to maintain 3D illusion
                const dx = particles[i].screenX - particles[j].screenX;
                const dy = particles[i].screenY - particles[j].screenY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 150) {
                    ctx.beginPath();
                    const avgHue = (particles[i].hue + particles[j].hue) / 2;
                    const alpha = 0.12 - dist / 1000;
                    ctx.strokeStyle = `hsla(${avgHue},70%,60%,${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].screenX, particles[i].screenY);
                    ctx.lineTo(particles[j].screenX, particles[j].screenY);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();
    // ensure the canvas is always visible; theme-specific colors are
    // handled in the Particle.draw() method and the overlay fill in
    // animateParticles().

    // --- Community Comments Logic ---
    const submitCommentBtn = document.getElementById('submitCommentBtn');
    const commentBox = document.getElementById('commentBox');
    const commentsList = document.getElementById('commentsList');

    if (submitCommentBtn && commentBox && commentsList) {
        submitCommentBtn.addEventListener('click', () => {
            const text = commentBox.value.trim();
            if (!text) {
                alert('Please write a comment before posting.');
                return;
            }
            
            // Get current user or default to Guest
            let userStr = localStorage.getItem('demoUser');
            let user = 'Guest User';
            if (userStr) {
                try {
                    const parsed = JSON.parse(userStr);
                    user = parsed.username || parsed.email || 'User';
                    if (user.includes('@')) {
                        user = user.split('@')[0];
                    }
                } catch(e) {}
            }
            
            const html = `
                <div class="comment-item" style="padding: 1rem; background: var(--input-bg); border-radius: 8px; border: 1px solid var(--border-color); animation: fadeIn 0.4s ease forwards;">
                    <div style="font-weight: 600; font-size: 0.95rem; margin-bottom: 0.25rem;">${user} <span style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 400; margin-left: 0.5rem;">Just now</span></div>
                    <p style="font-size: 0.95rem;">${text}</p>
                </div>
            `;
            
            commentsList.insertAdjacentHTML('afterbegin', html);
            commentBox.value = '';
        });
    }
});
