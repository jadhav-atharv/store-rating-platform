import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { FormInput } from '../../components/common/FormInput';
import { toastEmitter } from '../../components/common/Toast';
import { validateName, validateAddress, validatePassword } from '../../utils/validators';
import { encryptData } from '../../utils/encryption';
import api from '../../services/api';

export const Profile = () => {
  // Profile Details State
  const [profileData, setProfileData] = useState({ name: '', address: '', email: '', role: '' });
  const [profileImage, setProfileImage] = useState('');
  const [detailsErrors, setDetailsErrors] = useState({});
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Password State
  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passErrors, setPassErrors] = useState({});
  const [passLoading, setPassLoading] = useState(false);

  // File Upload State
  const fileInputRef = useRef(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Original data for dirty checking
  const [originalData, setOriginalData] = useState({});

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        const data = {
          name: res.data.name,
          address: res.data.address,
          email: res.data.email,
          role: res.data.role?.name || '',
        };
        setProfileData(data);
        setOriginalData(data);
        if (res.data.profileImageUrl) {
          setProfileImage(res.data.profileImageUrl);
        }
      } catch {
        toastEmitter.error('Failed to load profile data.');
      }
    };
    fetchProfile();
  }, []);

  const isDirty = profileData.name !== originalData.name || profileData.address !== originalData.address;

  // -- Profile Handlers --
  const handleDetailsChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
    if (detailsErrors[name]) setDetailsErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validateDetails = () => {
    const newErrors = {};
    const nameErr = validateName(profileData.name);
    const addrErr = validateAddress(profileData.address);
    if (nameErr) newErrors.name = nameErr;
    if (addrErr) newErrors.address = addrErr;
    setDetailsErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    if (!validateDetails()) return;

    setDetailsLoading(true);
    try {
      await api.put('/profile', { name: profileData.name, address: profileData.address });
      toastEmitter.success('Profile details updated.');
      setOriginalData(profileData);
    } catch (err) {
      if (err.details && Array.isArray(err.details)) {
        const backendErrors = {};
        err.details.forEach((e) => (backendErrors[e.field] = e.message));
        setDetailsErrors(backendErrors);
      } else {
        toastEmitter.error(err.message || 'Failed to update profile.');
      }
    } finally {
      setDetailsLoading(false);
    }
  };

  // -- Password Handlers --
  const handlePassChange = (e) => {
    const { name, value } = e.target;
    setPassData((prev) => ({ ...prev, [name]: value }));
    if (passErrors[name]) setPassErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validatePass = () => {
    const newErrors = {};
    if (!passData.currentPassword) newErrors.currentPassword = 'Current password is required.';

    const passErr = validatePassword(passData.newPassword);
    if (passErr) newErrors.newPassword = passErr;

    if (passData.currentPassword === passData.newPassword) {
      newErrors.newPassword = 'New password cannot be the same as the current password.';
    }

    if (passData.newPassword !== passData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setPassErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    if (!validatePass()) return;

    setPassLoading(true);
    try {
      const payload = encryptData({
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword,
      });
      await api.put('/profile/password', { payload });
      toastEmitter.success('Password changed successfully.');
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      if (err.details && Array.isArray(err.details)) {
        const backendErrors = {};
        err.details.forEach((e) => (backendErrors[e.field] = e.message));
        setPassErrors(backendErrors);
      } else {
        toastEmitter.error(err.message || 'Failed to change password.');
      }
    } finally {
      setPassLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;
    try {
      const token = localStorage.getItem('token');
      const userId = token ? JSON.parse(atob(token.split('.')[1])).id : '';
      await api.delete(`/users/${userId}`);
      toastEmitter.success('Account deleted successfully.');
      setTimeout(() => {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }, 1000);
    } catch (err) {
      toastEmitter.error(err.message || 'Failed to delete account.');
    }
  };

  // -- Image Upload Handlers --
  const handleImageSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Client-side validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toastEmitter.error('Invalid file type. Only JPG, PNG, and WEBP are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toastEmitter.error('File exceeds 2MB limit.');
      return;
    }

    // Preview
    const objectUrl = URL.createObjectURL(file);
    setProfileImage(objectUrl);

    // Upload
    setUploadLoading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await api.post('/profile/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toastEmitter.success('Profile image updated.');
      setProfileImage(res.data.profileImageUrl);
    } catch (err) {
      toastEmitter.error(err.message || 'Image upload failed.');
    } finally {
      setUploadLoading(false);
      // Clean up input value so the same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <DashboardLayout title="My Profile">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        {/* Left Column: Image and Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div
            className="glass-card"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <div style={{ position: 'relative', width: '120px', height: '120px', marginBottom: '1rem' }}>
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid var(--primary-accent)',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    backgroundColor: 'var(--bg-input)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '3rem',
                    border: '3px solid var(--primary-accent)',
                  }}
                >
                  {profileData.name ? profileData.name[0].toUpperCase() : '?'}
                </div>
              )}

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadLoading}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-primary)',
                  zIndex: 2,
                }}
                title="Change Profile Picture"
              >
                {uploadLoading ? '⏳' : '📷'}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                style={{ display: 'none' }}
                accept="image/jpeg,image/png,image/webp"
              />
            </div>

            <h3 style={{ margin: 0 }}>{profileData.name}</h3>
            <span
              className={`badge badge-${profileData.role?.toLowerCase().replace('_', '-')}`}
              style={{ marginTop: '0.5rem' }}
            >
              {profileData.role}
            </span>
          </div>

          <div className="glass-card">
            <h3 style={{ marginBottom: '1.5rem', fontWeight: 500 }}>Personal Details</h3>
            <form onSubmit={handleDetailsSubmit}>
              <FormInput
                label="Email Address"
                type="email"
                value={profileData.email}
                disabled
                style={{ opacity: 0.7 }}
              />

              <FormInput
                label="Full Name"
                name="name"
                value={profileData.name}
                onChange={handleDetailsChange}
                error={detailsErrors.name}
                required
              />

              <FormInput
                label="Address"
                name="address"
                value={profileData.address}
                onChange={handleDetailsChange}
                error={detailsErrors.address}
                required
              />

              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={!isDirty || detailsLoading}>
                  {detailsLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Change Password */}
        <div className="glass-card" style={{ alignSelf: 'start' }}>
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 500 }}>Change Password</h3>
          <form onSubmit={handlePassSubmit}>
            <FormInput
              label="Current Password"
              type="password"
              name="currentPassword"
              value={passData.currentPassword}
              onChange={handlePassChange}
              error={passErrors.currentPassword}
            />

            <FormInput
              label="New Password"
              type="password"
              name="newPassword"
              value={passData.newPassword}
              onChange={handlePassChange}
              error={passErrors.newPassword}
            />

            <FormInput
              label="Confirm New Password"
              type="password"
              name="confirmPassword"
              value={passData.confirmPassword}
              onChange={handlePassChange}
              error={passErrors.confirmPassword}
            />

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-danger" disabled={passLoading}>
                {passLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        <div className="glass-card" style={{ alignSelf: 'start', marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 500, color: 'var(--danger)' }}>Danger Zone</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <button className="btn btn-secondary" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={handleDeleteAccount}>
            Delete Account
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};
