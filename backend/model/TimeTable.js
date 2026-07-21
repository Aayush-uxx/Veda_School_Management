import { sequelize } from '../config/db.js';
import { DataTypes } from 'sequelize';
import Teacher from './Teacher.js';

const Timetable = sequelize.define('Timetable', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  teacher_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'teachers',
      key: 'id'
    }
  },
  grade: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  section: {
    type: DataTypes.ENUM("A", "B"),
    allowNull: false,
  },
  day: {
    type: DataTypes.ENUM("monday","tuesday","wednesday","thursday","friday"),
    allowNull: false,
  },
  period: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  subject: {
    type: DataTypes.STRING(255), // Changed from ENUM to STRING for flexibility
    allowNull: false,
  },
  day: {
    type: DataTypes.ENUM("sunday","monday","tuesday","wednesday","thursday","friday"),
    allowNull: false,
  },
  time: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  is_permanent: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
  tableName: 'timetables',
});

Timetable.belongsTo(Teacher, { foreignKey: 'teacher_id' });
Teacher.hasMany(Timetable, { foreignKey: 'teacher_id' });

export default Timetable;