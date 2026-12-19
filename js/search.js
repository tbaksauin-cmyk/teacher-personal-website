/* =========================================
   USTAZ ALEMI
   SEARCH MANAGEMENT SYSTEM
   Version: 1.0
   ========================================= */

(function () {

    "use strict";

    const searchIndex = [];

    let searchDialog = null;
    let searchInput = null;
    let searchResults = null;
    let searchStatus = null;
    let previousFocus = null;


    /* 01. TEXT NORMALIZATION */

    function normalize(value) {

        return String(value || "")
            .normalize("NFC")
            .toLocaleLowerCase("kk-KZ")
            .replace(/\s+/g, " ")
            .trim();

    }


    /* 02. CLEAN TEXT */

    function cleanText(value) {

        return String(value || "")
            .replace(/\s+/g, " ")
            .trim();

    }


    /* 03. ADD SEARCH ITEM */

    function addItem(item) {

        if (!item.title || !item.url) return;

        const duplicate = searchIndex.some(
            function (existing) {

                return existing.title === item.title &&
                       existing.url === item.url;

            }
        );

        if (duplicate) return;

        searchIndex.push({

            title: cleanText(item.title),

            description: cleanText(
                item.description
            ),

            keywords: cleanText(
                item.keywords
            ),

            category: item.category || "Бөлім",

            url: item.url

        });

    }


    /* 04. INDEX WEBSITE SECTIONS */

    function indexSections() {

        const sections = document.querySelectorAll(
            "main section[id]"
        );

        sections.forEach(function (section) {

            const heading = section.querySelector(
                "h1, h2"
            );

            if (!heading) return;

            const description = section.querySelector(
                ".section-heading p:not(.eyebrow), " +
                ".hero-description, " +
                ".subject-hero-description"
            );

            addItem({

                title: heading.textContent,

                description: description
                    ? description.textContent
                    : "",

                keywords: cleanText(
                    section.textContent
                ),

                category: "Сайт бөлімі",

                url: "#" + section.id

            });

        });

    }


    /* 05. SUBJECT SEARCH INDEX */

    function indexSubjects() {

        const isSubjectPage =
            document.body.classList.contains(
                "subject-page"
            );

        const prefix = isSubjectPage
            ? ""
            : "pages/";

        const subjects = [

            {
                name: "Биология",
                file: "biology.html",
                home: "biology-home",
                description:
                    "Тірі табиғат және тіршілік заңдылықтары",
                keywords:
                    "биология табиғат ағза жасуша ДНҚ"
            },

            {
                name: "Химия",
                file: "chemistry.html",
                home: "chemistry-home",
                description:
                    "Заттардың құрылысы мен қасиеттері",
                keywords:
                    "химия атом молекула реакция элемент"
            }

        ];

        subjects.forEach(function (subject) {

            const path = prefix + subject.file;

            addItem({

                title: subject.name + " әлемі",

                description: subject.description,

                keywords: subject.keywords,

                category: "Пән",

                url: path + "#" + subject.home

            });


            /* GRADES */

            for (let grade = 7; grade <= 11; grade++) {

                addItem({

                    title:
                        subject.name + " — " +
                        grade + "-сынып",

                    description:
                        "Төрт тоқсан бойынша оқу ресурстары",

                    keywords:
                        grade + " сынып ҚМЖ КТЖ " +
                        "БЖБ ТЖБ презентация тест",

                    category: "Сынып",

                    url:
                        path + "#grade-" + grade

                });

            }


            /* LEARNING RESOURCES */

            const resources = [

                {
                    title: "ҚМЖ",
                    id: "learning-resources",
                    keywords:
                        "қысқа мерзімді сабақ жоспары"
                },

                {
                    title: "КТЖ",
                    id: "learning-resources",
                    keywords:
                        "күнтізбелік тақырыптық жоспар"
                },

                {
                    title: "Презентациялар",
                    id: "learning-resources",
                    keywords:
                        "PowerPoint слайд сабақ"
                },

                {
                    title: "БЖБ және ТЖБ",
                    id: "learning-resources",
                    keywords:
                        "бағалау тапсырма дескриптор"
                },

                {
                    title: "Зертханалық жұмыстар",
                    id: "laboratory",
                    keywords:
                        "тәжірибе практика зертхана"
                },

                {
                    title: "Электрондық кітапхана",
                    id: "books",
                    keywords:
                        "кітап оқулық әдебиет PDF"
                },

                {
                    title: "Бейнесабақтар",
                    id: subject.file === "biology.html"
                        ? "biology-videos"
                        : "chemistry-videos",
                    keywords:
                        "видео бейне анимация сабақ"
                }

            ];

            resources.forEach(function (resource) {

                addItem({

                    title:
                        subject.name + " — " +
                        resource.title,

                    description:
                        subject.name +
                        " пәнінің оқу ресурстары",

                    keywords:
                        resource.keywords,

                    category: "Оқу материалының бөлімі",

                    url:
                        path + "#" + resource.id

                });

            });

        });


        /* CHEMISTRY SPECIAL SECTIONS */

        addItem({

            title: "Периодтық кесте",

            description:
                "Химиялық элементтердің периодтық жүйесі",

            keywords:
                "Менделеев атом элемент IUPAC",

            category: "Химия",

            url:
                prefix +
                "chemistry.html#periodic-table"

        });


        addItem({

            title: "Химиялық есептер",

            description:
                "Формулалар және есептеу әдістері",

            keywords:
                "моль масса көлем концентрация шығым",

            category: "Химия",

            url:
                prefix +
                "chemistry.html#calculations"

        });

    }


    /* 06. SEARCH SCORING */

    function calculateScore(item, query) {

        const title = normalize(item.title);

        const description = normalize(
            item.description
        );

        const keywords = normalize(
            item.keywords
        );

        const category = normalize(
            item.category
        );

        const combined = [

            title,
            description,
            keywords,
            category

        ].join(" ");

        const words = query.split(" ");

        const matches = words.every(
            function (word) {

                return combined.includes(word);

            }
        );

        if (!matches) return 0;

        let score = 1;

        if (title === query) score += 100;

        if (title.startsWith(query)) score += 60;

        if (title.includes(query)) score += 40;

        if (description.includes(query)) score += 20;

        if (keywords.includes(query)) score += 10;

        words.forEach(function (word) {

            if (title.includes(word)) score += 8;

        });

        return score;

    }


    /* 07. FIND RESULTS */

    function findResults(value) {

        const query = normalize(value);

        if (!query) return [];

        return searchIndex

            .map(function (item) {

                return {

                    item: item,

                    score: calculateScore(
                        item,
                        query
                    )

                };

            })

            .filter(function (result) {

                return result.score > 0;

            })

            .sort(function (a, b) {

                return b.score - a.score;

            })

            .map(function (result) {

                return result.item;

            });

    }


    /* 08. SEARCH STATUS */

    function updateStatus(message) {

        if (searchStatus) {

            searchStatus.textContent = message;

        }

    }


    /* 09. SAFE SEARCH RESULT LINKS */

    function getSafeUrl(value) {

        try {

            const url = new URL(
                value,
                window.location.href
            );

            if (

                url.protocol === "https:" ||

                url.protocol === "http:" ||

                (
                    url.protocol === "file:" &&
                    window.location.protocol === "file:"
                )

            ) {

                return url.href;

            }

        } catch (error) {

            return null;

        }

        return null;

    }


    /* 10. RENDER SEARCH RESULTS */

    function renderResults(value) {

        if (!searchResults) return;

        searchResults.replaceChildren();

        const query = normalize(value);

        if (!query) {

            updateStatus(
                "Іздеу сөзін енгізіңіз."
            );

            return;

        }

        const results = findResults(query);

        if (!results.length) {

            updateStatus(
                "Сұраныс бойынша нәтиже табылмады."
            );

            return;

        }

        updateStatus(
            "Табылған нәтижелер: " + results.length
        );

        results.slice(0, 30).forEach(
            function (item) {

                const safeUrl = getSafeUrl(
                    item.url
                );

                if (!safeUrl) return;

                const link = document.createElement(
                    "a"
                );

                link.className = "search-result";

                link.href = safeUrl;

                link.style.display = "block";

                const category = document.createElement(
                    "small"
                );

                category.textContent = item.category;

                const heading = document.createElement(
                    "h3"
                );

                heading.textContent = item.title;

                const description = document.createElement(
                    "p"
                );

                description.textContent =
                    item.description;

                link.append(
                    category,
                    heading,
                    description
                );

                link.addEventListener(
                    "click",
                    closeSearch
                );

                searchResults.append(link);

            }
        );

        if (results.length > 30) {

            updateStatus(

                "Табылған нәтижелер: " +

                results.length +

                ". Алғашқы 30 нәтиже көрсетілді."

            );

        }

    }


    /* 11. OPEN SEARCH */

    function openSearch() {

        if (!searchDialog) return;

        if (searchDialog.open) return;

        previousFocus = document.activeElement;

        if (

            window.UstazNavigation &&

            window.UstazNavigation.closeDropdowns

        ) {

            window.UstazNavigation.closeDropdowns();

        }

        if (typeof searchDialog.showModal === "function") {

            searchDialog.showModal();

        } else {

            return;

        }

        if (searchInput) {

            searchInput.focus();

            searchInput.select();

        }

    }


    /* 12. CLOSE SEARCH */

    function closeSearch() {

        if (searchDialog && searchDialog.open) {

            searchDialog.close();

        }

    }


    /* 13. INITIALIZE SEARCH INTERFACE */

    function initializeSearch() {

        indexSections();

        indexSubjects();

        searchDialog = document.querySelector(

            "dialog#search-dialog, " +

            "dialog.search-dialog"

        );

        if (!searchDialog) {

            console.info(
                "USTAZ ALEMI: Search dialog not found."
            );

            return;

        }

        searchInput = searchDialog.querySelector(

            'input[type="search"], ' +

            "#search-input"

        );

        searchResults = searchDialog.querySelector(

            "#search-results, .search-results"

        );

        searchStatus = searchDialog.querySelector(

            "#search-status, .search-status"

        );


        /* FALLBACK ELEMENTS */

        if (!searchStatus) {

            searchStatus = document.createElement("p");

            searchStatus.className = "search-status";

            searchDialog.append(searchStatus);

        }

        searchStatus.setAttribute(
            "role",
            "status"
        );

        searchStatus.setAttribute(
            "aria-live",
            "polite"
        );

        if (!searchResults) {

            searchResults = document.createElement(
                "div"
            );

            searchResults.className = "search-results";

            searchDialog.append(searchResults);

        }


        /* SEARCH OPEN BUTTONS */

        const openButtons = document.querySelectorAll(

            "#search-toggle, " +

            "#search-open, " +

            "#search-button, " +

            ".search-toggle, " +

            "[data-search-open]"

        );

        openButtons.forEach(function (button) {

            button.hidden = false;

            button.addEventListener(
                "click",
                openSearch
            );

        });


        /* SEARCH CLOSE BUTTONS */

        const closeButtons = searchDialog.querySelectorAll(

            "#search-close, " +

            "#close-search, " +

            ".search-close, " +

            "[data-search-close]"

        );

        closeButtons.forEach(function (button) {

            button.addEventListener(
                "click",
                closeSearch
            );

        });


        /* LIVE SEARCH */

        if (searchInput) {

            searchInput.addEventListener(
                "input",
                function () {

                    renderResults(
                        searchInput.value
                    );

                }
            );

        }


        /* SEARCH FORM */

        const forms = searchDialog.querySelectorAll(
            "form"
        );

        forms.forEach(function (form) {

            if (form.method === "dialog") return;

            form.addEventListener(
                "submit",
                function (event) {

                    event.preventDefault();

                    if (searchInput) {

                        renderResults(
                            searchInput.value
                        );

                    }

                }
            );

        });


        /* KEYBOARD SHORTCUT */

        document.addEventListener(
            "keydown",
            function (event) {

                if (

                    (event.ctrlKey || event.metaKey) &&

                    event.key.toLowerCase() === "k"

                ) {

                    event.preventDefault();

                    openSearch();

                }

            }
        );


        /* RESTORE FOCUS */

        searchDialog.addEventListener(
            "close",
            function () {

                if (

                    previousFocus &&

                    previousFocus.isConnected &&

                    typeof previousFocus.focus === "function"

                ) {

                    previousFocus.focus();

                }

            }
        );


        /* INITIAL STATUS */

        renderResults(
            searchInput ? searchInput.value : ""
        );

        console.info(

            "USTAZ ALEMI: Search system ready.",

            searchIndex.length,

            "indexed items."

        );

    }


    /* 14. PUBLIC SEARCH API */

    window.UstazSearch = Object.freeze({

        open: openSearch,

        close: closeSearch,

        find: findResults,

        add: function (items) {

            if (!Array.isArray(items)) return;

            items.forEach(addItem);

            if (searchInput) {

                renderResults(searchInput.value);

            }

        },

        count: function () {

            return searchIndex.length;

        }

    });


    /* 15. START SEARCH SYSTEM */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeSearch,

            { once: true }

        );

    } else {

        initializeSearch();

    }

})();


/* END OF SEARCH MANAGEMENT SYSTEM */