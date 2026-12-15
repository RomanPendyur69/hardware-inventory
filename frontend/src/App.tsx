import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import DeviceDetailsPage from './pages/DeviceDetailsPage';
import DevicesPage from './pages/DevicesPage';
import EventsPage from './pages/EventsPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DevicesPage />} />
        <Route path="/devices/:id" element={<DeviceDetailsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="*" element={<div className="page"><div className="state">Страница не найдена</div></div>} />
      </Routes>
    </Layout>
  );
}
