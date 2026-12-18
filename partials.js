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
                            <li class="nav-item ms-lg-3">
                                <a class="btn btn-warning" href="enquiry.html">Enquire</a>
                            </li>
                        </ul>
                    </div>

                    <a class="nav-phone d-none d-lg-flex flex-shrink-0">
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
                    </div>

                    <nav class="col-12 col-lg-3" aria-label="Footer quick links">
                        <h2 class="footer-heading h5">Quick Links</h2>
                        <ul class="footer-list list-unstyled">
                            <li><a href="index.html">Home</a></li>
                            <li><a href="about.html">About Us</a></li>
                            <li><a href="products.html">Our Products</a></li>
                            <li><a href="testimonials.html">Testimonials</a></li>
                            <li><a href="contact.html">Contact Us</a></li>
                            <li><a href="enquiry.html">Enquiry</a></li>
                        </ul>
                    </nav>

                    <div class="col-12 col-lg-3">
                        <h2 class="footer-heading h5">Our Products</h2>
                        <ul class="footer-list list-unstyled">
                            <li>TMT Steel Bars</li>
                            <li>Mild Steel TMT Bars</li>
                            <li>Indrola TMT Steel</li>
                            <li>M-Sand</li>
                            <li>P-Sand</li>
                            <li>Fly Ash Bricks</li>
                            <li>Cement</li>
                            <li>Steel Sheets</li>
                            <li>Waterproofing Chemicals</li>
                        </ul>
                    </div>

                    <div class="col-12 col-lg-3">
                        <h2 class="footer-heading h5">Contact Us</h2>
                        <address class="footer-address">
                            <p><i class="bi bi-geo-alt-fill"></i> Rudram Steels, No. 260, Cholan Nagar, Selvapuram, Ramamurthy Road, TNBH Housing Unit, Selvapuram - 641026</p>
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

});