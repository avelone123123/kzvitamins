import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareQuote, ExternalLink, Send, ZoomIn, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { CustomerReviewItem } from '../types';
export default function ReviewsPage() {
  const { customerReviews, settings } = useStore();
  const [selected, setSelected] = useState<CustomerReviewItem | null>(null);
  useEffect(() => {
    document.title = 'Отзывы покупателей — KZVitamins';
  }, []);
  return (
    <div className="space-y-8">
      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
        <Link to="/" className="hover:text-[var(--color-ink)]">Главная</Link>
        <span>/</span>
        <span className="text-[var(--color-ink)] font-semibold">Отзывы</span>
      </div>
      <section className="clinical-panel p-6 sm:p-10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-bold uppercase tracking-wider">
              <MessageSquareQuote className="w-4 h-4" />
              Скриншоты от покупателей
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[var(--color-ink)]">
              Отзывы клиентов KZVitamins
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
              Здесь публикуются реальные скриншоты переписок, фото полученных заказов и отзывы спортсменов с профильных форумов и Telegram.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={settings.forumUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary rounded-full text-xs sm:text-sm"
            >
              <ExternalLink className="w-4 h-4 text-[var(--color-accent)]" />
              Ветка Ashops
            </a>
            <a
              href={settings.forumDo4aUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary rounded-full text-xs sm:text-sm"
            >
              <ExternalLink className="w-4 h-4 text-[var(--color-accent)]" />
              Ветка Do4a
            </a>
            <a
              href={settings.telegramChannelUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-telegram rounded-full text-xs sm:text-sm"
            >
              <Send className="w-4 h-4" />
              Telegram-канал
            </a>
          </div>
        </div>
      </section>
      {customerReviews.length > 0 ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {customerReviews.map((rev) => (
            <button
              key={rev.id}
              type="button"
              onClick={() => setSelected(rev)}
              className="surface-card overflow-hidden text-left flex flex-col group"
            >
              <div className="relative w-full aspect-[4/5] bg-[#f1f5f9] overflow-hidden">
                <img
                  src={rev.imageUrl}
                  alt={rev.caption || rev.author || 'Отзыв покупателя'}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 tag bg-white/95 text-[var(--color-ink)] border border-[var(--color-border)] shadow-xs">
                  {rev.sourceLabel || 'Telegram'}
                </span>
                <span className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-white/90 text-[var(--color-ink)] border border-[var(--color-border)] flex items-center justify-center shadow-xs">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>
              {(rev.author || rev.caption) && (
                <div className="p-4 space-y-1">
                  {rev.author && <p className="font-bold text-sm text-[var(--color-ink)]">{rev.author}</p>}
                  {rev.caption && <p className="text-sm text-[var(--color-muted)] line-clamp-3">{rev.caption}</p>}
                </div>
              )}
            </button>
          ))}
        </section>
      ) : (
        <section className="surface-card p-8 sm:p-12 text-center space-y-4">
          <MessageSquareQuote className="w-10 h-10 text-[var(--color-accent)] mx-auto" />
          <h2 className="text-xl font-bold text-[var(--color-ink)]">Галерея отзывов пополняется</h2>
          <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-xl mx-auto leading-relaxed">
            Скриншоты сообщений покупателей загружаются через панель управления. Актуальные отзывы и обсуждения также всегда открыты на наших ветках форумов:
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <a href={settings.forumUrl} target="_blank" rel="noreferrer" className="btn btn-primary rounded-full">
              Форум Ashops
              <ExternalLink className="w-4 h-4" />
            </a>
            <a href={settings.forumDo4aUrl} target="_blank" rel="noreferrer" className="btn btn-secondary rounded-full">
              Форум Do4a
              <ExternalLink className="w-4 h-4" />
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
                <p className="font-bold text-sm text-[var(--color-ink)] truncate">
                  {selected.author || 'Отзыв покупателя'}
                </p>
                <p className="text-xs text-[var(--color-muted)]">{selected.sourceLabel || 'Telegram'}</p>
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
                alt={selected.caption || selected.author || 'Скриншот отзыва'}
                className="max-h-[70vh] w-auto rounded-xl object-contain"
              />
              {selected.caption && (
                <p className="text-sm text-[var(--color-ink)] text-center max-w-xl">{selected.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}