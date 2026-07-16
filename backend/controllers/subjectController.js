import Subject from '../model/Subject.js';

export const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.findAll();
    res.json({ success: true, count: subjects.length, subjects });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const createSubject = async (req, res) => {
  try {
    const { name, code } = req.body;
    const existing = await Subject.findOne({ where: { code } });
    if (existing) {
      return res.status(400).json({ message: 'Subject with this code already exists' });
    }
    const subject = await Subject.create({ name, code });
    res.status(201).json({ success: true, message: 'Subject created', subject });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByPk(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    await subject.destroy();
    res.json({ success: true, message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
