import { useStore } from '../store'

// VI | EN language switch.
export default function LangToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useStore()
  return (
    <div className={`lang-toggle ${className}`} role="group" aria-label="Language / Ngôn ngữ">
      <button
        className={lang === 'vi' ? 'active' : ''}
        onClick={() => setLang('vi')}
        aria-pressed={lang === 'vi'}
      >
        VI
      </button>
      <span className="sep" aria-hidden="true">
        /
      </span>
      <button
        className={lang === 'en' ? 'active' : ''}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  )
}
