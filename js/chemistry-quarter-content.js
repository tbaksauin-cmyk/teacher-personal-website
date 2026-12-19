
/* USTAZ ALEMI - LESSON CATALOG V1 */

(function () {
    "use strict";

    const TYPES = {
        "lesson-plan": ["ҚМЖ", "#2563eb"],
        "calendar-plan": ["КТЖ", "#0891b2"],
        "presentation": ["Презентация", "#b45309"],
        "video": ["Бейнесабақ", "#dc2626"],
        "bjb": ["БЖБ", "#9333ea"],
        "tjb": ["ТЖБ", "#7c3aed"],
        "test": ["Тест", "#15803d"],
        "game": ["Интерактивті ойын", "#0d9488"],
        "laboratory": ["Зертханалық жұмыс", "#92400e"],
        "book": ["Оқулық", "#475569"],
        "image": ["Ғылыми сурет", "#0369a1"],
        "link": ["Пайдалы сілтеме", "#475569"]
    };

    const ORDER = Object.keys(TYPES);

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function normalize(value) {
        return String(value || "")
            .normalize("NFC")
            .trim()
            .toLocaleLowerCase("kk-KZ");
    }

    function safeURL(value) {
        try {
            const url = new URL(value, document.baseURI);

            if (
                url.protocol === "https:" ||
                url.protocol === "http:" ||
                (
                    url.protocol === "file:" &&
                    location.protocol === "file:"
                )
            ) return url.href;
        } catch (_) {}

        return null;
    }

    function makeLink(text, url, download) {
        const a = el("a", "lc-button", text);

        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        if (download) a.download = "";

        return a;
    }

    function makeMaterial(item) {
        const row = el("div", "lc-material");

        const type = TYPES[item.type] ||
            ["Материал", "#475569"];

        const badge = el("span", "lc-type", type[0]);
        badge.style.backgroundColor = type[1];

        const info = el("div", "lc-info");

        info.append(el("strong", "", item.title));

        if (item.format) {
            info.append(el("small", "", item.format));
        }

        const actions = el("div", "lc-actions");
        const url = safeURL(item.url);

        if (url) {
            actions.append(makeLink("Ашу", url, false));

            if (!["link", "test", "game"].includes(item.type)) {
                actions.append(
                    makeLink("Жүктеу", url, true)
                );
            }
        }

        row.append(badge, info, actions);

        const wrapper = el("div", "lc-material-wrap");
        wrapper.append(row);

        if (
            url &&
            item.type === "video" &&
            /\.mp4$/i.test(new URL(url).pathname)
        ) {
            const playerBox = el("details", "lc-player");
            const summary = el(
                "summary", "", "Бейнесабақты көру"
            );

            playerBox.append(summary);

            playerBox.addEventListener("toggle", function () {
                let video = playerBox.querySelector("video");

                if (playerBox.open && !video) {
                    video = el("video", "lc-video");
                    video.controls = true;
                    video.preload = "none";
                    video.src = url;
                    playerBox.append(video);
                }

                if (!playerBox.open && video) {
                    video.pause();
                }
            });

            wrapper.append(playerBox);
        }

        return wrapper;
    }

    function groupLessons(items) {
        const groups = new Map();

        items.forEach(function (item) {
            const key = item.lessonId ||
                normalize(item.lessonTitle || item.title);

            if (!groups.has(key)) {
                groups.set(key, {
                    title: item.lessonTitle || item.title,
                    number: Number(item.lessonNumber) || 0,
                    items: []
                });
            }

            groups.get(key).items.push(item);
        });

        return Array.from(groups.values()).sort(function (a, b) {
            if (a.number && b.number) {
                return a.number - b.number;
            }

            if (a.number) return -1;
            if (b.number) return 1;

            return 0;
        });
    }

    function makeLesson(lesson, index, list) {
        const details = el("details", "lc-lesson");

        const summary = el("summary", "lc-summary");

        const number = el(
            "span",
            "lc-number",
            lesson.planned
                ? String(lesson.number).padStart(2, "0")
                : "--" 
        );

        const title = el(
            "span", "lc-title", lesson.title
        );

        const count = el(
            "span",
            "lc-count",
            lesson.items.length + " материал" +
                (lesson.planned ? "" : " · КТЖ-ға тіркелмеген")
        );

        summary.append(number, title, count);

        const body = el("div", "lc-body");

        const items = lesson.items.slice().sort(function (a, b) {
            return ORDER.indexOf(a.type) -
                ORDER.indexOf(b.type);
        });

        if (!items.length) {
            body.append(el(
                "p",
                "lc-empty",
                "Бұл сабаққа материал әлі қосылмаған."
            ));
        }

        items.forEach(function (item) {
            body.append(makeMaterial(item));
        });

        details.append(summary, body);

        details.addEventListener("toggle", function () {
            if (details.open) {
                list.querySelectorAll(".lc-lesson[open]")
                    .forEach(function (other) {
                        if (other !== details) {
                            other.open = false;
                        }
                    });
            } else {
                details.querySelectorAll("video")
                    .forEach(function (video) {
                        video.pause();
                    });
            }
        });

        return details;
    }

    function render() {
        if (!window.UstazMaterials) return;

        const all = window.UstazMaterials.get();

        /* CURRICULUM CATALOG V2 */

        const enriched = all.filter(function (item) {
            return item.status === "active" ||
                item.status === "alternative" ||
                !item.status;
        });

        for (let grade = 7; grade <= 11; grade++) {
            const section = document.getElementById(
                "grade-" + grade
            );

            if (!section) continue;

            section.querySelectorAll(".quarter-card")
                .forEach(function (quarter, index) {

                const items = enriched.filter(function (item) {
                    return item.subject === "chemistry" &&
                        Number(item.grade) === grade &&
                        Number(item.quarter) === index + 1;
                });

                const planned = window.UstazCurriculum
                    ? window.UstazCurriculum.getQuarter(
                        "chemistry", grade, index + 1
                    )
                    : [];

                const linked = new Set();

                const lessons = planned.map(function (lesson) {
                    const attached = items.filter(function (item) {
                        return item.lessonId === lesson.id;
                    });

                    attached.forEach(function (item) {
                        linked.add(item.id);
                    });

                    return {
                        id: lesson.id,
                        title: lesson.title,
                        number: lesson.number,
                        planned: true,
                        items: attached
                    };
                });

                const remaining = items.filter(function (item) {
                    return !linked.has(item.id);
                });

                const unlinked = groupLessons(remaining);

                unlinked.forEach(function (lesson) {
                    lesson.planned = false;
                    lesson.number = 0;
                    lessons.push(lesson);
                });

                let content = quarter.querySelector(
                    ":scope > .bqc-content"
                );

                if (!content) {
                    content = el("div", "bqc-content");
                    quarter.append(content);
                }

                content.replaceChildren();
                content.classList.add("lc-catalog");

                const summary = quarter.querySelector("summary");

                let count = summary.querySelector(".bqc-count");

                if (!count) {
                    count = el("span", "bqc-count");
                    summary.append(count);
                }

                count.textContent = items.length;

                const oldEmpty = quarter.querySelector(
                    ":scope > .empty-state"
                );

                if (oldEmpty) oldEmpty.hidden = true;

                if (!lessons.length) {
                    content.append(el(
                        "p", "lc-empty",
                        "Осы тоқсанға сабақ материалдары әлі қосылмаған."
                    ));

                    return;
                }

                const header = el("div", "lc-header");

                header.append(el(
                    "h3", "", "Сабақтар каталогы"
                ));

                const status = el(
                    "p", "lc-status",
                    lessons.length + " тақырып · " +
                    items.length + " материал"
                );

                header.append(status);

                const search = el("input", "lc-search");

                search.type = "search";
                search.placeholder = "Сабақ нөмірін немесе тақырыбын іздеу...";
                search.setAttribute(
                    "aria-label", "Сабақ тақырыбын іздеу"
                );

                const list = el("div", "lc-list");

                const entries = lessons.map(function (lesson, i) {
                    const node = makeLesson(lesson, i, list);

                    list.append(node);

                    return {
                        node: node,
                        number: lesson.planned
                            ? Number(lesson.number) : null,
                        text: normalize(
                            lesson.title + " " +
                            lesson.items.map(x =>
                                x.title + " " + x.keywords
                            ).join(" ")
                        )
                    };
                });


                /* CATALOG SEARCH V3 */

                const noResults = el(
                    "p",
                    "lc-no-results",
                    "Сабақ табылмады. Басқа нөмір немесе тақырып енгізіңіз."
                );

                noResults.hidden = true;
                noResults.setAttribute("role", "status");

                search.addEventListener("input", function () {

                    const query = normalize(search.value);

                    const numberMatch = query.match(
                        /^(?:№\s*)?(\d+)(?:\s*[-–]?\s*сабақ)?$/
                    );

                    let visible = 0;

                    entries.forEach(function (entry) {

                        const match = numberMatch
                            ? entry.number === Number(numberMatch[1])
                            : entry.text.includes(query);

                        entry.node.hidden = !match;

                        if (match) {
                            visible++;
                        } else {
                            entry.node.open = false;
                        }
                    });

                    noResults.hidden = visible !== 0;

                    status.textContent = query
                        ? visible + " / " +
                            lessons.length + " тақырып"
                        : lessons.length + " тақырып · " +
                            items.length + " материал";
                });

                content.append(header, search, list, noResults);
            });
        }

        console.log("CHEM LESSON CATALOG: READY");
    }

    document.addEventListener(
        "ustaz:materialsready", render
    );

    document.addEventListener(
        "ustaz:curriculumready", render
    );

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", render, {once: true}
        );
    } else {
        render();
    }
})();
