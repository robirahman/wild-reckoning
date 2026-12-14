import { useThemeStore } from '../store/themeStore';

/** Light/dark switch. A className replaces the default look (the game header styles its own buttons). */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useThemeStore();
  return (
    <button
      type="button"
      onClick={toggle}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className={className}
      style={className ? undefined : {
        background: 'none',
        border: '1px solid var(--color-border)',
        borderRadius: 3,
        padding: '4px 10px',
        fontFamily: 'var(--font-ui)',
        fontSize: '0.8rem',
        cursor: 'pointer',
        color: 'var(--color-text)',
      }}
    >
      {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
    </button>
  );
}
