document.addEventListener("DOMContentLoaded", function () {

    // Header
    const header = document.getElementById("site-header");
    if (header) {
        header.innerHTML = `
            <nav class="navbar navbar-expand-lg navbar-dark">
                <div class="container d-flex align-items-center">
                    <a class="navbar-brand flex-shrink-0" href="index.html">
                        <img src="assets/logo.webp" alt="Rudram Steels Logo" height="40">
                    </a>
                    <div class="collapse navbar-collapse flex-grow-1" id="mainNav">
                        <ul class="navbar-nav mx-auto align-items-lg-center">
                            <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
                            <li class="nav-item"><a class="nav-link" href="about.html">About</a></li>
                            <li class="nav-item"><a class="nav-link" href="products.html">Products</a></li>
                            <li class="nav-item"><a class="nav-link" href="gallery.html">Gallery</a></li>
                            <li class="nav-item"><a class="nav-link" href="contact.html">Contact</a></li>
                        </ul>
                    </div>
                    <a class="nav-phone d-none d-lg-flex flex-shrink-0" href="tel:+917947112485">
                        <i class="bi bi-telephone-fill"></i>
                        <span>+91 79471 12485</span>
                    </a>
                    <button class="navbar-toggler ms-2" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                </div>
            </nav>`;
    }

    // Footer
    const footer = document.getElementById("site-footer");
    if (footer) {
        footer.innerHTML = `
            <div class="container">
                <div class="row g-4">
                    <div class="col-12 col-lg-3">
                        <img class="footer-logo mb-3" src="assets/logo.webp" alt="Rudram Steels Logo">
                        <p>Trusted steel and construction materials supplier in Coimbatore since 2007.</p>
                        <p>With a diverse range of building essentials and a commitment to customer satisfaction, we cater to the material according requirements.</p>
                    </div>
                    <nav class="col-12 col-lg-3" aria-label="Footer quick links">
                        <h2 class="footer-heading h5"><i class="bi bi-link-45deg"></i> Quick Links</h2>
                        <ul class="footer-list list-unstyled">
                            <li><a href="index.html">Home</a></li>
                            <li><a href="about.html">About Us</a></li>
                            <li><a href="products.html">Our Products</a></li>
                            <li><a href="gallery.html">Gallery</a></li>
                            <li><a href="contact.html">Contact Us</a></li>
                        </ul>
                    </nav>
                    <div class="col-12 col-lg-3">
                        <h2 class="footer-heading h5"><i class="bi bi-box-seam"></i> Our Products</h2>
                        <ul class="footer-list list-unstyled">
                            <li>TMT Steel</li>
                            <li>Sand</li>
                            <li>Aggregate</li>
                            <li>Bricks</li>
                            <li>Cement</li>
                            <li>Steel Sheets</li>
                            <li>Waterproofing Chemicals</li>
                        </ul>
                    </div>
                    <div class="col-12 col-lg-3">
                        <h2 class="footer-heading h5"><i class="bi bi-geo-alt-fill"></i> Contact Us</h2>
                        <address class="footer-address">
                            <p>Rudram Steels, No. 260, Cholan Nagar, Selvapuram, Ramamurthy Road, TNBH Housing Unit, Selvapuram - 641026</p>
                            <p><i class="bi bi-telephone-fill"></i> <a href="tel:+917947112485">+91 79471 12485</a></p>
                        </address>
                    </div>
                </div>
                <iframe class="footer-map mt-4"
                    src="https://maps.google.com/maps?q=10.9939138,76.9407863&z=16&output=embed"
                    loading="lazy"
                    title="Rudram Steels location map"
                    height="300"
                    allowfullscreen>
                </iframe>
                <div class="footer-bottom d-flex justify-content-between align-items-center mt-4">
                    <p class="mb-0">&copy; 2026 Rudram Steels. All rights reserved.</p>
                </div>
            </div>`;
    }

    // Floating buttons: WhatsApp, call, and the assistant
    if (!document.getElementById("wa-widget")) {
        document.body.insertAdjacentHTML("beforeend", `
            <div id="wa-widget" class="wa-widget">
                <div class="wa-panel" id="waPanel">
                    <div class="wa-panel-head">
                        <strong>Chat with Rudram Steels</strong>
                        <button type="button" class="wa-close" id="waClose" aria-label="Close chat">&times;</button>
                    </div>
                    <p class="wa-hint">Type your message and we'll reply on WhatsApp.</p>
                    <textarea id="waText" rows="3" placeholder="Hello, I need a quote for..."></textarea>
                    <button type="button" class="wa-send" id="waSend">Send on WhatsApp</button>
                </div>
                <a class="wa-toggle wa-contact" href="tel:+917947112485" aria-label="Call us">
                    <i class="bi bi-telephone-fill"></i>
                </a>
                <button type="button" class="wa-toggle" id="waToggle" aria-label="Open WhatsApp chat">
                    <i class="bi bi-whatsapp"></i>
                </button>
            </div>
        `);

        const waPanel = document.getElementById("waPanel");
        const waText = document.getElementById("waText");

        document.getElementById("waToggle").addEventListener("click", function () {
            waPanel.classList.toggle("is-open");
            if (waPanel.classList.contains("is-open")) waText.focus();
        });
        document.getElementById("waClose").addEventListener("click", function () {
            waPanel.classList.remove("is-open");
        });
        document.getElementById("waSend").addEventListener("click", function () {
            const message = waText.value.trim() || "Hello, I would like to know more about your products.";
            window.open("https://wa.me/917947112485?text=" + encodeURIComponent(message), "_blank");
            waText.value = "";
            waPanel.classList.remove("is-open");
        });
    }

    if (!document.getElementById("aiLaunch")) {
        document.body.insertAdjacentHTML("beforeend", `
            <div class="ai-wrap">
            <span class="ai-label">AI MODE</span>
            <a class="ai-launch" id="aiLaunch" href="index.html?chat=open" aria-label="Open Rudram assistant">
                <img src="assets/ai.webp" alt="Rudram assistant">
            </a>
        </div>
        `);
    }

});