import React from 'react';
import { FegasurProvider, useFegasur } from './context/FegasurContext';
import { Header } from './components/layout/Header';
import { Navigation } from './components/layout/Navigation';
import { Footer } from './components/layout/Footer';
import { TicketDesignerModule } from './components/modules/admin/TicketDesignerModule';
import { POSTerminalModule } from './components/modules/pos/POSTerminalModule';
import { AccessControlModule } from './components/modules/access/AccessControlModule';
import { FinancialLedgerModule } from './components/modules/ledger/FinancialLedgerModule';

const MainContent: React.FC = () => {
  const { activeModule } = useFegasur();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-[calc(100vh-220px)]">
      {activeModule === 'DESIGNER' && <TicketDesignerModule />}
      {activeModule === 'POS' && <POSTerminalModule />}
      {activeModule === 'ACCESS' && <AccessControlModule />}
      {activeModule === 'LEDGER' && <FinancialLedgerModule />}
    </main>
  );
};

export function App() {
  return (
    <FegasurProvider>
      <div className="min-h-screen flex flex-col bg-stone-50/80 text-slate-900 selection:bg-emerald-600 selection:text-white font-sans">
        <Header />
        <Navigation />
        <MainContent />
        <Footer />
      </div>
    </FegasurProvider>
  );
}

export default App;
