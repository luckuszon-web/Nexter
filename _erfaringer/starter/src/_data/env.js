// PREVIEW=1 sættes af GitHub Actions, så længe der ikke er et eget domæne (src/CNAME).
// Previewet på github.io får noindex, så Google ikke indekserer en kopi af siden.
export default { preview: process.env.PREVIEW === "1", year: new Date().getFullYear() };
