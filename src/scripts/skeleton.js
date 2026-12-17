// Skeleton screen: decide cuándo quitar el estado "cargando" de la página.
// Se inyecta inline al final del <body> (ver layouts/Layout.astro) para ejecutarse antes del primer pintado.
//  - html.sk-cargando (lo pone el <head>): todo lo marcado con data-sk / data-sk-img se ve como skeleton.
//  - Se espera solo a las imágenes que están a la vista (máx. MAX ms) y luego todo aparece junto.
//  - Imágenes que no están a la vista (o que tardan más) conservan su propio skeleton (.sk-img) hasta cargar (.sk-ok).
(() => {
    const html = document.documentElement
    if (!html.classList.contains("sk-cargando")) return

    const MAX = 2500
    const aLaVista = (el) => {
        const r = el.getBoundingClientRect()
        return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth
    }
    // null si ya está cargada (caché, vuelta atrás, transición desde el listado)
    const esperarImg = (img) =>
        img.complete
            ? null
            : new Promise((res) => {
                  img.addEventListener("load", res, { once: true })
                  img.addEventListener("error", res, { once: true })
              })
    const esperarFondo = (src) => {
        const img = new Image()
        img.src = src
        return img.complete ? null : new Promise((res) => (img.onload = img.onerror = res))
    }

    const criticas = []
    document.querySelectorAll("[data-sk-img]").forEach((cont) => {
        const esperas = []
        cont.querySelectorAll("img").forEach((img) => {
            const p = esperarImg(img)
            if (p) esperas.push(p)
        })
        if (cont.dataset.skBg) {
            const p = esperarFondo(cont.dataset.skBg)
            if (p) esperas.push(p)
        }
        if (!esperas.length) return
        cont.classList.add("sk-img")
        const lista = Promise.all(esperas).then(() => cont.classList.add("sk-ok"))
        if (aLaVista(cont)) criticas.push(lista)
    })

    // Nada que esperar: se quita en el mismo frame, sin destello
    if (!criticas.length) {
        html.classList.remove("sk-cargando")
        return
    }
    Promise.race([Promise.all(criticas), new Promise((res) => setTimeout(res, MAX))]).then(() => {
        html.classList.remove("sk-cargando")
        html.classList.add("sk-listo")
    })
})()
