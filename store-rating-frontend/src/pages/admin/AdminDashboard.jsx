import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { toastEmitter } from '../../components/common/Toast';
import api from '../../services/api';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setStats(response.data);
      } catch (error) {
        toastEmitter.error(error.message || 'Failed to fetch dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <DashboardLayout title="Admin Dashboard"><div className="spinner"></div></DashboardLayout>;
  }

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Total Users
          </span>
          <span className="stat-value">{stats.totalUsers}</span>
        </div>
        
        <div className="stat-card">
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Registered Stores
          </span>
          <span className="stat-value">{stats.totalStores}</span>
        </div>
        
        <div className="stat-card">
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Total Ratings Submitted
          </span>
          <span className="stat-value">{stats.totalRatings}</span>
        </div>
      </div>
      
      <div className="glass-card">
        <h3>Welcome to the Admin Portal</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
          Use the sidebar to manage users and stores across the platform. You can create users with any role, and register new stores assigning them to specific store owners.
        </p>
      </div>
    </DashboardLayout>
  );
};
