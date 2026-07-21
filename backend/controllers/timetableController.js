import Timetable from '../model/Timetable.js';
import Teacher from '../model/Teacher.js';
// Create a fixed slot in the master schedule
export const createFixedSlot = async (req, res) => {
  try {
    const { grade, section, day, period, subject, time } = req.body;
    
    // Check if slot already exists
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

// Sync all slots for a teacher based on their assigned subjects/grades/sections
export const syncTeacherTimetable = async (teacherId) => {
  try {
    const teacher = await Teacher.findByPk(teacherId);
    if (!teacher) return;

    const { subjects, grades, sections } = teacher;

    // Clear existing slots for this teacher
    await Timetable.update({ teacher_id: null }, { where: { teacher_id: teacherId } });

    // Find all slots matching the teacher's profile
    const slots = await Timetable.findAll({
      where: {
        subject: subjects,
        grade: grades,
        section: sections,
      },
    });

    // Check for conflicts before assigning
    const assignedSlots = {};
    for (const slot of slots) {
      const key = `${slot.day}-${slot.period}`;
      if (assignedSlots[key]) {
        console.error(`Conflict detected for teacher ${teacherId} on ${key}`);
        continue; // Skip conflicting slots
      }
      assignedSlots[key] = true;

      // Assign teacher to the slot
      await slot.update({ teacher_id: teacherId });
    }
  } catch (error) {
    console.error('Error syncing teacher timetable:', error);
  }
};
export const assignTeacher = async (req, res) => {
  // This handles both creating/updating a slot and manual teacher assignment
  try {
    const { teacher_id, grade, section, day, period, subject, time } = req.body;
    
    let slot = await Timetable.findOne({ where: { grade, section, day, period } });
    
    const updateData = { subject, time };
    // Only update teacher_id if it's explicitly provided (not undefined)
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

    // Check if user is admin or the teacher themselves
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