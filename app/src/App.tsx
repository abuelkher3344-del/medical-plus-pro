import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { api, getStorageMode } from './services/api';
import { getEffectiveFlags } from './services/seedData';
import { AdminPanelView } from './views/AdminPanelView';
import { AuthAccountsView } from './views/AuthAccountsView';
import { CartInvoiceView } from './views/CartInvoiceView';
import { ClinicsView } from './views/ClinicsView';
import { DepartmentsView } from './views/DepartmentsView';
import { DialysisView } from './views/DialysisView';
import { DoctorsDivisionView } from './views/DoctorsDivisionView';
import { HomeExplorerView } from './views/HomeExplorerView';
import { HospitalWingView } from './views/HospitalWingView';
import { LabView } from './views/LabView';
import { NursingDivisionView } from './views/NursingDivisionView';
import { OwnerFeatureLocksView } from './views/OwnerFeatureLocksView';
import { PharmacyDivisionView } from './views/PharmacyDivisionView';
import { RadiologyView } from './views/RadiologyView';
import { ReportsA4View } from './views/ReportsA4View';
import { SecurityGatesView } from './views/SecurityGatesView';
import { StaffHrDivisionView } from './views/StaffHrDivisionView';
import { VeterinaryView } from './views/VeterinaryView';
import type { BootstrapData, CartItem, NavTab } from './types';

export function App() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [slotRefreshTrigger, setSlotRefreshTrigger] = useState(0);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('medicalplus_theme') === 'dark';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('medicalplus_cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('medicalplus_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('medicalplus_cart', JSON.stringify(cart));
  }, [cart]);

  const refreshBootstrap = async () => {
    const res = await api.bootstrap();
    setData(res);
  };

  useEffect(() => {
    refreshBootstrap();
  }, []);

  // Hard guard: immediately leave any tab whose feature was locked
  useEffect(() => {
    if (!data) return;
    const eff = getEffectiveFlags(data.featureFlags);
    if (
      (activeTab === 'hospital' && !eff.hospital) ||
      (activeTab === 'clinics' && !eff.clinics) ||
      (activeTab === 'doctors' && !eff.doctors) ||
      (activeTab === 'nursing' && !eff.nursing) ||
      (activeTab === 'pharmacy' && !eff.pharmacy) ||
      (activeTab === 'security' && !eff.security) ||
      (activeTab === 'staff_hr' && !eff.staffHr) ||
      (activeTab === 'lab' && !eff.lab) ||
      (activeTab === 'radiology' && !eff.radiology) ||
      (activeTab === 'dialysis' && !eff.dialysis) ||
      (activeTab === 'veterinary' && !eff.vet) ||
      (activeTab === 'reports' && !eff.reports)
    ) {
      setActiveTab('home');
    }
  }, [data, activeTab]);

  const handleAddToCart = (item: Omit<CartItem, 'cartId'>) => {
    const cartId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCart((prev) => [...prev, { ...item, cartId }]);
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-teal-700 font-black">
        جاري تحميل منظومة ميديكال بلس برو...
      </div>
    );
  }

  const eff = getEffectiveFlags(data.featureFlags);
  const cartTotal = cart.reduce((s, i) => s + i.priceEgp, 0);

  return (
    <div dir="rtl" className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        facility={data.facility}
        flags={data.featureFlags}
        user={data.user}
        cartCount={cart.length}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          data={data}
          user={data.user}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((v) => !v)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectTab={setActiveTab}
          onSelectSpecialty={setSelectedSpecialtyId}
          cartCount={cart.length}
          cartTotalEgp={cartTotal}
          storageMode={getStorageMode()}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'home' && (
            <HomeExplorerView
              data={data}
              onSelectTab={setActiveTab}
              onSelectSpecialty={setSelectedSpecialtyId}
            />
          )}
          {activeTab === 'departments' && (eff.human || eff.vet) && (
            <DepartmentsView
              data={data}
              onSelectSpecialty={setSelectedSpecialtyId}
              onSelectTab={setActiveTab}
            />
          )}
          {activeTab === 'hospital' && eff.hospital && (
            <HospitalWingView
              data={data}
              onAddToCart={handleAddToCart}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'clinics' && eff.clinics && (
            <ClinicsView
              data={data}
              selectedSpecialtyId={selectedSpecialtyId}
              onChangeSpecialty={setSelectedSpecialtyId}
              onAddToCart={handleAddToCart}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'doctors' && eff.doctors && (
            <DoctorsDivisionView
              data={data}
              onAddToCart={handleAddToCart}
              onSelectTab={setActiveTab}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'nursing' && eff.nursing && (
            <NursingDivisionView
              data={data}
              user={data.user}
              onRefresh={refreshBootstrap}
            />
          )}
          {activeTab === 'pharmacy' && eff.pharmacy && (
            <PharmacyDivisionView
              data={data}
              user={data.user}
              onAddToCart={handleAddToCart}
              onRefresh={refreshBootstrap}
            />
          )}
          {activeTab === 'security' && eff.security && (
            <SecurityGatesView
              data={data}
              user={data.user}
              onRefresh={refreshBootstrap}
            />
          )}
          {activeTab === 'staff_hr' && eff.staffHr && (
            <StaffHrDivisionView
              data={data}
              user={data.user}
              onRefresh={refreshBootstrap}
            />
          )}
          {activeTab === 'lab' && eff.lab && (
            <LabView
              data={data}
              onAddToCart={handleAddToCart}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'radiology' && eff.radiology && (
            <RadiologyView
              data={data}
              onAddToCart={handleAddToCart}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'dialysis' && eff.dialysis && (
            <DialysisView
              data={data}
              onAddToCart={handleAddToCart}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'veterinary' && eff.vet && (
            <VeterinaryView
              data={data}
              onAddToCart={handleAddToCart}
              slotRefreshTrigger={slotRefreshTrigger}
            />
          )}
          {activeTab === 'cart' && (
            <CartInvoiceView
              data={data}
              user={data.user}
              cart={cart}
              onRemoveItem={(id) => setCart((prev) => prev.filter((x) => x.cartId !== id))}
              onClearCart={() => setCart([])}
              onBookingCreated={() => setSlotRefreshTrigger((n) => n + 1)}
            />
          )}
          {activeTab === 'reports' && eff.reports && (
            <ReportsA4View data={data} user={data.user} />
          )}
          {activeTab === 'auth' && (
            <AuthAccountsView
              data={data}
              user={data.user}
              onAuthChange={refreshBootstrap}
            />
          )}
          {activeTab === 'admin' && (
            <AdminPanelView
              data={data}
              user={data.user}
              onRefresh={refreshBootstrap}
            />
          )}
          {activeTab === 'owner_locks' && (
            <OwnerFeatureLocksView data={data} onRefresh={refreshBootstrap} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
