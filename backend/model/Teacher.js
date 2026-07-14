import { sequelize } from '../config/db.js';

const Teacher = sequelize.define('Teacher', {
  id: {
    type: 'INTEGER',
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: 'VARCHAR(255)',
    allowNull: false,
  },
  email: {
    type: 'VARCHAR(255)',
    allowNull: false,
    unique: true,
  },
  password: {
    type: 'VARCHAR(255)',
    allowNull: false,
  },
  role: {
    type: 'ENUM("admin","teacher")',
    defaultValue: 'teacher',
  },
  employment_type: {
    type: 'ENUM("full-time","part-time")',
    allowNull: false,
  },
  working_days: {
    type: 'JSON',
    allowNull: false,
    defaultValue: ['mon', 'tue', 'wed', 'thu', 'fri'],
  },
  subjects: {
    type: 'JSON',
    allowNull: false,
    defaultValue: [],
  },
  grades: {
    type: 'JSON',
    allowNull: false,
    defaultValue: [],
  },
}, {
  timestamps: true,
  tableName: 'teachers',
});

export default Teacher;