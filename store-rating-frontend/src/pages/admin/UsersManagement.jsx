import { useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { DataTable } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { toastEmitter } from '../../components/common/Toast';
import { ROLES } from '../../utils/constants';
import { validateName, validateEmail, validatePassword, validateAddress } from '../../utils/validators';
import { encryptData } from '../../utils/encryption';
import api from '../../services/api';

export const UsersManagement = () => {
  const [data, setData] = useState({ rows: [], total: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({ name: '', email: '', role: '' });
  
  // Create user form state
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', address: '', role: ROLES.USER
  });
  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);

  // Expose fetch trigger so we can refresh the table
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchUsers = async (options) => {
    try {
      const params = new URLSearchParams({
        page: options.page,
        limit: options.limit,
        sortBy: options.sortBy,
        order: options.order,
      });
      if (filters.name) params.append('name', filters.name);
      if (filters.email) params.append('email', filters.email);
      if (filters.role) params.append('role', filters.role);

      const response = await api.get(`/users?${params.toString()}`);
      setData({ rows: response.data, total: response.meta.total });
    } catch (error) {
      toastEmitter.error(error.message || 'Failed to fetch users');
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = () => setRefreshTrigger(prev => prev + 1);
  const clearFilters = () => {
    setFilters({ name: '', email: '', role: '' });
    setRefreshTrigger(prev => prev + 1);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    const newErrors = {};
    const nameErr = validateName(formData.name);
    const emailErr = validateEmail(formData.email);
    const passErr = validatePassword(formData.password);
    const addrErr = validateAddress(formData.address);
    
    if (nameErr) newErrors.name = nameErr;
    if (emailErr) newErrors.email = emailErr;
    if (passErr) newErrors.password = passErr;
    if (addrErr) newErrors.address = addrErr;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setCreating(true);
    try {
      const payload = encryptData(formData);
      await api.post('/users', { payload });
      toastEmitter.success('User created successfully');
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '', address: '', role: ROLES.USER });
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      if (error.details && Array.isArray(error.details)) {
        const backendErrors = {};
        error.details.forEach(err => { backendErrors[err.field] = err.message; });
        setErrors(backendErrors);
      } else {
        toastEmitter.error(error.message || 'Failed to create user');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${userId}`);
      toastEmitter.success('User deleted successfully');
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      toastEmitter.error(error.message || 'Failed to delete user');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { 
      key: 'role', 
      label: 'Role', 
      sortable: false,
      render: (_, row) => (
        <span className={`badge badge-${row.role?.name?.toLowerCase().replace('_', '-')}`}>
          {row.role?.name}
        </span>
      )
    },
    { 
      key: 'created_at', 
      label: 'Joined',
      render: (val) => new Date(val).toLocaleDateString()
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, row) => (
        <button 
          className="btn btn-secondary" 
          style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
          onClick={(e) => { e.stopPropagation(); handleDeleteUser(row.id); }}
        >
          Delete
        </button>
      )
    }
  ];

  return (
    <DashboardLayout title="Users Management">
      
      <div className="glass-card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label className="form-label">Search Name</label>
          <input type="text" className="form-input" name="name" value={filters.name} onChange={handleFilterChange} placeholder="Steve..." />
        </div>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label className="form-label">Search Email</label>
          <input type="text" className="form-input" name="email" value={filters.email} onChange={handleFilterChange} placeholder="@example.com" />
        </div>
        <div style={{ flex: 1, minWidth: '150px' }}>
          <label className="form-label">Role</label>
          <select className="form-input" name="role" value={filters.role} onChange={handleFilterChange}>
            <option value="">All Roles</option>
            {Object.values(ROLES).map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={clearFilters}>Clear</button>
          <button className="btn btn-primary" onClick={applyFilters}>Filter</button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + Create New User
        </button>
      </div>

      <DataTable 
        columns={columns} 
        data={data.rows} 
        totalCount={data.total} 
        fetchData={(options) => fetchUsers(options)} 
        key={refreshTrigger} // Force re-mount/re-fetch when trigger changes
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New User">
        <form onSubmit={handleCreateUser}>
          <FormInput label="Full Name" name="name" value={formData.name} onChange={handleFormChange} error={errors.name} required />
          <FormInput label="Email" type="email" name="email" value={formData.email} onChange={handleFormChange} error={errors.email} required />
          <FormInput label="Password" type="password" name="password" value={formData.password} onChange={handleFormChange} error={errors.password} required />
          <FormInput label="Address" name="address" value={formData.address} onChange={handleFormChange} error={errors.address} required />
          
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-input" name="role" value={formData.role} onChange={handleFormChange}>
              {Object.values(ROLES).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            {errors.role && <span className="form-error">{errors.role}</span>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

    </DashboardLayout>
  );
};
