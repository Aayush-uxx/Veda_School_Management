import Timetable from '../model/Timetable.js';
import Teacher from '../model/Teacher.js';
export const assignTeacher = async (req, res) => {
  try {
    const { teacher_id, grade, section, day, period, subject, time } = req.body;
    const teacher = await Teacher.findByPk(teacher_id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    const existingClass = await Timetable.findOne({
      where: { grade, section, day, period }
    });
    if (existingClass) {
      return res.status(400).json({ 
        message: `Grade ${grade}${section} already has a teacher at period ${period} on ${day}` 
      });
    }
    const existingTeacher = await Timetable.findOne({
      where: { teacher_id, day, period }
    });
    if (existingTeacher) {
      return res.status(400).json({ 
        message: `Teacher is already assigned to another class at period ${period} on ${day}` 
      });
    }
    if (!teacher.subjects.includes(subject)) {
      return res.status(400).json({ 
        message: `Teacher does not teach ${subject}` 
      });
    }

    if (!teacher.grades.includes(grade)) {
      return res.status(400).json({ 
        message: `Teacher does not teach grade ${grade}` 
      });
    }
    const timetable = await Timetable.create({
      teacher_id,
      grade,
      section,
      day,
      period,
      subject,
      time,
      is_permanent: true
    });

    res.status(201).json({
      success: true,
      message: 'Teacher assigned successfully',
      timetable
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
export const getAllTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findAll({
      include: [{
        model: Teacher,
        attributes: ['id', 'name', 'email']
      }]
    });
    res.json({ success: true, count: timetable.length, timetable });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getTimetableByGrade = async (req, res) => {
  try {
    const { grade, section } = req.params;
    const timetable = await Timetable.findAll({
      where: { grade, section },
      include: [{
        model: Teacher,
        attributes: ['id', 'name']
      }],
      order: [['day', 'ASC'], ['period', 'ASC']]
    });
    res.json({ success: true, timetable });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getTimetableByTeacher = async (req, res) => {
  try {
    const { teacher_id } = req.params;
    const timetable = await Timetable.findAll({
      where: { teacher_id },
      order: [['day', 'ASC'], ['period', 'ASC']]
    });
    res.json({ success: true, timetable });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteTimetableEntry = async (req, res) => {
  try {
    const timetable = await Timetable.findByPk(req.params.id);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }
    await timetable.destroy();
    res.json({ success: true, message: 'Timetable entry deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};