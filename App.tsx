import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DesignerDashboardPage } from './pages/DesignerDashboardPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { DesignerProfileSetupPage } from './pages/DesignerProfileSetupPage';
import { DesignerListPage } from './pages/DesignerListPage';
import { SingleDesignerProfilePage } from './pages/SingleDesignerProfilePage';
import { InstantDesignToolPage } from './pages/InstantDesignToolPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AuthService } from './services/authService';
import { User, UserRole } from './types';

// Define AuthContextProps interface to properly type the context value.
interface AuthContextProps {
  user: User | null;
  login: (token: string, userData: User) => void;
  logout: () => void;
  isLoading: boolean;
}

// Create a context for authentication
export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

// Custom hook to use the AuthContext, with a check for undefined.
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// AuthProvider component to manage authentication state and provide it to children.
const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = AuthService.getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setIsLoading(false);
  }, []);

  const login = (token: string, userData: User) => {
    AuthService.saveAuthData(token, userData);
    setUser(userData);
  };

  const logout = () => {
    AuthService.clearAuthData();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

// ProtectedRoute component to guard routes based on authentication and role.
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-teal-600">
        Loading authentication...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-red-600 p-4">
        <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
        <p className="text-lg text-center">You do not have permission to view this page.</p>
        <button
          onClick={() => (user.role === UserRole.DESIGNER ? <Navigate to="/dashboard/designer" /> : <Navigate to="/dashboard/customer" />)}
          className="mt-6 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AuthProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/designers" element={<DesignerListPage />} />
              <Route path="/designers/:id" element={<SingleDesignerProfilePage />} />
              <Route path="/instant-design" element={<InstantDesignToolPage />} />

              <Route
                path="/dashboard/designer"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.DESIGNER]}>
                    <DesignerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile-setup"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.DESIGNER]}>
                    <DesignerProfileSetupPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/customer"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER]}>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          {/* Optional Footer can go here */}
          <footer className="bg-gray-900 text-white p-4 text-center mt-auto">
            &copy; {new Date().getFullYear()} STHIR. All rights reserved.
          </footer>
        </div>
      </AuthProvider>
    </HashRouter>
  );
};

export default App;