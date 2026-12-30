import { useEffect, useState } from 'react';
import { Sidebar } from '../components/Sidebar.jsx';
import { Topbar } from '../components/Topbar.jsx';
import { dashboardService } from '../services/dashboardService.js';

export function AdminLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overdueCount, setOverdueCount] = useState(0);

  useEffect(() => {
    let active = true;
    dashboardService
      .getStats()
      .then((data) => {
        if (active) {
          setOverdueCount(data.stats?.overdueFollowUpsCount || 0);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [title]);

  return (
    <div className="crm-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="crm-main">
        <Topbar
          title={title}
          overdueCount={overdueCount}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="crm-content fade-in">{children}</main>
      </div>
    </div>
  );
}
