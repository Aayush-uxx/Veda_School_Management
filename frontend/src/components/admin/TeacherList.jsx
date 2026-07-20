import React, { useState, useEffect } from 'react';
import API from '../../services/api';

const TeacherList = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await API.get('/teachers');
      setTeachers(res.data.teachers);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTeacher = async (id) => {
    if (!confirm('Delete this teacher?')) return;
    try {
      await API.delete(`/teachers/${id}`);
      setTeachers(teachers.filter(t => t.id !== id));
    } catch (error) {
      alert('Delete failed');
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Teachers</h1>
      
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Type</th>
              <th className="p-3 text-left">Subjects</th>
              <th className="p-3 text-left">Grades</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map(teacher => (
              <tr key={teacher.id} className="border-t">
                <td className="p-3">{teacher.name}</td>
                <td className="p-3">{teacher.email}</td>
                <td className="p-3">{teacher.employment_type}</td>
                <td className="p-3">{teacher.subjects?.join(', ') || '-'}</td>
                <td className="p-3">{teacher.grades?.join(', ') || '-'}</td>
                <td className="p-3">
                  <button
                    onClick={() => deleteTeacher(teacher.id)}
                    aria-label="Delete teacher"
                    title="Delete teacher"
                    className="bg-red-500 text-white w-7 h-7 rounded-full hover:bg-red-600 text-sm leading-none"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeacherList;