import gsap from "gsap"
import { d, initCard, magnetic } from "./motion.js"

function contactAnimation() {
    const $contact = document.querySelector("[data-contact]")
    if (!$contact) return

    initCard($contact)
    $contact.querySelectorAll("[data-magnetic]").forEach((el) => magnetic(el))

    const $email = $contact.querySelector("[data-contact-email]")
    const $button = $contact.querySelector("[data-copy-email]")
    const $default = $contact.querySelector("[data-copy-default]")
    const $done = $contact.querySelector("[data-copy-done]")
    const $status = $contact.querySelector("[data-copy-status]")
    const $error = $contact.querySelector("[data-copy-error]")
    if (!$button || !$email) return

    // The visible link is the single source for the address
    const email = () => $email.textContent.trim()

    let timeline

    $button.addEventListener("click", async () => {
        try {
            if (!navigator.clipboard) throw new Error("clipboard unavailable")
            await navigator.clipboard.writeText(email())
        } catch {
            // Permission denied / insecure context: say so, never fake a success.
            // The mailto: link next to it stays as the alternative.
            timeline?.kill()
            gsap.set([$default, $done], { clearProps: "all" })
            if ($error) $error.hidden = false
            if ($status) $status.textContent = `No se pudo copiar el email. Podés escribir a ${email()} desde el enlace.`
            return
        }

        if ($error) $error.hidden = true
        if ($status) $status.textContent = `Email copiado: ${email()}`

        timeline?.kill()
        timeline = gsap
            .timeline()
            .to($default, { yPercent: -120, duration: d(0.18), ease: "power3.in" })
            .fromTo($done, { yPercent: 120, opacity: 1 }, { yPercent: 0, duration: d(0.22), ease: "power3.out" })
            .to($done, { yPercent: -120, duration: d(0.18), ease: "power3.in" }, "+=1.6")
            .fromTo($default, { yPercent: 120 }, { yPercent: 0, duration: d(0.22), ease: "power3.out" })
            .add(() => $status && ($status.textContent = ""))
    })

    $button.hidden = false
}

export default contactAnimation
