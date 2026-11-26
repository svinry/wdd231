const parameters = new URLSearchParams(window.location.search)
const details = document.querySelector("#confirmation-details")

const displayFields = [
    ["First name", "firstName"],
    ["Last name", "lastName"],
    ["Email address", "email"],
    ["Mobile phone number", "phone"],
    ["Business/organization", "organization"],
    ["Application date", "timestamp"]
]

if (details) {
    const rows = displayFields.map(([label, name]) => {
        const row = document.createElement("div")
        const term = document.createElement("dt")
        const definition = document.createElement("dd")
        term.textContent = label

        let value = parameters.get(name) || "Not provided"
        if (name === "timestamp" && value !== "Not provided") {
            const date = new Date(value)
            if (!Number.isNaN(date.valueOf())) {
                value = date.toLocaleString("en-ZW")
            }
        }
        definition.textContent = value
        row.append(term, definition)
        return row
    })
    details.replaceChildren(...rows)
}
