/**
 * Login page for POC - allows role selection for testing different permission levels
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth';
import type { User } from '../types';
import '../styles/LoginPage.css';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<User['role']>('editor');

  const handleLogin = async () => {
    await login(selectedRole);
    navigate('/records');
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Insurance Document Workspace</h1>
        <p className="subtitle">POC Authentication</p>

        <div className="role-selector">
          <label>Select role for testing:</label>
          <select
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value as User['role'])}
            disabled={isLoading}
          >
            <option value="viewer">Viewer (read-only)</option>
            <option value="editor">Editor (view/edit/annotate)</option>
            <option value="admin">Admin (full access)</option>
          </select>
        </div>

        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="login-button"
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>

        <p className="info-text">
          Select a role above to test different permission levels in the POC.
        </p>
      </div>
    </div>
  );
}
