import type { Product } from '../types';
import { X, ShoppingCart, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
interface ProductModalProps {
  product: Product;
  onClose: () => void;
}
export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { addToCart } = useStore();
  const handleBuyNow = () => {
    const text = `Здравствуйте! Хочу купить: ${product.name} за ${product.price} тг.`;
    const url = `https://wa.me/77479513923?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  const handleAddToCart = () => {
    addToCart(product);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/50 backdrop-blur-md p-2 rounded-full text-white hover:bg-black/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="relative w-full aspect-[4/3] bg-neutral-800 rounded-t-3xl overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-600 text-lg">Нет фото</div>
          )}
          {product.category && (
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full">
              {product.category}
            </div>
          )}
        </div>
        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">{product.name}</h2>
            <p className="text-neutral-400 text-base leading-relaxed">{product.description}</p>
          </div>
          <div className="text-4xl font-black">{product.price.toLocaleString()} тг</div>
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-white text-black hover:bg-neutral-200 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              В корзину
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-green-600 hover:bg-green-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Купить сейчас
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
