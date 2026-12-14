export default function PlayerLayout({ children }) {
    return (
        <div className="h-dvh overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
            {children}
        </div>
    );
}
