import Teacher from '../model/Teacher.js';
import bcrypt from 'bcryptjs';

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

export const createTeacher = async (req, res) => {
  try {
    const { name, email, password, employment_type, subjects, grades } = req.body;

    const existing = await Teacher.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Teacher already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let working_days = employment_type === 'full-time' 
      ? ['mon', 'tue', 'wed', 'thu', 'fri']
      : ['mon', 'wed', 'fri'];

    const teacher = await Teacher.create({
      name,
      email,
      password: hashedPassword,
      role: 'teacher',
      employment_type,
      working_days,
      subjects: subjects || [],
      grades: grades || [],
    });

    const { password: _, ...teacherData } = teacher.toJSON();
    res.status(201).json({ success: true, message: 'Teacher created', teacher: teacherData });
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

    const { name, email, employment_type, subjects, grades } = req.body;

    let working_days = teacher.working_days;
    if (employment_type) {
      working_days = employment_type === 'full-time'
        ? ['mon', 'tue', 'wed', 'thu', 'fri']
        : ['mon', 'wed', 'fri'];
    }

    await teacher.update({
      name: name || teacher.name,
      email: email || teacher.email,
      employment_type: employment_type || teacher.employment_type,
      working_days,
      subjects: subjects || teacher.subjects,
      grades: grades || teacher.grades,
    });

    const { password: _, ...teacherData } = teacher.toJSON();
    res.json({ success: true, message: 'Teacher updated', teacher: teacherData });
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
    res.json({ success: true, message: 'Teacher deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};