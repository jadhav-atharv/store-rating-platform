import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { DataTable } from '../../components/common/DataTable';
import { RatingStars } from '../../components/common/RatingStars';
import { toastEmitter } from '../../components/common/Toast';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { validateStoreName, validateEmail, validateAddress } from '../../utils/validators';
import api from '../../services/api';

export const OwnerDashboard = () => {
  const [stores, setStores] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [ratings, setRatings] = useState([]);
  
  // Create/Edit Store State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [formData, setFormData] = useState({ name: '', email: '', address: '' });
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Initial load of the owner's stores
  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await api.get('/stores/owner/my-store');
        setStores(res.data);
        if (res.data.length > 0 && !selectedStoreId) {
          setSelectedStoreId(res.data[0].id);
        }
      } catch (err) {
        toastEmitter.error(err.message || 'Failed to load your stores');
      }
    };
    fetchStores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]); // Added refresh trigger

  // Fetch ratings whenever a store is selected
  useEffect(() => {
    if (!selectedStoreId) return;

    const fetchRatings = async () => {
      try {
        const res = await api.get(`/ratings/store/${selectedStoreId}`);
        setRatings(res.data);
      } catch (err) {
        toastEmitter.error(err.message || 'Failed to load ratings');
      }
    };
    fetchRatings();
  }, [selectedStoreId]);

  const selectedStore = stores.find(s => s.id === Number(selectedStoreId));

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    const newErrors = {};
    const nameErr = validateStoreName(formData.name);
    const emailErr = validateEmail(formData.email);
    const addrErr = validateAddress(formData.address);
    
    if (nameErr) newErrors.name = nameErr;
    if (emailErr) newErrors.email = emailErr;
    if (addrErr) newErrors.address = addrErr;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setFormData({ name: '', email: '', address: '' });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = () => {
    if (!selectedStore) return;
    setModalMode('edit');
    setFormData({ 
      name: selectedStore.name, 
      email: selectedStore.email, 
      address: selectedStore.address 
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleCreateOrUpdateStore = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setCreating(true);
    try {
      let res;
      if (modalMode === 'create') {
        res = await api.post('/stores', formData);
        toastEmitter.success('Store created successfully');
      } else {
        res = await api.put(`/stores/${selectedStoreId}`, formData);
        toastEmitter.success('Store updated successfully');
      }
      
      setIsModalOpen(false);
      setRefreshTrigger(prev => prev + 1);
      if (modalMode === 'create') {
        setSelectedStoreId(res.data.id);
      }
    } catch (error) {
      if (error.details && Array.isArray(error.details)) {
        const backendErrors = {};
        error.details.forEach(err => { backendErrors[err.field] = err.message; });
        setErrors(backendErrors);
      } else {
        toastEmitter.error(error.message || `Failed to ${modalMode} store`);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteStore = async () => {
    if (!selectedStore) return;
    if (!window.confirm('Are you sure you want to delete this store? This will also delete all ratings.')) return;
    try {
      await api.delete(`/stores/${selectedStore.id}`);
      toastEmitter.success('Store deleted successfully');
      setRefreshTrigger(prev => prev + 1);
      setSelectedStoreId('');
    } catch (error) {
      toastEmitter.error(error.message || 'Failed to delete store');
    }
  };

  const columns = [
    { 
      key: 'user', 
      label: 'User Name',
      sortable: false,
      render: (val) => val?.name || 'Unknown User'
    },
    { 
      key: 'email', 
      label: 'Email',
      sortable: false,
      render: (_, row) => row.user?.email || '-'
    },
    { 
      key: 'rating', 
      label: 'Rating Given',
      sortable: false,
      render: (val) => <RatingStars rating={Number(val)} readOnly size="1rem" />
    },
    { 
      key: 'created_at', 
      label: 'Submitted On',
      sortable: false,
      render: (val) => new Date(val).toLocaleDateString()
    },
  ];

  return (
    <DashboardLayout title="My Store Dashboard">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem', gap: '1rem' }}>
        {selectedStore && (
          <>
            <button className="btn btn-secondary" onClick={handleOpenEditModal}>
              ✎ Edit Store
            </button>
            <button className="btn btn-secondary" onClick={handleDeleteStore} style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
              🗑 Delete Store
            </button>
          </>
        )}
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          + Create New Store
        </button>
      </div>

      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem', fontWeight: 500 }}>Select Store</h3>
        {stores.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>You don't have any stores registered to your account yet.</p>
        ) : (
          <select 
            className="form-input" 
            value={selectedStoreId} 
            onChange={(e) => setSelectedStoreId(e.target.value)}
            style={{ maxWidth: '400px' }}
          >
            {stores.map(store => (
              <option key={store.id} value={store.id}>{store.name}</option>
            ))}
          </select>
        )}
      </div>

      {selectedStore && (
        <div className="stats-grid">
          <div className="stat-card">
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Average Rating
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
              <span className="stat-value" style={{ margin: 0 }}>
                {selectedStore.average_rating ? Number(selectedStore.average_rating).toFixed(1) : 'N/A'}
              </span>
              {selectedStore.average_rating && (
                <RatingStars rating={Number(selectedStore.average_rating)} readOnly size="1.5rem" />
              )}
            </div>
          </div>

          <div className="stat-card">
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total Reviews
            </span>
            <span className="stat-value">{ratings.length}</span>
          </div>
        </div>
      )}

      {selectedStore && (
        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Customer Ratings</h3>
          <DataTable 
            columns={columns} 
            data={ratings} 
            totalCount={ratings.length} 
            fetchData={() => {}} // Local data, no pagination implemented for this specific view
          />
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === 'create' ? "Create New Store" : "Edit Store"}>
        <form onSubmit={handleCreateOrUpdateStore}>
          <FormInput label="Store Name" name="name" value={formData.name} onChange={handleFormChange} error={errors.name} required />
          <FormInput label="Email" type="email" name="email" value={formData.email} onChange={handleFormChange} error={errors.email} required />
          <FormInput label="Address" name="address" value={formData.address} onChange={handleFormChange} error={errors.address} required />
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Saving...' : (modalMode === 'create' ? 'Create Store' : 'Save Changes')}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
