import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [teachersRes, timetableRes, leavesRes] = await Promise.all([
        API.get('/teachers'),
        API.get('/timetable'),
        API.get('/leaves')
      ]);
      setTeachers(teachersRes.data.teachers || []);
      setTimetable(timetableRes.data.timetable || []);
      setLeaves(leavesRes.data.leaves || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial' }}>
      {/* Sidebar */}
      <div style={{ width: '220px', background: '#2c3e50', color: 'white', padding: '20px' }}>
        <h3 style={{ marginBottom: '10px' }}>Admin Panel</h3>
        <p style={{ fontSize: '14px', color: '#bdc3c7', marginBottom: '20px' }}>{user?.email}</p>
        
        <hr style={{ borderColor: '#34495e', margin: '15px 0' }} />
        
        <p 
          onClick={() => setActiveTab('dashboard')}
          style={{ padding: '10px', cursor: 'pointer', background: activeTab === 'dashboard' ? '#34495e' : 'transparent', borderRadius: '4px' }}
        >
          📊 Dashboard
        </p>
        <p 
          onClick={() => setActiveTab('teachers')}
          style={{ padding: '10px', cursor: 'pointer', background: activeTab === 'teachers' ? '#34495e' : 'transparent', borderRadius: '4px' }}
        >
          👨‍🏫 Teachers ({teachers.length})
        </p>
        <p 
          onClick={() => setActiveTab('timetable')}
          style={{ padding: '10px', cursor: 'pointer', background: activeTab === 'timetable' ? '#34495e' : 'transparent', borderRadius: '4px' }}
        >
          📅 Timetable ({timetable.length})
        </p>
        <p 
          onClick={() => setActiveTab('leaves')}
          style={{ padding: '10px', cursor: 'pointer', background: activeTab === 'leaves' ? '#34495e' : 'transparent', borderRadius: '4px' }}
        >
          📝 Leaves ({leaves.filter(l => l.status === 'pending').length} pending)
        </p>
        
        <hr style={{ borderColor: '#34495e', margin: '15px 0' }} />
        
        <button 
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '10px',
            background: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '20px'
          }}
        >
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '30px', background: '#ecf0f1' }}>
        <h1 style={{ marginBottom: '20px' }}>Welcome, {user?.name}</h1>
        
        {activeTab === 'dashboard' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
              <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <h3>Teachers</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{teachers.length}</p>
              </div>
              <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <h3>Assignments</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{timetable.length}</p>
              </div>
              <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <h3>Pending Leaves</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#f39c12' }}>{leaves.filter(l => l.status === 'pending').length}</p>
              </div>
              <div style={{ background: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <h3>Approved Leaves</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2ecc71' }}>{leaves.filter(l => l.status === 'approved').length}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'teachers' && (
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
            <h3>All Teachers</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
              <thead>
                <tr style={{ background: '#3498db', color: 'white' }}>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Name</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Email</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Type</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Subjects</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{t.name}</td>
                    <td style={{ padding: '10px' }}>{t.email}</td>
                    <td style={{ padding: '10px' }}>{t.employment_type}</td>
                    <td style={{ padding: '10px' }}>{t.subjects?.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'leaves' && (
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
            <h3>Leave Requests</h3>
            {leaves.filter(l => l.status === 'pending').length === 0 ? (
              <p>No pending leave requests</p>
            ) : (
              leaves.filter(l => l.status === 'pending').map(leave => (
                <div key={leave.id} style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '10px', borderRadius: '4px' }}>
                  <p><strong>Teacher:</strong> {leave.teacher?.name || 'Unknown'}</p>
                  <p><strong>Date:</strong> {leave.date}</p>
                  <p><strong>Reason:</strong> {leave.reason}</p>
                  <div>
                    <button 
                      onClick={async () => {
                        await API.put(`/leaves/${leave.id}/approve`);
                        fetchData();
                      }}
                      style={{ padding: '5px 15px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Approve
                    </button>
                    <button 
                      onClick={async () => {
                        await API.put(`/leaves/${leave.id}/reject`);
                        fetchData();
                      }}
                      style={{ padding: '5px 15px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginLeft: '10px' }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;