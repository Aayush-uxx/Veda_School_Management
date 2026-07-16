import { sequelize } from '../config/db.js';
import { DataTypes } from 'sequelize';

const Teacher = sequelize.define('Teacher', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM("admin","teacher"),
    defaultValue: 'teacher',
  },
  employment_type: {
    type: DataTypes.ENUM("full-time","part-time"),
    allowNull: false,
  },
  working_days: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: ['mon', 'tue', 'wed', 'thu', 'fri'],
  },
  subjects: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  grades: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  sections: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: ['A', 'B'],
  },
}, {
  timestamps: true,
  tableName: 'teachers',
});

export default Teacher;