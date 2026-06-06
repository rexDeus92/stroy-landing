document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       1. UTM-METRICS PARSER
       ========================================================================== */
    function getUTMParams() {
        const params = {};
        const urlParams = new URLSearchParams(window.location.search);
        const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
        
        utmKeys.forEach(key => {
            params[key] = urlParams.get(key) || '';
        });
        return params;
    }

    function fillHiddenUTMInputs() {
        const utmParams = getUTMParams();
        document.querySelectorAll('form').forEach(form => {
            Object.keys(utmParams).forEach(key => {
                const input = form.querySelector(`input[name="${key}"]`);
                if (input) {
                    input.value = utmParams[key];
                }
            });
        });
    }
    fillHiddenUTMInputs();

    /* ==========================================================================
       2. SCROLL HEADER EFFECTS
       ========================================================================== */
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    /* ==========================================================================
       3. TELEGRAM BOT API WIDGET FOR TESTING
       ========================================================================== */
    const panelToggleBtn = document.getElementById('panel-toggle-btn');
    const tgPanel = document.getElementById('tg-config-panel');
    const saveTgBtn = document.getElementById('save-tg-config');
    const tgTokenInput = document.getElementById('tg-token-input');
    const tgChatInput = document.getElementById('tg-chat-input');
    const statusMsg = document.getElementById('config-status-msg');

    // Auto-open panel on first load to guide the user (Kwork demonstration highlight)
    setTimeout(() => {
        tgPanel.classList.add('active');
    }, 1500);

    panelToggleBtn.addEventListener('click', () => {
        tgPanel.classList.toggle('active');
    });

    // Load credentials from localStorage if present
    if (localStorage.getItem('stroy_tg_token')) {
        tgTokenInput.value = localStorage.getItem('stroy_tg_token');
    }
    if (localStorage.getItem('stroy_tg_chat_id')) {
        tgChatInput.value = localStorage.getItem('stroy_tg_chat_id');
    }

    saveTgBtn.addEventListener('click', () => {
        const token = tgTokenInput.value.trim();
        const chatId = tgChatInput.value.trim();

        if (token && chatId) {
            localStorage.setItem('stroy_tg_token', token);
            localStorage.setItem('stroy_tg_chat_id', chatId);
            
            statusMsg.textContent = 'Сохранено! Теперь заявки будут приходить вам.';
            statusMsg.className = 'config-status success';
            
            setTimeout(() => {
                tgPanel.classList.remove('active');
                statusMsg.textContent = '';
            }, 2000);
        } else {
            statusMsg.textContent = 'Заполните оба поля!';
            statusMsg.className = 'config-status error';
        }
    });

    /* ==========================================================================
       4. INTERACTIVE CATALOG TABS
       ========================================================================== */
    const catalogTabs = document.querySelectorAll('.catalog-tab-btn');
    const projectCards = document.querySelectorAll('.project-card');

    catalogTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            catalogTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const category = tab.getAttribute('data-category');
            projectCards.forEach(card => {
                if (card.getAttribute('data-category') === category) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    /* ==========================================================================
       5. INTERACTIVE COST CALCULATOR (QUIZ)
       ========================================================================== */
    let currentStep = 1;
    const totalSteps = 5;
    
    // Elements
    const steps = document.querySelectorAll('.calc-step');
    const progressNum = document.getElementById('current-step-num');
    const progressDesc = document.getElementById('step-description');
    const progressFill = document.getElementById('calc-progress-fill');
    const prevBtn = document.getElementById('calc-prev-btn');
    const nextBtn = document.getElementById('calc-next-btn');
    const calcFooterBtns = document.getElementById('calc-footer-btns');
    
    const stepDescriptions = [
        'Выбор типа строения',
        'Выбор габаритных размеров',
        'Фундамент и утеплитель',
        'Дополнительные опции',
        'Получение сметы и подарка'
    ];

    // Pricing matrix
    const prices = {
        house: {
            base: { '6x6': 1200000, '6x8': 1600000, '8x8': 2200000 },
            foundation: { screws: 80000, tape: 220000, none: 0 },
            insulation: { '100': 0, '150': 45000, '200': 95000 },
            options: { terrace: 150000, electrics: 55000, treatment: 35000 }
        },
        cabin: {
            base: { '2.3x3': 120000, '2.3x4': 160000, '2.3x6': 240000 },
            foundation: { screws: 15000, tape: 60000, none: 0 },
            insulation: { '100': 0, '150': 12000, '200': 25000 },
            options: { terrace: 30000, electrics: 12000, treatment: 8000 }
        }
    };

    // Calculate functions
    function calculateCost() {
        const typeInput = document.querySelector('input[name="calc-type"]:checked');
        if (!typeInput) return;
        
        const type = typeInput.value;
        let size = '6x6';
        if (type === 'house') {
            size = document.querySelector('input[name="calc-size-house"]:checked').value;
        } else {
            size = document.querySelector('input[name="calc-size-cabin"]:checked').value;
        }
        
        const foundation = document.getElementById('calc-foundation').value;
        const insulation = document.getElementById('calc-insulation').value;
        
        // Options
        let optionsTotal = 0;
        const selectedOptions = [];
        document.querySelectorAll('input[name="calc-opt"]:checked').forEach(opt => {
            const optVal = opt.value;
            optionsTotal += prices[type].options[optVal] || 0;
            selectedOptions.push(opt.parentNode.querySelector('.checkbox-title').textContent);
        });

        // Math
        const baseCost = prices[type].base[size];
        const foundationCost = prices[type].foundation[foundation];
        const insulationCost = prices[type].insulation[insulation];
        
        const total = baseCost + foundationCost + insulationCost + optionsTotal;
        
        // Format Currency
        const formattedTotal = total.toLocaleString('ru-RU') + ' ₽';
        document.getElementById('calc-display-price').textContent = formattedTotal;
        document.getElementById('calc-hidden-price').value = formattedTotal;

        // Build Summary text
        const typeText = type === 'house' ? 'Каркасный дом' : 'Бытовка/Хозблок';
        const sizeText = size;
        const fName = document.getElementById('calc-foundation').options[document.getElementById('calc-foundation').selectedIndex].text;
        const iName = document.getElementById('calc-insulation').options[document.getElementById('calc-insulation').selectedIndex].text;
        const optsText = selectedOptions.length > 0 ? selectedOptions.join(', ') : 'Нет';

        const summary = `Тип: ${typeText}, Размер: ${sizeText}, Фундамент: ${fName}, Утепление: ${iName}, Опции: ${optsText}`;
        document.getElementById('calc-hidden-summary').value = summary;
    }

    // Toggle sub-options (sizes) based on type selection
    document.querySelectorAll('input[name="calc-type"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const houseSizes = document.getElementById('size-options-house');
            const cabinSizes = document.getElementById('size-options-cabin');
            
            if (e.target.value === 'house') {
                houseSizes.classList.remove('hidden');
                cabinSizes.classList.add('hidden');
            } else {
                houseSizes.classList.add('hidden');
                cabinSizes.classList.remove('hidden');
            }
            calculateCost();
        });
    });

    // Listen to all changes inside calculator steps to recalculate price
    document.getElementById('calc-section').addEventListener('change', calculateCost);
    calculateCost(); // initial call

    // Navigation logic
    function updateStepsUI() {
        steps.forEach(step => step.classList.remove('active'));
        document.querySelector(`.calc-step[data-step="${currentStep}"]`).classList.add('active');
        
        progressNum.textContent = currentStep;
        progressDesc.textContent = stepDescriptions[currentStep - 1];
        
        const progressPercentage = (currentStep / totalSteps) * 100;
        progressFill.style.width = `${progressPercentage}%`;

        // Prev Btn
        if (currentStep === 1) {
            prevBtn.disabled = true;
        } else {
            prevBtn.disabled = false;
        }

        // Next Btn vs Final Step
        if (currentStep === totalSteps) {
            calcFooterBtns.classList.add('hidden'); // submit handled by form button on step 5
        } else {
            calcFooterBtns.classList.remove('hidden');
            nextBtn.textContent = currentStep === totalSteps - 1 ? 'Перейти к расчету →' : 'Далее →';
        }
    }

    nextBtn.addEventListener('click', () => {
        if (currentStep < totalSteps) {
            currentStep++;
            updateStepsUI();
            calculateCost();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            updateStepsUI();
        }
    });

    /* ==========================================================================
       6. DYNAMIC PROJECT DETAILS MODAL
       ========================================================================== */
    const projectModal = document.getElementById('project-modal');
    const openProjBtns = document.querySelectorAll('.open-project-modal');
    const projModalImg = document.getElementById('proj-modal-img');
    const projModalTitle = document.getElementById('proj-modal-title');
    const projModalPrice = document.getElementById('proj-modal-price');
    const projModalSpecs = document.getElementById('proj-modal-specs');
    const projModalFormType = document.getElementById('proj-modal-form-type');

    // Specifications dataset
    const projectDetailsData = {
        scandi72: {
            title: 'Каркасный дом Сканди-72 (Скандинавский стиль)',
            price: 'от 1 950 000 ₽',
            img: 'images/house_scandi.png',
            specs: [
                'Силовой каркас из строганной доски 150х50мм (сухая строганная доска камерной сушки)',
                'Утепление стен и перекрытий минеральной ватой Knauf — 150 мм',
                'Кровля — Металлочерепица толщиной 0.45 мм GrandLine с гидро-ветрозащитой',
                'Внешняя отделка — Имитация бруса сорт АВ (сосна/ель), планкен',
                'Окна — Двухкамерный профиль Rehau 70мм с энергосбережением',
                'Входная дверь — Металлическая, утепленная с терморазрывом'
            ]
        },
        modern120: {
            title: 'Каркасный дом Модерн-120 (С плоской крышей)',
            price: 'от 3 200 000 ₽',
            img: 'images/house_modern.png',
            specs: [
                'Силовой каркас повышенной прочности 200х50мм с ригелями',
                'Утепление перекрытий Knauf — 200 мм (зимний стандарт)',
                'Кровля — Плоская мембранная Технониколь с уклоном',
                'Внешняя облицовка — Комбинированная (термодерево + фиброцементный сайдинг)',
                'Панорамное остекление Rehau Intelio 80мм',
                'Вентилируемый фасад и огнебиозащита в подарок'
            ]
        },
        comfort6: {
            title: 'Бытовка «Комфорт-6» с террасой',
            price: 'от 290 000 ₽',
            img: 'images/cabin_premium.png',
            specs: [
                'Каркас бытовки из бруса 100х100мм и доски 50х100мм',
                'Утепление минеральной ватой Isover — 100 мм по всему контуру',
                'Кровля — Односкатная профлист оцинкованный 0.45мм',
                'Внутренняя и внешняя отделка — Вагонка сорт АВ',
                'Электрика — Полный комплект (щиток, автоматы, кабель в кабель-канале, светильники)',
                'Уютная открытая терраса размером 2.3 х 1.5м'
            ]
        },
        standard4: {
            title: 'Бытовка «Стандарт-4» садовая',
            price: 'от 180 000 ₽',
            img: 'images/cabin_standard.png',
            specs: [
                'Каркас эконом 50х100мм (сосна)',
                'Утепление минеральной ватой — 50 мм',
                'Кровля — Профлист оцинкованный волновой',
                'Внутренняя отделка — ДВП (оргалит) / Вагонка',
                'Внешняя отделка — Вагонка хвойных пород',
                'Деревянное распашное окно 60х60см с остеклением'
            ]
        }
    };

    openProjBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const projKey = btn.getAttribute('data-project');
            const data = projectDetailsData[projKey];
            
            if (data) {
                projModalImg.src = data.img;
                projModalImg.alt = data.title;
                projModalTitle.textContent = data.title;
                projModalPrice.textContent = data.price;
                projModalFormType.value = `Запрос проекта: ${data.title}`;
                
                // Specs list
                projModalSpecs.innerHTML = '';
                data.specs.forEach(spec => {
                    const li = document.createElement('li');
                    li.textContent = spec;
                    projModalSpecs.appendChild(li);
                });
                
                projectModal.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       7. GENERAL MODALS & LIGHTBOX HANDLERS
       ========================================================================== */
    const modals = document.querySelectorAll('.modal-overlay');
    const openModalBtns = document.querySelectorAll('.open-modal-btn');
    const closeBtns = document.querySelectorAll('.modal-close-btn');
    const successModal = document.getElementById('success-modal');
    
    // Open standard triggers
    openModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            if (modal) modal.classList.add('active');
        });
    });

    // Close buttons
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(m => m.classList.remove('active'));
        });
    });

    // Close success btn
    document.querySelector('.close-success-btn').addEventListener('click', () => {
        successModal.classList.remove('active');
    });

    // Close on clicking outside card
    window.addEventListener('click', (e) => {
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Esc key close
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modals.forEach(modal => modal.classList.remove('active'));
        }
    });

    /* ==========================================================================
       8. REVIEWS SLIDER
       ========================================================================== */
    const reviews = document.querySelectorAll('.review-card');
    const prevSliderBtn = document.getElementById('slider-prev');
    const nextSliderBtn = document.getElementById('slider-next');
    let activeReviewIdx = 0;

    function showReview(idx) {
        reviews.forEach(card => card.classList.remove('active'));
        reviews[idx].classList.add('active');
    }

    prevSliderBtn.addEventListener('click', () => {
        activeReviewIdx--;
        if (activeReviewIdx < 0) activeReviewIdx = reviews.length - 1;
        showReview(activeReviewIdx);
    });

    nextSliderBtn.addEventListener('click', () => {
        activeReviewIdx++;
        if (activeReviewIdx >= reviews.length) activeReviewIdx = 0;
        showReview(activeReviewIdx);
    });

    /* ==========================================================================
       9. GALLERY FILTER & LIGHTBOX
       ========================================================================== */
    const galleryFilters = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxDesc = document.getElementById('lightbox-desc');

    galleryFilters.forEach(btn => {
        btn.addEventListener('click', () => {
            galleryFilters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');
            galleryItems.forEach(item => {
                if (filter === 'all' || item.getAttribute('data-type') === filter) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // Lightbox open
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const src = item.getAttribute('data-src');
            const desc = item.getAttribute('data-desc');
            
            lightboxImg.src = src;
            lightboxDesc.textContent = desc;
            lightboxModal.classList.add('active');
        });
    });

    /* ==========================================================================
       10. FORM SUBMISSION (TELEGRAM DIRECT INTEGRATION)
       ========================================================================== */
    const forms = document.querySelectorAll('form:not(#tg-config-panel form)');

    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Get credentials from localStorage or fallback
            const botToken = localStorage.getItem('stroy_tg_token') || 'YOUR_BOT_TOKEN_HERE';
            const chatId = localStorage.getItem('stroy_tg_chat_id') || 'YOUR_CHAT_ID_HERE';
            
            const submitBtn = form.querySelector('button[type="submit"]');
            const origBtnText = submitBtn.textContent;
            
            // Disable button during loading
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';

            // Gather inputs
            const formData = new FormData(form);
            const name = formData.get('name') || 'Не указано';
            const phone = formData.get('phone') || 'Не указано';
            const formType = formData.get('form_type') || 'Заявка с сайта';
            
            // UTM elements
            const utmSource = formData.get('utm_source') || '-';
            const utmMedium = formData.get('utm_medium') || '-';
            const utmCampaign = formData.get('utm_campaign') || '-';
            const utmContent = formData.get('utm_content') || '-';
            const utmTerm = formData.get('utm_term') || '-';

            // Calculator additions
            const calcPrice = formData.get('calc_calculated_price') || '';
            const calcSummary = formData.get('calc_summary') || '';
            const giftSelected = formData.get('gift') || '';

            // Format message template
            let message = `🔔 *НОВАЯ ЗАЯВКА С САЙТА!*\n`;
            message += `----------------------------------\n`;
            message += `*Тип формы:* ${formType}\n`;
            message += `*Имя:* ${name}\n`;
            message += `*Телефон:* ${phone}\n`;

            if (form.id === 'calc-lead-form') {
                message += `\n*🧮 Результаты расчета:*\n`;
                message += `${calcSummary}\n`;
                message += `*Расчетная стоимость:* ${calcPrice}\n`;
                
                let giftText = 'Не выбран';
                if (giftSelected === 'steps') giftText = '🪜 Ступени к крыльцу';
                if (giftSelected === 'protection') giftText = '🛡️ Огнебиозащитная обработка';
                message += `*Выбранный подарок:* ${giftText}\n`;
            }

            message += `\n*🔗 UTM-Метки:*\n`;
            message += `• Source: ${utmSource}\n`;
            message += `• Medium: ${utmMedium}\n`;
            message += `• Campaign: ${utmCampaign}\n`;
            message += `• Content: ${utmContent}\n`;
            message += `• Term: ${utmTerm}\n`;

            // If credentials are placeholders, alert the user (useful for Kwork testing guide)
            if (botToken === 'YOUR_BOT_TOKEN_HERE' || chatId === 'YOUR_CHAT_ID_HERE') {
                alert(`Настройки Telegram не заполнены! Для тестирования откройте желтую шестеренку в левом нижнем углу и укажите токен вашего бота.\n\nКопия сообщения в буфер обмена:\n\n${message}`);
                
                // Copy message content
                navigator.clipboard.writeText(message);
                
                submitBtn.disabled = false;
                submitBtn.textContent = origBtnText;
                return;
            }

            // Perform direct request to Telegram Bot API
            const tgUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
            
            try {
                const response = await fetch(tgUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text: message,
                        parse_mode: 'Markdown'
                    })
                });

                const result = await response.json();
                
                if (response.ok && result.ok) {
                    // Success callback
                    form.reset();
                    // Close all active modals
                    modals.forEach(m => m.classList.remove('active'));
                    // Open success
                    successModal.classList.add('active');
                } else {
                    alert(`Ошибка Telegram API: ${result.description || 'Неизвестная ошибка'}`);
                }
            } catch (error) {
                console.error('Submit error:', error);
                alert(`Не удалось отправить заявку. Ошибка сети. Проверьте интернет-соединение.`);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = origBtnText;
            }
        });
    });

    /* ==========================================================================
       11. DYNAMIC LAZY YANDEX MAP INTEGRATION
       ========================================================================== */
    const mapContainer = document.getElementById('yandex-map-container');
    let mapLoaded = false;

    function loadYandexMapScript() {
        if (mapLoaded) return;
        mapLoaded = true;

        const script = document.createElement('script');
        script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
        script.type = 'text/javascript';
        
        script.onload = () => {
            ymaps.ready(initMap);
        };
        
        document.body.appendChild(script);
    }

    function initMap() {
        mapContainer.innerHTML = ''; // Clear placeholder
        
        // Centered around Moscow location (office example coordinates)
        const map = new ymaps.Map('yandex-map-container', {
            center: [55.828691, 37.408796], // Coordinates of office
            zoom: 15,
            controls: ['zoomControl', 'typeSelector']
        });

        const placemark = new ymaps.Placemark([55.828691, 37.408796], {
            balloonContent: '<strong>Офис СК «СтройГарант»</strong><br>г. Москва, Строительный проезд, д. 15, офис 204'
        }, {
            preset: 'islands#goldDotIconWithCaption'
        });

        map.geoObjects.add(placemark);
        map.behaviors.disable('scrollZoom'); // Prevent scroll hijacking
    }

    // Scroll trigger (Lazy loading)
    window.addEventListener('scroll', () => {
        const rect = mapContainer.getBoundingClientRect();
        const triggerOffset = window.innerHeight + 300; // Trigger loading 300px before container is visible

        if (rect.top < triggerOffset) {
            loadYandexMapScript();
        }
    });
});
