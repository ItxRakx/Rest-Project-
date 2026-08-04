import { RestaurantProvider } from './contexts/RestaurantContext';
import { PlaybackProvider } from './contexts/PlaybackContext';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { DetailPanel } from './components/DetailPanel';
import { Routes, Route } from 'react-router-dom';
import AccountSettings from './pages/AccountSettings';
import HomeDashboard from './pages/HomeDashboard';
import OperationsDashboard from './pages/OperationsDashboard';
import DataQualityDashboard from './pages/DataQualityDashboard';

function App() {
  return (
    <RestaurantProvider>
      <PlaybackProvider>
        <div className="min-h-[100dvh] flex flex-col text-[#3c4043]">
          <TopBar />

          <div className="flex-1 flex overflow-hidden">
            <LeftSidebar />

            <main className="flex-1 overflow-y-auto">
              <div className="mx-auto h-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
                <Routes>
                  <Route path="/" element={<HomeDashboard />} />
                  <Route path="/operations" element={<OperationsDashboard />} />
                  <Route path="/internal/data-quality" element={<DataQualityDashboard />} />

                  <Route path="/account-settings" element={<AccountSettings />} />
                </Routes>
              </div>
            </main>
          </div>

          <DetailPanel />
        </div>
      </PlaybackProvider>
    </RestaurantProvider>
  );
}

export default App;
