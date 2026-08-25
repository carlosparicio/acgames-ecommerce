document.addEventListener('DOMContentLoaded', function () {
    const formContacto = document.getElementById('form-contacto');
    const mensajeContacto = document.getElementById('mensaje-contacto');

    function mostrarMensaje(texto, tipo) {
        mensajeContacto.className = `alert alert-${tipo}`;
        mensajeContacto.textContent = texto;
        mensajeContacto.style.display = 'block';
    }

    function ocultarMensaje() {
        mensajeContacto.textContent = '';
        mensajeContacto.style.display = 'none';
    }

    formContacto.addEventListener('submit', function (event) {
        event.preventDefault();
        ocultarMensaje();

        const nombre = document.getElementById('nombreContacto').value.trim();
        const email = document.getElementById('emailContacto').value.trim();
        const telefono = document.getElementById('telefonoContacto').value.trim();
        const motivo = document.getElementById('motivoContacto').value;
        const mensaje = document.getElementById('mensajeContacto').value.trim();
        const privacidad = document.getElementById('privacidadContacto').checked;

        if (nombre === '' || email === '' || motivo === '' || mensaje === '') {
            mostrarMensaje('Nombre, correo electrónico, motivo y mensaje son obligatorios.', 'danger');
            return;
        }

        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            mostrarMensaje('Introduce un correo electrónico válido.', 'danger');
            return;
        }

        if (telefono !== '' && !/^[0-9]{9}$/.test(telefono)) {
            mostrarMensaje('El teléfono debe tener 9 dígitos.', 'danger');
            return;
        }

        if (!privacidad) {
            mostrarMensaje('Debes aceptar el uso de los datos para poder responder a tu consulta.', 'danger');
            return;
        }

        const datos = new URLSearchParams(new FormData(formContacto));

        fetch('guardar-mensaje-contacto.html', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: datos
        })
            .then(response => response.json())
            .then(data => {
                if (!data.ok) {
                    mostrarMensaje(data.mensaje, 'danger');
                    return;
                }

                mostrarMensaje(data.mensaje, 'success');
                formContacto.reset();
            })
            .catch(error => {
                console.error(error);
                mostrarMensaje('No se ha podido registrar la consulta.', 'danger');
            });
    });
});