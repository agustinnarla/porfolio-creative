import gsap from "gsap"
import { d } from "./motion.js"

/**
 * Animated wrapper around a native <dialog>.
 * The browser handles the top layer; this keeps Tab inside, returns focus to the
 * trigger, adds the GSAP enter/leave and closes on Escape or backdrop click.
 *
 * Markup: dialog.modal > [data-modal-backdrop] + [data-modal-panel],
 * [data-modal-close] buttons and optional [data-modal-stagger] children.
 */
export function createModal(dialog, { onClose } = {}) {
    const panel = dialog.querySelector("[data-modal-panel]")
    const backdrop = dialog.querySelector("[data-modal-backdrop]")
    let closing = false
    let trigger = null

    const items = () => panel.querySelectorAll("[data-modal-stagger]")

    function open() {
        if (dialog.open) return
        closing = false
        trigger = document.activeElement
        gsap.killTweensOf([panel, backdrop, ...items()])
        gsap.set([panel, backdrop, ...items()], { clearProps: "all" })
        dialog.showModal()
        // Start on the close button: always present, and the panel scrolls from the top
        dialog.querySelector("[data-modal-close]")?.focus({ preventScroll: true })

        // Opacity only (never visibility) so the focused control stays focusable while it animates
        gsap.timeline()
            .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: d(0.3), ease: "power2.out" })
            .fromTo(
                panel,
                { y: 40, opacity: 0, scale: 0.97 },
                { y: 0, opacity: 1, scale: 1, duration: d(0.45), ease: "expo.out" },
                "<0.05"
            )
            .fromTo(
                items(),
                { y: 12, opacity: 0 },
                { y: 0, opacity: 1, duration: d(0.35), stagger: d(0.04), ease: "expo.out" },
                "<0.15"
            )
    }

    /** Keeps Tab and Shift+Tab inside the open dialog */
    function trapFocus(event) {
        if (event.key !== "Tab") return
        const focusables = [...dialog.querySelectorAll("a[href], button, video[controls], [tabindex]:not([tabindex='-1'])")].filter(
            (el) => !el.hidden && !el.closest("[hidden]") && el.checkVisibility()
        )
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
            event.preventDefault()
            last.focus()
        } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
            event.preventDefault()
            first.focus()
        }
    }

    function close() {
        if (!dialog.open || closing) return
        closing = true
        gsap.killTweensOf([panel, backdrop, ...items()])

        gsap.timeline({
            onComplete() {
                dialog.close()
                closing = false
                gsap.set([panel, backdrop, ...items()], { clearProps: "all" })
                panel.scrollTop = 0
                onClose?.()
                // Back to whatever opened the dialog
                if (trigger?.isConnected && !trigger.closest("[inert]")) trigger.focus({ preventScroll: true })
                trigger = null
            },
        })
            .to(panel, { y: 32, opacity: 0, scale: 0.97, duration: d(0.25), ease: "power3.in" })
            .to(backdrop, { opacity: 0, duration: d(0.2) }, "<0.05")
    }

    dialog.addEventListener("cancel", (event) => {
        event.preventDefault()
        close()
    })
    dialog.addEventListener("keydown", trapFocus)
    backdrop?.addEventListener("click", close)
    dialog.querySelectorAll("[data-modal-close]").forEach((button) => button.addEventListener("click", close))

    return { open, close }
}
