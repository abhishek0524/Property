import React from "react";
import { AppHeader } from "./components/AppHeader";
import { AuthModal } from "./components/AuthModal";
import { PropertyDetailModal } from "./components/PropertyDetailModal";
import { ToastBanner } from "./components/ToastBanner";
import { ThemeProvider } from "./theme/ThemeContext";
import { useAppShellViewModel } from "./viewmodels/useAppShellViewModel";
import { useDiscoveryViewModel } from "./viewmodels/useDiscoveryViewModel";
import { AdminView } from "./views/AdminView";
import { DashboardView } from "./views/DashboardView";
import { DiscoveryView } from "./views/DiscoveryView";
import { InsightsView } from "./views/InsightsView";
import { PostPropertyView } from "./views/PostPropertyView";

const AppContent: React.FC = () => {
  const shell = useAppShellViewModel();
  const discovery = useDiscoveryViewModel(
    Boolean(shell.currentUser),
    () => shell.setAuthModalOpen(true),
    shell.showToast,
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <AppHeader
        strings={shell.strings}
        language={shell.language}
        onSwitchLanguage={shell.switchLanguage}
        page={shell.page}
        onSelectPage={shell.setPage}
        activeMode={discovery.filters.mode}
        activePropertyType={discovery.filters.propertyType}
        onSelectDiscoveryMode={discovery.selectNavMode}
        activeRoleTab={shell.activeRoleTab}
        onSwitchRole={shell.switchRoleContext}
        currentUser={shell.currentUser}
        savedCount={discovery.savedCount}
        onOpenAuth={() => shell.setAuthModalOpen(true)}
        onLogout={shell.logout}
      />

      {shell.page === "discovery" && <DiscoveryView vm={discovery} strings={shell.strings} />}
      {shell.page === "post" && (
        <PostPropertyView
          currentUser={shell.currentUser}
          strings={shell.strings}
          onRequireAuth={() => shell.setAuthModalOpen(true)}
          onToast={shell.showToast}
          onListingCreated={() => void discovery.refresh()}
        />
      )}
      {shell.page === "dashboard" && (
        <DashboardView
          currentUser={shell.currentUser}
          strings={shell.strings}
          onRequireAuth={() => shell.setAuthModalOpen(true)}
          onOpenDetail={(id) => discovery.setActivePropertyId(id)}
          onToggleFavorite={(id) => void discovery.toggleFavorite(id)}
        />
      )}
      {shell.page === "insights" && <InsightsView strings={shell.strings} />}
      {shell.page === "admin" && (
        <AdminView
          currentUser={shell.currentUser}
          strings={shell.strings}
          onRequireAuth={() => shell.setAuthModalOpen(true)}
          onToast={shell.showToast}
        />
      )}

      <PropertyDetailModal
        propertyId={discovery.activePropertyId}
        currentUser={shell.currentUser}
        strings={shell.strings}
        onClose={() => discovery.setActivePropertyId(null)}
        onRequireAuth={() => shell.setAuthModalOpen(true)}
        onToggleFavorite={(id) => void discovery.toggleFavorite(id)}
        onToast={shell.showToast}
      />

      <AuthModal
        open={shell.authModalOpen}
        loading={shell.authLoading}
        error={shell.authError}
        strings={shell.strings}
        onClose={() => shell.setAuthModalOpen(false)}
        onLogin={shell.login}
        onRegister={shell.register}
      />

      <ToastBanner toast={shell.toast} />
    </div>
  );
};

export const App: React.FC = () => (
  <ThemeProvider>
    <AppContent />
  </ThemeProvider>
);

export default App;
