import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, ShieldCheck, ZoomIn, X, Send, ExternalLink } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { LabTestItem } from '../types';
export default function TestsPage() {
  const { labTests, settings } = useStore();
  const [brandFilter, setBrandFilter] = useState('');
  const [selected, setSelected] = useState<LabTestItem | null>(null);
  useEffect(() => {
    document.title = 'Тесты препаратов и хроматография — KZVitamins';
  }, []);
  const brands = [...new Set(labTests.map((t) => t.brand).filter(Boolean))];
  const filtered = brandFilter ? labTests.filter((t) => t.brand === brandFilter) : labTests;
  return (
    <div className="space-y-8">
      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
        <Link to="/" className="hover:text-[var(--color-ink)]">Главная</Link>
        <span>/</span>
        <span className="text-[var(--color-ink)] font-semibold">Тесты препаратов</span>
      </div>
      <section className="clinical-panel p-6 sm:p-10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-bold uppercase tracking-wider">
              <FlaskConical className="w-4 h-4" />
              Хроматография и лабораторный контроль
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[var(--color-ink)]">
              Тесты препаратов
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
              Всё сырьё проверяется методом хроматографии до запуска в производство, а готовые партии PHARMACOM LABS и HILMA BIOCARE проходят независимый лабораторный контроль концентрации.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[var(--color-border)] text-xs sm:text-sm font-semibold text-[var(--color-accent)] shadow-xs shrink-0">
            <ShieldCheck className="w-4 h-4" />
            100% соответствие заявленной дозировке
          </div>
        </div>
        {brands.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setBrandFilter('')}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                !brandFilter
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-ink)]'
              }`}
            >
              Все бренды
            </button>
            {brands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrandFilter(b)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                  brandFilter === b
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-ink)]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        )}
      </section>
      {filtered.length > 0 ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((test) => (
            <button
              key={test.id}
              type="button"
              onClick={() => setSelected(test)}
              className="surface-card overflow-hidden text-left flex flex-col group"
            >
              <div className="relative w-full aspect-[4/3] bg-[#f1f5f9] overflow-hidden">
                <img
                  src={test.imageUrl}
                  alt={test.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                {test.brand && (
                  <span className="absolute top-3 left-3 tag tag-accent">{test.brand}</span>
                )}
                <span className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-white/90 text-[var(--color-ink)] border border-[var(--color-border)] flex items-center justify-center shadow-xs">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>
              <div className="p-4 space-y-1.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                  <span>{test.productName || 'Лабораторный тест'}</span>
                  {test.testDate && <span>{test.testDate}</span>}
                </div>
                <h2 className="font-bold text-base text-[var(--color-ink)]">{test.title}</h2>
                {test.resultSummary && (
                  <p className="text-sm text-[var(--color-muted)] line-clamp-3">{test.resultSummary}</p>
                )}
              </div>
            </button>
          ))}
        </section>
      ) : (
        <section className="surface-card p-8 sm:p-12 text-center space-y-4">
          <FlaskConical className="w-10 h-10 text-[var(--color-accent)] mx-auto" />
          <h2 className="text-xl font-bold text-[var(--color-ink)]">Протоколы тестов добавляются</h2>
          <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-xl mx-auto leading-relaxed">
            Свежие отчёты и анализы хроматографии публикуются в этом разделе, а также в нашем Telegram-канале и на форумах.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <a href={settings.telegramChannelUrl} target="_blank" rel="noreferrer" className="btn btn-telegram rounded-full">
              <Send className="w-4 h-4" />
              Telegram-канал
            </a>
            <a href={settings.forumUrl} target="_blank" rel="noreferrer" className="btn btn-secondary rounded-full">
              <ExternalLink className="w-4 h-4" />
              Ветка Ashops
            </a>
          </div>
        </section>
      )}
      {selected && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div className="overlay-backdrop" />
          <div
            className="relative bg-white rounded-2xl max-w-3xl w-full max-h-[90dvh] overflow-hidden shadow-[var(--shadow-elevated)] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--color-border)]">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[var(--color-ink)] truncate">{selected.title}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  {[selected.brand, selected.productName, selected.testDate].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="h-9 w-9 rounded-full border border-[var(--color-border)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                aria-label="Закрыть просмотр"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto bg-[#f8fafc] flex flex-col items-center gap-3">
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="max-h-[70vh] w-auto rounded-xl object-contain"
              />
              {selected.resultSummary && (
                <p className="text-sm text-[var(--color-ink)] text-center max-w-xl">{selected.resultSummary}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}