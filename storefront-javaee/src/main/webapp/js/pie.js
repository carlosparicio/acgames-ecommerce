class PiePagina extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            <footer>
                <div class="footer-content">
                    <div>
                        <div class="footer-brand">
                            <span class="brand-red">A</span><span class="brand-red">C</span>Games.com
                        </div>
                        <p>© 2026 Carlos Paricio</p>
                    </div>

                    <div class="footer-social">
                        <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">f</a>
                        <a href="https://www.x.com" target="_blank" rel="noopener noreferrer" aria-label="X">𝕏</a>
                        <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">IG</a>
                        <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>
                    </div>
                </div>
            </footer>
        `;
    }
}

customElements.define('mi-pie-pagina', PiePagina);