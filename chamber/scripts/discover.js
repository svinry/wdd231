import { discoverPlaces } from "../data/discover.mjs"

const discoverGrid = document.querySelector("#discover-grid")
const visitMessage = document.querySelector("#visit-message")
const dayInMilliseconds = 24 * 60 * 60 * 1000

const showLastVisit = () => {
    const now = Date.now()
    let message = "Welcome! Let us know if you have any questions."

    try {
        const previousVisit = localStorage.getItem("maronderaDiscoverLastVisit")
        if (previousVisit !== null) {
            const previousTimestamp = Number(previousVisit)
            const elapsed = now - previousTimestamp

            if (Number.isFinite(previousTimestamp) && elapsed >= 0) {
                if (elapsed < dayInMilliseconds) {
                    message = "Back so soon! Awesome!"
                } else {
                    const days = Math.floor(elapsed / dayInMilliseconds)
                    const unit = days === 1 ? "day" : "days"
                    message = `You last visited ${days} ${unit} ago.`
                }
            }
        }
        localStorage.setItem("maronderaDiscoverLastVisit", String(now))
    } catch (error) {
        console.error("Could not save the Discover page visit date.", error)
    }

    visitMessage.textContent = message
}

const createPlaceCard = (place) => {
    const card = document.createElement("article")
    card.className = `discover-card place-${place.id}`

    const heading = document.createElement("h2")
    heading.textContent = place.name

    const figure = document.createElement("figure")
    const image = document.createElement("img")
    image.alt = place.imageAlt
    image.width = 300
    image.height = 200
    image.decoding = "async"
    image.loading = place.id === "town" ? "eager" : "lazy"
    image.fetchPriority = place.id === "town" ? "high" : "auto"
    image.src = `images/${place.image}`
    figure.append(image)

    const address = document.createElement("address")
    address.textContent = place.address

    const description = document.createElement("p")
    description.textContent = place.description

    const mapLink = document.createElement("a")
    mapLink.className = "place-map-link"
    mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name}, ${place.address}`)}`
    mapLink.target = "_blank"
    mapLink.rel = "noopener noreferrer"
    mapLink.textContent = "View location on Google Maps"
    mapLink.hidden = true
    mapLink.id = `map-${place.id}`

    const button = document.createElement("button")
    button.className = "learn-more"
    button.type = "button"
    button.textContent = "Learn more"
    button.setAttribute("aria-expanded", "false")
    button.setAttribute("aria-controls", mapLink.id)
    button.addEventListener("click", () => {
        const expanded = button.getAttribute("aria-expanded") === "true"
        button.setAttribute("aria-expanded", String(!expanded))
        button.textContent = expanded ? "Learn more" : "Show less"
        mapLink.hidden = expanded
    })

    card.append(heading, figure, address, description, button, mapLink)
    return card
}

showLastVisit()
discoverGrid.replaceChildren(...discoverPlaces.map(createPlaceCard))
discoverGrid.setAttribute("aria-busy", "false")
