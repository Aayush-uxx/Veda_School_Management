import React, { useState, useEffect } from 'react';
import API from '../../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get('/dashboard/stats');
      setStats(res.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Teachers</h3>
          <p className="text-3xl font-bold">{stats.totalTeachers}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Full Time</h3>
          <p className="text-3xl font-bold text-blue-600">{stats.fullTime}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Part Time</h3>
          <p className="text-3xl font-bold text-green-600">{stats.partTime}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Assignments</h3>
          <p className="text-3xl font-bold text-purple-600">{stats.totalAssignments}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-bold mb-2">Leave Status</h3>
          <p>Pending: <span className="text-yellow-600 font-bold">{stats.leaves.pending}</span></p>
          <p>Approved: <span className="text-green-600 font-bold">{stats.leaves.approved}</span></p>
          <p>Rejected: <span className="text-red-600 font-bold">{stats.leaves.rejected}</span></p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow col-span-2">
          <h3 className="font-bold mb-2">Teachers by Grade</h3>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(stats.teachersByGrade).map(([grade, count]) => (
              <div key={grade} className="bg-gray-100 p-2 rounded text-center">
                <p className="font-bold">Grade {grade}</p>
                <p className="text-sm">{count} teachers</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;