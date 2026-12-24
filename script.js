
document.addEventListener("DOMContentLoaded", function () {
        function activateProductTabFromHash() {
            const tab = Array.from(document.querySelectorAll(".product-nav [data-bs-toggle='list']"))
                .find(function (link) {
                    return link.hash === window.location.hash;
                });

            if (tab) {
                bootstrap.Tab.getOrCreateInstance(tab).show();
            }
        }

        activateProductTabFromHash();
        window.addEventListener("hashchange", activateProductTabFromHash);
    });
    
   
    document.addEventListener("DOMContentLoaded", function () {
        const viewport = document.getElementById("awardsViewport");
        const track = document.getElementById("awardsTrack");
        const cards = track.children;
        let index = 0;
        let timer;

        function perView() {
            return window.innerWidth < 576 ? 1 : window.innerWidth < 992 ? 2 : 3;
        }

        function step() {
            const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
            return cards[0].offsetWidth + gap;
        }

        function maxIndex() {
            return cards.length - perView();
        }

        function go(i) {
            if (i > maxIndex()) i = 0;
            if (i < 0) i = maxIndex();
            index = i;
            track.style.transform = "translateX(" + (-index * step()) + "px)";
        }

        function start() {
            timer = setInterval(function () { go(index + 1); }, 4000);
        }

        function stop() {
            clearInterval(timer);
        }

        document.getElementById("awardsNext").addEventListener("click", function () {
            stop(); go(index + 1); start();
        });

        document.getElementById("awardsPrev").addEventListener("click", function () {
            stop(); go(index - 1); start();
        });

        viewport.addEventListener("mouseenter", stop);
        viewport.addEventListener("mouseleave", start);

        window.addEventListener("resize", function () { go(index); });

        go(0);
        start();
    });

    document.addEventListener("DOMContentLoaded", function () {
        const locationEl = document.getElementById("heroLocation");
        const weatherEl = document.getElementById("heroWeather");
        const fallback = { name: "Coimbatore", lat: 11.0168, lon: 76.9558 };

        const weatherText = {
            0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy",
            45: "Fog", 48: "Fog",
            51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
            61: "Light rain", 63: "Rain", 65: "Heavy rain",
            80: "Showers", 81: "Showers", 82: "Heavy showers",
            95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm"
        };

        // Turn coordinates into a district name (OpenStreetMap)
        function getDistrictName(lat, lon) {
            const url = "https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat=" +
                        lat + "&lon=" + lon;
            return fetch(url)
                .then(function (r) { return r.json(); })
                .then(function (d) {
                    const a = d.address || {};
                    return a.state_district || a.county || a.city || a.town || a.village || "Your area";
                });
        }

        function showWeather(lat, lon) {
            const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
                        "&longitude=" + lon + "&current=temperature_2m,weather_code";
            fetch(url)
                .then(function (r) { return r.json(); })
                .then(function (data) {
                    const temp = Math.round(data.current.temperature_2m);
                    const label = weatherText[data.current.weather_code] || "";
                    weatherEl.textContent = temp + "°C · " + label;
                })
                .catch(function (err) {
                    console.error("Weather failed:", err);
                    weatherEl.textContent = "Weather unavailable";
                });
        }

        // Fallback: IP-based (approximate, used only if GPS is denied)
        function useIpLocation() {
            fetch("https://ipwho.is/")
                .then(function (r) { return r.json(); })
                .then(function (d) {
                    if (!d.success) throw new Error("IP lookup failed");
                    locationEl.textContent = d.city + " (approx.)";
                    showWeather(d.latitude, d.longitude);
                })
                .catch(function () {
                    locationEl.textContent = fallback.name;
                    showWeather(fallback.lat, fallback.lon);
                });
        }

        function onPosition(pos) {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            getDistrictName(lat, lon)
                .then(function (name) {
                    locationEl.textContent = name;
                })
                .catch(function () {
                    locationEl.textContent = "Your location";
                });
            showWeather(lat, lon);
        }

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(onPosition, useIpLocation, {
                enableHighAccuracy: false,
                timeout: 8000,
                maximumAge: 600000
            });
        } else {
            useIpLocation();
        }
    });

    document.addEventListener("DOMContentLoaded", function () {
        const counters = document.querySelectorAll(".count");

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                const el = entry.target;
                const target = Number(el.dataset.target);
                const duration = 2000; // milliseconds
                const start = performance.now();

                function update(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3); // slows down near the end
                    el.textContent = Math.floor(eased * target);

                    if (progress < 1) {
                        requestAnimationFrame(update);
                    } else {
                        el.textContent = target;
                    }
                }

                requestAnimationFrame(update);
                observer.unobserve(el); // count only once
            });
        }, { threshold: 0.5 });

        counters.forEach(function (counter) {
            observer.observe(counter);
        });
    });

    document.addEventListener("DOMContentLoaded", function () {
        // Every element slides in from the left
        const targets = [
            ".hero-panel",
            ".about-images",
            ".about-label, .about-heading, .about-text, .product-list",
            ".sell-heading",
            ".sell-card",
            ".why-head",
            ".why-item",
            ".stat-card",
            ".supply",
            ".differ",
            ".faq-section",
            ".about-intro",
            ".goals-section",
            ".enquiry-section",
            ".truck-stack",
            ".brands-section",
            ".brand-card"
        ];

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        targets.forEach(function (selector) {
            document.querySelectorAll(selector).forEach(function (el, i) {
                el.classList.add("reveal", "reveal-left");
                el.style.transitionDelay = Math.min(i, 6) * 0.1 + "s";
                observer.observe(el);
            });
        });
    });

    document.addEventListener("DOMContentLoaded", function () {
        const rows = document.querySelectorAll(".testi-rows .testi-track");

        if (rows.length) {
            rows.forEach(function (track) {
                const cards = Array.from(track.children);
                const count = cards.length;
                const direction = track.dataset.direction;
                let index = 0;
                const clones = document.createDocumentFragment();

                cards.forEach(function (card) {
                    const clone = card.cloneNode(true);
                    clone.setAttribute("aria-hidden", "true");
                    if (direction === "left") {
                        track.appendChild(clone);
                    } else {
                        clones.appendChild(clone);
                    }
                });

                if (direction === "right") {
                    track.insertBefore(clones, track.firstChild);
                }

                function step() {
                    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
                    return track.children[0].offsetWidth + gap;
                }

                function baseOffset() {
                    return direction === "left" ? 0 : -count * step();
                }

                function updatePosition() {
                    track.style.transform = "translateX(" + (baseOffset() - index * step()) + "px)";
                }

                function advance() {
                    index += direction === "left" ? 1 : -1;

                    if (Math.abs(index) === count) {
                        track.style.transition = "none";
                        index = 0;
                        updatePosition();
                        track.offsetHeight;
                        track.style.transition = "";
                        return;
                    }

                    updatePosition();
                }

                updatePosition();
                window.setInterval(advance, 2000);
                window.addEventListener("resize", updatePosition);
            });
            return;
        }

        const viewport = document.getElementById("testiViewport");
        const track = document.getElementById("testiTrack");
        if (!viewport || !track) return;

        const cards = track.children;
        let index = 0;
        let timer;

        // Cards visible at once, matching the CSS breakpoints
        function perView() {
            return window.innerWidth < 576 ? 1 : window.innerWidth < 992 ? 2 : 3;
        }

        // Distance to move for one card (card width + gap)
        function step() {
            const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
            return cards[0].offsetWidth + gap;
        }

        function maxIndex() {
            return cards.length - perView();
        }

        function go(i) {
            if (i > maxIndex()) i = 0;
            if (i < 0) i = maxIndex();
            index = i;
            track.style.transform = "translateX(" + (-index * step()) + "px)";
        }

        function start() {
            timer = setInterval(function () { go(index + 1); }, 2000);
        }

        function stop() {
            clearInterval(timer);
        }

        const next = document.getElementById("testiNext");
        const previous = document.getElementById("testiPrev");

        if (next) {
            next.addEventListener("click", function () {
                stop();
                go(index + 1);
                start();
            });
        }

        if (previous) {
            previous.addEventListener("click", function () {
                stop();
                go(index - 1);
                start();
            });
        }

        // Pause while the visitor is reading
        viewport.addEventListener("mouseenter", stop);
        viewport.addEventListener("mouseleave", start);

        // Keep the position correct when the screen size changes
        window.addEventListener("resize", function () {
            go(index);
        });

        go(0);
        start();
    });

    document.addEventListener("DOMContentLoaded", function () {
        const stage = document.getElementById("introStage");

        // Start only when the rods are at least a third of the way up the screen
        const observer = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                stage.classList.add("is-playing");
                observer.disconnect();
            }
        }, { rootMargin: "0px 0px -35% 0px", threshold: 0 });

        observer.observe(stage);
    });
document.addEventListener("DOMContentLoaded", function () {
        const stage = document.querySelector(".map-stage");
        const layers = document.querySelectorAll(".ring-wrap");

        // Move each layer by a different amount, based on how far the map is from screen centre
        function updateParallax() {
            const rect = stage.getBoundingClientRect();
            const offset = rect.top + rect.height / 2 - window.innerHeight / 2;

            layers.forEach(function (layer) {
                const speed = parseFloat(layer.dataset.speed);
                layer.style.transform = "translateY(" + offset * speed + "px)";
            });
        }

        window.addEventListener("scroll", function () {
            requestAnimationFrame(updateParallax);
        }, { passive: true });

        updateParallax();
    });

