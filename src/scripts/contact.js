
const contactForm = document.querySelector("#contact-form");

if (contactForm) {
    const feedback = contactForm.querySelector("#contact-feedback");
    const submitButton = contactForm.querySelector('button[type="submit"]');

    let isDirty = false;

    contactForm.addEventListener("input", () => {
        isDirty = true;
    });

    contactForm.addEventListener("change", () => {
        isDirty = true;
    });

    window.addEventListener("beforeunload", (event) => {
        if (isDirty) {
            event.preventDefault();
            event.returnValue = true;
        }
    });

    const showFeedback = (message, success) => {
        feedback.textContent = "";
        feedback.className = success
            ? "rounded-lg border border-green-300 bg-green-100 px-5 py-4 text-green-900 flex items-center gap-3"
            : "rounded-lg border border-red-300 bg-red-100 px-5 py-4 text-red-900";

        if (success) {
            const icon = document.createElement("span");
            icon.textContent = "✓";
            icon.className = "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-white font-bold";
            icon.setAttribute("aria-hidden", "true");
            feedback.appendChild(icon);
        }

        const text = document.createElement("span");
        text.textContent = message;
        feedback.appendChild(text);

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        feedback.scrollIntoView({
            behavior: reducedMotion ? "instant" : "smooth",
            block: "center",
        });
    };

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!contactForm.reportValidity()) {
            return;
        }

        const formData = new FormData(contactForm);

        const payload = {
            firstname: formData.get("firstname").trim(),
            lastname: formData.get("lastname").trim(),
            email: formData.get("email").trim(),
            identity: formData.get("identity"),
            message: formData.get("message").trim(),
        };

        feedback.textContent = "";
        feedback.className = "";
        submitButton.disabled = true;
        submitButton.textContent = "Envoi en cours...";

        try {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.list_errors?.join(" ") || "Impossible d'envoyer le message."
                );
            }

            isDirty = false;
            contactForm.reset();

            showFeedback("Votre message a bien été envoyé !", true);
        } catch (error) {
            const message = error instanceof TypeError
                ? "Échec de l'envoi. Vérifiez votre connexion et réessayez."
                : error.message || "Une erreur est survenue.";

            showFeedback(message, false);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Envoyer le message";
        }
    });
}
