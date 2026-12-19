/* =========================================
   USTAZ ALEMI
   THEME MANAGEMENT SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    const STORAGE_KEY = "ustaz-alemi-theme";

    const root = document.documentElement;

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let transitionTimer = null;


    /* 01. STORAGE */

    function getSavedTheme() {

        try {

            const value = localStorage.getItem(
                STORAGE_KEY
            );

            if (value === "light" || value === "dark") {
                return value;
            }

        } catch (error) {

            console.warn(
                "Theme storage unavailable.",
                error
            );

        }

        return null;

    }


    function saveTheme(theme) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                theme
            );

        } catch (error) {

            console.warn(
                "Theme could not be saved.",
                error
            );

        }

    }


    /* 02. SYSTEM THEME */

    function getSystemTheme() {

        return systemTheme.matches
            ? "dark"
            : "light";

    }


    function getCurrentTheme() {

        return root.dataset.theme === "dark"
            ? "dark"
            : "light";

    }


    /* 03. THEME ICONS */

    const moonIcon = `
        <svg width="24" height="24"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="2"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <path d="M20.9 13.35A9 9 0 1 1
                     10.65 3.1
                     7 7 0 0 0 20.9 13.35Z"/>

        </svg>
    `;


    const sunIcon = `
        <svg width="24" height="24"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="2"
             stroke-linecap="round"
             aria-hidden="true">

            <circle cx="12" cy="12" r="4"/>

            <path d="M12 2V4"/>
            <path d="M12 20V22"/>
            <path d="M2 12H4"/>
            <path d="M20 12H22"/>
            <path d="M4.93 4.93L6.34 6.34"/>
            <path d="M17.66 17.66L19.07 19.07"/>
            <path d="M4.93 19.07L6.34 17.66"/>
            <path d="M17.66 6.34L19.07 4.93"/>

        </svg>
    `;


    /* 04. UPDATE BUTTON */

    function updateThemeButton(theme) {

        const button = document.getElementById(
            "theme-toggle"
        );

        if (!button) {
            return;
        }

        const isDark = theme === "dark";

        const label = isDark
            ? "Жарық режимге ауыстыру"
            : "Қараңғы режимге ауыстыру";

        button.innerHTML = isDark
            ? sunIcon
            : moonIcon;

        button.setAttribute(
            "aria-pressed",
            String(isDark)
        );

        button.setAttribute(
            "aria-label",
            label
        );

        button.setAttribute(
            "title",
            label
        );

        button.hidden = false;

    }


    /* 05. BROWSER THEME COLOR */

    function updateBrowserColor(theme) {

        const meta = document.querySelector(
            'meta[name="theme-color"]'
        );

        if (meta) {

            meta.setAttribute(
                "content",
                theme === "dark"
                    ? "#121212"
                    : "#1C1917"
            );

        }

    }


    /* 06. APPLY THEME */

    function applyTheme(
        theme,
        persist = false,
        animate = false
    ) {

        if (theme !== "light" && theme !== "dark") {
            return;
        }

        window.clearTimeout(transitionTimer);

        root.classList.remove(
            "theme-changing"
        );

        if (animate && !reducedMotion.matches) {

            root.classList.add(
                "theme-changing"
            );

        }

        root.dataset.theme = theme;

        updateThemeButton(theme);

        updateBrowserColor(theme);

        if (persist) {
            saveTheme(theme);
        }

        if (animate && !reducedMotion.matches) {

            transitionTimer = window.setTimeout(
                function () {

                    root.classList.remove(
                        "theme-changing"
                    );

                },
                300
            );

        }

        document.dispatchEvent(

            new CustomEvent(
                "ustaz:themechange",
                {
                    detail: {
                        theme: theme
                    }
                }
            )

        );

    }


    /* 07. TOGGLE THEME */

    function toggleTheme() {

        const nextTheme =
            getCurrentTheme() === "dark"
                ? "light"
                : "dark";

        applyTheme(
            nextTheme,
            true,
            true
        );

    }


    /* 08. SYSTEM THEME CHANGES */

    function handleSystemChange() {

        if (!getSavedTheme()) {

            applyTheme(
                getSystemTheme(),
                false,
                true
            );

        }

    }


    /* 09. INITIALIZATION */

    function initializeTheme() {

        const initialTheme =
            getSavedTheme() || getSystemTheme();

        applyTheme(
            initialTheme,
            false,
            false
        );

        const button = document.getElementById(
            "theme-toggle"
        );

        if (button) {

            button.addEventListener(
                "click",
                toggleTheme
            );

        }

        if (systemTheme.addEventListener) {

            systemTheme.addEventListener(
                "change",
                handleSystemChange
            );

        } else if (systemTheme.addListener) {

            systemTheme.addListener(
                handleSystemChange
            );

        }

        console.info(
            "USTAZ ALEMI: Theme system ready."
        );

    }


    /* 10. CROSS-TAB SYNCHRONIZATION */

    window.addEventListener(
        "storage",
        function (event) {

            if (event.key !== STORAGE_KEY) {
                return;
            }

            const theme =
                getSavedTheme() || getSystemTheme();

            applyTheme(
                theme,
                false,
                true
            );

        }
    );


    /* 11. PUBLIC THEME API */

    window.UstazTheme = Object.freeze({

        get: getCurrentTheme,

        set: function (theme) {

            applyTheme(
                theme,
                true,
                true
            );

        },

        toggle: toggleTheme,

        reset: function () {

            try {

                localStorage.removeItem(
                    STORAGE_KEY
                );

            } catch (error) {

                console.warn(error);

            }

            applyTheme(
                getSystemTheme(),
                false,
                true
            );

        }

    });


    /* 12. START THEME SYSTEM */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeTheme,
            { once: true }
        );

    } else {

        initializeTheme();

    }

})();


/* END OF THEME MANAGEMENT SYSTEM */