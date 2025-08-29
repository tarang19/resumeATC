import React, { useState, useEffect } from 'react';
import { Header } from './components/Layout/Header';
import { AuthForm } from './components/Auth/AuthForm';
import { Dashboard } from './components/Dashboard/Dashboard';
import { ResumeBuilder } from './components/ResumeBuilder/ResumeBuilder';
import { authService } from './utils/auth';
import { Resume, User } from './types';

type AppState = 'auth' | 'dashboard' | 'builder';

function App() {
  const [appState, setAppState] = useState<AppState>('auth');
  const [user, setUser] = useState<User | null>(null);
  const [currentResume, setCurrentResume] = useState<Resume | undefined>();

  useEffect(() => {
    if (authService.isAuthenticated()) {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setAppState('dashboard');
      }
    }
  }, []);

  const handleAuth = (userData: User) => {
    setUser(userData);
    setAppState('dashboard');
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setCurrentResume(undefined);
    setAppState('auth');
  };

  const handleCreateResume = () => {
    setCurrentResume(undefined);
    setAppState('builder');
  };

  const handleEditResume = (resume: Resume) => {
    setCurrentResume(resume);
    setAppState('builder');
  };

  const handleBackToDashboard = () => {
    setCurrentResume(undefined);
    setAppState('dashboard');
  };

  if (appState === 'auth') {
    return <AuthForm onAuth={handleAuth} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        user={user} 
        onLogout={handleLogout}
        onNewResume={handleCreateResume}
      />
      
      <main>
        {appState === 'dashboard' && (
          <Dashboard 
            onCreateResume={handleCreateResume}
            onEditResume={handleEditResume}
          />
        )}
        
        {appState === 'builder' && user && (
          <ResumeBuilder
            user={user}
            resume={currentResume}
            onBack={handleBackToDashboard}
          />
        )}
      </main>
    </div>
  );
}

export default App;