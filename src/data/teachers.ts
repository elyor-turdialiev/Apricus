/* Teachers. Role, bio, statement, "Speaks…", qualifications and the quote translation live in src/i18n under
   team.people.<code>; statements are translated, except Shukriya's German quote, which stays as she wrote it. */
export interface Teacher { code: string; name: string; teaches: string[] }

export const TEACHERS: Teacher[] = [
  { code: 'ET', name: 'Elyor Turdialiev', teaches: ['english'] },
  { code: 'JG', name: 'Jana Grjaznova', teaches: ['english', 'latvian'] },
  { code: 'KA', name: 'Khumoyor Akhmadjonov', teaches: ['english'] },
  { code: 'TF', name: 'Thomas Fernandes Araujo', teaches: ['portuguese', 'spanish'] },
  { code: 'SA', name: 'Shukriya Abdul Samad', teaches: ['german', 'russian'] },
];

export const teacherName = (code: string) => TEACHERS.find(t => t.code === code)?.name ?? code;
