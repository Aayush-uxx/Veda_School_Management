import jwt from 'jsonwebtoken';
import Teacher from '../model/Teacher.js';
export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const teacher = await Teacher.findByPk(decoded.id);

    if (!teacher) {
      return res.status(401).json({ message: 'Not authorized, teacher not found' });
    }

    req.teacher = teacher;
    next();

  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.teacher && req.teacher.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin only.' });
  }
};

export const teacherOnly = (req, res, next) => {
  if (req.teacher && req.teacher.role === 'teacher') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Teacher only.' });
  }
};