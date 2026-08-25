const API = {
    async get(url) {
        const respuesta = await fetch(url, {
            method: 'GET',
            credentials: 'same-origin'
        });

        return procesarRespuesta(respuesta);
    },

    async post(url, datos) {
        let cuerpo = datos;

        if (datos instanceof HTMLFormElement) {
            cuerpo = new FormData(datos);
        }

        const respuesta = await fetch(url, {
            method: 'POST',
            body: cuerpo,
            credentials: 'same-origin'
        });

        return procesarRespuesta(respuesta);
    },

    async postObjeto(url, objeto) {
        const datos = new FormData();

        Object.entries(objeto).forEach(([clave, valor]) => {
            datos.append(clave, valor);
        });

        return this.post(url, datos);
    }
};

async function procesarRespuesta(respuesta) {
    let datos;

    try {
        datos = await respuesta.json();
    } catch (error) {
        datos = {
            ok: false,
            mensaje: 'La respuesta del servidor no es JSON válido.'
        };
    }

    if (!respuesta.ok && !datos.mensaje) {
        datos.mensaje = 'Error en la petición al servidor.';
    }

    return datos;
}
