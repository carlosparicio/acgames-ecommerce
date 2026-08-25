function googleTranslateElementInit() {
    new google.translate.TranslateElement(
        {
            pageLanguage: 'es',
            includedLanguages: 'es,en,fr,it,de',
            autoDisplay: false
        },
        'google_translate_element'
    );

    sincronizarSelectorTraductor();
}

function sincronizarSelectorTraductor() {
    const selectorPropio = document.getElementById('ac-select-idioma');

    if (!selectorPropio) {
        return;
    }

    const intervalo = setInterval(function () {
        const selectorGoogle = document.querySelector('.goog-te-combo');

        if (!selectorGoogle) {
            return;
        }

        clearInterval(intervalo);

        selectorPropio.value = obtenerIdiomaActual() || 'es';

        selectorPropio.addEventListener('change', function () {
            selectorGoogle.value = selectorPropio.value;
            selectorGoogle.dispatchEvent(new Event('change'));
            guardarIdioma(selectorPropio.value);
        });

        const idiomaGuardado = localStorage.getItem('idiomaSeleccionado');

        if (idiomaGuardado && idiomaGuardado !== 'es') {
            selectorPropio.value = idiomaGuardado;
            selectorGoogle.value = idiomaGuardado;
            selectorGoogle.dispatchEvent(new Event('change'));
        }
    }, 300);
}

function guardarIdioma(idioma) {
    localStorage.setItem('idiomaSeleccionado', idioma);
}

function obtenerIdiomaActual() {
    const idiomaGuardado = localStorage.getItem('idiomaSeleccionado');

    if (idiomaGuardado) {
        return idiomaGuardado;
    }

    return 'es';
}