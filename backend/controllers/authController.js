import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Teacher from '../model/Teacher.js';
import { generateMasterTimetable } from './timetableController.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, employment_type, subjects, grades } = req.body;
    const existingTeacher = await Teacher.findOne({ where: { email } });
    if (existingTeacher) {
      return res.status(400).json({ message: 'Teacher already exists with this email' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    let working_days;
    if (employment_type === 'full-time') {
      working_days = ['mon', 'tue', 'wed', 'thu', 'fri'];
    } else {
      working_days = ['mon', 'wed', 'fri'];
    }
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

    await generateMasterTimetable();

    const token = jwt.sign(
      { id: teacher.id, email: teacher.email, role: teacher.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    const { password: _, ...teacherWithoutPassword } = teacher.toJSON();

    res.status(201).json({
      success: true,
      message: 'Teacher registered successfully',
      token,
      teacher: teacherWithoutPassword,
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
export const login = async (req, res) => {
    try {
      const { email, password } = req.body;
      const teacher = await Teacher.findOne({ where: { email } });
      if (!teacher) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const isMatch = await bcrypt.compare(password, teacher.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
      const token = jwt.sign(
        { id: teacher.id, email: teacher.email, role: teacher.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      const { password: _, ...teacherWithoutPassword } = teacher.toJSON();
  
      res.json({
        success: true,
        message: 'Login successful',
        token,
        teacher: teacherWithoutPassword,
      });
  
    } catch (error) {
      console.error('Login error detailed:', {
        message: error.message,
        stack: error.stack,
        body: req.body
      });
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  };