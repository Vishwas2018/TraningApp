import React from 'react';
import { Link, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import Plan from './pages/Plan';
import ImportPage from './pages/Import';
import Context from './pages/Context';

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow">
        <nav className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="text-xl font-semibold">Training Coach</div>
          <ul className="flex space-x-4">
            <li><Link to="/dashboard" className="hover:text-blue-600">Dashboard</Link></li>
            <li><Link to="/workouts" className="hover:text-blue-600">Workouts</Link></li>
            <li><Link to="/plan" className="hover:text-blue-600">Plan</Link></li>
            <li><Link to="/import" className="hover:text-blue-600">Import</Link></li>
            <li><Link to="/context" className="hover:text-blue-600">Context</Link></li>
          </ul>
        </nav>
      </header>
      <main className="container mx-auto px-4 py-6 flex-1">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/import" element={<ImportPage />} />
          <Route path="/context" element={<Context />} />
        </Routes>
      </main>
      <footer className="bg-gray-100 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Training Coach
      </footer>
    </div>
  );
};

export default App;