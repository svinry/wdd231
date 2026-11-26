const timestamp = document.querySelector("#timestamp")

if (timestamp) {
    timestamp.value = new Date().toISOString()
}

document.querySelectorAll(".benefits-link").forEach((button) => {
    button.addEventListener("click", () => {
        const dialog = document.querySelector(`#${button.dataset.dialog}`)
        if (dialog) dialog.showModal()
    })
})

document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.querySelector(".close-dialog")?.addEventListener("click", () => dialog.close())
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close()
    })
})
