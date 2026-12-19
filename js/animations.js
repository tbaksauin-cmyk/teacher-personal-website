/* =========================================
   USTAZ ALEMI
   ANIMATION MANAGEMENT SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const animatedElements = new WeakSet();

    let observer = null;

    let backToTop = null;

    let framePending = false;


    /* 01. REVEAL ANIMATION */

    function revealElement(element) {

        if (!element) return;

        if (animatedElements.has(element)) return;

        animatedElements.add(element);

        element.classList.add("is-visible");

        if (
            reducedMotion.matches ||
            typeof element.animate !== "function"
        ) {

            return;

        }

        element.animate(

            [

                {
                    opacity: 0.65,
                    transform: "translateY(12px)"
                },

                {
                    opacity: 1,
                    transform: "translateY(0)"
                }

            ],

            {

                duration: 420,

                easing: "cubic-bezier(0.22, 1, 0.36, 1)",

                fill: "none"

            }

        );

    }


    /* 02. VIEWPORT OBSERVER */

    function createObserver() {

        if (
            reducedMotion.matches ||
            !("IntersectionObserver" in window)
        ) {

            return null;

        }

        return new IntersectionObserver(

            function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        revealElement(entry.target);

                        observer.unobserve(entry.target);

                    }

                });

            },

            {

                threshold: 0.08,

                rootMargin: "0px 0px -20px 0px"

            }

        );

    }


    /* 03. REGISTER ELEMENTS */

    function registerElements(scope = document) {

        const elements = scope.querySelectorAll(

            ".section-heading, " +

            ".resource-card, " +

            ".subject-card, " +

            ".grade-card, " +

            ".direction-card, " +

            ".project-card, " +

            ".portfolio-card, " +

            "[data-reveal]"

        );

        elements.forEach(function (element) {

            if (animatedElements.has(element)) return;

            if (observer) {

                observer.observe(element);

            } else {

                revealElement(element);

            }

        });

    }


    /* 04. BACK TO TOP BUTTON */

    function updateBackToTop() {

        framePending = false;

        if (!backToTop) return;

        const visible = window.scrollY > 400;

        backToTop.classList.toggle(

            "is-visible",

            visible

        );

        backToTop.hidden = !visible;

    }


    /* 05. SCROLL HANDLING */

    function handleScroll() {

        if (framePending) return;

        framePending = true;

        window.requestAnimationFrame(

            updateBackToTop

        );

    }


    /* 06. SCROLL TO TOP */

    function scrollToTop(event) {

        if (event) {

            event.preventDefault();

        }

        window.scrollTo({

            top: 0,

            behavior: reducedMotion.matches

                ? "instant"

                : "smooth"

        });

    }


    /* 07. INITIALIZE BACK TO TOP */

    function initializeBackToTop() {

        backToTop = document.querySelector(

            "#back-to-top, .back-to-top"

        );

        if (!backToTop) return;

        backToTop.addEventListener(

            "click",

            scrollToTop

        );

        window.addEventListener(

            "scroll",

            handleScroll,

            { passive: true }

        );

        updateBackToTop();

    }


    /* 08. QUARTER CARD ANIMATION */

    function initializeQuarterCards() {

        const cards = document.querySelectorAll(

            "details.quarter-card"

        );

        cards.forEach(function (card) {

            card.addEventListener(

                "toggle",

                function () {

                    if (
                        !card.open ||
                        reducedMotion.matches
                    ) {

                        return;

                    }

                    const content = card.querySelector(

                        ".quarter-content, .empty-state"

                    );

                    if (
                        !content ||
                        typeof content.animate !== "function"
                    ) {

                        return;

                    }

                    content.animate(

                        [

                            {
                                opacity: 0.5,
                                transform: "translateY(6px)"
                            },

                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }

                        ],

                        {

                            duration: 220,

                            easing: "ease-out"

                        }

                    );

                }

            );

        });

    }


    /* 09. IMAGE LOADING */

    function initializeImages() {

        const images = document.querySelectorAll(

            ".subject-image img, " +

            ".subject-hero-image img"

        );

        images.forEach(function (image) {

            function markLoaded() {

                image.classList.add("is-loaded");

            }

            if (image.complete && image.naturalWidth > 0) {

                markLoaded();

            } else {

                image.addEventListener(

                    "load",

                    markLoaded,

                    { once: true }

                );

            }

        });

    }


    /* 10. DYNAMIC MATERIAL SUPPORT */

    document.addEventListener(

        "ustaz:materialsready",

        function () {

            registerElements();

        }

    );


    document.addEventListener(

        "ustaz:filterchange",

        function () {

            window.requestAnimationFrame(function () {

                registerElements();

            });

        }

    );


    /* 11. REDUCED MOTION SUPPORT */

    function handleMotionChange() {

        if (observer) {

            observer.disconnect();

            observer = null;

        }

        document.documentElement.classList.toggle(

            "reduced-motion",

            reducedMotion.matches

        );

        if (reducedMotion.matches) {

            document.getAnimations().forEach(

                function (animation) {

                    const target = animation.effect?.target;

                    if (

                        target &&

                        animatedElements.has(target)

                    ) {

                        animation.cancel();

                    }

                }

            );

        } else {

            observer = createObserver();

        }

        registerElements();

    }


    /* 12. INITIALIZATION */

    function initializeAnimations() {

        observer = createObserver();

        document.documentElement.classList.toggle(

            "reduced-motion",

            reducedMotion.matches

        );

        registerElements();

        initializeBackToTop();

        initializeQuarterCards();

        initializeImages();

        if (reducedMotion.addEventListener) {

            reducedMotion.addEventListener(

                "change",

                handleMotionChange

            );

        } else if (reducedMotion.addListener) {

            reducedMotion.addListener(

                handleMotionChange

            );

        }

        console.info(

            "USTAZ ALEMI: Animation system ready."

        );

    }


    /* 13. PUBLIC ANIMATION API */

    window.UstazAnimations = Object.freeze({

        refresh: registerElements,

        scrollToTop: scrollToTop,

        reducedMotion: function () {

            return reducedMotion.matches;

        }

    });


    /* 14. START ANIMATION SYSTEM */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeAnimations,

            { once: true }

        );

    } else {

        initializeAnimations();

    }

})();


/* END OF ANIMATION MANAGEMENT SYSTEM */