/* =========================================
   USTAZ ALEMI
   MATERIAL FILTER SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    const DEFAULT_FILTERS = {

        subject: "all",
        grade: "all",
        quarter: "all",
        type: "all",
        query: ""

    };

    let filters = { ...DEFAULT_FILTERS };

    let materials = [];

    let filterForm = null;

    let controls = {};

    let resultCount = null;

    let emptyState = null;


    /* 01. TEXT NORMALIZATION */

    function normalize(value) {

        return String(value ?? "")
            .normalize("NFC")
            .toLocaleLowerCase("kk-KZ")
            .replace(/\s+/g, " ")
            .trim();

    }


    /* 02. NORMALIZE SUBJECT */

    function normalizeSubject(value) {

        const subject = normalize(value);

        const aliases = {

            "биология": "biology",
            "biology": "biology",

            "химия": "chemistry",
            "chemistry": "chemistry"

        };

        return aliases[subject] || subject;

    }


    /* 03. NORMALIZE MATERIAL TYPE */

    function normalizeType(value) {

        const type = normalize(value);

        const aliases = {

            "қмж": "lesson-plan",
            "kmj": "lesson-plan",

            "ктж": "calendar-plan",
            "ktj": "calendar-plan",

            "презентация": "presentation",
            "презентациялар": "presentation",

            "бжб": "bjb",
            "тжб": "tjb",

            "тест": "test",
            "тесттер": "test",

            "ойын": "game",
            "интерактивті ойын": "game",

            "зертханалық жұмыс": "laboratory",
            "химиялық тәжірибе": "laboratory",

            "бейнесабақ": "video",
            "бейнематериал": "video",

            "оқулық": "book",
            "кітап": "book",

            "ғылыми сурет": "image",

            "пайдалы сілтеме": "link"

        };

        return aliases[type] || type;

    }


    /* 04. NORMALIZE FILTER VALUE */

    function normalizeFilter(key, value) {

        const text = normalize(value);

        if (key === "query") {

            return text;

        }

        if (!text || text === "all") {

            return "all";

        }

        if (key === "subject") {

            return normalizeSubject(text);

        }

        if (key === "type") {

            return normalizeType(text);

        }

        if (key === "grade" || key === "quarter") {

            const match = text.match(/\d+/);

            return match ? match[0] : text;

        }

        return text;

    }


    /* 05. MATERIAL MATCHING */

    function matchesMaterial(material, criteria) {

        if (!material || typeof material !== "object") {

            return false;

        }

        const subject = normalizeSubject(
            material.subject
        );

        const grade = normalizeFilter(
            "grade",
            material.grade
        );

        const quarter = normalizeFilter(
            "quarter",
            material.quarter
        );

        const type = normalizeType(
            material.type
        );

        if (

            criteria.subject !== "all" &&
            subject !== criteria.subject

        ) {

            return false;

        }

        if (

            criteria.grade !== "all" &&
            grade !== criteria.grade

        ) {

            return false;

        }

        if (

            criteria.quarter !== "all" &&
            quarter !== criteria.quarter

        ) {

            return false;

        }

        if (

            criteria.type !== "all" &&
            type !== criteria.type

        ) {

            return false;

        }


        /* SEARCH BY TITLE AND KEYWORDS */

        if (criteria.query) {

            const text = normalize([

                material.title,
                material.description,
                material.subject,
                material.grade,
                material.quarter,
                material.type,
                material.keywords,
                material.tags

            ].join(" "));

            const words = criteria.query.split(" ");

            return words.every(function (word) {

                return text.includes(word);

            });

        }

        return true;

    }


    /* 06. FILTER MATERIAL COLLECTION */

    function filterMaterials(
        items = materials,
        criteria = filters
    ) {

        if (!Array.isArray(items)) {

            return [];

        }

        const normalized = {};

        Object.keys(DEFAULT_FILTERS).forEach(
            function (key) {

                normalized[key] = normalizeFilter(

                    key,

                    criteria[key] ??
                    DEFAULT_FILTERS[key]

                );

            }
        );

        return items.filter(function (material) {

            return matchesMaterial(
                material,
                normalized
            );

        });

    }


    /* 07. FILTER EXISTING HTML CARDS */

    function filterCards() {

        const cards = document.querySelectorAll(

            "[data-material-card], " +
            ".material-card[data-subject]"

        );

        let visible = 0;

        cards.forEach(function (card) {

            const material = {

                subject: card.dataset.subject,
                grade: card.dataset.grade,
                quarter: card.dataset.quarter,
                type: card.dataset.type,

                title:
                    card.dataset.title ||
                    card.textContent,

                description:
                    card.dataset.description || "",

                keywords:
                    card.dataset.keywords || ""

            };

            const matched = matchesMaterial(

                material,
                filters

            );

            card.hidden = !matched;

            if (matched) {

                visible++;

            }

        });

        return {

            total: cards.length,
            visible: visible

        };

    }


    /* 08. UPDATE RESULT STATUS */

    function updateStatus(count) {

        if (resultCount) {

            resultCount.textContent =

                "Табылған материалдар: " + count;

        }

        if (emptyState) {

            emptyState.hidden = count !== 0;

        }

    }


    /* 09. APPLY FILTERS */

    function applyFilters() {

        const results = filterMaterials();

        const cardResults = filterCards();

        const count = cardResults.total > 0

            ? cardResults.visible

            : results.length;

        updateStatus(count);

        document.dispatchEvent(

            new CustomEvent(

                "ustaz:filterchange",

                {

                    detail: {

                        filters: { ...filters },

                        results: results.slice(),

                        count: count

                    }

                }

            )

        );

        return results;

    }


    /* 10. SET FILTERS */

    function setFilters(values) {

        if (!values || typeof values !== "object") {

            return applyFilters();

        }

        Object.keys(DEFAULT_FILTERS).forEach(
            function (key) {

                if (

                    Object.prototype.hasOwnProperty.call(
                        values,
                        key
                    )

                ) {

                    filters[key] = normalizeFilter(

                        key,
                        values[key]

                    );

                }

            }
        );

        synchronizeControls();

        return applyFilters();

    }


    /* 11. READ FILTER CONTROLS */

    function readControls() {

        Object.keys(controls).forEach(
            function (key) {

                const control = controls[key];

                if (!control) return;

                filters[key] = normalizeFilter(

                    key,
                    control.value

                );

            }
        );

        return applyFilters();

    }


    /* 12. SYNCHRONIZE CONTROLS */

    function synchronizeControls() {

        Object.keys(controls).forEach(
            function (key) {

                const control = controls[key];

                if (!control) return;

                if (control.tagName === "SELECT") {

                    const option = Array.from(
                        control.options
                    ).find(function (item) {

                        return normalizeFilter(

                            key,
                            item.value

                        ) === filters[key];

                    });

                    if (option) {

                        control.value = option.value;

                    }

                } else {

                    control.value = filters[key];

                }

            }
        );

    }


    /* 13. RESET FILTERS */

    function resetFilters() {

        filters = { ...DEFAULT_FILTERS };

        synchronizeControls();

        return applyFilters();

    }


    /* 14. REGISTER MATERIALS */

    function setMaterials(items) {

        materials = Array.isArray(items)

            ? items.filter(function (item) {

                return item &&
                    typeof item === "object";

            })

            : [];

        return applyFilters();

    }


    /* 15. INITIALIZE FILTER INTERFACE */

    function initializeFilters() {

        filterForm = document.querySelector(

            "#material-filters, " +
            "#filters-form, " +
            "[data-material-filters]"

        );

        const scope = filterForm || document;

        controls = {

            subject: scope.querySelector(

                "#filter-subject, " +
                '[data-filter="subject"]'

            ),

            grade: scope.querySelector(

                "#filter-grade, " +
                '[data-filter="grade"]'

            ),

            quarter: scope.querySelector(

                "#filter-quarter, " +
                '[data-filter="quarter"]'

            ),

            type: scope.querySelector(

                "#filter-type, " +
                '[data-filter="type"]'

            ),

            query: scope.querySelector(

                "#filter-query, " +
                "#filter-search, " +
                '[data-filter="query"]'

            )

        };

        resultCount = document.querySelector(

            "#filter-result-count, " +
            "[data-filter-count]"

        );

        emptyState = document.querySelector(

            "#filter-empty-state, " +
            "[data-filter-empty]"

        );


        /* CHANGE EVENTS */

        Object.keys(controls).forEach(
            function (key) {

                const control = controls[key];

                if (!control) return;

                control.addEventListener(

                    key === "query"
                        ? "input"
                        : "change",

                    readControls

                );

            }
        );


        /* RESET BUTTONS */

        document.querySelectorAll(

            "#filter-reset, " +
            "[data-filter-reset]"

        ).forEach(function (button) {

            button.addEventListener(

                "click",

                function (event) {

                    event.preventDefault();

                    resetFilters();

                }

            );

        });


        /* FORM SUBMISSION */

        if (

            filterForm &&
            filterForm.tagName === "FORM"

        ) {

            filterForm.addEventListener(

                "submit",

                function (event) {

                    event.preventDefault();

                    readControls();

                }

            );

        }

        readControls();

        console.info(

            "USTAZ ALEMI: Filter system ready."

        );

    }


    /* 16. PUBLIC FILTER API */

    window.UstazFilters = Object.freeze({

        get: function () {

            return { ...filters };

        },

        set: setFilters,

        reset: resetFilters,

        apply: applyFilters,

        filter: filterMaterials,

        setMaterials: setMaterials,

        getMaterials: function () {

            return materials.slice();

        }

    });


    /* 17. START FILTER SYSTEM */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeFilters,

            { once: true }

        );

    } else {

        initializeFilters();

    }

})();


/* END OF MATERIAL FILTER SYSTEM */