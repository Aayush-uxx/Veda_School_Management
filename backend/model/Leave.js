import { sequelize } from '../config/db.js';

const Leave = sequelize.define('Leave', {
  id: {
    type: 'INTEGER',
    primaryKey: true,
    autoIncrement: true,
  },
  teacher_id: {
    type: 'INTEGER',
    allowNull: false,
  },
  date: {
    type: 'DATEONLY',
    allowNull: false,
  },
  reason: {
    type: 'TEXT',
    allowNull: false,
  },
  status: {
    type: "ENUM'pending', 'approved', 'rejected'",
    defaultValue: 'pending',
  },
  substitute_teacher_id: {
    type: 'INTEGER',
    allowNull: true,
  },
  approved_by: {
    type: 'INTEGER',
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'leaves',
});

export default Leave;