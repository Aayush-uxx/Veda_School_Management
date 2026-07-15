import { sequelize } from '../config/db.js';
import Teacher from "./Teacher.js"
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
    type: 'DATE',
    allowNull: false,
  },
  reason: {
    type: 'TEXT',
    allowNull: false,
  },
  status: {
    type: "ENUM('pending', 'approved', 'rejected')",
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
Leave.belongsTo(Teacher, { as: 'teacher', foreignKey: 'teacher_id' });
Leave.belongsTo(Teacher, { as: 'substitute', foreignKey: 'substitute_teacher_id' });
Leave.belongsTo(Teacher, { as: 'approver', foreignKey: 'approved_by' });
Teacher.hasMany(Leave, { as: 'leaves', foreignKey: 'teacher_id' });
export default Leave;