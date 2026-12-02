(() => {
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-contact-status]");

  if (!form || !status) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');
    const originalLabel = Array.from(submitButton.childNodes);
    const payload = Object.fromEntries(new FormData(form).entries());

    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    status.hidden = false;
    status.className = "form-status";
    status.textContent = "Sending your message…";

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Message could not be sent.");
      }

      form.reset();
      status.className = "form-status form-status--success";
      status.textContent = "Thanks. Your message has been sent. We’ll be in touch soon.";
    } catch (error) {
      status.className = "form-status form-status--error";
      status.textContent = "We couldn’t send this message here. Please email info@byteqqi.com.";
    } finally {
      submitButton.disabled = false;
      submitButton.replaceChildren(...originalLabel);
    }
  });
})();
