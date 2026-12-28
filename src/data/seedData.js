export const COLLEGE_INFO = {
  name: 'Sri Venkateshwara College of Engineering & Technology',
  shortName: 'SVCET',
  affiliation: 'An Autonomous Institution · Accredited by NAAC & NBA',
  address: '142 Institutional Area, Velachery Main Road, Chennai – 600042',
  academicYear: '2026-2027',
};

export const ADMIN_DEFAULT_AVATAR = '/src/assets/images/admin_portrait_1797934633528.jpg';

export const INITIAL_DEPARTMENTS = [
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science and Engineering',
    hod: '',
    block: 'Block A – Turing Wing',
    established: 1998,
    intake: 120,
    email: 'hod.cse@edutrack.edu',
    description: 'Core computing, algorithms, distributed systems, and software engineering curriculum.',
  },
  {
    id: 'dept-it',
    code: 'IT',
    name: 'Information Technology',
    hod: '',
    block: 'Block A – Shannon Floor',
    established: 2001,
    intake: 90,
    email: 'hod.it@edutrack.edu',
    description: 'Enterprise networks, cloud infrastructure, cybersecurity, and web technologies.',
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics and Communication Engineering',
    hod: '',
    block: 'Block B – Marconi Hall',
    established: 1999,
    intake: 120,
    email: 'hod.ece@edutrack.edu',
    description: 'VLSI design, embedded systems, signal processing, and optical communication.',
  },
  {
    id: 'dept-eee',
    code: 'EEE',
    name: 'Electrical and Electronics Engineering',
    hod: '',
    block: 'Block B – Tesla Wing',
    established: 1999,
    intake: 60,
    email: 'hod.eee@edutrack.edu',
    description: 'Power systems, electrical machines, control engineering, and renewable energy grids.',
  },
  {
    id: 'dept-mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    hod: '',
    block: 'Block C – Workshop Complex',
    established: 1997,
    intake: 120,
    email: 'hod.mech@edutrack.edu',
    description: 'Thermodynamics, manufacturing automation, CAD/CAM, and structural mechanics.',
  },
  {
    id: 'dept-civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    hod: '',
    block: 'Block D – Visvesvaraya Hall',
    established: 2000,
    intake: 60,
    email: 'hod.civil@edutrack.edu',
    description: 'Structural analysis, geotechnical engineering, transportation, and urban surveying.',
  },
];

export function getInitialStoreData() {
  return {
    college: COLLEGE_INFO,
    adminAccount: null,
    departments: INITIAL_DEPARTMENTS,
    teachers: [],
    students: [],
    attendance: {},
    teacherReports: [],
    activities: [],
  };
}
