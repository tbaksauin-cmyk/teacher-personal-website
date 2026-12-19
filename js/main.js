/* =========================================
   USTAZ ALEMI
   MAIN APPLICATION SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    const VERSION = "1.0.0";

    const root = document.documentElement;

    const errors = [];

    let initialized = false;


    /* 01. APPLICATION MODULES */

    const MODULES = {

        theme: "UstazTheme",

        navigation: "UstazNavigation",

        search: "UstazSearch",

        filters: "UstazFilters",

        materials: "UstazMaterials",

        animations: "UstazAnimations"

    };


    /* 02. DETECT CURRENT PAGE */

    function getPage() {

        if (
            document.body.classList.contains(
                "subject-biology"
            )
        ) {

            return "biology";

        }

        if (
            document.body.classList.contains(
                "subject-chemistry"
            )
        ) {

            return "chemistry";

        }

        return "home";

    }


    /* 03. CHECK MODULE STATUS */

    function getModuleStatus() {

        const status = {};

        Object.keys(MODULES).forEach(

            function (name) {

                status[name] = Boolean(
                    window[MODULES[name]]
                );

            }

        );

        return status;

    }


    /* 04. REGISTER APPLICATION ERRORS */

    function registerError(type, message) {

        errors.push({

            type: type,

            message: String(message || ""),

            time: new Date().toISOString()

        });

        if (errors.length > 100) {

            errors.shift();

        }

    }


    /* 05. JAVASCRIPT ERROR MONITORING */

    window.addEventListener(

        "error",

        function (event) {

            if (event.message) {

                registerError(

                    "javascript",

                    event.message

                );

            } else if (event.target) {

                const source =

                    event.target.src ||

                    event.target.href ||

                    "";

                if (source) {

                    registerError(

                        "resource",

                        source

                    );

                }

            }

        },

        true

    );


    /* 06. PROMISE ERROR MONITORING */

    window.addEventListener(

        "unhandledrejection",

        function (event) {

            registerError(

                "promise",

                event.reason?.message ||

                event.reason ||

                "Unknown promise error"

            );

        }

    );


    /* 07. CHECK LOCAL LINKS */

    function checkLocalLinks() {

        const broken = [];

        const links = document.querySelectorAll(

            'a[href^="#"]'

        );

        links.forEach(function (link) {

            const href = link.getAttribute("href");

            if (!href || href === "#") return;

            try {

                const id = decodeURIComponent(

                    href.substring(1)

                );

                if (!document.getElementById(id)) {

                    broken.push({

                        text: link.textContent.trim(),

                        href: href

                    });

                }

            } catch (error) {

                broken.push({

                    text: link.textContent.trim(),

                    href: href

                });

            }

        });

        return broken;

    }


    /* 08. UPDATE COPYRIGHT YEAR */

    function updateCopyrightYear() {

        const year = new Date().getFullYear();

        document.querySelectorAll(

            "[data-current-year], #current-year"

        ).forEach(function (element) {

            element.textContent = year;

        });

    }


    /* 09. APPLICATION STATUS */

    function getStatus() {

        const modules = getModuleStatus();

        const loaded = Object.values(modules)

            .filter(Boolean).length;

        return {

            application: "USTAZ ALEMI",

            version: VERSION,

            page: getPage(),

            initialized: initialized,

            theme: root.dataset.theme || "light",

            modules: modules,

            loadedModules: loaded,

            totalModules: Object.keys(MODULES).length,

            materials: window.UstazMaterials

                ? window.UstazMaterials.count()

                : 0,

            searchItems: window.UstazSearch

                ? window.UstazSearch.count()

                : 0,

            errors: errors.length,

            online: navigator.onLine

        };

    }


    /* 10. APPLICATION DIAGNOSTICS */

    function runDiagnostics() {

        const status = getStatus();

        const brokenLinks = checkLocalLinks();

        console.group(

            "USTAZ ALEMI - DIAGNOSTICS"

        );

        console.log(

            "Version:",

            VERSION

        );

        console.log(

            "Current page:",

            status.page

        );

        console.table(status.modules);

        console.log(

            "Loaded modules:",

            status.loadedModules +

            "/" +

            status.totalModules

        );

        console.log(

            "Theme:",

            status.theme

        );

        console.log(

            "Materials:",

            status.materials

        );

        console.log(

            "Search items:",

            status.searchItems

        );

        if (brokenLinks.length) {

            console.warn(

                "Broken local links:",

                brokenLinks

            );

        } else {

            console.info(

                "Local anchor links: OK"

            );

        }

        if (errors.length) {

            console.table(errors);

        } else {

            console.info(

                "Recorded errors: 0"

            );

        }

        console.groupEnd();

        return {

            ...status,

            brokenLinks: brokenLinks,

            errorLog: errors.slice()

        };

    }


    /* 11. REFRESH APPLICATION */

    function refresh() {

        if (window.UstazMaterials) {

            window.UstazMaterials.render();

        }

        if (window.UstazFilters) {

            window.UstazFilters.apply();

        }

        if (window.UstazAnimations) {

            window.UstazAnimations.refresh();

        }

        return getStatus();

    }


    /* 12. CONNECTION STATUS */

    function updateConnectionStatus() {

        root.dataset.connection =

            navigator.onLine

                ? "online"

                : "offline";

    }

    window.addEventListener(

        "online",

        updateConnectionStatus

    );

    window.addEventListener(

        "offline",

        updateConnectionStatus

    );


    /* 13. INITIALIZE APPLICATION */

    function initializeApplication() {

        if (initialized) return;

        initialized = true;

        root.classList.add("js-ready");

        root.dataset.appVersion = VERSION;

        root.dataset.page = getPage();

        updateCopyrightYear();

        updateConnectionStatus();

        const status = getStatus();

        document.dispatchEvent(

            new CustomEvent(

                "ustaz:ready",

                {

                    detail: status

                }

            )

        );

        console.info(

            "USTAZ ALEMI: Application ready.",

            VERSION

        );

        console.info(

            "Modules available:",

            status.loadedModules +

            "/" +

            status.totalModules

        );

    }


    /* 14. PUBLIC APPLICATION API */

    window.UstazApp = Object.freeze({

        version: VERSION,

        page: getPage,

        status: getStatus,

        diagnostics: runDiagnostics,

        refresh: refresh,

        checkLinks: checkLocalLinks,

        getErrors: function () {

            return errors.slice();

        }

    });


    /* 15. START APPLICATION */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeApplication,

            { once: true }

        );

    } else {

        initializeApplication();

    }

})();


/* END OF MAIN APPLICATION SYSTEM */