import { useState } from 'react';
import { CheckCircle2, Clock, Download, Search, Trash2, Copy } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { isOrderCompleted } from '../../lib/mappers';
import { formatKzt } from '../../lib/utils';
interface AdminOrdersProps {
  onNotify: (msg: string) => void;
}
export default function AdminOrders({ onNotify }: AdminOrdersProps) {
  const { orders, updateOrderStatus, deleteOrder } = useStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [search, setSearch] = useState('');
  const pendingCount = orders.filter((o) => !isOrderCompleted(o.status)).length;
  const completedCount = orders.filter((o) => isOrderCompleted(o.status)).length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const completedRevenue = orders.filter((o) => isOrderCompleted(o.status)).reduce((sum, o) => sum + o.total, 0);
  const filtered = orders.filter((o) => {
    const done = isOrderCompleted(o.status);
    if (filter === 'pending' && done) return false;
    if (filter === 'completed' && !done) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${o.orderNumber} ${o.customerName} ${o.phone} ${o.city}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const handleExportCsv = () => {
    const headers = ['Номер', 'Дата', 'Статус', 'Клиент', 'Телефон', 'Город', 'Доставка', 'Адрес', 'Оплата', 'Промокод', 'Сумма'];
    const rows = filtered.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleString('ru-RU'),
      isOrderCompleted(o.status) ? 'Исполнен' : 'Не исполнен',
      o.customerName,
      o.phone,
      o.city,
      o.deliveryMethod,
      o.address,
      o.paymentMethod,
      o.promoCode,
      String(o.total),
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((c) => `"${String(c || '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kzvitamins-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="surface-card p-4">
          <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Всего заказов</p>
          <p className="price text-2xl mt-1 text-[var(--color-ink)]">{orders.length}</p>
        </div>
        <div className="surface-card p-4 border-amber-200 bg-amber-50/40">
          <p className="text-xs font-bold uppercase text-amber-800">Не исполнены</p>
          <p className="price text-2xl mt-1 text-amber-900">{pendingCount}</p>
        </div>
        <div className="surface-card p-4 border-emerald-200 bg-emerald-50/40">
          <p className="text-xs font-bold uppercase text-emerald-800">Исполнены</p>
          <p className="price text-2xl mt-1 text-emerald-900">{completedCount}</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-bold uppercase text-[var(--color-muted)]">Сумма (Исполнено / Все)</p>
          <p className="price text-lg mt-1 text-[var(--color-ink)]">
            {formatKzt(completedRevenue)} <span className="text-xs text-[var(--color-muted)] font-normal">/ {formatKzt(totalRevenue)}</span>
          </p>
        </div>
      </div>
      <div className="surface-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `Все (${orders.length})` },
              { id: 'pending', label: `Не исполнен (${pendingCount})` },
              { id: 'completed', label: `Исполнен (${completedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
                  filter === tab.id
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:bg-[#f8fafc]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleExportCsv} className="btn btn-secondary !min-h-[38px] px-4 text-xs">
            <Download className="w-4 h-4" />
            Экспорт CSV
          </button>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--color-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по номеру заказа, имени, телефону или городу..."
            className="input-field !pl-10 !min-h-[42px] text-sm"
          />
        </div>
      </div>
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="surface-card p-8 text-center text-sm text-[var(--color-muted)]">Заказов в этой вкладке нет</div>
        ) : (
          filtered.map((order) => {
            const done = isOrderCompleted(order.status);
            return (
              <div key={order.id} className="surface-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="price font-bold text-base text-[var(--color-ink)]">{order.orderNumber}</span>
                    <span className="text-xs text-[var(--color-muted)]">
                      {new Date(order.createdAt).toLocaleString('ru-RU')}
                    </span>
                    <span className={`tag ${done ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                      {done ? 'Исполнен' : 'Не исполнен'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = done ? 'new' : 'completed';
                        await updateOrderStatus(order.id, next);
                        onNotify(next === 'completed' ? `Заказ ${order.orderNumber} отмечен исполненным` : `Заказ ${order.orderNumber} возвращён в неисполненные`);
                      }}
                      className={`btn !min-h-[38px] px-4 text-xs rounded-full ${
                        done ? 'btn-secondary' : 'btn-primary'
                      }`}
                    >
                      {done ? <Clock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                      {done ? 'Снять отметку' : 'Отметить исполненным'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`${order.orderNumber} | ${order.customerName} | ${order.phone} | ${formatKzt(order.total)}`);
                        onNotify('Данные заказа скопированы');
                      }}
                      className="p-2 rounded-lg bg-[#f5f5f4] hover:bg-[#e7e5e4]"
                      title="Скопировать"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Удалить заказ ${order.orderNumber}?`)) return;
                        await deleteOrder(order.id);
                        onNotify('Заказ удалён');
                      }}
                      className="p-2 rounded-lg bg-[#fef2f2] hover:bg-[#fee2e2] text-[var(--color-danger)]"
                      title="Удалить заказ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-sm grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--color-ink)]">
                  <p><span className="text-[var(--color-muted)]">Клиент:</span> {order.customerName} ({order.phone})</p>
                  <p><span className="text-[var(--color-muted)]">Доставка:</span> {order.city} · {order.deliveryMethod} {order.address}</p>
                  <p><span className="text-[var(--color-muted)]">Оплата:</span> {order.paymentMethod}</p>
                  <p><span className="text-[var(--color-muted)]">Сумма:</span> <span className="price">{formatKzt(order.total)}</span> {order.promoCode && `(промо: ${order.promoCode})`}</p>
                </div>
                {order.comment && (
                  <p className="text-xs text-[var(--color-muted)] bg-[#f8fafc] px-3 py-2 rounded-lg border border-[var(--color-border)]">
                    Комментарий: {order.comment}
                  </p>
                )}
                {(order.utmSource || order.utmCampaign) && (
                  <p className="text-xs text-[var(--color-accent)] font-semibold">
                    UTM: {[order.utmSource, order.utmMedium, order.utmCampaign].filter(Boolean).join(' / ')}
                  </p>
                )}
                <div className="bg-[#f7f8f6] rounded-xl p-3 text-xs space-y-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{item.name} {item.variantLabel ? `(${item.variantLabel})` : ''} × {item.quantity}</span>
                      <span className="price">{formatKzt(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}