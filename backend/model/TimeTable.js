import { sequelize } from '../config/db.js';

const Timetable = sequelize.define('Timetable', {
  id: {
    type: 'INTEGER',
    primaryKey: true,
    autoIncrement: true,
  },
  teacher_id: {
    type: 'INTEGER',
    allowNull: false,
  },
  grade: {
    type: 'INTEGER',
    allowNull: false,
  },
  section: {
    type: 'ENUM("A","B")',
    allowNull: false,
  },
  day: {
    type: "ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday')",
    allowNull: false,
  },
  period: {
    type: 'INTEGER',
    allowNull: false,
  },
  subject: {
    type: "ENUM('mathematics', 'science', 'english', 'nepali', 'social_studies', 'computer', 'accountancy', 'optional')",
    allowNull: false,
  },
  time: {
    type: 'VARCHAR(255)',
    allowNull: false,
  },
  is_permanent: {
    type: 'BOOLEAN',
    defaultValue: true,
  },
}, {
  timestamps: true,
  tableName: 'timetables',
});

export default Timetable;