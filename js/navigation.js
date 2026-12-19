/* =========================================
   USTAZ ALEMI
   NAVIGATION MANAGEMENT SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    function initializeNavigation() {

        const navigation = document.querySelector(
            ".main-navigation"
        );

        if (!navigation) return;

        const menuToggle = document.querySelector(
            ".menu-toggle, #menu-toggle"
        );

        const groups = Array.from(
            navigation.querySelectorAll("details.nav-group")
        );

        const links = Array.from(
            navigation.querySelectorAll("a[href]")
        );

        const mobile = window.matchMedia(
            "(max-width: 767px)"
        );


        /* 01. CLOSE DROPDOWN MENUS */

        function closeDropdowns(except = null) {

            groups.forEach(function (group) {

                if (group !== except) {

                    group.open = false;

                }

            });

        }


        /* 02. OPEN ONE DROPDOWN AT A TIME */

        groups.forEach(function (group) {

            group.addEventListener("toggle", function () {

                if (group.open) {

                    closeDropdowns(group);

                }

            });

        });


        /* 03. MOBILE MENU ICONS */

        const menuIcon = `
            <svg width="24" height="24"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 aria-hidden="true">

                <path d="M4 6H20"/>
                <path d="M4 12H20"/>
                <path d="M4 18H20"/>

            </svg>
        `;

        const closeIcon = `
            <svg width="24" height="24"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 aria-hidden="true">

                <path d="M6 6L18 18"/>
                <path d="M18 6L6 18"/>

            </svg>
        `;


        /* 04. MOBILE MENU STATE */

        let mobileMenuOpen = false;

        function setMobileMenu(open) {

            if (!menuToggle) return;

            mobileMenuOpen = Boolean(open);

            navigation.classList.toggle(
                "is-open",
                mobileMenuOpen
            );

            navigation.classList.toggle(
                "is-collapsed",
                mobile.matches && !mobileMenuOpen
            );

            menuToggle.setAttribute(
                "aria-expanded",
                String(mobileMenuOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                mobileMenuOpen
                    ? "Мәзірді жабу"
                    : "Мәзірді ашу"
            );

            menuToggle.innerHTML = mobileMenuOpen
                ? closeIcon
                : menuIcon;

            if (!mobileMenuOpen) {

                closeDropdowns();

            }

        }


        /* 05. MOBILE MENU BUTTON */

        if (menuToggle) {

            if (!navigation.id) {

                navigation.id = "main-navigation";

            }

            menuToggle.setAttribute(
                "aria-controls",
                navigation.id
            );

            menuToggle.addEventListener(
                "click",
                function () {

                    setMobileMenu(!mobileMenuOpen);

                }
            );

        }


        /* 06. SCREEN SIZE CHANGES */

        function synchronizeLayout() {

            if (!menuToggle) return;

            menuToggle.hidden = !mobile.matches;

            setMobileMenu(false);

        }

        synchronizeLayout();

        if (mobile.addEventListener) {

            mobile.addEventListener(
                "change",
                synchronizeLayout
            );

        } else if (mobile.addListener) {

            mobile.addListener(
                synchronizeLayout
            );

        }


        /* 07. OUTSIDE CLICK */

        document.addEventListener(
            "click",
            function (event) {

                const target = event.target;

                if (!(target instanceof Element)) return;

                groups.forEach(function (group) {

                    if (!group.contains(target)) {

                        group.open = false;

                    }

                });

                if (
                    mobile.matches &&
                    mobileMenuOpen &&
                    !navigation.contains(target) &&
                    menuToggle &&
                    !menuToggle.contains(target)
                ) {

                    setMobileMenu(false);

                }

            }
        );


        /* 08. ESCAPE KEY SUPPORT */

        document.addEventListener(
            "keydown",
            function (event) {

                if (event.key !== "Escape") return;

                const openGroup = groups.find(
                    function (group) {

                        return group.open;

                    }
                );

                if (openGroup) {

                    const summary = openGroup.querySelector(
                        "summary"
                    );

                    closeDropdowns();

                    if (summary) {

                        summary.focus();

                    }

                    return;

                }

                if (mobileMenuOpen && menuToggle) {

                    setMobileMenu(false);

                    menuToggle.focus();

                }

            }
        );


        /* 09. LOCAL SECTION LINKS */

        function getLocalTarget(link) {

            try {

                const url = new URL(
                    link.href,
                    window.location.href
                );

                if (
                    url.origin !== window.location.origin ||
                    url.pathname !== window.location.pathname ||
                    url.search !== window.location.search ||
                    !url.hash
                ) {

                    return null;

                }

                return document.getElementById(
                    decodeURIComponent(
                        url.hash.substring(1)
                    )
                );

            } catch (error) {

                return null;

            }

        }


        /* 10. ACTIVE NAVIGATION LINK */

        function setActiveSection(id) {

            links.forEach(function (link) {

                const target = getLocalTarget(link);

                if (!target) return;

                const active = target.id === id;

                link.classList.toggle(
                    "is-active",
                    active
                );

                if (active) {

                    link.setAttribute(
                        "aria-current",
                        "location"
                    );

                } else {

                    link.removeAttribute(
                        "aria-current"
                    );

                }

            });

            groups.forEach(function (group) {

                const active = Boolean(
                    group.querySelector("a.is-active")
                );

                group.classList.toggle(
                    "is-active",
                    active
                );

            });

        }


        /* 11. NAVIGATION LINK CLICKS */

        links.forEach(function (link) {

            link.addEventListener(
                "click",
                function () {

                    const target = getLocalTarget(link);

                    if (target) {

                        setActiveSection(target.id);

                    }

                    closeDropdowns();

                    if (mobile.matches) {

                        setMobileMenu(false);

                    }

                }
            );

        });


        /* 12. HASH CHANGE */

        function updateFromHash() {

            try {

                const id = decodeURIComponent(
                    window.location.hash.substring(1)
                );

                if (id) {

                    setActiveSection(id);

                } else {

                    setActiveSection("home");

                }

            } catch (error) {

                console.warn(
                    "Navigation hash unavailable."
                );

            }

        }

        window.addEventListener(
            "hashchange",
            updateFromHash
        );

        updateFromHash();


        /* 13. SCROLL SECTION TRACKING */

        const sections = Array.from(
            new Set(
                links.map(getLocalTarget).filter(Boolean)
            )
        ).sort(function (a, b) {

            return a.compareDocumentPosition(b) &
                Node.DOCUMENT_POSITION_FOLLOWING
                    ? -1
                    : 1;

        });

        let framePending = false;

        function updateActiveSection() {

            framePending = false;

            if (!sections.length) return;

            const header = document.querySelector(
                ".site-header"
            );

            let offset = 100;

            if (header) {

                const position = getComputedStyle(
                    header
                ).position;

                if (
                    position === "fixed" ||
                    position === "sticky"
                ) {

                    offset = header.offsetHeight + 24;

                }

            }

            let active = null;

            sections.forEach(function (section) {

                if (
                    section.getBoundingClientRect().top
                    <= offset
                ) {

                    active = section;

                }

            });

            if (active) {

                setActiveSection(active.id);

            }

        }

        window.addEventListener(
            "scroll",
            function () {

                if (framePending) return;

                framePending = true;

                window.requestAnimationFrame(
                    updateActiveSection
                );

            },
            { passive: true }
        );


        /* 14. PUBLIC NAVIGATION API */

        window.UstazNavigation = Object.freeze({

            closeDropdowns: closeDropdowns,

            closeMenu: function () {

                setMobileMenu(false);

            },

            setActive: setActiveSection

        });


        console.info(
            "USTAZ ALEMI: Navigation system ready."
        );

    }


    /* 15. INITIALIZATION */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeNavigation,
            { once: true }
        );

    } else {

        initializeNavigation();

    }

})();


/* END OF NAVIGATION MANAGEMENT SYSTEM */