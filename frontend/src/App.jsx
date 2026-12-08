import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, NavLink, Link, Navigate } from 'react-router-dom';

const NavButton = ({ to, label, exact = false }) => (
  <NavLink to={to} end={exact} style={{ textDecoration: 'none' }}>
    {({ isActive }) => <button className={isActive ? 'active-tab' : ''}>{label}</button>}
  </NavLink>
);
import { useLanguage } from './LanguageContext';
import './index.css';
import logoImg from './assets/logo.png';
import { getAttendants, updateAttendant, getAdmins, updateAdmin, getSuppliers, updateSupplier } from './services/api';
import { PreloadProvider } from './PreloadContext';

// Dynamic Component Loading (Code Splitting)
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const ProductManager = React.lazy(() => import('./components/ProductManager'));
const PosSystem = React.lazy(() => import('./components/PosSystem'));
const AdminManager = React.lazy(() => import('./components/AdminManager'));
const ClientManager = React.lazy(() => import('./components/ClientManager'));
const TicketLedger = React.lazy(() => import('./components/TicketLedger'));
const SupplierManager = React.lazy(() => import('./components/SupplierManager'));
const IngredientManager = React.lazy(() => import('./components/IngredientManager'));
const RecipeManager = React.lazy(() => import('./components/RecipeManager'));
const BakerManager = React.lazy(() => import('./components/BakerManager'));
const AttendantManager = React.lazy(() => import('./components/AttendantManager'));

function App() {
  const { lang, toggleLanguage, t } = useLanguage();
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });

  const adminRole = localStorage.getItem('adminRole');
  const isAdmin = adminRole === 'ADMIN' || adminRole === 'SUPER_ADMIN';
  const isBaker = adminRole === 'BAKER';
  const isSupplier = adminRole === 'SUPPLIER';
  const isAttendant = adminRole === 'ATTENDANT';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('isAuthenticated', isAuthenticated);
  }, [isAuthenticated]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleLogout = async () => {
    const role = localStorage.getItem('adminRole');
    const email = localStorage.getItem('adminEmail');
    
    // Automatic clock out for attendants
    if (role === 'ATTENDANT' && email) {
        try {
            const attendantsList = await getAttendants();
            const matchedAttendant = attendantsList.find(a => a.email === email);
            if (matchedAttendant) {
                await updateAttendant(matchedAttendant.id, {
                    ...matchedAttendant,
                    clockedIn: false,
                    lastLogout: new Date().toISOString()
                });
            }
        } catch (err) {
            console.error("Error automatic clock-out", err);
        }
    }

    // Automatic clock out for bakers
    if (role === 'BAKER') {
        try {
            const adminsList = await getAdmins();
            const adminId = localStorage.getItem('adminId');
            const matchedAdmin = adminsList.find(a => a.id.toString() === adminId?.toString());
            if (matchedAdmin) {
                await updateAdmin(matchedAdmin.id, {
                    ...matchedAdmin,
                    clockedIn: false,
                    lastLogout: new Date().toISOString()
                });
            }
        } catch (err) {
            console.error("Error automatic baker clock-out", err);
        }
    }

    // Automatic clock out for suppliers
    if (role === 'SUPPLIER' && email) {
        try {
            const suppliersList = await getSuppliers();
            const matchedSupplier = suppliersList.find(s => s.contactEmail === email);
            if (matchedSupplier) {
                await updateSupplier(matchedSupplier.id, {
                    ...matchedSupplier,
                    clockedIn: false,
                    lastLogout: new Date().toISOString()
                });
            }
        } catch (err) {
            console.error("Error automatic supplier clock-out", err);
        }
    }

    localStorage.removeItem('adminId');
    localStorage.removeItem('adminName');
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('adminRole');
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <PreloadProvider isAuthenticated={isAuthenticated}>
        <div className="app-container">
        <header>
          <div className="logo" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            fontSize: isAuthenticated ? '1.25rem' : '2.3rem',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}>
            <img 
              src={logoImg} 
              alt="Ciprés Stock Logo" 
              style={{ 
                width: isAuthenticated ? '50px' : '80px', 
                height: isAuthenticated ? '50px' : '80px', 
                borderRadius: '50%', 
                objectFit: 'cover',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }} 
            />
            Ciprés Stock.
          </div>
          <nav className="nav-slider">
            <NavButton to="/" label={t('nav_dashboard')} exact />
            {(isAuthenticated && (isAdmin || isBaker || isAttendant)) && <NavButton to="/pos" label={t('nav_pos')} />}
            
            {isAuthenticated && (
              <>
                {isAdmin && <NavButton to="/tickets" label={t('nav_tickets')} />}
                {isAdmin && <NavButton to="/products" label={t('nav_products')} />}
                {isAdmin && <NavButton to="/clients" label={t('nav_clients')} />}
                {isAdmin && <NavButton to="/attendants" label={t('nav_attendants') || 'Attendants'} />}
                {isAdmin && <NavButton to="/bakers" label={t('nav_bakers')} />}
                {(isAdmin || isBaker) && <NavButton to="/recipes" label={t('nav_recipes')} />}
                {isAdmin && <NavButton to="/suppliers" label={t('nav_suppliers')} />}
                {(isAdmin || isSupplier) && <NavButton to="/ingredients" label={t('nav_ingredients')} />}
              </>
            )}
            
            {(!isAuthenticated || isAdmin) && (
              <NavButton to="/admins" label={isAuthenticated ? t('nav_admins') : t('nav_admin_login')} />
            )}
            {isAuthenticated && (
              <button 
                onClick={handleLogout} 
                className="danger"
                style={{ marginLeft: '1rem' }}
              >
                {t('adm_logout') || 'Logout'}
              </button>
            )}
            
            <button 
              onClick={toggleLanguage} 
              className="btn-outline"
              style={{ marginLeft: '1rem' }}
            >
              {lang === 'en' ? 'Español 🇪🇸' : 'English 🇬🇧'}
            </button>

            <button 
              onClick={toggleTheme} 
              className="btn-outline"
            >
              {theme === 'dark' ? t('light_mode') : t('dark_mode')}
            </button>
          </nav>
        </header>

        <React.Suspense fallback={
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '60vh',
            animation: 'fadeIn 0.5s ease'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '4px solid var(--panel-border)',
              borderTopColor: 'var(--accent-color)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '1rem'
            }} />
            <span style={{ fontSize: '1.1rem', fontWeight: '500', color: 'var(--text-secondary)' }}>
              Cargando...
            </span>
          </div>
        }>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pos" element={(isAuthenticated && (isAdmin || isBaker || isAttendant)) ? <PosSystem /> : <Navigate to="/admins" />} />
            
            <Route path="/products" element={(isAuthenticated && isAdmin) ? <ProductManager /> : <Navigate to="/admins" />} />
            <Route path="/clients" element={(isAuthenticated && isAdmin) ? <ClientManager /> : <Navigate to="/admins" />} />
            <Route path="/tickets" element={(isAuthenticated && isAdmin) ? <TicketLedger /> : <Navigate to="/admins" />} />
            <Route path="/suppliers" element={(isAuthenticated && isAdmin) ? <SupplierManager /> : <Navigate to="/admins" />} />
            <Route path="/ingredients" element={(isAuthenticated && (isAdmin || isSupplier)) ? <IngredientManager /> : <Navigate to="/admins" />} />
            <Route path="/recipes" element={(isAuthenticated && (isAdmin || isBaker)) ? <RecipeManager /> : <Navigate to="/admins" />} />
            <Route path="/bakers" element={(isAuthenticated && isAdmin) ? <BakerManager /> : <Navigate to="/admins" />} />
            <Route path="/attendants" element={(isAuthenticated && isAdmin) ? <AttendantManager /> : <Navigate to="/admins" />} />
            
            <Route path="/admins" element={(!isAuthenticated || isAdmin) ? <AdminManager isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} /> : <Navigate to="/" />} />
          </Routes>
        </React.Suspense>
        </div>
      </PreloadProvider>
    </Router>
  );
}

export default App;
