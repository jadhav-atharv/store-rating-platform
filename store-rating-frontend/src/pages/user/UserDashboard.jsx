import { useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { DataTable } from '../../components/common/DataTable';
import { RatingStars } from '../../components/common/RatingStars';
import { toastEmitter } from '../../components/common/Toast';
import api from '../../services/api';

export const UserDashboard = () => {
  const [data, setData] = useState({ rows: [], total: 0 });
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchStores = async (options) => {
    try {
      const params = new URLSearchParams({
        page: options.page,
        limit: options.limit,
        sortBy: options.sortBy,
        order: options.order,
      });
      if (filters.name) params.append('name', filters.name);
      if (filters.address) params.append('address', filters.address);

      const response = await api.get(`/stores?${params.toString()}`);
      setData({ rows: response.data, total: response.meta.total });
    } catch (error) {
      toastEmitter.error(error.message || 'Failed to fetch stores');
    }
  };

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const applyFilters = () => setRefreshTrigger(prev => prev + 1);
  const clearFilters = () => {
    setFilters({ name: '', address: '' });
    setRefreshTrigger(prev => prev + 1);
  };

  const handleRateStore = async (storeId, ratingValue) => {
    try {
      await api.post('/ratings', { storeId, rating: ratingValue });
      toastEmitter.success('Rating submitted successfully!');
      setRefreshTrigger(prev => prev + 1); // Refresh the table to show updated average and user's rating
    } catch (error) {
      toastEmitter.error(error.message || 'Failed to submit rating.');
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'address', label: 'Address' },
    { 
      key: 'average_rating', 
      label: 'Overall Rating',
      render: (val) => val ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RatingStars rating={Number(val)} readOnly size="1rem" />
          <span style={{ fontSize: '0.85rem' }}>({Number(val).toFixed(1)})</span>
        </div>
      ) : 'No ratings yet'
    },
    { 
      key: 'user_rating', 
      label: 'Your Rating',
      sortable: false,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RatingStars 
            rating={val ? Number(val) : 0} 
            onChange={(newRating) => handleRateStore(row.id, newRating)} 
            size="1.25rem" 
          />
          {val && <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>Submitted</span>}
        </div>
      )
    },
  ];

  return (
    <DashboardLayout title="Stores & Ratings">
      
      <div className="glass-card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label className="form-label">Search Name</label>
          <input type="text" className="form-input" name="name" value={filters.name} onChange={handleFilterChange} placeholder="Store Name..." />
        </div>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label className="form-label">Search Address</label>
          <input type="text" className="form-input" name="address" value={filters.address} onChange={handleFilterChange} placeholder="City, etc." />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={clearFilters}>Clear</button>
          <button className="btn btn-primary" onClick={applyFilters}>Filter</button>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '0' }}>
        <DataTable 
          columns={columns} 
          data={data.rows} 
          totalCount={data.total} 
          fetchData={(options) => fetchStores(options)} 
          key={refreshTrigger}
        />
      </div>

    </DashboardLayout>
  );
};
