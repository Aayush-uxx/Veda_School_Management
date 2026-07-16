import { sequelize } from '../config/db.js';
import { DataTypes } from 'sequelize';

const Subject = sequelize.define('Subject', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
  code: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
}, {
  timestamps: true,
  tableName: 'subjects',
});

export default Subject;