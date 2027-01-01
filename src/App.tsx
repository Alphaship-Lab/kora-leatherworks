import { RouterProvider, useRouter } from './context/RouterContext';
import { StoreProvider } from './context/StoreContext';
import { BagDrawer } from './components/BagDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PageBackBar } from './components/PageBackBar';
import { PromoSheet } from './components/PromoSheet';
import { SearchOverlay } from './components/SearchOverlay';
import { BagPage } from './pages/BagPage';
import { CarePage } from './pages/CarePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { PoliciesPage } from './pages/PoliciesPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { WishlistPage } from './pages/WishlistPage';

function AppRoutes() {
  const { pathname } = useRouter();
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  if (normalized === '/') {
    return <HomePage />;
  }
  if (normalized === '/shop') {
    return <ShopPage />;
  }
  if (normalized.startsWith('/product/')) {
    const rawId = normalized.slice('/product/'.length);
    let productId = rawId;
    try {
      productId = decodeURIComponent(rawId);
    } catch {
      productId = rawId;
    }
    return <ProductDetailPage productId={productId} />;
  }
  if (normalized === '/bag') {
    return <BagPage />;
  }
  if (normalized === '/checkout') {
    return <CheckoutPage />;
  }
  if (normalized === '/track') {
    return <TrackOrderPage />;
  }
  if (normalized === '/care') {
    return <CarePage />;
  }
  if (normalized === '/policies') {
    return <PoliciesPage />;
  }
  if (normalized === '/wishlist') {
    return <WishlistPage />;
  }
  return <HomePage />;
}

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <div className="flex min-h-screen flex-col bg-[#F7F4EE] text-[#1C1917]">
          <Header />
          <main className="flex-1">
            <PageBackBar />
            <AppRoutes />
          </main>
          <Footer />
          <SearchOverlay />
          <BagDrawer />
          <PromoSheet />
        </div>
      </StoreProvider>
    </RouterProvider>
  );
}
