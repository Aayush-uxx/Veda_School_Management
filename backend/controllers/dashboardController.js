import Teacher from '../model/Teacher.js';
import Timetable from '../model/TimeTable.js';
import Leave from '../model/Leave.js';
import { sequelize } from '../config/db.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalTeachers = await Teacher.count();
    const fullTime = await Teacher.count({ where: { employment_type: 'full-time' } });
    const partTime = await Teacher.count({ where: { employment_type: 'part-time' } });
    const totalAssignments = await Timetable.count();
    const pendingLeaves = await Leave.count({ where: { status: 'pending' } });
    const approvedLeaves = await Leave.count({ where: { status: 'approved' } });
    const rejectedLeaves = await Leave.count({ where: { status: 'rejected' } });
    const teachers = await Teacher.findAll({
      attributes: ['grades']
    });

    const gradeCount = {};
    teachers.forEach(teacher => {
      if (teacher.grades && Array.isArray(teacher.grades)) {
        teacher.grades.forEach(grade => {
          gradeCount[grade] = (gradeCount[grade] || 0) + 1;
        });
      }
    });

    res.json({
      success: true,
      stats: {
        totalTeachers,
        fullTime,
        partTime,
        totalAssignments,
        leaves: {
          pending: pendingLeaves,
          approved: approvedLeaves,
          rejected: rejectedLeaves
        },
        teachersByGrade: gradeCount
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getMyStats = async (req, res) => {
  try {
    const teacherId = req.teacher.id;
    const myClasses = await Timetable.count({ where: { teacher_id: teacherId } });

    const myPendingLeaves = await Leave.count({ 
      where: { teacher_id: teacherId, status: 'pending' } 
    });
    const myApprovedLeaves = await Leave.count({ 
      where: { teacher_id: teacherId, status: 'approved' } 
    });

    res.json({
      success: true,
      stats: {
        myClasses,
        leaves: {
          pending: myPendingLeaves,
          approved: myApprovedLeaves
        }
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};