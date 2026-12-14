'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { fetchMyCourses } from '@/lib/action/course';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Clock,
    CreditCard,
    PlayCircle
} from 'lucide-react';

function readEnrollments(response) {
    const payload = response?.data?.data || response?.data || [];
    return Array.isArray(payload) ? payload : [];
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function money(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return '$0';
    return `$${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export default function DashboardOverview() {
    const { data: session } = authClient.useSession();
    const [courses, setCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                setIsLoading(true);
                setLoadFailed(false);
                const response = await fetchMyCourses();
                if (active) setCourses(readEnrollments(response));
            } catch (error) {
                console.error('Error loading dashboard:', error);
                if (active) {
                    setCourses([]);
                    setLoadFailed(true);
                }
            } finally {
                if (active) setIsLoading(false);
            }
        };

        load();

        return () => {
            active = false;
        };
    }, []);

    const summary = useMemo(() => {
        const ready = courses.filter((item) => item.isAccessGranted);
        const pending = courses.filter((item) => item.paymentStatus === 'PENDING');
        const paid = courses.filter((item) => item.paymentStatus === 'SUCCESS');
        const spent = paid.reduce((total, item) => total + (Number(item.courseDetails?.price) || 0), 0);
        const lessons = ready.reduce((total, item) => total + (Number(item.courseDetails?.lessonCount) || 0), 0);

        return { ready, pending, spent, lessons };
    }, [courses]);

    const firstName = session?.user?.name?.trim().split(' ')[0] || 'there';

    if (isLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#04cccc]/20 border-t-[#04cccc]" />
            </div>
        );
    }

    return (
        <div className="mx-auto space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#04cccc]">Student dashboard</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">Welcome back, {firstName}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Your enrollments, payments, and lessons in one place.
                    </p>
                </div>
                <Link
                    href="/dashboard/user/courses"
                    className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#04cccc] hover:text-[#04cccc] dark:border-slate-800 dark:text-slate-200"
                >
                    My Courses
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>

            {loadFailed && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                    Your dashboard data could not be loaded. Refresh the page to try again.
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Enrolled" value={courses.length} hint="Purchases on this account" />
                <StatCard label="Ready to learn" value={summary.ready.length} hint="Access already granted" />
                <StatCard label="Lessons" value={summary.lessons} hint="Across courses you can open" />
                <StatCard label="Spent" value={money(summary.spent)} hint={summary.pending.length ? `${summary.pending.length} payment pending` : 'Successful payments'} />
            </div>

            <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Continue learning</h2>
                    {summary.ready.length > 0 && (
                        <Link href="/dashboard/user/courses" className="text-sm font-semibold text-[#04cccc] hover:underline">
                            View all
                        </Link>
                    )}
                </div>

                {summary.ready.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                        <BookOpen className="mx-auto mb-4 h-10 w-10 text-slate-400" />
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            {courses.length === 0 ? 'No courses yet' : 'No course is ready to open'}
                        </h3>
                        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                            {courses.length === 0
                                ? 'Enroll in a course and it will show up here with your lessons.'
                                : 'A payment is still pending. The course opens here once access is granted.'}
                        </p>
                        <Link
                            href="/courses"
                            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#04cccc] to-[#15a3a3] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#04cccc]/20"
                        >
                            Browse courses
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {summary.ready.slice(0, 3).map((item) => {
                            const details = item.courseDetails || {};
                            const firstLesson = Array.isArray(details.lessons) ? details.lessons[0] : null;

                            return (
                                <article key={item._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                    <div className="aspect-video bg-slate-200 dark:bg-slate-800">
                                        {details.image && (
                                            <img src={details.image} alt={details.title || 'Course'} className="h-full w-full object-cover" />
                                        )}
                                    </div>
                                    <div className="space-y-3 p-4">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {details.level && (
                                                <span className="rounded bg-[#04cccc]/10 px-2 py-0.5 text-xs font-medium text-[#04cccc]">
                                                    {details.level}
                                                </span>
                                            )}
                                            <span className="text-xs text-slate-500 dark:text-slate-400">{details.category || 'General'}</span>
                                        </div>
                                        <h3 className="line-clamp-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                                            {details.title || 'Untitled Course'}
                                        </h3>
                                        <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                                            {Number(details.lessonCount) > 0
                                                ? `${details.lessonCount} ${Number(details.lessonCount) === 1 ? 'lesson' : 'lessons'}`
                                                : 'Lessons coming soon'}
                                            {firstLesson?.title && firstLesson.title !== details.title ? ` · Starts with ${firstLesson.title}` : ''}
                                        </p>
                                        <Link
                                            href={`/courses/${item.courseId}/learn`}
                                            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#04cccc] to-[#15a3a3] px-4 py-2 text-sm font-bold text-white shadow-md shadow-[#04cccc]/20"
                                        >
                                            <PlayCircle className="h-4 w-4" />
                                            Continue
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {courses.length > 0 && (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">Recent purchases</h2>
                    </div>
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                        {courses.slice(0, 6).map((item) => (
                            <li key={item._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                        {item.courseDetails?.title || 'Untitled Course'}
                                    </p>
                                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5" />
                                            {formatDate(item.createdAt)}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <CreditCard className="h-3.5 w-3.5" />
                                            {item.gateway || 'Payment'}
                                        </span>
                                        <span className="font-semibold text-[#04cccc]">{money(item.courseDetails?.price)}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    {item.paymentStatus === 'SUCCESS' ? (
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                            <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                                        </span>
                                    ) : (
                                        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Pending</span>
                                    )}
                                    {item.isAccessGranted ? (
                                        <Link
                                            href={`/courses/${item.courseId}/learn`}
                                            className="text-sm font-semibold text-[#04cccc] hover:underline"
                                        >
                                            Open
                                        </Link>
                                    ) : (
                                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Awaiting payment</span>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}

function StatCard({ label, value, hint }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
        </div>
    );
}
