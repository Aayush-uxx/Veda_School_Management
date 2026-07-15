import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

const TeacherPage = () => {
  const { user, logout } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveDate, setLeaveDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user && user.id) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [timetableRes, leavesRes] = await Promise.all([
        API.get(`/timetable/teacher/${user.id}`),
        API.get('/leaves/my-leaves')
      ]);
      setTimetable(timetableRes.data.timetable || []);
      setLeaves(leavesRes.data.leaves || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await API.post('/leaves', { date: leaveDate, reason: leaveReason });
      setMessage('Leave applied successfully!');
      setLeaveDate('');
      setLeaveReason('');
      setShowLeaveForm(false);
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error applying leave');
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  if (!user) {
    return <div style={{ padding: '20px' }}>Please login</div>;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial' }}>
      {/* Sidebar */}
      <div style={{ width: '200px', background: '#2c3e50', color: 'white', padding: '20px' }}>
        <h3 style={{ marginBottom: '30px' }}>Teacher Panel</h3>
        <p style={{ marginBottom: '5px' }}><strong>{user?.name}</strong></p>
        <p style={{ marginBottom: '20px', fontSize: '14px', color: '#bdc3c7' }}>{user?.email}</p>
        
        <hr style={{ borderColor: '#34495e', margin: '15px 0' }} />
        
        <p style={{ margin: '10px 0' }}>📋 My Timetable</p>
        <p style={{ margin: '10px 0', cursor: 'pointer' }} onClick={() => setShowLeaveForm(!showLeaveForm)}>
          📝 Apply Leave
        </p>
        <p style={{ margin: '10px 0' }}>
          📊 Leave Status: 
          <span style={{ color: leaves.filter(l => l.status === 'pending').length > 0 ? 'orange' : 'green' }}>
            {leaves.filter(l => l.status === 'pending').length} pending
          </span>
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
        <h1 style={{ marginBottom: '20px' }}>Welcome, {user?.name}!</h1>
        
        {/* Timetable Section */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '15px' }}>My Timetable</h3>
          
          {timetable.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px', 
              background: '#f8f9fa', 
              borderRadius: '8px',
              color: '#7f8c8d'
            }}>
              <p style={{ fontSize: '18px' }}>⏳ Waiting for timetable generation...</p>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>Admin will assign your classes soon.</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#3498db', color: 'white' }}>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Day</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Period</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Grade</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Section</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Subject</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {timetable.map((item, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{item.day}</td>
                    <td style={{ padding: '10px' }}>{item.period}</td>
                    <td style={{ padding: '10px' }}>{item.grade}</td>
                    <td style={{ padding: '10px' }}>{item.section}</td>
                    <td style={{ padding: '10px' }}>{item.subject}</td>
                    <td style={{ padding: '10px' }}>{item.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Leave Form */}
        {showLeaveForm && (
          <div style={{ 
            marginTop: '20px', 
            background: 'white', 
            padding: '20px', 
            borderRadius: '8px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
          }}>
            <h3>Apply Leave</h3>
            {message && <p style={{ color: message.includes('success') ? 'green' : 'red' }}>{message}</p>}
            <form onSubmit={handleApplyLeave}>
              <div style={{ marginBottom: '10px' }}>
                <label>Date</label>
                <input
                  type="date"
                  value={leaveDate}
                  onChange={(e) => setLeaveDate(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label>Reason</label>
                <textarea
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '5px', minHeight: '80px' }}
                />
              </div>
              <button 
                type="submit"
                style={{
                  padding: '10px 20px',
                  background: '#2ecc71',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Submit Leave
              </button>
              <button 
                type="button"
                onClick={() => setShowLeaveForm(false)}
                style={{
                  padding: '10px 20px',
                  background: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginLeft: '10px'
                }}
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {/* Leave History */}
        {leaves.length > 0 && (
          <div style={{ marginTop: '20px', background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
            <h3>My Leave History</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#ecf0f1' }}>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Reason</th>
                  <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{leave.date}</td>
                    <td style={{ padding: '10px' }}>{leave.reason}</td>
                    <td style={{ padding: '10px' }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        background: leave.status === 'pending' ? '#f39c12' : leave.status === 'approved' ? '#2ecc71' : '#e74c3c',
                        color: 'white'
                      }}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherPage;