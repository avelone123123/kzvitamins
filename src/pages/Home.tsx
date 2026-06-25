import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Product } from '../types';
import { MessageCircle, ShoppingCart } from 'lucide-react';
import ProductModal from '../components/ProductModal';
export default function Home() {
  const { products, combos, addToCart, settings } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const handleBuy = (name: string, price: number) => {
    const text = `Здравствуйте! Хочу купить: ${name} за ${price} тг.`;
    const url = `https://wa.me/77479513923?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  return (
    <div className="space-y-16">
      <section className="text-center space-y-6 py-12">
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-neutral-600">
          {settings.heroTitle}
        </h1>
        <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
          {settings.heroSubtitle}
        </p>
      </section>
      {combos.length > 0 && (
        <section>
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <span className="bg-red-500 w-2 h-8 rounded-full"></span>
            Выгодные Комбо
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {combos.map((combo) => (
              <div key={combo.id} className="bg-gradient-to-br from-neutral-800 to-neutral-900 border border-neutral-800 rounded-3xl p-6 flex flex-col md:flex-row gap-6 shadow-2xl hover:border-neutral-600 transition-all group">
                <div className="w-full md:w-1/2 rounded-2xl overflow-hidden bg-neutral-800 relative">
                  {combo.imageUrl ? (
                    <img
                      src={combo.imageUrl}
                      alt={combo.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[200px] flex items-center justify-center text-neutral-600">Нет фото</div>
                  )}
                  <div className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Акция
                  </div>
                </div>
                <div className="w-full md:w-1/2 flex flex-col justify-center">
                  <h3 className="text-2xl font-bold mb-2">{combo.name}</h3>
                  <p className="text-neutral-400 mb-6">{combo.description}</p>
                  <div className="mt-auto">
                    <p className="text-3xl font-black text-white mb-4">{combo.discountPrice.toLocaleString()} тг</p>
                    <button
                      onClick={() => handleBuy(combo.name, combo.discountPrice)}
                      className="w-full bg-white text-black hover:bg-neutral-200 py-4 px-6 rounded-2xl font-bold flex justify-center items-center gap-2 transition-all"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Купить сейчас
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
          <span className="bg-blue-500 w-2 h-8 rounded-full"></span>
          Каталог товаров
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl p-5 hover:border-neutral-600 transition-all flex flex-col group cursor-pointer"
              onClick={() => setSelectedProduct(product)}
            >
              <div className="aspect-square rounded-2xl overflow-hidden bg-neutral-800 mb-5 relative">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-600">Нет фото</div>
                )}
                {product.category && (
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full">
                    {product.category}
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col">
                <h3 className="text-xl font-bold mb-2 line-clamp-2">{product.name}</h3>
                <p className="text-neutral-400 text-sm mb-6 flex-1 line-clamp-3">{product.description}</p>
                <div className="flex items-center justify-between mt-auto gap-4">
                  <span className="text-2xl font-bold">{product.price.toLocaleString()} тг</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                    className="bg-white hover:bg-neutral-200 text-black p-3 rounded-2xl transition-colors shadow-lg flex-shrink-0"
                    title="Добавить в корзину"
                  >
                    <ShoppingCart className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}
