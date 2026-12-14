"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Award, BarChart, Tag, ShieldCheck, ChevronRight, Star, Sparkles, UserCheck, ListChecks, Lock, Play, X } from "lucide-react";
import EnrollButton from "./EnrollButton";
import { fetchCourseDetails, unwrapCourse } from "@/lib/action/course";
import { lessonKey } from "@/lib/lessons";
import { toYouTubeEmbedUrl } from "@/lib/youtube";
import BackButton from "./BackButton";

export default function CourseDetailsClient({ id }) {
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeLessonKey, setActiveLessonKey] = useState("");

    useEffect(() => {
        let active = true;

        const load = async () => {
            if (!id) {
                if (active) {
                    setCourse(null);
                    setLoading(false);
                }
                return;
            }

            try {
                const res = await fetchCourseDetails(id);
                if (active) setCourse(unwrapCourse(res));
            } catch (error) {
                console.error("Failed to fetch course details:", error);
                if (active) setCourse(null);
            } finally {
                if (active) setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
        };
    }, [id]);

    const lessons = Array.isArray(course?.lessons)
        ? [...course.lessons].sort((left, right) => (left.order ?? 0) - (right.order ?? 0))
        : [];
    const previewCount = lessons.filter((lesson) => lesson.isPreview).length;
    const activeLesson = lessons.find((lesson, index) => lessonKey(lesson, index) === activeLessonKey) || null;
    const previewEmbed = toYouTubeEmbedUrl(activeLesson?.isPreview ? activeLesson.videoUrl : null);

    const playLesson = (lesson, index) => {
        if (!lesson?.isPreview || !lesson.videoUrl) return;
        setActiveLessonKey(lessonKey(lesson, index));
    };

    const closePreview = () => setActiveLessonKey("");

    useEffect(() => {
        if (!previewEmbed) return undefined;

        const onKeyDown = (event) => {
            if (event.key === "Escape") closePreview();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [previewEmbed]);

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center text-slate-600 dark:text-slate-400 font-semibold">
                Loading course...
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">
                    Course Not Found
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                    The requested course is currently unavailable or has been removed.
                </p>
                <Link
                    href="/courses"
                    className="px-6 py-3 bg-[#04cccc] hover:bg-[#03b3b3] text-white font-bold rounded-xl transition-all"
                >
                    Browse All Courses
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen mt-10 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
            <div className="bg-slate-400 text-white border-b border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#04cccc]/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900 py-10 sm:py-14 transition-colors duration-300">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-[#04cccc]/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <BackButton />
                        <div className="flex items-center mt-5 gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">
                            <Link
                                href="/courses"
                                className="text-[#04cccc] hover:underline transition-colors"
                            >
                                Courses
                            </Link>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
                            <span className="text-slate-700 dark:text-slate-300">{course.category}</span>
                        </div>

                        <div className="max-w-3xl space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#04cccc]/10 text-[#04cccc] text-xs font-bold tracking-wider uppercase border border-[#04cccc]/20 shadow-sm">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{course.category}</span>
                            </div>

                            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-slate-100">
                                {course.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-sm text-slate-600 dark:text-slate-300">
                                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-200 dark:border-amber-500/20">
                                    <Star className="w-4 h-4 fill-amber-500 dark:fill-amber-400" />
                                    <span>{course.ratingsAverage || 5}.0 Rating</span>
                                </div>

                                <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/60 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <BarChart className="w-4 h-4 text-[#04cccc]" />
                                    <span>Level: <strong className="text-slate-900 dark:text-slate-100">{course.level}</strong></span>
                                </div>

                                <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/60 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <Clock className="w-4 h-4 text-[#04cccc]" />
                                    <span>{course.duration}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    <div className="lg:col-span-8 space-y-12">
                        <section className="space-y-4">
                            <h2 className="text-2xl font-bold tracking-tight pb-2 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100">
                                Course Overview
                            </h2>
                            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed text-justify">
                                {course.description}
                            </p>
                        </section>

                        {lessons.length > 0 && (
                            <section className="space-y-4">
                                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-2 dark:border-slate-800">
                                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                        Course content
                                    </h2>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
                                        {previewCount > 0 ? ` · ${previewCount} free ${previewCount === 1 ? "preview" : "previews"}` : ""}
                                    </p>
                                </div>
                                <ol className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                                    {lessons.map((lesson, index) => {
                                        const key = lessonKey(lesson, index);
                                        const canPlay = Boolean(lesson.isPreview && lesson.videoUrl);
                                        const isActive = key === activeLessonKey;
                                        const rowClass = `flex w-full items-center gap-3 px-4 py-3.5 text-left cursor-pointer ${isActive
                                            ? "bg-[#04cccc]/15"
                                            : canPlay
                                                ? "bg-[#04cccc]/5 hover:bg-[#04cccc]/10"
                                                : "bg-white dark:bg-slate-950"
                                            }`;
                                        const body = (
                                            <>
                                                <span className="w-6 shrink-0 text-sm font-semibold text-slate-400">
                                                    {index + 1}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                        {lesson.title}
                                                    </span>
                                                    <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                        {lesson.duration && <span>{lesson.duration}</span>}
                                                        {canPlay ? (
                                                            <span className="font-bold uppercase tracking-wide text-[#04cccc]">Preview</span>
                                                        ) : (
                                                            <span>Locked</span>
                                                        )}
                                                    </span>
                                                </span>
                                                {canPlay ? (
                                                    <Play className="h-4 w-4 shrink-0 text-[#04cccc]" />
                                                ) : (
                                                    <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                                                )}
                                            </>
                                        );

                                        return (
                                            <li key={key} className="border-b border-slate-200 last:border-b-0 dark:border-slate-800">
                                                {canPlay ? (
                                                    <button type="button" onClick={() => playLesson(lesson, index)} className={rowClass}>
                                                        {body}
                                                    </button>
                                                ) : (
                                                    <div className={`${rowClass} cursor-not-allowed`}>{body}</div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ol>
                            </section>
                        )}

                        {course.whatYouWillLearn?.length > 0 && (
                            <section className="space-y-6">
                                <h2 className="text-2xl font-bold tracking-tight pb-2 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100">
                                    What You Will Learn
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {course.whatYouWillLearn.map((item, idx) => (
                                        <div key={idx} className="flex items-start gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-[#04cccc] shrink-0 mt-0.5" />
                                            <span className="text-slate-700 dark:text-slate-300 text-sm leading-snug">
                                                {item}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {course.targetAudience?.length > 0 && (
                            <section className="space-y-6">
                                <h2 className="text-2xl font-bold tracking-tight pb-2 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                    <UserCheck className="w-6 h-6 text-[#04cccc]" />
                                    <span>Who This Course Is For</span>
                                </h2>
                                <ul className="space-y-3">
                                    {course.targetAudience.map((audience, idx) => (
                                        <li key={idx} className="flex items-start gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                                            <span className="w-2 h-2 rounded-full bg-[#04cccc] mt-2 shrink-0" />
                                            <span>{audience}</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {course.requirements?.length > 0 && (
                            <section className="space-y-6">
                                <h2 className="text-2xl font-bold tracking-tight pb-2 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                    <ListChecks className="w-6 h-6 text-[#04cccc]" />
                                    <span>Requirements</span>
                                </h2>
                                <ul className="space-y-3">
                                    {course.requirements.map((req, idx) => (
                                        <li key={idx} className="flex items-start gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                                            <span>{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {course.tags?.length > 0 && (
                            <section className="space-y-4 pt-4">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                                    <Tag className="w-4 h-4 text-[#04cccc]" />
                                    <span>Technologies & Topics Covered</span>
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {course.tags.map((tag, idx) => (
                                        <span
                                            key={idx}
                                            className="px-3 py-1 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    <div className="lg:col-span-4 lg:sticky lg:top-8">
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-6 space-y-6 shadow-sm">
                            <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800">
                                <img
                                    src={course.image}
                                    alt={course.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>

                            <div className="space-y-1">
                                <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total Investment</span>
                                <div className="text-3xl font-black text-slate-900 dark:text-slate-100">
                                    ${course.price} <span className="text-sm font-normal text-slate-500">USD</span>
                                </div>
                            </div>

                            <EnrollButton courseData={course} />

                            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                    This Course Includes:
                                </h3>
                                <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <Clock className="w-4 h-4 text-[#04cccc]" />
                                        <span>{course.duration}</span>
                                    </li>
                                    {lessons.length > 0 && (
                                        <li className="flex items-center gap-2.5">
                                            <Play className="w-4 h-4 text-[#04cccc]" />
                                            <span>{lessons.length} on-demand {lessons.length === 1 ? "lesson" : "lessons"}</span>
                                        </li>
                                    )}
                                    <li className="flex items-center gap-2.5">
                                        <BarChart className="w-4 h-4 text-[#04cccc]" />
                                        <span>Level: {course.level}</span>
                                    </li>
                                    {course.certificateProvided && (
                                        <li className="flex items-center gap-2.5">
                                            <Award className="w-4 h-4 text-[#04cccc]" />
                                            <span>Official Verified Certificate</span>
                                        </li>
                                    )}
                                    <li className="flex items-center gap-2.5">
                                        <ShieldCheck className="w-4 h-4 text-[#04cccc]" />
                                        <span>Full Lifetime Access</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {previewEmbed && (
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/40 p-4 sm:p-8 dark:bg-black/70"
                    onClick={closePreview}
                    role="presentation"
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={activeLesson?.title || "Free preview"}
                        className="w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-950">
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#04cccc]">
                                    Free preview
                                </p>
                                <h3 className="truncate text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
                                    {activeLesson?.title}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={closePreview}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                                aria-label="Close preview"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="aspect-video bg-black">
                            <iframe
                                key={previewEmbed}
                                src={`${previewEmbed}&autoplay=1`}
                                title={activeLesson?.title || course.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                referrerPolicy="strict-origin-when-cross-origin"
                                className="h-full w-full border-0"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
