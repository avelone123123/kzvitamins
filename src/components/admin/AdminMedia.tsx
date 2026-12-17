import { useState } from 'react';
import { Trash2, Upload, Plus, FlaskConical, MessageSquareQuote } from 'lucide-react';
import { useStore } from '../../store/useStore';
interface AdminMediaProps {
  onNotify: (msg: string) => void;
}
export default function AdminMedia({ onNotify }: AdminMediaProps) {
  const {
    customerReviews,
    labTests,
    uploadImage,
    upsertCustomerReview,
    deleteCustomerReview,
    upsertLabTest,
    deleteLabTest,
  } = useStore();
  const [subTab, setSubTab] = useState<'reviews' | 'tests'>('reviews');
  const [revAuthor, setRevAuthor] = useState('');
  const [revSource, setRevSource] = useState('Telegram');
  const [revCaption, setRevCaption] = useState('');
  const [revImageUrl, setRevImageUrl] = useState('');
  const [uploadingRev, setUploadingRev] = useState(false);
  const [testTitle, setTestTitle] = useState('');
  const [testBrand, setTestBrand] = useState('Pharmacom Labs');
  const [testProduct, setTestProduct] = useState('');
  const [testDate, setTestDate] = useState('');
  const [testSummary, setTestSummary] = useState('');
  const [testImageUrl, setTestImageUrl] = useState('');
  const [uploadingTest, setUploadingTest] = useState(false);
  const handleUploadReviewImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingRev(true);
    try {
      const url = await uploadImage(file, 'reviews');
      setRevImageUrl(url);
      onNotify('Скриншот загружен');
    } catch {
      onNotify('Ошибка загрузки файла');
    } finally {
      setUploadingRev(false);
    }
  };
  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revImageUrl.trim()) {
      onNotify('Загрузите скриншот отзыва или вставьте URL');
      return;
    }
    await upsertCustomerReview({
      id: crypto.randomUUID(),
      author: revAuthor.trim(),
      sourceLabel: revSource.trim() || 'Telegram',
      caption: revCaption.trim(),
      imageUrl: revImageUrl.trim(),
      sortOrder: 0,
    });
    setRevAuthor('');
    setRevCaption('');
    setRevImageUrl('');
    onNotify('Отзыв добавлен');
  };
  const handleUploadTestImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTest(true);
    try {
      const url = await uploadImage(file, 'lab-tests');
      setTestImageUrl(url);
      onNotify('Фото теста загружено');
    } catch {
      onNotify('Ошибка загрузки файла');
    } finally {
      setUploadingTest(false);
    }
  };
  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim() || !testImageUrl.trim()) {
      onNotify('Укажите название теста и фото протокола');
      return;
    }
    await upsertLabTest({
      id: crypto.randomUUID(),
      title: testTitle.trim(),
      brand: testBrand.trim(),
      productName: testProduct.trim(),
      testDate: testDate.trim(),
      resultSummary: testSummary.trim(),
      imageUrl: testImageUrl.trim(),
      sortOrder: 0,
    });
    setTestTitle('');
    setTestProduct('');
    setTestDate('');
    setTestSummary('');
    setTestImageUrl('');
    onNotify('Тест добавлен');
  };
  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubTab('reviews')}
          className={`px-4 py-2 rounded-full text-sm font-bold inline-flex items-center gap-2 border ${
            subTab === 'reviews'
              ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
              : 'border-[var(--color-border)] bg-white text-[var(--color-ink)]'
          }`}
        >
          <MessageSquareQuote className="w-4 h-4" />
          Отзывы — скриншоты ({customerReviews.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('tests')}
          className={`px-4 py-2 rounded-full text-sm font-bold inline-flex items-center gap-2 border ${
            subTab === 'tests'
              ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
              : 'border-[var(--color-border)] bg-white text-[var(--color-ink)]'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          Тесты препаратов ({labTests.length})
        </button>
      </div>
      {subTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveReview} className="lg:col-span-5 surface-card p-5 space-y-3.5">
            <h2 className="text-lg font-bold">Добавить скриншот отзыва</h2>
            <div className="flex gap-2">
              <label className="btn btn-soft !min-h-[40px] px-4 text-xs cursor-pointer flex-1">
                <Upload className="w-4 h-4" />
                {uploadingRev ? 'Загрузка...' : 'Выбрать скриншот'}
                <input type="file" accept="image/*" onChange={handleUploadReviewImg} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              value={revImageUrl}
              onChange={(e) => setRevImageUrl(e.target.value)}
              placeholder="Или вставьте URL скриншота"
              className="input-field text-xs"
            />
            {revImageUrl && (
              <div className="w-24 h-24 rounded-xl overflow-hidden border border-[var(--color-border)]">
                <img src={revImageUrl} alt="Превью отзыва" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={revSource}
                onChange={(e) => setRevSource(e.target.value)}
                placeholder="Площадка (Telegram / Ashops / Do4a)"
                className="input-field text-sm"
              />
              <input
                type="text"
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Автор / Заказ (необязательно)"
                className="input-field text-sm"
              />
            </div>
            <textarea
              value={revCaption}
              onChange={(e) => setRevCaption(e.target.value)}
              placeholder="Краткая подпись (необязательно)"
              className="input-field min-h-[70px] text-sm"
            />
            <button type="submit" className="btn btn-primary w-full">
              <Plus className="w-4 h-4" />
              Опубликовать отзыв
            </button>
          </form>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {customerReviews.map((rev) => (
              <div key={rev.id} className="surface-card overflow-hidden flex flex-col">
                <div className="relative aspect-[4/3] bg-[#f1f5f9]">
                  <img src={rev.imageUrl} alt={rev.author || 'Отзыв'} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 tag bg-white text-[var(--color-ink)] border border-[var(--color-border)]">
                    {rev.sourceLabel}
                  </span>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{rev.author || 'Без подписи'}</p>
                    {rev.caption && <p className="text-xs text-[var(--color-muted)] truncate">{rev.caption}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCustomerReview(rev.id);
                      onNotify('Отзыв удалён');
                    }}
                    className="p-2 bg-[#fef2f2] text-[var(--color-danger)] rounded-lg shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {customerReviews.length === 0 && (
              <div className="sm:col-span-2 surface-card p-8 text-center text-sm text-[var(--color-muted)]">
                Загрузите первые скриншоты отзывов клиентов слева — они сразу появятся в разделе «Отзывы».
              </div>
            )}
          </div>
        </div>
      )}
      {subTab === 'tests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveTest} className="lg:col-span-5 surface-card p-5 space-y-3.5">
            <h2 className="text-lg font-bold">Добавить тест препарата</h2>
            <input
              type="text"
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              placeholder="Название (например, Хроматография Test E 300) *"
              className="input-field text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={testBrand}
                onChange={(e) => setTestBrand(e.target.value)}
                placeholder="Бренд"
                className="input-field text-sm"
              />
              <input
                type="text"
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
                placeholder="Дата / Партия"
                className="input-field text-sm"
              />
            </div>
            <input
              type="text"
              value={testProduct}
              onChange={(e) => setTestProduct(e.target.value)}
              placeholder="Препарат"
              className="input-field text-sm"
            />
            <label className="btn btn-soft !min-h-[40px] px-4 text-xs cursor-pointer w-full">
              <Upload className="w-4 h-4" />
              {uploadingTest ? 'Загрузка...' : 'Загрузить скан / фото теста'}
              <input type="file" accept="image/*" onChange={handleUploadTestImg} className="hidden" />
            </label>
            <input
              type="text"
              value={testImageUrl}
              onChange={(e) => setTestImageUrl(e.target.value)}
              placeholder="Или вставьте URL изображения"
              className="input-field text-xs"
            />
            {testImageUrl && (
              <div className="w-24 h-24 rounded-xl overflow-hidden border border-[var(--color-border)]">
                <img src={testImageUrl} alt="Превью теста" className="w-full h-full object-cover" />
              </div>
            )}
            <textarea
              value={testSummary}
              onChange={(e) => setTestSummary(e.target.value)}
              placeholder="Результат (например, 304 мг/мл — 101% соответствие)"
              className="input-field min-h-[70px] text-sm"
            />
            <button type="submit" className="btn btn-primary w-full">
              <Plus className="w-4 h-4" />
              Опубликовать тест
            </button>
          </form>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {labTests.map((t) => (
              <div key={t.id} className="surface-card overflow-hidden flex flex-col">
                <div className="relative aspect-[4/3] bg-[#f1f5f9]">
                  <img src={t.imageUrl} alt={t.title} className="w-full h-full object-cover" />
                  {t.brand && <span className="absolute top-2.5 left-2.5 tag tag-accent">{t.brand}</span>}
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{t.title}</p>
                    <p className="text-xs text-[var(--color-muted)] truncate">{t.resultSummary || t.productName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteLabTest(t.id);
                      onNotify('Тест удалён');
                    }}
                    className="p-2 bg-[#fef2f2] text-[var(--color-danger)] rounded-lg shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {labTests.length === 0 && (
              <div className="sm:col-span-2 surface-card p-8 text-center text-sm text-[var(--color-muted)]">
                Загрузите протоколы тестов и анализов хроматографии слева — они появятся на странице «Тесты препаратов».
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}