import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Players from './pages/Players';
import Teams from './pages/Teams';
import Stadiums from './pages/Stadiums';
import Matches from './pages/Matches';
import Leagues from './pages/Leagues';
import Seasons from './pages/Seasons'; // Importez votre page Seasons
import Training from './pages/Training';
import Injuries from './pages/Injuries';
import './styles/theme.css';
import MedicalRecords from './pages/MedicalRecords';
import Transfers from './pages/Transfert';
import Scouting from './pages/Scoutings';
import Awards from './pages/Awards';
import News from './pages/News';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Default route - redirect to login */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* Protected Routes */}
            <Route element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="players" element={<Players />} />
              <Route path="teams" element={<Teams />} />
              <Route path="stadiums" element={<Stadiums />} />
              <Route path="matches" element={<Matches />} />
              <Route path="leagues" element={<Leagues />} />
              <Route path="seasons" element={<Seasons />} />
              <Route path="training" element={<Training />} />
              <Route path="injuries" element={<Injuries />} />
              <Route path="medical-records" element={<MedicalRecords/>}/>
              <Route path="player-contracts" element={<div className="p-6">Contracts (Coming Soon)</div>} />
              <Route path="transfers" element={<Transfers/>} />
              <Route path="scouting-reports" element={<Scouting/>} />
              <Route path="awards" element={<Awards />}/>
              <Route path="news" element={<News/>} />
              <Route path="messages" element={<Messages />}/>
              <Route path="notifications" element={<Notifications/>}/>
              <Route path="settings" element={<div className="p-6">Settings (Coming Soon)</div>} />
            </Route>
            
            {/* Catch all - redirect to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;