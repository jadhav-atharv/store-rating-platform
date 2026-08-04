import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { DataTable } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { toastEmitter } from '../../components/common/Toast';
import { RatingStars } from '../../components/common/RatingStars';
import { validateStoreName, validateEmail, validateAddress } from '../../utils/validators';
import api from '../../services/api';

export const StoresManagement = () => {
  const [data, setData] = useState({ rows: [], total: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({ name: '', address: '' });
  
  // Owners list for the dropdown
  const [owners, setOwners] = useState([]);
  
  // Create store form state
  const [formData, setFormData] = useState({
    name: '', email: '', address: '', ownerId: ''
  });
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch owners (users with STORE_OWNER role) for the select dropdown
  useEffect(() => {
    const fetchOwners = async () => {
      try {
        const res = await api.get('/users?role=STORE_OWNER&limit=100'); // Fetch up to 100 owners
        setOwners(res.data);
      } catch (err) {
        console.error("Failed to load owners", err);
      }
    };
    if (isModalOpen && owners.length === 0) fetchOwners();
  }, [isModalOpen, owners.length]);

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
    if (!formData.ownerId) newErrors.ownerId = 'Please select a store owner.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setCreating(true);
    try {
      // Store creation is not an encrypted endpoint as per the spec
      await api.post('/stores', {
        ...formData,
        ownerId: Number(formData.ownerId)
      });
      toastEmitter.success('Store created successfully');
      setIsModalOpen(false);
      setFormData({ name: '', email: '', address: '', ownerId: '' });
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      if (error.details && Array.isArray(error.details)) {
        const backendErrors = {};
        error.details.forEach(err => { backendErrors[err.field] = err.message; });
        setErrors(backendErrors);
      } else {
        toastEmitter.error(error.message || 'Failed to create store');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteStore = async (storeId) => {
    if (!window.confirm('Are you sure you want to delete this store?')) return;
    try {
      await api.delete(`/stores/${storeId}`);
      toastEmitter.success('Store deleted successfully');
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      toastEmitter.error(error.message || 'Failed to delete store');
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { 
      key: 'average_rating', 
      label: 'Rating',
      render: (val) => val ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RatingStars rating={Number(val)} readOnly size="1rem" />
          <span style={{ fontSize: '0.85rem' }}>({Number(val).toFixed(1)})</span>
        </div>
      ) : 'No ratings yet'
    },
    { 
      key: 'owner', 
      label: 'Owner',
      sortable: false,
      render: (val) => val?.name || 'Unknown'
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, row) => (
        <button 
          className="btn btn-secondary" 
          style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
          onClick={(e) => { e.stopPropagation(); handleDeleteStore(row.id); }}
        >
          Delete
        </button>
      )
    }
  ];

  return (
    <DashboardLayout title="Stores Management">
      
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

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + Register New Store
        </button>
      </div>

      <DataTable 
        columns={columns} 
        data={data.rows} 
        totalCount={data.total} 
        fetchData={(options) => fetchStores(options)} 
        key={refreshTrigger}
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register New Store">
        <form onSubmit={handleCreateStore}>
          <FormInput label="Store Name" name="name" value={formData.name} onChange={handleFormChange} error={errors.name} required />
          <FormInput label="Email" type="email" name="email" value={formData.email} onChange={handleFormChange} error={errors.email} required />
          <FormInput label="Address" name="address" value={formData.address} onChange={handleFormChange} error={errors.address} required />
          
          <div className="form-group">
            <label className="form-label">Assign Owner <span style={{ color: 'var(--danger)' }}>*</span></label>
            <select className="form-input" name="ownerId" value={formData.ownerId} onChange={handleFormChange}>
              <option value="">-- Select a Store Owner --</option>
              {owners.map(owner => (
                <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>
              ))}
            </select>
            {errors.ownerId && <span className="form-error">{errors.ownerId}</span>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Registering...' : 'Register Store'}
            </button>
          </div>
        </form>
      </Modal>

    </DashboardLayout>
  );
};
