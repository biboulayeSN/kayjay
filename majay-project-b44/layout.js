import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { 
  Store, Package, ShoppingCart, Users, BarChart3, 
  Settings, LogOut, Menu, X, ChevronRight, Bell, Crown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

// Pages publiques sans layout
const publicPages = ['Storefront', 'ProductView', 'Home', 'Browse'];

// Pages réservées aux vendeurs (/app)
const vendorPages = ['Dashboard', 'StoreSettings', 'Products', 'Orders', 'Customers', 'AppCatalogue', 'AppCommandes', 'AppCRM', 'AppAnalytics', 'AppEquipe', 'AppAbonnement'];

// Pages réservées aux super admins (/lygos)
const adminPages = ['LygosDashboard', 'LygosVendeurs', 'LygosModeration', 'LygosConfiguration'];

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);

  // CRITICAL: All hooks must be called before any conditional returns
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  const { data: store } = useQuery({
    queryKey: ['myStore'],
    queryFn: async () => {
      if (!user?.email) return null;
      const stores = await base44.entities.Store.filter({ created_by: user.email });
      return stores[0] || null;
    },
    enabled: !!user?.email,
  });

  // Détection mobile
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Si page publique, pas de layout admin
  if (publicPages.includes(currentPageName)) {
    return <>{children}</>;
  }

  // Déterminer le rôle de l'utilisateur
  const userRole = user?.vendor_role || 'client';
  const isVendor = ['vendeur', 'vendeur_pro', 'vendeur_entreprise'].includes(userRole);
  const isSuperAdmin = userRole === 'super_admin';
  const isClient = userRole === 'client';

  // Redirection si client accède aux pages vendeur
  React.useEffect(() => {
    if (user && isClient && vendorPages.includes(currentPageName)) {
      window.location.href = createPageUrl('Browse');
    }
    if (user && isVendor && adminPages.includes(currentPageName)) {
      window.location.href = createPageUrl('Dashboard');
    }
  }, [user, isClient, isVendor, currentPageName]);

  // Déterminer le tier de l'utilisateur
  const getTier = () => {
    if (userRole === 'vendeur') return 'free';
    if (userRole === 'vendeur_pro') return 'premium';
    if (userRole === 'vendeur_entreprise') return 'premium+';
    return null;
  };

  const currentTier = getTier();

  // Navigation selon le rôle avec restrictions
  const vendorNavigation = [
    { name: 'Dashboard', href: 'Dashboard', icon: BarChart3, tier: 'free' },
    { name: 'Catalogue', href: 'AppCatalogue', icon: Package, tier: 'free' },
    { name: 'Commandes', href: 'Orders', icon: ShoppingCart, tier: 'free' },
    { name: 'CRM', href: 'Customers', icon: Users, tier: 'premium', badge: 'Pro' },
    { name: 'Analytics', href: 'AppAnalytics', icon: BarChart3, tier: 'premium', badge: 'Pro' },
    { name: 'Équipe', href: 'AppEquipe', icon: Users, tier: 'premium+', badge: 'Entreprise' },
    { name: 'Ma Boutique', href: 'StoreSettings', icon: Store, tier: 'free' },
    { name: 'Paramètres', href: 'Settings', icon: Settings, tier: 'free' },
  ];

  // Fonction pour vérifier l'accès
  const hasAccessToRoute = (requiredTier) => {
    const tierLevels = { 'free': 1, 'premium': 2, 'premium+': 3 };
    return tierLevels[currentTier] >= tierLevels[requiredTier];
  };

  const adminNavigation = [
    { name: 'Dashboard', href: 'LygosDashboard', icon: BarChart3 },
    { name: 'Vendeurs', href: 'LygosVendeurs', icon: Users },
    { name: 'Boutiques', href: 'Browse', icon: Store },
    { name: 'Paramètres', href: 'Settings', icon: Settings },
  ];

  const clientNavigation = [
    { name: 'Explorer', href: 'Browse', icon: Store },
    { name: 'Mes Favoris', href: 'Favorites', icon: Package },
    { name: 'Mes Commandes', href: 'MyOrders', icon: ShoppingCart },
    { name: 'Paramètres', href: 'Settings', icon: Settings },
  ];

  const navigation = isSuperAdmin ? adminNavigation : isVendor ? vendorNavigation : clientNavigation;

  const isActive = (pageName) => currentPageName === pageName;

  const handleLogout = () => {
    base44.auth.logout();
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <style>{`
        :root {
          --majay-green: #25D366;
          --majay-green-dark: #1DA851;
          --majay-black: #1A1A1A;
          --majay-gray: #6B7280;
          --majay-light: #F3F4F6;
        }
        
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        
        .skeleton-shimmer {
          background: linear-gradient(
            90deg,
            #f0f0f0 25%,
            #e0e0e0 50%,
            #f0f0f0 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        
        .glass-effect {
          backdrop-filter: blur(20px);
          background: rgba(255, 255, 255, 0.85);
        }
      `}</style>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 glass-effect border-b border-gray-100">
        <div className="flex items-center justify-between px-4 h-16">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-6 h-6 text-[#1A1A1A]" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#25D366] flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="font-semibold text-[#1A1A1A]">Majay</span>
          </div>
          
          <button className="p-2 -mr-2 rounded-xl hover:bg-gray-100 transition-colors relative">
            <Bell className="w-5 h-5 text-gray-500" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#25D366] rounded-full"></span>
          </button>
        </div>
      </header>

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-72 bg-white border-r border-gray-100
        transform transition-transform duration-300 ease-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 h-20 border-b border-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#25D366] to-[#1DA851] flex items-center justify-center shadow-lg shadow-green-200">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <span className="font-bold text-xl text-[#1A1A1A] tracking-tight">Majay</span>
                <span className="block text-xs text-gray-400 font-medium">Commerce Social</span>
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Store Info / User Badge */}
          <div className="mx-4 mt-6 p-4 rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100/50">
            {isSuperAdmin ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#1A1A1A]">Super Admin</p>
                  <p className="text-xs text-purple-600">Accès complet</p>
                </div>
              </div>
            ) : isVendor && store ? (
              <div className="flex items-center gap-3">
                {store.logo_url ? (
                  <img src={store.logo_url} alt="" className="w-10 h-10 rounded-xl object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 flex items-center justify-center">
                    <Store className="w-5 h-5 text-[#25D366]" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#1A1A1A] truncate">{store.name}</p>
                  <p className="text-xs text-gray-500 capitalize">
                    {userRole === 'vendeur' ? 'Simple' : 
                     userRole === 'vendeur_pro' ? 'Pro' : 
                     userRole === 'vendeur_entreprise' ? 'Entreprise' : 'Simple'}
                  </p>
                </div>
              </div>
            ) : isClient ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#1A1A1A]">Client</p>
                  <p className="text-xs text-gray-500">Explorer les boutiques</p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              const hasAccess = !item.tier || hasAccessToRoute(item.tier);
              const isLocked = !hasAccess;

              return (
                <div key={item.name} className="relative">
                  <Link
                    to={hasAccess ? createPageUrl(item.href) : createPageUrl('Settings')}
                    onClick={() => isMobile && setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                      ${active 
                        ? 'bg-[#25D366] text-white shadow-lg shadow-green-200' 
                        : isLocked
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-[#1A1A1A]'
                      }
                    `}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-white' : isLocked ? 'text-gray-300' : 'text-gray-400'}`} />
                    <span className="font-medium">{item.name}</span>
                    {isLocked && item.badge && (
                      <span className="ml-auto px-2 py-0.5 bg-orange-100 text-orange-600 text-xs font-semibold rounded">
                        {item.badge}
                      </span>
                    )}
                    {active && !isLocked && <ChevronRight className="w-4 h-4 ml-auto" />}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <span className="text-gray-600 font-semibold">
                  {user?.full_name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[#1A1A1A] truncate">{user?.full_name || 'Utilisateur'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <LogOut className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`
        transition-all duration-300
        lg:ml-72
        pt-16 lg:pt-0
      `}>
        <div className="min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}