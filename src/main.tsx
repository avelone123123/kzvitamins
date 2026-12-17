import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import Layout from './components/Layout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductPage from './pages/ProductPage';
import Checkout from './pages/Checkout';
import InfoPage from './pages/InfoPage';
import ReviewsPage from './pages/ReviewsPage';
import TestsPage from './pages/TestsPage';
const BridgePage = lazy(() => import('./pages/BridgePage'));
const Admin = lazy(() => import('./pages/Admin'));
registerSW({ immediate: true });
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-[var(--color-muted)]">Загрузка...</div>}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="catalog/:category" element={<Catalog />} />
            <Route path="product/:slug" element={<ProductPage />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="delivery" element={<InfoPage kind="delivery" />} />
            <Route path="about" element={<InfoPage kind="about" />} />
            <Route path="contacts" element={<InfoPage kind="contacts" />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="tests" element={<TestsPage />} />
            <Route path="returns" element={<InfoPage kind="returns" />} />
            <Route path="privacy" element={<InfoPage kind="privacy" />} />
            <Route path="offer" element={<InfoPage kind="offer" />} />
            <Route path="go" element={<BridgePage />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);