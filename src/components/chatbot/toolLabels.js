/** Friendly names for the records a tool consulted (shown under answers). */
export const TOOL_LABELS = {
  get_school_summary: 'School summary',
  search_students: 'Student directory',
  get_student_profile: 'Student profile',
  get_parent_details: 'Parent records',
  get_student_attendance: 'Attendance records',
  get_class_attendance_on_date: 'Class attendance',
  get_low_attendance_students: 'Attendance analytics',
  get_declining_attendance: 'Attendance trends',
  get_frequent_absentees: 'Absence records',
  get_class_attendance_overview: 'Class attendance',
  get_at_risk_students: 'Risk report',
  get_pending_fees: 'Fee records',
  get_student_fees: 'Fee records',
  get_fee_structure: 'Fee structure',
  list_exams: 'Exam schedule',
  get_student_results: 'Exam results',
  get_top_students: 'Exam results',
  list_classes: 'Class list',
  get_class_details: 'Class details',
  get_class_students: 'Class roster',
  get_class_teachers: 'Teacher assignments',
  search_teachers: 'Staff directory',
  get_teacher_details: 'Teacher profile',
  get_timetable: 'Timetable',
  list_subjects: 'Subjects',
}

export function sourcesFrom(tools = []) {
  return [...new Set(tools.filter((t) => t.ok && TOOL_LABELS[t.name]).map((t) => TOOL_LABELS[t.name]))]
}

export const SUGGESTED_PROMPTS = [
  'How many students are enrolled?',
  "Show today's attendance.",
  'Which students have pending fees?',
  'Show upcoming examinations.',
  "Give me the school's attendance summary.",
]
