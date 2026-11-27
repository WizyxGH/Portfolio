document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const formMessage = document.getElementById('formMessage');
    const formLoadTime = Date.now();

    // Budget Selector Logic
    const budgetSelect = document.getElementById('budgetSelect');
    const budgetError = document.getElementById('budgetError');

    if (budgetSelect) {
        budgetSelect.addEventListener('change', () => {
            budgetError.classList.add('hidden');
            budgetSelect.setAttribute('aria-invalid', 'false');
            document.getElementById('budgetSelectBtn')?.setAttribute('aria-invalid', 'false');
            const btn = document.getElementById('budgetSelectBtn');
            if (btn) btn.classList.remove('border-red-500');
            else budgetSelect.classList.remove('border-red-500');
        });
    }

    // Client Type Logic
    const radios = document.querySelectorAll('input[name="client_type"]');
    const siretContainer = document.getElementById('siretContainer');
    const siretInput = document.getElementById('siretInput');
    const siretError = document.getElementById('siretError');

    radios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Entreprise') {
                siretContainer.classList.remove('hidden');
                siretContainer.classList.add('flex');
            } else {
                siretContainer.classList.add('hidden');
                siretContainer.classList.remove('flex');
                if (siretInput) {
                    siretInput.value = '';
                    siretInput.classList.remove('border-red-500');
                }
                if (siretError) siretError.classList.add('hidden');
                if (siretInput) siretInput.setAttribute('aria-invalid', 'false');
            }
        });
    });

    function validateSiretField() {
        if (!siretInput || !siretContainer) return true;
        // Seule l'entreprise a besoin du SIRET
        const isEntreprise = document.getElementById('radioEntreprise')?.checked;
        if (!isEntreprise) return true;

        const value = siretInput.value.replace(/\s/g, '');
        // Si laissé vide, optionnel (notamment pour entreprises étrangères ou en création)
        if (value === '') {
            siretError.classList.add('hidden');
            siretInput.classList.remove('border-red-500', 'focus:ring-red-500');
            siretInput.setAttribute('aria-invalid', 'false');
            return true;
        }

        // Le SIRET doit faire 14 chiffres si renseigné
        if (!/^\d{14}$/.test(value)) {
            siretError.textContent = "Le numéro de SIRET doit contenir exactement 14 chiffres.";
            siretError.classList.remove('hidden');
            siretInput.classList.add('border-red-500', 'focus:ring-red-500');
            siretInput.setAttribute('aria-invalid', 'true');
            return false;
        } else {
            siretError.classList.add('hidden');
            siretInput.classList.remove('border-red-500', 'focus:ring-red-500');
            siretInput.setAttribute('aria-invalid', 'false');
            return true;
        }
    }

    if (siretInput) {
        siretInput.addEventListener('input', (e) => {
            // Supprimer tout sauf les chiffres
            let rawValue = siretInput.value.replace(/\D/g, '');
            // Formater par blocs de 3 (puis le dernier de 5 : 123 456 789 00012)
            let formattedValue = '';
            if (rawValue.length > 0) {
                const parts = [];
                if (rawValue.length > 0) parts.push(rawValue.substring(0, 3));
                if (rawValue.length > 3) parts.push(rawValue.substring(3, 6));
                if (rawValue.length > 6) parts.push(rawValue.substring(6, 9));
                if (rawValue.length > 9) parts.push(rawValue.substring(9, 14));
                formattedValue = parts.join(' ');
            }
            siretInput.value = formattedValue;
            
            if (siretInput.value.trim() === '') {
                siretError.classList.add('hidden');
                siretInput.classList.remove('border-red-500', 'focus:ring-red-500');
            } else {
                validateSiretField();
            }
        });
    }

    function validateBudgetField() {
        if (!budgetSelect) return true;
        const btn = document.getElementById('budgetSelectBtn');
        if (budgetSelect.value === '') {
            budgetError.textContent = "Veuillez sélectionner une tranche de budget pour votre projet.";
            budgetError.classList.remove('hidden');
            budgetSelect.setAttribute('aria-invalid', 'true');
            if (btn) {
                btn.classList.add('border-red-500');
                btn.setAttribute('aria-invalid', 'true');
            } else {
                budgetSelect.classList.add('border-red-500');
            }
            return false;
        } else {
            budgetError.classList.add('hidden');
            budgetSelect.setAttribute('aria-invalid', 'false');
            if (btn) {
                btn.classList.remove('border-red-500');
                btn.setAttribute('aria-invalid', 'false');
            } else {
                budgetSelect.classList.remove('border-red-500');
            }
            return true;
        }
    }

    // Email validation logic
    const emailInput = document.getElementById('emailInput');
    const emailError = document.getElementById('emailError');

    function validateEmail(email) {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(String(email).toLowerCase());
    }

    function validateEmailField() {
        if (!emailInput) return true;
        const value = emailInput.value.trim();
        if (value === '') {
            emailError.textContent = "L'adresse mail est requise.";
            emailError.classList.remove('hidden');
            emailInput.classList.add('border-red-500', 'focus:ring-red-500');
            emailInput.setAttribute('aria-invalid', 'true');
            return false;
        }
        const isValid = validateEmail(value);
        if (!isValid) {
            emailError.textContent = "L'adresse mail ne semble pas valide (ex. john@example.com).";
            emailError.classList.remove('hidden');
            emailInput.classList.add('border-red-500', 'focus:ring-red-500');
            emailInput.setAttribute('aria-invalid', 'true');
            return false;
        } else {
            emailError.classList.add('hidden');
            emailInput.classList.remove('border-red-500', 'focus:ring-red-500');
            emailInput.setAttribute('aria-invalid', 'false');
            return true;
        }
    }

    if (emailInput) {
        emailInput.addEventListener('input', () => {
            if (emailInput.value.trim() === '') {
                emailError.classList.add('hidden');
                emailInput.classList.remove('border-red-500', 'focus:ring-red-500');
            } else {
                validateEmailField();
            }
        });
    }

    // Phone validation logic
    const phoneInput = document.getElementById('phoneInput');
    const phoneError = document.getElementById('phoneError');

    function validatePhone(phoneNumber) {
        const cleaned = phoneNumber.replace(/[\s\-\.\(\)\+]/g, '');
        if (cleaned === '') return true; // Optional field
        
        // Permissive check: digits only, between 8 and 15 digits
        return /^\d{8,15}$/.test(cleaned);
    }

    function validatePhoneField() {
        if (!phoneInput) return true;
        const value = phoneInput.value;
        const isValid = validatePhone(value);
        if (!isValid) {
            phoneError.textContent = "Le numéro de téléphone ne correspond pas au format attendu (ex. 06 12 34 56 78).";
            phoneError.classList.remove('hidden');
            phoneInput.classList.add('border-red-500', 'focus:ring-red-500');
            phoneInput.setAttribute('aria-invalid', 'true');
            return false;
        } else {
            phoneError.classList.add('hidden');
            phoneInput.classList.remove('border-red-500', 'focus:ring-red-500');
            phoneInput.setAttribute('aria-invalid', 'false');
            return true;
        }
    }

    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            // Supprimer tout ce qui n'est pas un chiffre (on autorise le + au tout début)
            let rawValue = phoneInput.value.replace(/[^\d+]/g, '');
            
            // Garder un seul + au début max
            if (rawValue.indexOf('+') > 0) {
                rawValue = rawValue.replace(/\+/g, (match, offset) => offset === 0 ? '+' : '');
            }
            
            // Grouper par blocs de 2 (pour le numéro)
            let formattedValue = '';
            if (rawValue.length > 0) {
                const match = rawValue.match(/.{1,2}/g);
                if (match) formattedValue = match.join(' ');
            }
            
            // Mettre à jour le champ (limité à 14 caractères : 10 chiffres + 4 espaces)
            phoneInput.value = formattedValue.substring(0, 14);

            if (phoneInput.value.trim() === '') {
                phoneError.classList.add('hidden');
                phoneInput.classList.remove('border-red-500', 'focus:ring-red-500');
            } else {
                validatePhoneField();
            }
        });
    }

    // File Upload Logic
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const dropZonePrompt = document.getElementById('dropZonePrompt');
    const dropZonePreview = document.getElementById('dropZonePreview');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const fileIcon = document.getElementById('fileIcon');
    const fileError = document.getElementById('fileError');
    const removeFileButton = document.getElementById('removeFileButton');

    const allowedExtensions = ['pdf', 'png', 'jpg', 'jpeg', 'docx', 'zip'];
    const maxFileSize = 10 * 1024 * 1024; // 10MB

    function validateAndSelectFile(file) {
        if (!file) return;

        const extension = file.name.split('.').pop().toLowerCase();
        
        // Validate Extension
        if (!allowedExtensions.includes(extension)) {
            showFileError("Format non supporté. Veuillez joindre un PDF, PNG, JPG, DOCX ou ZIP.");
            clearFile();
            return;
        }

        // Validate Size
        if (file.size > maxFileSize) {
            showFileError("Fichier trop lourd. La taille maximale autorisée est de 10 Mo.");
            clearFile();
            return;
        }

        // Hide errors
        fileError.classList.add('hidden');
        
        // Update text
        fileName.textContent = file.name;
        fileSize.textContent = formatBytes(file.size);

        // Set file icon based on extension
        if (['png', 'jpg', 'jpeg'].includes(extension)) {
            fileIcon.className = "bx bx-image";
        } else if (extension === 'zip') {
            fileIcon.className = "bx bx-archive";
        } else {
            fileIcon.className = "bx bx-file";
        }

        // Update UI state
        dropZonePrompt.classList.add('hidden');
        dropZonePreview.classList.remove('hidden');
        
        // Add highlight style to dropzone
        dropZone.classList.add('border-[#411FEB]', 'dark:border-[#5536ED]', 'bg-[#411FEB]/5', 'dark:bg-[#5536ED]/5');
        dropZone.classList.remove('border-gray-200', 'dark:border-gray-800', 'bg-white', 'dark:bg-[#121212]');
    }

    function clearFile() {
        if (!fileInput) return;
        fileInput.value = '';
        dropZonePrompt.classList.remove('hidden');
        dropZonePreview.classList.add('hidden');
        
        // Reset dropzone styles
        dropZone.classList.remove('border-[#411FEB]', 'dark:border-[#5536ED]', 'bg-[#411FEB]/5', 'dark:bg-[#5536ED]/5');
        dropZone.classList.add('border-gray-200', 'dark:border-gray-800', 'bg-white', 'dark:bg-[#121212]');
    }

    function showFileError(msg) {
        fileError.textContent = msg;
        fileError.classList.remove('hidden');
    }

    function formatBytes(bytes, decimals = 1) {
        if (bytes === 0) return '0 Octets';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Octets', 'Ko', 'Mo', 'Go'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    if (dropZone) {
        // Click zone to trigger input
        dropZone.addEventListener('click', (e) => {
            // Ignore click if remove button was clicked
            if (e.target.closest('#removeFileButton')) return;
            fileInput.click();
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                validateAndSelectFile(fileInput.files[0]);
            }
        });
    }

    if (removeFileButton) {
        removeFileButton.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent trigger click on dropZone
            clearFile();
            fileError.classList.add('hidden');
        });
    }

    if (dropZone) {
        // Drag & Drop event listeners
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropZone.classList.add('border-[#411FEB]', 'dark:border-[#5536ED]', 'bg-[#411FEB]/5', 'dark:bg-[#5536ED]/5', 'scale-[1.015]', 'shadow-md', 'dropzone-dragging');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropZone.classList.remove('scale-[1.015]', 'shadow-md', 'dropzone-dragging');
                if (fileInput.files.length === 0) {
                    dropZone.classList.remove('border-[#411FEB]', 'dark:border-[#5536ED]', 'bg-[#411FEB]/5', 'dark:bg-[#5536ED]/5');
                }
            }, false);
        });

        dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                fileInput.files = files; // Assign files to input
                validateAndSelectFile(files[0]);
            }
        });
    }

    // Submission Logic
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);

        // 1. Vérifier le honeypot (anti-bots)
        if (formData.get('_honey')) {
            console.log('Spam détecté : honeypot rempli');
            return;
        }

        // 2. Vérifier le temps minimum (1s - anti-soumission automatique par bot)
        const timeSinceLoad = Date.now() - formLoadTime;
        if (timeSinceLoad < 1000) {
            console.warn('Soumission trop rapide');
            return;
        }

        // 3. Vérifier la longueur minimale du message
        const message = (formData.get('message') || '').toString().trim();
        if (message.length < 5) {
            alert("Votre message est trop court. Veuillez fournir plus de détails.");
            return;
        }

        // 3b. Vérifier la validité de l'adresse mail
        if (!validateEmailField()) {
            emailInput.focus();
            return;
        }

        // 3c. Vérifier la validité du budget (obligatoire)
        if (!validateBudgetField()) {
            budgetError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // 3d. Vérifier le SIRET si Entreprise
        if (!validateSiretField()) {
            siretInput.focus();
            return;
        }

        // 4. Vérifier la validité du numéro de téléphone
        if (!validatePhoneField()) {
            phoneInput.focus();
            return;
        }

        // Mettre à jour le sujet pour l'email reçu
        formData.set('_subject', formData.get('subject') || 'Nouveau message');

        // Formater proprement le téléphone avec l'indicatif pour l'email final
        const phoneCountry = formData.get('phone_country') || '';
        const phoneVal = (formData.get('phone') || '').toString().trim();
        if (phoneVal) {
            formData.set('phone', `${phoneCountry} ${phoneVal}`.trim());
        }

        // Retirer la pièce jointe vide si aucun fichier n'a été sélectionné (évite les erreurs serveur)
        const attachment = formData.get('attachment');
        if (!attachment || (attachment instanceof File && attachment.size === 0)) {
            formData.delete('attachment');
        }

        // State indicators
        const submitBtn = document.getElementById('submitBtn');
        const submitBtnText = submitBtn.querySelector('span');
        const submitBtnIcon = submitBtn.querySelector('i');

        // Loading State
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
        submitBtnText.textContent = 'Envoi en cours...';
        submitBtnIcon.className = 'bx bx-loader-alt animate-spin';

        try {
            const response = await fetch(form.action, {
                method: form.method,
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            const result = await response.json().catch(() => null);

            if (response.ok && (!result || result.success !== 'false')) {
                formMessage.classList.remove('hidden');
                form.reset();
                clearFile();
                if (budgetSelect) {
                    budgetSelect.value = '';
                    const btn = document.getElementById('budgetSelectBtn');
                    if (btn) btn.classList.remove('border-red-500');
                    else budgetSelect.classList.remove('border-red-500');
                    
                    const textSpan = document.getElementById('budgetSelectedText');
                    if (textSpan) {
                        textSpan.textContent = 'Sélectionnez une tranche...';
                        textSpan.classList.add('text-gray-400', 'dark:text-gray-500');
                        textSpan.classList.remove('text-gray-800', 'dark:text-white');
                    }
                    
                    const options = document.querySelectorAll(".budget-option");
                    options.forEach(opt => opt.classList.remove("bg-gray-100", "dark:bg-[#2A2A2A]"));
                }
                budgetError.classList.add('hidden');
                
                // Reset SIRET field and radios
                if (siretContainer) {
                    siretContainer.classList.add('hidden');
                    siretContainer.classList.remove('flex');
                }
                if (siretInput) {
                    siretInput.value = '';
                    siretInput.classList.remove('border-red-500');
                }
                if (siretError) siretError.classList.add('hidden');

                // Reset email validation state
                emailError.classList.add('hidden');
                emailInput.classList.remove('border-red-500', 'focus:ring-red-500');
                // Reset phone validation state
                phoneError.classList.add('hidden');
                phoneInput.classList.remove('border-red-500', 'focus:ring-red-500');
                phoneInput.placeholder = '06 12 34 56 78';
                setTimeout(() => formMessage.classList.add('hidden'), 5000);
            } else {
                const errorMsg = result && result.message ? result.message : "Une erreur est survenue lors de l'envoi. Veuillez réessayer.";
                alert(errorMsg);
            }
        } catch (err) {
            alert("Impossible d'envoyer le message. Vérifiez votre connexion et réessayez.");
        } finally {
            // Reset Button State
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            submitBtnText.textContent = 'Envoyer';
            submitBtnIcon.className = 'bx bx-send-alt';
        }
    });
});
