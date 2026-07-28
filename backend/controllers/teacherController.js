import Teacher from '../model/Teacher.js';
import bcrypt from 'bcryptjs';
import { generateMasterTimetable } from './timetableController.js';

export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.findAll({
      attributes: { exclude: ['password'] }
    });
    res.json({ success: true, count: teachers.length, teachers });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    res.json({ success: true, teacher });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    let { name, email, employment_type, subjects, grades, sections } = req.body;

    let working_days = teacher.working_days;
    if (employment_type) {
      working_days = employment_type === 'full-time'
        ? ['mon', 'tue', 'wed', 'thu', 'fri']
        : ['mon', 'wed', 'fri'];
    }

    const finalSubjects = subjects !== undefined ? (Array.isArray(subjects) ? subjects : (typeof subjects === 'string' ? subjects.split(',').map(s => s.trim()).filter(s => s !== '') : [])) : teacher.subjects;
    const finalGrades = grades !== undefined ? (Array.isArray(grades) ? grades : (typeof grades === 'string' ? grades.split(',').map(g => parseInt(g.trim())).filter(g => !isNaN(g)) : [])) : teacher.grades;
    const finalSections = sections !== undefined ? (Array.isArray(sections) ? sections : (typeof sections === 'string' ? sections.split(',').map(s => s.trim().toUpperCase()).filter(s => s !== '') : [])) : teacher.sections;

    await teacher.update({
      name: name || teacher.name,
      email: email || teacher.email,
      employment_type: employment_type || teacher.employment_type,
      working_days,
      subjects: finalSubjects,
      grades: finalGrades,
      sections: finalSections
    });

    await generateMasterTimetable();

    const { password: _, ...teacherData } = teacher.toJSON();
    res.json({ success: true, message: 'Teacher updated and timetable synced', teacher: teacherData });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const teacher = await Teacher.findByPk(req.teacher.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    const { email, currentPassword, newPassword } = req.body;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password' });
      }
      const isMatch = await bcrypt.compare(currentPassword, teacher.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
      const salt = await bcrypt.genSalt(10);
      teacher.password = await bcrypt.hash(newPassword, salt);
    }

    if (email && email !== teacher.email) {
      const existing = await Teacher.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      teacher.email = email;
    }

    await teacher.save();

    const { password: _, ...teacherData } = teacher.toJSON();
    res.json({ success: true, message: 'Profile updated', teacher: teacherData });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    await teacher.destroy();

    await generateMasterTimetable();

    res.json({ success: true, message: 'Teacher deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};