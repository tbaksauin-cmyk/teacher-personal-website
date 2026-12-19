/* USTAZ ALEMI - CURRICULUM MANAGEMENT V1 */

(function () {
    "use strict";

    let lessons = [];

    const SUBJECTS = ["biology", "chemistry"];

    function clean(value) {
        return String(value ?? "").trim();
    }

    function normalizeLesson(item) {
        if (!item || typeof item !== "object") {
            throw new Error("Invalid lesson");
        }

        const lesson = {
            id: clean(item.id),
            subject: clean(item.subject).toLowerCase(),
            grade: Number(item.grade),
            quarter: Number(item.quarter),
            number: Number(item.number),
            unit: clean(item.unit),
            title: clean(item.title),
            objectives: Array.isArray(item.objectives)
                ? item.objectives.map(clean).filter(Boolean)
                : [clean(item.objectives)].filter(Boolean),
            hours: Number(item.hours ?? 1)
        };

        if (!lesson.id || !lesson.title) {
            throw new Error("Lesson ID or title missing");
        }

        if (!SUBJECTS.includes(lesson.subject)) {
            throw new Error("Invalid subject");
        }

        if (
            !Number.isInteger(lesson.grade) ||
            lesson.grade < 7 ||
            lesson.grade > 11
        ) {
            throw new Error("Invalid grade");
        }

        if (
            !Number.isInteger(lesson.quarter) ||
            lesson.quarter < 1 ||
            lesson.quarter > 4
        ) {
            throw new Error("Invalid quarter");
        }

        if (
            !Number.isInteger(lesson.number) ||
            lesson.number < 1
        ) {
            throw new Error("Invalid lesson number");
        }

        if (
            !Number.isFinite(lesson.hours) ||
            lesson.hours <= 0
        ) {
            throw new Error("Invalid lesson hours");
        }

        return lesson;
    }

    function copyLesson(lesson) {
        return {
            ...lesson,
            objectives: [...lesson.objectives]
        };
    }

    function setLessons(items) {
        if (!Array.isArray(items)) {
            throw new Error("Invalid curriculum data");
        }

        const ids = new Set();
        const positions = new Set();
        const validated = [];

        items.forEach(function (item) {
            const lesson = normalizeLesson(item);

            const position = [
                lesson.subject,
                lesson.grade,
                lesson.quarter,
                lesson.number
            ].join("|");

            if (ids.has(lesson.id)) {
                throw new Error(
                    "Duplicate lesson ID: " + lesson.id
                );
            }

            if (positions.has(position)) {
                throw new Error(
                    "Duplicate lesson number: " + position
                );
            }

            ids.add(lesson.id);
            positions.add(position);
            validated.push(lesson);
        });

        lessons = validated;

        document.dispatchEvent(
            new CustomEvent("ustaz:curriculumready", {
                detail: {
                    count: lessons.length
                }
            })
        );

        return lessons.length;
    }

    function getLessons() {
        return lessons.map(copyLesson);
    }

    function getLesson(id) {
        const lesson = lessons.find(
            item => item.id === clean(id)
        );

        return lesson ? copyLesson(lesson) : null;
    }

    function getQuarter(subject, grade, quarter) {
        return lessons.filter(function (lesson) {
            return (
                lesson.subject === clean(subject).toLowerCase() &&
                lesson.grade === Number(grade) &&
                lesson.quarter === Number(quarter)
            );
        }).sort(function (a, b) {
            return a.number - b.number;
        }).map(copyLesson);
    }

    function searchLessons(query) {
        const text = clean(query)
            .normalize("NFC")
            .toLocaleLowerCase("kk-KZ");

        return lessons.filter(function (lesson) {
            const searchable = [
                lesson.title,
                lesson.unit,
                lesson.number,
                ...lesson.objectives
            ].join(" ")
                .normalize("NFC")
                .toLocaleLowerCase("kk-KZ");

            return searchable.includes(text);
        }).map(copyLesson);
    }

    function getMaterials(lessonId) {
        const lesson = getLesson(lessonId);

        if (!lesson || !window.UstazMaterials) {
            return [];
        }

        return window.UstazMaterials.get().filter(
            function (item) {
                return (
                    item.lessonId === lesson.id &&
                    item.subject === lesson.subject &&
                    Number(item.grade) === lesson.grade &&
                    Number(item.quarter) === lesson.quarter
                );
            }
        );
    }

    function statistics(subject, grade, quarter) {
        const items = getQuarter(
            subject, grade, quarter
        );

        let materialCount = 0;
        let readyLessons = 0;

        items.forEach(function (lesson) {
            const materials = getMaterials(lesson.id);

            materialCount += materials.length;

            if (materials.length > 0) {
                readyLessons++;
            }
        });

        return {
            lessons: items.length,
            readyLessons: readyLessons,
            emptyLessons: items.length - readyLessons,
            materials: materialCount
        };
    }

    window.UstazCurriculum = Object.freeze({
        set: setLessons,
        get: getLessons,
        getLesson: getLesson,
        getQuarter: getQuarter,
        search: searchLessons,
        getMaterials: getMaterials,
        statistics: statistics,

        count: function () {
            return lessons.length;
        }
    });

    function initialize() {
        const data = window.USTAZ_CURRICULUM;

        if (data && Array.isArray(data.lessons)) {
            setLessons(data.lessons);
        }

        console.info(
            "USTAZ ALEMI: Curriculum system ready.",
            lessons.length,
            "lessons."
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    } else {
        initialize();
    }

})();

/* END OF CURRICULUM MANAGEMENT SYSTEM */