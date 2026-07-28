import Timetable from '../model/Timetable.js';
import Teacher from '../model/Teacher.js';
import Subject from '../model/Subject.js';

const CLASS_PERIODS = [
  { id: 1, time: '10:00-10:45' },
  { id: 2, time: '10:45-11:30' },
  { id: 4, time: '11:45-12:30' },
  { id: 5, time: '12:30-1:15' },
  { id: 7, time: '2:00-2:45' },
];
const BACKEND_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const GRADES = [1, 2, 3, 4, 5];
const SECTIONS = ['A', 'B'];

export const generateMasterTimetable = async () => {
  const subjectRows = await Subject.findAll();
  if (subjectRows.length === 0) return; // nothing to schedule until subjects exist

  const subjectNames = subjectRows.map(s => s.name);
  const teachers = await Teacher.findAll({ where: { role: 'teacher' } });

  // Tracks which day-period slots each teacher is already committed to,
  // across every grade/section — prevents the same teacher being placed
  // in two different classes at the same time.
  const teacherBusy = {};

  for (const grade of GRADES) {
    for (const section of SECTIONS) {
      const gradeIndex = GRADES.indexOf(grade) * SECTIONS.length + SECTIONS.indexOf(section);
      const gradeLabel = `Grade ${grade} ${section}`;

      for (let dayIndex = 0; dayIndex < BACKEND_DAYS.length; dayIndex++) {
        const day = BACKEND_DAYS[dayIndex];

        for (let periodIndex = 0; periodIndex < CLASS_PERIODS.length; periodIndex++) {
          const period = CLASS_PERIODS[periodIndex];

          const rotationSeed = periodIndex + gradeIndex * 3 + dayIndex * 5;
          const subject = subjectNames[rotationSeed % subjectNames.length];
          const slotKey = `${day}-${period.id}`;

          const candidate = teachers.find(
            t => t.subjects?.includes(subject) && t.grades?.includes(gradeLabel)
          );

          let teacherId = null;
          if (candidate) {
            if (!teacherBusy[candidate.id]) teacherBusy[candidate.id] = new Set();
            if (!teacherBusy[candidate.id].has(slotKey)) {
              teacherId = candidate.id;
              teacherBusy[candidate.id].add(slotKey);
            }
            // else: this teacher is already teaching another grade at this
            // exact day/period, so this slot is left unassigned rather than
            // double-booking them.
          }

          const [slot] = await Timetable.findOrCreate({
            where: { grade, section, day, period: period.id },
            defaults: {
              subject,
              time: period.time,
              teacher_id: teacherId,
              is_permanent: true,
            },
          });

          await slot.update({
            subject,
            time: period.time,
            teacher_id: teacherId,
          });
        }
      }
    }
  }
};

export const createFixedSlot = async (req, res) => {
  try {
    const { grade, section, day, period, subject, time } = req.body;
    
    const existing = await Timetable.findOne({ where: { grade, section, day, period } });
    if (existing) {
      return res.status(400).json({ message: 'Slot already exists for this grade/section/time' });
    }

    const slot = await Timetable.create({
      grade,
      section,
      day,
      period,
      subject,
      time,
      teacher_id: null, // No teacher yet
      is_permanent: true
    });

    res.status(201).json({ success: true, message: 'Fixed slot created', slot });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const syncTeacherTimetable = async (teacherId) => {
  try {
    const teacher = await Teacher.findByPk(teacherId);
    if (!teacher) return;

    const { subjects, grades, sections } = teacher;

    await Timetable.update({ teacher_id: null }, { where: { teacher_id: teacherId } });

    const slots = await Timetable.findAll({
      where: {
        subject: subjects,
        grade: grades,
        section: sections,
      },
    });

    const assignedSlots = {};
    for (const slot of slots) {
      const key = `${slot.day}-${slot.period}`;
      if (assignedSlots[key]) {
        console.error(`Conflict detected for teacher ${teacherId} on ${key}`);
        continue; // Skip conflicting slots
      }
      assignedSlots[key] = true;

      await slot.update({ teacher_id: teacherId });
    }
  } catch (error) {
    console.error('Error syncing teacher timetable:', error);
  }
};
export const assignTeacher = async (req, res) => {
  try {
    const { teacher_id, grade, section, day, period, subject, time } = req.body;
    
    let slot = await Timetable.findOne({ where: { grade, section, day, period } });
    
    const updateData = { subject, time };
    if (teacher_id !== undefined) {
      updateData.teacher_id = teacher_id || null;
    }

    if (slot) {
      await slot.update(updateData);
    } else {
      slot = await Timetable.create({
        teacher_id: teacher_id || null, 
        grade, section, day, period, subject, time
      });
    }

    res.status(200).json({ success: true, message: 'Slot updated', slot });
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

    if (req.teacher.role !== 'admin' && req.teacher.id !== parseInt(teacher_id)) {
      return res.status(403).json({ message: 'Access denied. You can only view your own timetable.' });
    }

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