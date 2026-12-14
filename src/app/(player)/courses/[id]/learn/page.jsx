'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, Lock, PlayCircle } from 'lucide-react';
import ThemeToggle from '@/component/ThemeToggle';
import ProtectedRoute from '@/middleware/ProtectedRoute';
import { fetchEnrolledCourseContent, unwrapCourse } from '@/lib/action/course';
import { lessonKey } from '@/lib/lessons';
import { toYouTubeEmbedUrl } from '@/lib/youtube';

export default function CourseLearnPage() {
    return (
        <ProtectedRoute roles={['admin', 'user']} fallbackUrl="/login">
            <CoursePlayer />
        </ProtectedRoute>
    );
}

function CoursePlayer() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = params?.id;
    const requestedLesson = searchParams.get('lesson');

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeKey, setActiveKey] = useState(requestedLesson || '');

    useEffect(() => {
        let isMounted = true;

        const loadCourse = async () => {
            if (!id) return;

            try {
                setLoading(true);
                setError(null);

                const response = await fetchEnrolledCourseContent(id);
                const courseData = unwrapCourse(response) || response?.data || response;

                if (isMounted) {
                    setCourse(courseData || null);
                }
            } catch (err) {
                if (isMounted) {
                    setError({
                        status: err?.response?.status,
                        message: err?.response?.data?.message || 'Unable to load this course.'
                    });
                    setCourse(null);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadCourse();

        return () => {
            isMounted = false;
        };
    }, [id]);

    const lessons = useMemo(() => {
        const stored = Array.isArray(course?.lessons) ? course.lessons : [];
        if (stored.length > 0) {
            return [...stored].sort((left, right) => (left.order ?? 0) - (right.order ?? 0));
        }

        if (course?.videoUrl) {
            return [{
                title: course.title || 'Course video',
                videoUrl: course.videoUrl,
                duration: '',
                isPreview: false,
                order: 0
            }];
        }

        return [];
    }, [course]);

    useEffect(() => {
        if (!lessons.length) return;

        const requested = lessons.find((lesson, index) => lessonKey(lesson, index) === requestedLesson && lesson.videoUrl);
        const fallback = lessons.find((lesson) => lesson.videoUrl) || lessons[0];
        const next = requested || fallback;
        const nextKey = lessonKey(next, lessons.indexOf(next));

        setActiveKey(nextKey);
    }, [lessons, requestedLesson]);

    useEffect(() => {
        if (!course?.title) return undefined;

        const previousTitle = document.title;
        document.title = `${course.title} | EduHub`;

        return () => {
            document.title = previousTitle;
        };
    }, [course?.title]);

    const activeIndex = Math.max(0, lessons.findIndex((lesson, index) => lessonKey(lesson, index) === activeKey));
    const activeLesson = lessons[activeIndex] || null;
    const embedUrl = toYouTubeEmbedUrl(activeLesson?.videoUrl);
    const isForbidden = error?.status === 403;

    const selectLesson = (lesson, index) => {
        if (!lesson?.videoUrl) return;

        const key = lessonKey(lesson, index);
        setActiveKey(key);
        router.replace(`/courses/${id}/learn?lesson=${key}`, { scroll: false });
    };

    return (
        <div className="flex h-dvh flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
            <header className="shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/95">
                <div className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/user/courses')}
                        className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span className="hidden sm:inline">My Courses</span>
                    </button>

                    <div className="hidden h-6 w-px bg-slate-200 sm:block dark:bg-white/10" />

                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#04cccc]">
                            {activeLesson ? `Lesson ${activeIndex + 1} of ${lessons.length}` : 'Course Player'}
                        </p>
                        <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                            {activeLesson?.title || course?.title || 'Loading course...'}
                        </h1>
                    </div>

                    {(course?.category || course?.level) && (
                        <div className="hidden items-center gap-2 md:flex">
                            {course.level && (
                                <span className="rounded-full border border-[#04cccc]/30 bg-[#04cccc]/10 px-3 py-1 text-xs font-semibold text-[#0f766e] dark:text-[#04cccc]">
                                    {course.level}
                                </span>
                            )}
                            {course.category && (
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {course.category}
                                </span>
                            )}
                        </div>
                    )}

                    <ThemeToggle />
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
                <main className="relative aspect-video w-full shrink-0 bg-black lg:aspect-auto lg:min-h-0 lg:flex-1">
                    {loading && (
                        <div className="flex h-full flex-col items-center justify-center gap-4">
                            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#04cccc]" />
                            <p className="text-sm font-medium tracking-wide text-slate-400">
                                Preparing your lesson...
                            </p>
                        </div>
                    )}

                    {!loading && isForbidden && (
                        <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
                            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5">
                                <Lock className="h-6 w-6 text-[#04cccc]" />
                            </div>
                            <h2 className="text-2xl font-semibold">Enrollment required</h2>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                                {error.message || 'Please enroll in this course to watch the lessons.'}
                            </p>
                            <Link
                                href={`/courses/${id}`}
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#04cccc] to-[#15a3a3] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#04cccc]/20"
                            >
                                <PlayCircle className="h-4 w-4" />
                                View Course
                            </Link>
                        </div>
                    )}

                    {!loading && !isForbidden && error && (
                        <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
                            <h2 className="text-2xl font-semibold">Unable to load lessons</h2>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                                {error.message}
                            </p>
                            <Link
                                href="/dashboard/user/courses"
                                className="mt-6 rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
                            >
                                Back to My Courses
                            </Link>
                        </div>
                    )}

                    {!loading && !error && !embedUrl && (
                        <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
                            <h2 className="text-2xl font-semibold">Lesson coming soon</h2>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                                This course does not have a playable lesson yet.
                            </p>
                        </div>
                    )}

                    {!loading && !error && embedUrl && (
                        <iframe
                            key={embedUrl}
                            src={embedUrl}
                            title={activeLesson?.title || course?.title || 'Course video'}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                            className="h-full w-full border-0"
                        />
                    )}
                </main>

                <aside className="flex min-h-0 flex-1 flex-col border-t border-slate-200 bg-white lg:w-[22rem] lg:flex-none lg:border-t-0 lg:border-l xl:w-96 dark:border-white/10 dark:bg-slate-950">
                    <div className="shrink-0 border-b border-slate-200 px-4 py-3 dark:border-white/10">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Course content</p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {course?.title || 'Lessons'} · {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}
                        </p>
                    </div>
                    <ol className="min-h-0 flex-1 overflow-y-auto">
                        {lessons.map((lesson, index) => {
                            const key = lessonKey(lesson, index);
                            const isActive = key === activeKey;
                            const locked = !lesson.videoUrl;

                            return (
                                <li key={key} className="border-b border-slate-100 dark:border-white/5">
                                    <button
                                        type="button"
                                        disabled={locked}
                                        onClick={() => selectLesson(lesson, index)}
                                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${isActive
                                            ? 'bg-[#04cccc]/10 dark:bg-[#04cccc]/15'
                                            : 'hover:bg-slate-50 dark:hover:bg-white/5'
                                            } ${locked ? 'cursor-not-allowed opacity-60' : ''}`}
                                    >
                                        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${isActive
                                            ? 'bg-[#04cccc] text-slate-950'
                                            : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                                            }`}>
                                            {isActive ? <Check className="h-3.5 w-3.5" /> : index + 1}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-medium text-slate-900 dark:text-white">
                                                {lesson.title}
                                            </span>
                                            <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                {lesson.duration && <span>{lesson.duration}</span>}
                                                {lesson.isPreview && <span className="font-semibold text-[#04cccc]">Preview</span>}
                                                {locked && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Lock className="h-3 w-3" />
                                                        Locked
                                                    </span>
                                                )}
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </aside>
            </div>
        </div>
    );
}
