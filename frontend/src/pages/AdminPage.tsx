// frontend/src/pages/AdminPage.tsx
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CreateUser from '../components/admin/CreateUser';
import AddModel from '../components/admin/AddModel';

const AdminPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Redirect if not admin
  if (user?.role !== 'admin') {
    return (
      <div>
        <p>Access denied. Admin role required.</p>
        <button onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Admin Panel</h1>
        <div>
          <button onClick={() => navigate('/dashboard')} style={{ marginRight: '10px' }}>
            Dashboard
          </button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <CreateUser />
      <AddModel />
    </div>
  );
};

export default AdminPage;