// Inicializa a validação dos campos do formulário.
(() => {
    const form = document.querySelector("#myform");

    if (!(form instanceof HTMLFormElement)) {
        throw new Error("Não foi encontrado o formulário de registo.");
    }

    const controls = Array.from(form.querySelectorAll("input:not([type='submit']), select"));
    const cardTypeControls = controls.filter(control => control.name === "card_type");
    const cardTypeFieldset = form.querySelector(".card-types");
    const cardTypeControl = cardTypeControls[0];
    const errorElements = new Map();
    const touchedControls = new Set();


    // Cria e associa uma mensagem de erro acessível ao campo.
    function createErrorElement(id, target) {
        const errorElement = document.createElement("span");
        errorElement.id = id;
        errorElement.className = "form-error";
        errorElement.setAttribute("aria-live", "polite");
        errorElement.hidden = true;
        target.insertAdjacentElement("afterend", errorElement);

        const describedBy = (target.getAttribute("aria-describedby") || "")
            .split(/\s+/)
            .filter(Boolean);

        if (!describedBy.includes(id)) {
            describedBy.push(id);
            target.setAttribute("aria-describedby", describedBy.join(" "));
        }

        return errorElement;
    }


    // Devolve a mensagem adequada ao estado atual do campo.
    function getValidationMessage(control) {
        if (control.name === "card_type") {
            return cardTypeControls.some(option => option.checked)
                ? ""
                : "Selecione o tipo de cartão.";
        }

        if (control.type === "checkbox" && control.required && !control.checked) {
            return "Tem de aceitar os termos e condições.";
        }

        if (control.required && control.value.trim() === "") {
            const requiredMessages = {
                "first-name": "Introduza o seu primeiro nome.",
                "last-name": "Introduza o seu apelido.",
                address: "Introduza a sua morada.",
                city: "Introduza a sua cidade.",
                "postal-code": "Introduza o seu código postal.",
                loc: "Selecione o seu país.",
                cardholder: "Introduza o nome que aparece no cartão.",
                "card-number": "Introduza o número do cartão.",
                expiry: "Selecione a data de validade do cartão."
            };

            return requiredMessages[control.id] || "Preencha este campo.";
        }

        if (control.validity.typeMismatch) {
            return "Introduza um endereço de email válido.";
        }

        if (control.validity.patternMismatch) {
            if (control.id === "postal-code") {
                return "Use o formato 1234-567.";
            }

            if (control.id === "card-number") {
                return "Introduza entre 13 e 19 dígitos, sem espaços.";
            }
        }

        if (!control.validity.valid) {
            return "Verifique o valor introduzido.";
        }

        return "";
    }


    // Atualiza a validade do campo e apresenta ou oculta o erro.
    function updateControl(control, revealError) {
        control.setCustomValidity("");
        const message = getValidationMessage(control);
        control.setCustomValidity(message);

        const errorElement = errorElements.get(control);
        const showError = Boolean(message) && revealError;
        errorElement.textContent = message;
        errorElement.hidden = !showError;

        if (showError) {
            control.setAttribute("aria-invalid", "true");
        } else {
            control.removeAttribute("aria-invalid");
        }
    }

    if (cardTypeControl && cardTypeFieldset) {
        const errorElement = createErrorElement("card-type-error", cardTypeFieldset);

        cardTypeControls.forEach(control => {
            errorElements.set(control, errorElement);
            control.addEventListener("input", () => {
                touchedControls.add(cardTypeControl);
                updateCardType();
            });
            control.addEventListener("change", () => {
                touchedControls.add(cardTypeControl);
                updateCardType();
            });
        });
        

        // Atualiza a validade e a mensagem do grupo de cartões.
        function updateCardType() {
            const message = getValidationMessage(cardTypeControl);
            cardTypeControls.forEach(control => {
                control.setCustomValidity(control === cardTypeControl ? message : "");
                if (message && touchedControls.has(cardTypeControl)) {
                    control.setAttribute("aria-invalid", "true");
                } else {
                    control.removeAttribute("aria-invalid");
                }
            });

            const showError = Boolean(message) && touchedControls.has(cardTypeControl);
            errorElement.textContent = message;
            errorElement.hidden = !showError;
        }

        updateCardType();
    }

    controls.forEach(control => {
        if (control.name === "card_type") {
            return;
        }

        const errorElement = createErrorElement(`${control.id}-error`, control);
        errorElements.set(control, errorElement);
        updateControl(control, false);

        // Valida novamente o campo depois de o utilizador interagir.
        function validateAfterInteraction() {
            touchedControls.add(control);
            updateControl(control, true);
        }

        control.addEventListener("input", validateAfterInteraction);
        control.addEventListener("change", validateAfterInteraction);
    });

    form.addEventListener("invalid", event => {
        const control = event.target;

        if (!(control instanceof HTMLInputElement) && !(control instanceof HTMLSelectElement)) {
            return;
        }

        if (control.name === "card_type") {
            touchedControls.add(cardTypeControl);
            updateCardType();
            return;
        }

        touchedControls.add(control);
        updateControl(control, true);
    }, true);
})();
