import React, { useState, useEffect } from 'react';
import { FegasurProvider, useFegasur } from './context/FegasurContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ExecutiveDashboardModule } from './components/modules/dashboard/ExecutiveDashboardModule';
import { TicketDesignerModule } from './components/modules/admin/TicketDesignerModule';
import { InvitationsModule } from './components/modules/admin/InvitationsModule';
import { POSTerminalModule } from './components/modules/pos/POSTerminalModule';
import { AccessControlModule } from './components/modules/access/AccessControlModule';
import { FinancialLedgerModule } from './components/modules/ledger/FinancialLedgerModule';
import { LoginScreen } from './components/auth/LoginScreen';

const AppContent: React.FC = () => {
  const { activeModule, isAuthenticated } = useFegasur();
  
  // Si no está autenticado, mostrar pantalla de login según perfil
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Persistencia del estado colapsado del Sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('fegasur_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('fegasur_sidebar_collapsed', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 font-sans antialiased flex flex-col relative overflow-x-hidden selection:bg-emerald-500 selection:text-white">
      
      {/* Orbes de luz ambiental Liquid Glass en el fondo */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-gradient-to-br from-emerald-400/15 via-teal-300/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-1/4 -right-40 w-[30rem] h-[30rem] bg-gradient-to-bl from-blue-400/15 via-indigo-300/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 w-[32rem] h-[32rem] bg-gradient-to-tr from-amber-300/15 via-rose-300/10 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Sidebar Lateral */}
      <Sidebar 
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Contenedor Principal Adaptativo */}
      <div className={`flex-1 flex flex-col relative z-10 transition-all duration-300 ease-in-out ${
        sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
      }`}>
        
        {/* Barra Superior / Header con control de Sidebar */}
        <Header 
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={toggleSidebar}
        />

        {/* Área de Trabajo Principal */}
        <main className="flex-1 w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 py-5">
          {activeModule === 'DASHBOARD' && <ExecutiveDashboardModule />}
          {activeModule === 'DESIGNER' && <TicketDesignerModule />}
          {activeModule === 'INVITATIONS' && <InvitationsModule />}
          {activeModule === 'POS' && <POSTerminalModule />}
          {activeModule === 'ACCESS' && <AccessControlModule />}
          {activeModule === 'LEDGER' && <FinancialLedgerModule />}
        </main>

        {/* Pie de Página */}
        <Footer />
      </div>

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
