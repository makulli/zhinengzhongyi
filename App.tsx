
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { DiagnosisPage } from './pages/DiagnosisPage';
import { ChatPage } from './pages/ChatPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HistoryPage } from './pages/HistoryPage';
import { WellnessPage } from './pages/WellnessPage';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/diagnosis" element={<DiagnosisPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/wellness" element={<WellnessPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
