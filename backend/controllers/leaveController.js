import Leave from '../model/Leave.js';
import Teacher from '../model/Teacher.js';
import Timetable from '../model/TimeTable.js';

export const applyLeave = async (req, res) => {
  try {
    const { date, reason } = req.body;
    const teacher_id = req.teacher.id;
    const existing = await Leave.findOne({
      where: { teacher_id, date, status: 'pending' }
    });
    if (existing) {
      return res.status(400).json({ message: 'Leave already applied for this date' });
    }

    const leave = await Leave.create({
      teacher_id,
      date,
      reason,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Leave applied successfully',
      leave
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      include: [
        {
          model: Teacher,
          as: 'teacher',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Teacher,
          as: 'substitute',
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, count: leaves.length, leaves });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
export const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      where: { teacher_id: req.teacher.id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, leaves });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
export const getPendingLeaves = async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      where: { status: 'pending' },
      include: [{
        model: Teacher,
        as: 'teacher',
        attributes: ['id', 'name', 'email']
      }]
    });
    res.json({ success: true, leaves });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
export const approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    await leave.update({
      status: 'approved',
      approved_by: req.teacher.id
    });

    res.json({
      success: true,
      message: 'Leave approved',
      leave
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    await leave.update({
      status: 'rejected',
      approved_by: req.teacher.id
    });

    res.json({
      success: true,
      message: 'Leave rejected',
      leave
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const assignSubstitute = async (req, res) => {
  try {
    const { substitute_teacher_id } = req.body;
    const leave = await Leave.findByPk(req.params.id);
    
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }
    const substitute = await Teacher.findByPk(substitute_teacher_id);
    if (!substitute) {
      return res.status(404).json({ message: 'Substitute teacher not found' });
    }

    const absentTeacherId = leave.teacher_id;
    const date = new Date(leave.date);
    const day = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

    const absentSchedule = await Timetable.findAll({
      where: { teacher_id: absentTeacherId, day }
    });
    for (const schedule of absentSchedule) {
      await Timetable.create({
        teacher_id: substitute_teacher_id,
        grade: schedule.grade,
        section: schedule.section,
        day: schedule.day,
        period: schedule.period,
        subject: schedule.subject,
        time: schedule.time,
        is_permanent: false
      });
    }

    await leave.update({ substitute_teacher_id });

    res.json({
      success: true,
      message: `Substitute assigned. ${absentSchedule.length} periods covered.`,
      leave
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};