export function generateTeacherEmail(name = '', department = '', existingEmails = []) {
  const cleaned = name
    .replace(/\b(dr|prof|mr|mrs|ms|shri)\.?\s*/gi, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '.');

  const deptSlug = (department || 'faculty')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  const base = cleaned || `${deptSlug}.faculty`;
  const existingSet = new Set(existingEmails.map((e) => (e || '').toLowerCase()));

  let candidate = `${base}@edutrack.edu`;
  if (!existingSet.has(candidate)) {
    return candidate;
  }

  candidate = `${base}.${deptSlug}@edutrack.edu`;
  if (!existingSet.has(candidate)) {
    return candidate;
  }

  let counter = 2;
  while (existingSet.has(`${base}.${counter}@edutrack.edu`)) {
    counter += 1;
  }
  return `${base}.${counter}@edutrack.edu`;
}

export function generateTeacherPassword() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const letter = chars[Math.floor(Math.random() * chars.length)];
  return `Edu${letter}@${digits}`;
}

export function buildTeacherInviteMessage({ collegeName, teacher, portalUrl }) {
  const basePortal = portalUrl || `${window.location.origin}/login`;
  const loginUrl = `${basePortal}?role=teacher&email=${encodeURIComponent(teacher.email || '')}`;
  const lines = [
    `Hello ${teacher.name},`,
    ``,
    `Your faculty account has been created on EduTrack (${collegeName}).`,
    ``,
    `Account Details:`,
    `• Teacher ID: ${teacher.teacherId}`,
    `• Department: ${teacher.department}`,
    `• Login Portal: ${loginUrl}`,
    `• Email ID: ${teacher.email}`,
    `• Password: ${teacher.password || 'teacher123'}`,
    ``,
    `Please sign in using the Email ID and Password above to mark attendance and submit your daily work reports.`,
    ``,
    `Regards,`,
    `Administration Office`,
    `${collegeName}`,
  ];
  return lines.join('\n');
}

export function generateStudentEmail(
  name = '',
  registerNumber = '',
  department = '',
  existingEmails = []
) {
  const cleanName = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '.');

  const cleanReg = registerNumber
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  const deptSlug = (department || 'student')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  const base = cleanName || cleanReg || `${deptSlug}.student`;
  const existingSet = new Set(existingEmails.map((e) => (e || '').toLowerCase()));

  let candidate = `${base}@student.edutrack.edu`;
  if (!existingSet.has(candidate)) {
    return candidate;
  }

  if (cleanReg && base !== cleanReg) {
    candidate = `${base}.${cleanReg}@student.edutrack.edu`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  candidate = `${base}.${deptSlug}@student.edutrack.edu`;
  if (!existingSet.has(candidate)) {
    return candidate;
  }

  let counter = 2;
  while (existingSet.has(`${base}.${counter}@student.edutrack.edu`)) {
    counter += 1;
  }
  return `${base}.${counter}@student.edutrack.edu`;
}

export function generateStudentPassword() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const letter = chars[Math.floor(Math.random() * chars.length)];
  return `Stu${letter}@${digits}`;
}

export function buildStudentInviteMessage({
  collegeName,
  student,
  teacherName = '',
  portalUrl,
}) {
  const basePortal = portalUrl || `${window.location.origin}/login`;
  const loginUrl = `${basePortal}?role=student&email=${encodeURIComponent(student.email || '')}`;
  const lines = [
    `Hello ${student.name},`,
    ``,
    `Your student account has been created on EduTrack (${collegeName}).`,
    ``,
    `Account Details:`,
    `• Register Number: ${student.registerNumber}`,
    `• Department: ${student.department} (Year ${student.year} – Section ${student.section})`,
    `• Login Portal: ${loginUrl}`,
    `• Email ID: ${student.email}`,
    `• Password: ${student.password || 'student123'}`,
    ``,
    `Please sign in using the Email ID and Password above to view your attendance and marks.`,
    ``,
    `Regards,`,
    teacherName ? `${teacherName}` : `Faculty Coordinator`,
    `${collegeName}`,
  ];
  return lines.join('\n');
}

export function buildMailtoHref(toEmail, subject, body) {
  const params = new URLSearchParams({
    subject,
    body,
  });
  return `mailto:${encodeURIComponent(toEmail || '')}?${params.toString().replace(/\+/g, '%20')}`;
}

export function normalizePhoneForMessaging(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppHref(phone, message) {
  const digits = normalizePhoneForMessaging(phone);
  const encoded = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildSmsHref(phone, message) {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  const encoded = encodeURIComponent(message);
  return digits ? `sms:${digits}?body=${encoded}` : `sms:?body=${encoded}`;
}
