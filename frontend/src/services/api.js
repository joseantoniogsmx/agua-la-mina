const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

async function request(url, options = {}) {

    // Recuperar el token JWT de la sesión.
    const token = localStorage.getItem("token");

    // Preparar los encabezados de la petición.
    const headers = {
        "Content-Type": "application/json",

        ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),

        ...(options.headers || {})
    };

    const response = await fetch(
        `${API_URL}${url}`,
        {
            ...options,
            headers
        }
    );

    /*
     * Leer la respuesta como texto.
     */
    const texto = await response.text();

    if (!response.ok) {

        let mensaje = `Error ${response.status}`;

        if (texto) {

            try {

                const datos = JSON.parse(texto);

                mensaje =
                    datos?.message ||
                    datos?.mensaje ||
                    datos?.error ||
                    texto;

            } catch {

                mensaje = texto;

            }

        }

        throw new Error(mensaje);

    }

    /*
     * Respuesta sin contenido.
     */
    if (!texto) {
        return null;
    }

    /*
     * Convertir la respuesta a JSON.
     */
    try {

        return JSON.parse(texto);

    } catch (error) {

        console.error(
            "El servidor devolvió una respuesta que no es JSON válido:",
            texto
        );

        throw new Error(
            "El servidor devolvió una respuesta inválida."
        );

    }

}

export function get(url) {

    return request(url);

}

export function post(url, data) {

    return request(url, {
        method: "POST",
        body: JSON.stringify(data)
    });

}

export function put(url, data) {

    return request(url, {
        method: "PUT",
        body: JSON.stringify(data)
    });

}

export function del(url) {

    return request(url, {
        method: "DELETE"
    });

}

export function patch(url, data) {
    return request(url, {
        method: "PATCH",
        body: JSON.stringify(data)
    });
}
