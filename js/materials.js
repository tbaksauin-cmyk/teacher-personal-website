/* =========================================
   USTAZ ALEMI
   LEARNING MATERIALS SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    let materials = [];

    const registeredSearchItems = new Set();

    const TYPE_LABELS = {

        "lesson-plan": "ҚМЖ",
        "worksheet": "Жұмыс парағы",
        "calendar-plan": "КТЖ",
        "presentation": "Презентация",
        "bjb": "БЖБ",
        "tjb": "ТЖБ",
        "test": "Тест",
        "game": "Интерактивті ойын",
        "laboratory": "Зертханалық жұмыс",
        "video": "Бейнесабақ",
        "book": "Оқулық",
        "image": "Ғылыми сурет",
        "link": "Пайдалы сілтеме"

    };


    /* 01. TEXT NORMALIZATION */

    function clean(value) {

        return String(value ?? "").trim();

    }


    /* 02. SAFE FILE LINKS */

    function safeUrl(value) {

        if (!clean(value)) return null;

        try {

            const url = new URL(
                value,
                document.baseURI
            );

            if (
                url.protocol === "https:" ||
                url.protocol === "http:" ||
                (
                    url.protocol === "file:" &&
                    location.protocol === "file:"
                )
            ) {

                return url.href;

            }

        } catch (error) {

            return null;

        }

        return null;

    }


    /* 03. SUBJECT NORMALIZATION */

    function normalizeSubject(value) {

        const subject = clean(value)
            .toLocaleLowerCase("kk-KZ");

        if (subject === "биология") {

            return "biology";

        }

        if (subject === "химия") {

            return "chemistry";

        }

        return subject;

    }


    /* 04. TYPE NORMALIZATION */

    function normalizeType(value) {

        const type = clean(value)
            .toLocaleLowerCase("kk-KZ");

        const aliases = {

            "қмж": "lesson-plan",
            "жұмыс парағы": "worksheet",
            "ктж": "calendar-plan",
            "презентация": "presentation",
            "бжб": "bjb",
            "тжб": "tjb",
            "тест": "test",
            "интерактивті ойын": "game",
            "зертханалық жұмыс": "laboratory",
            "химиялық тәжірибе": "laboratory",
            "бейнесабақ": "video",
            "оқулық": "book",
            "ғылыми сурет": "image",
            "пайдалы сілтеме": "link"

        };

        return aliases[type] || type;

    }


    /* 05. VALIDATE MATERIAL */

    function normalizeMaterial(item) {

        if (!item || typeof item !== "object") {

            return null;

        }

        const title = clean(item.title);

        const subject = normalizeSubject(
            item.subject
        );

        const grade = Number(item.grade);

        const quarter = Number(item.quarter);

        const type = normalizeType(item.type);

        const url = safeUrl(item.url);

        if (!title || !url) return null;

        if (
            subject !== "biology" &&
            subject !== "chemistry"
        ) {

            return null;

        }

        if (
            !Number.isInteger(grade) ||
            grade < 7 ||
            grade > 11
        ) {

            return null;

        }

        if (
            !Number.isInteger(quarter) ||
            quarter < 1 ||
            quarter > 4
        ) {

            return null;

        }

        if (
            !Object.prototype.hasOwnProperty.call(
                TYPE_LABELS,
                type
            )
        ) {

            return null;

        }

        return {

            id: clean(item.id) ||
                subject + "-" +
                grade + "-" +
                quarter + "-" +
                type + "-" +
                title + "-" + url,

            title: title,

            subject: subject,

            grade: grade,

            quarter: quarter,

            type: type,

            description: clean(item.description),

            keywords: clean(item.keywords),

            format: clean(item.format)
                .toUpperCase(),

            url: url,

            createdAt: clean(item.createdAt),

            /* CURRICULUM MATERIAL FIELDS V1 */

            lessonId: clean(item.lessonId),

            lessonTitle: clean(item.lessonTitle),

            lessonNumber:
                Number.isInteger(Number(item.lessonNumber)) &&
                Number(item.lessonNumber) > 0
                    ? Number(item.lessonNumber)
                    : null,

            materialGroupId:
                clean(item.materialGroupId) ||
                clean(item.id),

            version:
                Number.isInteger(Number(item.version)) &&
                Number(item.version) > 0
                    ? Number(item.version)
                    : 1,

            status:
                ["active", "archived", "draft", "alternative"]
                    .includes(clean(item.status))
                    ? clean(item.status)
                    : "active",

            updatedAt: clean(item.updatedAt),

            archivedAt: clean(item.archivedAt),

            fileHash: clean(item.fileHash)

        };

    }


    /* 06. SUBJECT LABEL */

    function subjectLabel(subject) {

        return subject === "biology"

            ? "Биология"

            : "Химия";

    }


    /* 07. CREATE MATERIAL CARD */

    function createMaterialCard(item) {

        const card = document.createElement(
            "article"
        );

        card.className =
            "resource-card material-card";

        card.dataset.materialCard = "true";

        card.dataset.subject = item.subject;

        card.dataset.grade = String(item.grade);

        card.dataset.quarter = String(item.quarter);

        card.dataset.type = item.type;

        card.dataset.title = item.title;

        card.dataset.description = item.description;

        card.dataset.keywords = item.keywords;


        const category = document.createElement("small");

        category.className = "subject-label";

        category.textContent = TYPE_LABELS[item.type];


        const heading = document.createElement("h3");

        heading.textContent = item.title;


        const metadata = document.createElement("p");

        metadata.textContent = [

            subjectLabel(item.subject),

            item.grade + "-сынып",

            item.quarter + "-тоқсан",

            item.format

        ].filter(Boolean).join(" · ");


        card.append(category, heading, metadata);


        if (item.description) {

            const description =
                document.createElement("p");

            description.textContent =
                item.description;

            card.append(description);

        }


        /* FILE ACTIONS */

        const actions = document.createElement("div");

        actions.className = "material-actions";


        const openLink = document.createElement("a");

        openLink.href = item.url;

        openLink.target = "_blank";

        openLink.rel = "noopener noreferrer";

        openLink.className = "button button-secondary";

        openLink.textContent = "Материалды ашу";


        actions.append(openLink);


        if (
            item.type !== "link" &&
            item.type !== "test" &&
            item.type !== "game"
        ) {

            const downloadLink =
                document.createElement("a");

            downloadLink.href = item.url;

            downloadLink.download = "";

            downloadLink.className =
                "button button-secondary";

            downloadLink.textContent = "Жүктеп алу";

            actions.append(downloadLink);

        }

        card.append(actions);

        return card;

    }


    /* 08. EMPTY STATE */

    function createEmptyState(message) {

        const element = document.createElement("p");

        element.className = "empty-state";

        element.textContent = message;

        return element;

    }


    /* 09. RENDER MAIN MATERIAL LIST */

    function renderList(items) {

        const container = document.querySelector(

            "#materials-list, " +
            "#material-list, " +
            "[data-material-list]"

        );

        if (!container) return;

        container.replaceChildren();

        if (!items.length) {

            container.append(

                createEmptyState(
                    "Оқу материалдары әзірге енгізілген жоқ."
                )

            );

            return;

        }

        const fragment =
            document.createDocumentFragment();

        items.forEach(function (item) {

            fragment.append(
                createMaterialCard(item)
            );

        });

        container.append(fragment);

    }


    /* 10. DETECT SUBJECT PAGE */

    function currentSubject() {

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

        return null;

    }


    /* 11. RENDER GRADE QUARTERS */

    function renderGradeSections() {

        const subject = currentSubject();

        if (!subject) return;

        for (let grade = 7; grade <= 11; grade++) {

            const section = document.getElementById(
                "grade-" + grade
            );

            if (!section) continue;

            const quarters = section.querySelectorAll(
                ".quarter-card"
            );

            quarters.forEach(function (element, index) {

                const quarter = index + 1;

                const items = materials.filter(
                    function (item) {

                        return item.subject === subject &&
                            item.grade === grade &&
                            item.quarter === quarter;

                    }
                );


                let content = element.querySelector(
                    ".quarter-content"
                );

                if (!content) {

                    content = document.createElement(
                        "div"
                    );

                    content.className =
                        "quarter-content";

                    element.append(content);

                }

                content.replaceChildren();


                const oldEmpty = Array.from(
                    element.children
                ).find(function (child) {

                    return child.classList.contains(
                        "empty-state"
                    );

                });

                if (oldEmpty) {

                    oldEmpty.hidden = true;

                }


                if (!items.length) {

                    content.append(

                        createEmptyState(
                            "Оқу материалдары кейін қосылады."
                        )

                    );

                    return;

                }


                Object.keys(TYPE_LABELS).forEach(
                    function (type) {

                        const group = items.filter(
                            function (item) {

                                return item.type === type;

                            }
                        );

                        if (!group.length) return;


                        const heading =
                            document.createElement("h3");

                        heading.textContent =
                            TYPE_LABELS[type];

                        content.append(heading);

                        group.forEach(function (item) {

                            content.append(
                                createMaterialCard(item)
                            );

                        });

                    }
                );

            });

        }

    }


    /* 12. CONNECT SEARCH SYSTEM */

    function synchronizeSearch() {

        if (!window.UstazSearch) return;

        const items = [];

        materials.forEach(function (item) {

            const key = item.title + "|" + item.url;

            if (registeredSearchItems.has(key)) return;

            registeredSearchItems.add(key);

            items.push({

                title: item.title,

                description: [

                    subjectLabel(item.subject),

                    item.grade + "-сынып",

                    item.quarter + "-тоқсан",

                    TYPE_LABELS[item.type],

                    item.description

                ].join(" · "),

                keywords: item.keywords,

                category: TYPE_LABELS[item.type],

                url: item.url

            });

        });

        window.UstazSearch.add(items);

    }


    /* 13. CONNECT FILTER SYSTEM */

    function synchronizeFilters() {

        if (window.UstazFilters) {

            window.UstazFilters.setMaterials(
                materials
            );

        }

    }


    /* 14. REGISTER MATERIAL COLLECTION */

    function setMaterials(items) {

        const unique = new Map();

        if (Array.isArray(items)) {

            items.forEach(function (item) {

                const normalized =
                    normalizeMaterial(item);

                if (normalized) {

                    /* MATERIAL PROTECTION V1 */

                    const existing = unique.get(
                        normalized.id
                    );

                    if (existing) {

                        if (
                            JSON.stringify(existing) ===
                            JSON.stringify(normalized)
                        ) {
                            console.info(
                                "Duplicate material skipped:",
                                normalized.id
                            );
                            return;
                        }

                        throw new Error(
                            "Material ID conflict: " +
                            normalized.id
                        );
                    }

                    unique.set(
                        normalized.id,
                        normalized
                    );

                }

            });

        }

        materials = Array.from(unique.values());

        renderList(materials);

        renderGradeSections();

        synchronizeSearch();

        synchronizeFilters();


        document.dispatchEvent(

            new CustomEvent(

                "ustaz:materialsready",

                {

                    detail: {

                        count: materials.length

                    }

                }

            )

        );

        return materials.length;

    }


    /* 15. ADD MATERIALS */

    function addMaterials(items) {

        if (!Array.isArray(items)) {

            return materials.length;

        }

        return setMaterials([

            ...materials,

            ...items

        ]);

    }


    /* 16. GET MATERIALS */

    function getMaterials() {

        return materials.map(function (item) {

            return { ...item };

        });

    }


    /* 17. LOAD FUTURE DATA SOURCE */

    async function loadFromUrl(value) {

        const url = safeUrl(value);

        if (!url) {

            throw new Error(
                "Invalid material source."
            );

        }

        const response = await fetch(url, {

            credentials: "same-origin"

        });

        if (!response.ok) {

            throw new Error(
                "Material source could not be loaded."
            );

        }

        const data = await response.json();

        const items = Array.isArray(data)

            ? data

            : data.materials;

        if (!Array.isArray(items)) {

            throw new Error(
                "Invalid material collection."
            );

        }

        return setMaterials(items);

    }


    /* 18. FILTER EVENTS */

    document.addEventListener(

        "ustaz:filterchange",

        function (event) {

            const results = event.detail?.results;

            if (Array.isArray(results)) {

                renderList(results);

            }

        }

    );


    /* 19. INITIALIZATION */

    function initializeMaterials() {

        const initialData = Array.isArray(
            window.USTAZ_MATERIALS
        )

            ? window.USTAZ_MATERIALS

            : [];

        setMaterials(initialData);

        console.info(

            "USTAZ ALEMI: Materials system ready.",

            materials.length,

            "materials."

        );

    }


    /* 20. PUBLIC MATERIALS API */

    window.UstazMaterials = Object.freeze({

        get: getMaterials,

        set: setMaterials,

        add: addMaterials,

        load: loadFromUrl,

        count: function () {

            return materials.length;

        },

        render: function () {

            renderList(materials);

            renderGradeSections();

        }

    });


    /* 21. START MATERIALS SYSTEM */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeMaterials,

            { once: true }

        );

    } else {

        initializeMaterials();

    }

})();


/* END OF LEARNING MATERIALS SYSTEM */