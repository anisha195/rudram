document.addEventListener("DOMContentLoaded", function () {

    // Product tabs: open the matching category when the URL has a hash
    const productTabs = document.querySelectorAll(".product-nav [data-bs-toggle='list']");
    function activateProductTabFromHash() {
        const tab = Array.from(productTabs).find(function (link) {
            return link.hash === window.location.hash;
        });
        if (tab) bootstrap.Tab.getOrCreateInstance(tab).show();
    }
    if (productTabs.length) {
        activateProductTabFromHash();
        window.addEventListener("hashchange", activateProductTabFromHash);
    }

    // Awards carousel
    const awardsViewport = document.getElementById("awardsViewport");
    const awardsTrack = document.getElementById("awardsTrack");
    const awardsNext = document.getElementById("awardsNext");
    const awardsPrev = document.getElementById("awardsPrev");
    if (awardsViewport && awardsTrack) {
        const cards = awardsTrack.children;
        let index = 0;
        let timer;

        function perView() {
            return window.innerWidth < 576 ? 1 : window.innerWidth < 992 ? 2 : 3;
        }
        function step() {
            const gap = parseFloat(getComputedStyle(awardsTrack).columnGap) || 0;
            return cards[0].offsetWidth + gap;
        }
        function maxIndex() {
            return cards.length - perView();
        }
        function go(i) {
            if (i > maxIndex()) i = 0;
            if (i < 0) i = maxIndex();
            index = i;
            awardsTrack.style.transform = "translateX(" + (-index * step()) + "px)";
        }
        function start() {
            timer = setInterval(function () { go(index + 1); }, 2000);
        }
        function stop() {
            clearInterval(timer);
        }

        if (awardsNext) awardsNext.addEventListener("click", function () { stop(); go(index + 1); start(); });
        if (awardsPrev) awardsPrev.addEventListener("click", function () { stop(); go(index - 1); start(); });

        awardsViewport.addEventListener("mouseenter", stop);
        awardsViewport.addEventListener("mouseleave", start);
        window.addEventListener("resize", function () { go(index); });

        go(0);
        start();
    }

    // Hero location and weather
    const locationEl = document.getElementById("heroLocation");
    const weatherEl = document.getElementById("heroWeather");
    if (locationEl && weatherEl) {
        const fallback = { name: "Coimbatore", lat: 11.0168, lon: 76.9558 };
        const weatherText = {
            0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy",
            45: "Fog", 48: "Fog",
            51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
            61: "Light rain", 63: "Rain", 65: "Heavy rain",
            80: "Showers", 81: "Showers", 82: "Heavy showers",
            95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm"
        };

        function getDistrictName(lat, lon) {
            const url = "https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat=" + lat + "&lon=" + lon;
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
                .catch(function () {
                    weatherEl.textContent = "Weather unavailable";
                });
        }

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
                .then(function (name) { locationEl.textContent = name; })
                .catch(function () { locationEl.textContent = "Your location"; });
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
    }

    // Counters: count up when they scroll into view
    const counters = document.querySelectorAll(".count");
    if (counters.length) {
        const counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                const el = entry.target;
                const target = Number(el.dataset.target);
                const duration = 2000;
                const start = performance.now();

                function update(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.floor(eased * target);
                    if (progress < 1) {
                        requestAnimationFrame(update);
                    } else {
                        el.textContent = target;
                    }
                }

                requestAnimationFrame(update);
                counterObserver.unobserve(el);
            });
        }, { threshold: 0.5 });

        counters.forEach(function (counter) { counterObserver.observe(counter); });
    }

    // Scroll-in animation for sections and cards
    const revealTargets = [
        ".hero-panel", ".about-images",
        ".about-label, .about-heading, .about-text, .product-list",
        ".sell-heading", ".sell-card", ".why-head", ".why-item", ".stat-card",
        ".supply", ".differ", ".faq-section", ".about-intro", ".goals-section",
        ".enquiry-section", ".truck-stack", ".brands-section", ".brand-card"
    ];
    const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    revealTargets.forEach(function (selector) {
        document.querySelectorAll(selector).forEach(function (el, i) {
            el.classList.add("reveal", "reveal-left");
            el.style.transitionDelay = Math.min(i, 6) * 0.1 + "s";
            revealObserver.observe(el);
        });
    });

    // Testimonials carousel
    const testiViewport = document.getElementById("testiViewport");
    const testiTrack = document.getElementById("testiTrack");
    if (testiViewport && testiTrack) {
        const cards = testiTrack.children;
        let index = 0;
        let timer;

        function perView() {
            return window.innerWidth < 576 ? 1 : window.innerWidth < 992 ? 2 : 3;
        }
        function step() {
            const gap = parseFloat(getComputedStyle(testiTrack).columnGap) || 0;
            return cards[0].offsetWidth + gap;
        }
        function maxIndex() {
            return cards.length - perView();
        }
        function go(i) {
            if (i > maxIndex()) i = 0;
            if (i < 0) i = maxIndex();
            index = i;
            testiTrack.style.transform = "translateX(" + (-index * step()) + "px)";
        }
        function start() {
            timer = setInterval(function () { go(index + 1); }, 2000);
        }
        function stop() {
            clearInterval(timer);
        }

        const next = document.getElementById("testiNext");
        const previous = document.getElementById("testiPrev");
        if (next) next.addEventListener("click", function () { stop(); go(index + 1); start(); });
        if (previous) previous.addEventListener("click", function () { stop(); go(index - 1); start(); });

        testiViewport.addEventListener("mouseenter", stop);
        testiViewport.addEventListener("mouseleave", start);
        window.addEventListener("resize", function () { go(index); });

        go(0);
        start();
    }

    // Rods: play when the join point scrolls into view
    const introStage = document.getElementById("introStage");
    if (introStage) {
        const rodObserver = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                introStage.classList.add("is-playing");
                rodObserver.disconnect();
            }
        }, { rootMargin: "0px 0px -35% 0px", threshold: 0 });

        rodObserver.observe(introStage);
    }

    // Map parallax
    const mapStage = document.querySelector(".map-stage");
    const ringLayers = document.querySelectorAll(".ring-wrap");
    if (mapStage && ringLayers.length) {
        function updateParallax() {
            const rect = mapStage.getBoundingClientRect();
            const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
            ringLayers.forEach(function (layer) {
                const speed = parseFloat(layer.dataset.speed);
                layer.style.transform = "translateY(" + offset * speed + "px)";
            });
        }
        window.addEventListener("scroll", function () {
            requestAnimationFrame(updateParallax);
        }, { passive: true });
        updateParallax();
    }

    // Enquiry form: sends to send-enquiry.php and shows the reply
    const enquiryForm = document.getElementById("enquiryForm");
    if (enquiryForm) {
        const status = document.getElementById("formStatus");
        const button = enquiryForm.querySelector("button[type='submit']");

        enquiryForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            button.disabled = true;
            if (status) status.textContent = "Sending...";

            try {
                const res = await fetch(enquiryForm.action, { method: "POST", body: new FormData(enquiryForm) });
                const data = await res.json();
                if (status) status.textContent = data.message;
                if (data.ok) enquiryForm.reset();
            } catch (err) {
                if (status) status.textContent = "Network error. Please try again.";
            } finally {
                button.disabled = false;
            }
        });
    }

    // Rudram assistant: opens over the home banner (only on pages that have it)
    const aiLaunch = document.getElementById("aiLaunch");
    const aiPanel = document.getElementById("aiPanel");
    const aiClose = document.getElementById("aiClose");
    const aiSpeak = document.getElementById("aiSpeak");
    const aiMessages = document.getElementById("aiMessages");
    const aiForm = document.getElementById("aiForm");
    const aiInput = document.getElementById("aiInput");
    const aiMic = document.getElementById("aiMic");
    const hero = document.querySelector(".hero-section");

    if (aiLaunch && aiPanel && aiForm && aiInput && aiMessages) {
        const CONTACT_FALLBACK = "Please contact Rudhram Steels on +91 79471 12485 for this. Our team will be happy to help.";
        let greeted = false;
        let speakOn = false;

        function placeFrom() {
            const r = aiLaunch.getBoundingClientRect();
            const h = hero.getBoundingClientRect();
            const cx = h.left + h.width / 2;
            const cy = h.top + h.height / 2;
            aiPanel.style.setProperty("--from-x", (r.left + r.width / 2 - cx) + "px");
            aiPanel.style.setProperty("--from-y", (r.top + r.height / 2 - cy) + "px");
        }

        function openPanel() {
            placeFrom();
            aiPanel.classList.add("is-open");
            aiPanel.setAttribute("aria-hidden", "false");
            if (hero) hero.classList.add("is-chatting");
            if (!greeted) {
                addMessage("Hi! Ask me about Rudhram Steels products, delivery areas or how to enquire.", "bot");
                greeted = true;
            }
            aiInput.focus();
        }

        function closePanel() {
            placeFrom();
            aiPanel.classList.remove("is-open");
            aiPanel.setAttribute("aria-hidden", "true");
            if (hero) hero.classList.remove("is-chatting");
            if ("speechSynthesis" in window) speechSynthesis.cancel();
        }

        aiLaunch.addEventListener("click", function (e) {
            // On the home page, open in place instead of reloading
            if (aiPanel) e.preventDefault();
            openPanel();
        });
        if (aiClose) aiClose.addEventListener("click", closePanel);
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") closePanel();
        });

        // Open straight away when another page links here with ?chat=open
        if (location.search.indexOf("chat=open") !== -1) openPanel();

        function addMessage(text, who) {
            const bubble = document.createElement("div");
            bubble.className = "ai-bubble " + (who === "user" ? "ai-user" : "ai-bot");
            bubble.textContent = text;
            aiMessages.appendChild(bubble);
            aiMessages.scrollTop = aiMessages.scrollHeight;
        }

        function speak(text) {
            if (!speakOn || !("speechSynthesis" in window)) return;
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = "en-IN";
            speechSynthesis.speak(u);
        }

        if (aiSpeak) {
            aiSpeak.addEventListener("click", function () {
                speakOn = !speakOn;
                aiSpeak.querySelector("i").className = speakOn ? "bi bi-volume-up-fill" : "bi bi-volume-mute-fill";
                if (!speakOn && "speechSynthesis" in window) speechSynthesis.cancel();
            });
        }

        async function ask(question) {
            addMessage(question, "user");

            const typing = document.createElement("div");
            typing.className = "ai-bubble ai-bot";
            typing.textContent = "...";
            aiMessages.appendChild(typing);

            let reply = CONTACT_FALLBACK;
            try {
                const res = await fetch("chat.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ message: question })
                });
                const data = await res.json();
                if (data.reply) reply = data.reply;
            } catch (err) {
                // Backend not reachable: keep the contact message
            }

            typing.remove();
            addMessage(reply, "bot");
            speak(reply);
        }

        aiForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const question = aiInput.value.trim();
            if (!question) return;
            aiInput.value = "";
            ask(question);
        });

        // Voice input (Chrome and Edge)
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec || !aiMic) {
            if (aiMic) aiMic.hidden = true;
        } else {
            const rec = new SpeechRec();
            rec.lang = "en-IN";
            rec.interimResults = false;

            rec.onresult = function (e) {
                aiInput.value = e.results[0][0].transcript;
                aiForm.requestSubmit();
            };
            rec.onend = function () { aiMic.classList.remove("is-listening"); };
            rec.onerror = function () { aiMic.classList.remove("is-listening"); };

            aiMic.addEventListener("click", function () {
                aiMic.classList.add("is-listening");
                try { rec.start(); } catch (err) { aiMic.classList.remove("is-listening"); }
            });
        }
    }

});