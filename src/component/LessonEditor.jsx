'use client';

import { ChevronDown, ChevronUp, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { emptyLesson, reindexLessons } from '@/lib/lessons';

const fieldClass =
    'w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#04cccc]';

export default function LessonEditor({ lessons, setLessons, error }) {
    const updateLesson = (index, patch) => {
        setLessons(lessons.map((lesson, lessonIndex) => (
            lessonIndex === index ? { ...lesson, ...patch } : lesson
        )));
    };

    const moveLesson = (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= lessons.length) return;

        const next = [...lessons];
        const [moved] = next.splice(index, 1);
        next.splice(target, 0, moved);
        setLessons(reindexLessons(next));
    };

    const removeLesson = (index) => {
        if (lessons.length === 1) return;
        setLessons(reindexLessons(lessons.filter((_, lessonIndex) => lessonIndex !== index)));
    };

    return (
        <section className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 p-4 sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Course lessons</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
                        Add one YouTube link per topic. Every lesson stays locked until you turn on Free preview. Visitors can watch only the lessons you mark as preview.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setLessons([...lessons, emptyLesson(false)])}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#04cccc] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15a3a3]"
                >
                    <Plus className="h-4 w-4" />
                    Add lesson
                </button>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="space-y-3">
                {lessons.map((lesson, index) => (
                    <article
                        key={`lesson-${index}`}
                        className={`rounded-xl border bg-white p-4 dark:bg-slate-900 ${lesson.isPreview
                            ? 'border-[#04cccc] shadow-sm shadow-[#04cccc]/10'
                            : 'border-slate-200 dark:border-slate-800'
                            }`}
                    >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {index + 1}
                                </span>
                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {lesson.title.trim() || 'Untitled lesson'}
                                </span>
                                {lesson.isPreview && (
                                    <span className="rounded-full bg-[#04cccc]/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#04cccc]">
                                        Free preview
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => moveLesson(index, -1)}
                                    disabled={index === 0}
                                    className="rounded-md p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                                    title="Move up"
                                >
                                    <ChevronUp className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => moveLesson(index, 1)}
                                    disabled={index === lessons.length - 1}
                                    className="rounded-md p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                                    title="Move down"
                                >
                                    <ChevronDown className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => removeLesson(index)}
                                    disabled={lessons.length === 1}
                                    className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-500 disabled:opacity-30 dark:hover:bg-red-500/10"
                                    title="Remove lesson"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <label className="block md:col-span-2">
                                <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">Title *</span>
                                <input
                                    value={lesson.title}
                                    onChange={(event) => updateLesson(index, { title: event.target.value })}
                                    className={fieldClass}
                                    placeholder="e.g. Setting up the project"
                                />
                            </label>
                            <label className="block md:col-span-2">
                                <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">YouTube URL *</span>
                                <input
                                    value={lesson.videoUrl}
                                    onChange={(event) => updateLesson(index, { videoUrl: event.target.value })}
                                    className={fieldClass}
                                    placeholder="https://www.youtube.com/watch?v=..."
                                />
                            </label>
                            <label className="block">
                                <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">Duration</span>
                                <input
                                    value={lesson.duration}
                                    onChange={(event) => updateLesson(index, { duration: event.target.value })}
                                    className={fieldClass}
                                    placeholder="10:00"
                                    maxLength={30}
                                />
                            </label>
                            <div className="flex items-end">
                                <button
                                    type="button"
                                    onClick={() => updateLesson(index, { isPreview: !lesson.isPreview })}
                                    className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold ${lesson.isPreview
                                        ? 'border-[#04cccc] bg-[#04cccc]/10 text-[#0f766e] dark:text-[#04cccc]'
                                        : 'border-slate-300 text-slate-600 hover:border-[#04cccc] dark:border-slate-700 dark:text-slate-300'
                                        }`}
                                >
                                    {lesson.isPreview ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                                    {lesson.isPreview ? 'Free preview is on' : 'Locked — turn on free preview'}
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
