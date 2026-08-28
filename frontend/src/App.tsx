import React from 'react';
import { FegasurProvider, useFegasur } from './context/FegasurContext';
import { Header } from './components/layout/Header';
import { Navigation } from './components/layout/Navigation';
import { Footer } from './components/layout/Footer';
import { TicketDesignerModule } from './components/modules/admin/TicketDesignerModule';
import { POSTerminalModule } from './components/modules/pos/POSTerminalModule';
import { AccessControlModule } from './components/modules/access/AccessControlModule';
import { FinancialLedgerModule } from './components/modules/ledger/FinancialLedgerModule';

const AppContent: React.FC = () => {
  const { activeModule } = useFegasur();

  return (
    <div className="min-h-screen flex flex-col bg-stone-100/70 font-sans text-slate-900 selection:bg-amber-200 selection:text-amber-950">
      {/* Top Header */}
      <Header />
      
      {/* Sleek Sub-Navigation */}
      <Navigation />

      {/* Main Full-Width Application Viewport */}
      <main className="flex-1 w-full max-w-[1680px] mx-auto px-3 sm:px-5 lg:px-7 py-4">
        {activeModule === 'DESIGNER' && <TicketDesignerModule />}
        {activeModule === 'POS' && <POSTerminalModule />}
        {activeModule === 'ACCESS' && <AccessControlModule />}
        {activeModule === 'LEDGER' && <FinancialLedgerModule />}
      </main>

      {/* Institutional Footer */}
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <FegasurProvider>
      <AppContent />
    </FegasurProvider>
  );
};

export default App;
