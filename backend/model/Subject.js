import { sequelize } from '../config/db.js';

const Subject = sequelize.define('Subject', {
  id: {
    type: 'INTEGER',
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: 'VARCHAR(255)',
    allowNull: false,
    unique: true,
  },
  code: {
    type: 'VARCHAR(255)',
    allowNull: false,
    unique: true,
  },
}, {
  timestamps: true,
  tableName: 'subjects',
});

export default Subject;