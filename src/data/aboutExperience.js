import Agile from '../assets/Certifications/Agile.png';
import Vitech from '../assets/Certifications/vitech.jpg';
import Incture from '../assets/Certifications/Incture.jpeg';
import Persistent from '../assets/Certifications/Persistent.png';

export const defaultExperienceYears = '6+ Years';

export const defaultExperience = [
  { id: 'persistent', company: 'Persistent Systems (Bangalore)', role: 'UX Lead', period: '2024—', website: 'https://www.persistent.com/', logo: Persistent },
  { id: 'vitech', company: 'Vitech Systems (Hyderabad)', role: 'Sr. Designer', period: "2023—'23", website: 'https://www.vitechinc.com/', logo: Vitech },
  { id: 'agile', company: 'Agile Solutions (Brazil/India)', role: 'Sr. Designer', period: "2021—'23", website: 'http://agilesolutions.com/', logo: Agile },
  { id: 'incture', company: 'Incture (Bangalore)', role: 'Designer', period: "2018—'21", website: 'https://incture.com/', logo: Incture },
];

export function getExperience(content) {
  return Array.isArray(content?.experience) ? content.experience : defaultExperience;
}
