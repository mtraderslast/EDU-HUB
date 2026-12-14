import { isYouTubeUrl } from './youtube';

export const emptyLesson = (isPreview = false) => ({
    title: '',
    videoUrl: '',
    duration: '',
    isPreview,
    provider: 'youtube'
});

export const lessonKey = (lesson, index = 0) =>
    lesson?._id ? String(lesson._id) : `order-${lesson?.order ?? index}`;

export const lessonsFromCourse = (course) => {
    const stored = Array.isArray(course?.lessons) ? course.lessons : [];

    if (stored.length > 0) {
        const mapped = stored.map((lesson, index) => ({
            title: lesson.title || '',
            videoUrl: lesson.videoUrl || '',
            duration: lesson.duration || '',
            isPreview: Boolean(lesson.isPreview),
            provider: 'youtube',
            order: Number.isFinite(lesson.order) ? lesson.order : index,
            _id: lesson._id
        }));

        return [...mapped]
            .sort((left, right) => left.order - right.order)
            .map((lesson, index) => ({
                ...lesson,
                order: index
            }));
    }

    if (course?.videoUrl) {
        return [{
            title: course.title || 'Course video',
            videoUrl: course.videoUrl,
            duration: '',
            isPreview: true,
            provider: 'youtube',
            order: 0
        }];
    }

    return [emptyLesson(false)];
};

export const reindexLessons = (lessons) =>
    lessons.map((lesson, index) => ({
        ...lesson,
        order: index,
        provider: 'youtube',
        isPreview: Boolean(lesson.isPreview)
    }));

export const validateLessons = (lessons) => {
    if (!Array.isArray(lessons) || lessons.length === 0) {
        return 'Add at least one lesson';
    }

    for (let index = 0; index < lessons.length; index += 1) {
        const lesson = lessons[index];
        const label = `Lesson ${index + 1}`;

        if (String(lesson.title || '').trim().length < 2) {
            return `${label} needs a title of at least 2 characters`;
        }

        if (!isYouTubeUrl(String(lesson.videoUrl || '').trim())) {
            return `${label} needs a valid YouTube video URL`;
        }
    }

    return '';
};

export const lessonsForSubmit = (lessons) =>
    reindexLessons(lessons).map((lesson) => ({
        title: lesson.title.trim(),
        videoUrl: lesson.videoUrl.trim(),
        duration: String(lesson.duration || '').trim(),
        provider: 'youtube',
        isPreview: lesson.isPreview,
        order: lesson.order
    }));
