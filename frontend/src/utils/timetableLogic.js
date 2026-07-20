export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const ALL_GRADES = [
  'Grade 1 A', 'Grade 1 B',
  'Grade 2 A', 'Grade 2 B',
  'Grade 3 A', 'Grade 3 B',
  'Grade 4 A', 'Grade 4 B',
  'Grade 5 A', 'Grade 5 B'
];

export const PERIODS = [
  { id: 1, name: 'Period 1', time: '10:00-10:45', isBreak: false },
  { id: 2, name: 'Period 2', time: '10:45-11:30', isBreak: false },
  { id: 3, name: 'Short Break', time: '11:30-11:45', isBreak: true },
  { id: 4, name: 'Period 3', time: '11:45-12:30', isBreak: false },
  { id: 5, name: 'Period 4', time: '12:30-1:15', isBreak: false },
  { id: 6, name: 'Lunch Break', time: '1:15-2:00', isBreak: true },
  { id: 7, name: 'Period 5', time: '2:00-2:45', isBreak: false },
];

export const CLASS_PERIODS = [1, 2, 4, 5, 7];

// dayIndex is optional (defaults to 0) so existing callers keep working,
// but passing it makes the rotation vary by day as well as grade/period.
export const getSubjectForSlot = (grade, periodId, subjects, dayIndex = 0) => {
  if (!subjects || subjects.length === 0) return null;

  const gradeIndex = ALL_GRADES.indexOf(grade);
  const periodIndex = CLASS_PERIODS.indexOf(periodId);

  if (gradeIndex === -1 || periodIndex === -1) return null;

  // Deterministic rotation based on grade, period and day.
  // Multiplying grade/day by co-prime-ish factors avoids different
  // grades/days collapsing onto the same subject when the subject
  // count is small (e.g. all "A" sections showing an identical table).
  const rotationSeed = periodIndex + gradeIndex * 3 + dayIndex * 5;
  return subjects[rotationSeed % subjects.length];
};
