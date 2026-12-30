/* Temas de colores del sitio. Lo usan:
 *   - index.html: se carga en el <head> y aplica al instante el último tema guardado en
 *     este navegador (así no se ve un parpadeo con los colores anteriores). Después
 *     site.js aplica el tema que viene del servidor.
 *   - el panel: para la lista de temas y la vista previa.
 */
(() => {
    const TEMAS = {
        clasico: {
            nombre: "Clásico",
            colores: {
                principal: "#012034", secundario: "#ffffff", accent: "#ff8516",
                boton: "#012034", fondoClaro: "#ffffff", textoClaro: "#ffffff",
            },
        },
        tierra: {
            nombre: "Tierra cálida",
            colores: {
                principal: "#311D10", secundario: "#AC7D51", accent: "#8F623F",
                boton: "#8F623F", fondoClaro: "#E2CFBB", textoClaro: "#FBF8F5",
            },
        },
    };

    // Nombre del color en el tema -> variable CSS
    const VARIABLES = {
        principal: "--principal", secundario: "--secundario", accent: "--accent",
        boton: "--boton", fondoClaro: "--fondo-claro", textoClaro: "--texto-claro",
    };
    const HEX = /^#[0-9a-f]{6}$/i;
    const CLAVE = "tema-colores";

    // Luminancia relativa (WCAG) para decidir si el texto encima va blanco u oscuro
    function luminancia(hex) {
        const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
            .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }
    const contraste = (a, b) => {
        const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
        return (x + 0.05) / (y + 0.05);
    };
    const textoSobre = (fondo) => (contraste(fondo, "#ffffff") >= contraste(fondo, "#111111") ? "#ffffff" : "#111111");

    // Completa lo que falte con el tema clásico y descarta valores no válidos
    function normalizar(colores) {
        const base = TEMAS.clasico.colores;
        const out = {};
        for (const k of Object.keys(VARIABLES)) {
            const v = colores && colores[k];
            out[k] = typeof v === "string" && HEX.test(v) ? v : base[k];
        }
        return out;
    }

    // Aplica los colores como variables CSS sobre un elemento (por defecto, toda la página)
    function aplicar(colores, el = document.documentElement) {
        const c = normalizar(colores);
        for (const [k, variable] of Object.entries(VARIABLES)) el.style.setProperty(variable, c[k]);
        el.style.setProperty("--boton-texto", textoSobre(c.boton));
        el.style.setProperty("--principal-texto", textoSobre(c.principal));
        return c;
    }

    function guardarLocal(colores) {
        try { localStorage.setItem(CLAVE, JSON.stringify(normalizar(colores))); } catch (_) { /* modo privado */ }
    }

    // Al cargar: aplica el último tema conocido en este navegador (no en el panel)
    const script = document.currentScript;
    if (!(script && script.hasAttribute("data-sin-aplicar"))) try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE) || "null");
        if (guardado) aplicar(guardado);
    } catch (_) { /* sin almacenamiento */ }

    window.Tema = { TEMAS, VARIABLES, aplicar, normalizar, guardarLocal, textoSobre, contraste };
})();
