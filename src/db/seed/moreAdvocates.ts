const specialties = [
  "Bipolar",
  "LGBTQ", 
  "Medication/Prescribing",
  "Suicide History/Attempts",
  "General Mental Health (anxiety, depression, stress, grief, life transitions)",
  "Men's issues",
  "Relationship Issues (family, friends, couple, etc)",
  "Trauma & PTSD",
  "Personality disorders",
  "Personal growth",
  "Substance use/abuse",
  "Pediatrics",
  "Women's issues (post-partum, infertility, family planning)",
  "Chronic pain",
  "Weight loss & nutrition",
  "Eating disorders",
  "Diabetic Diet and nutrition",
  "Coaching (leadership, career, academic and wellness)",
  "Life coaching",
  "Obsessive-compulsive disorders",
  "Neuropsychological evaluations & testing (ADHD testing)",
  "Attention and Hyperactivity (ADHD)",
  "Sleep issues",
  "Schizophrenia and psychotic disorders",
  "Learning disorders",
  "Domestic abuse",
];

const cities = [
  "New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia",
  "San Antonio", "San Diego", "Dallas", "San Jose", "Austin", "Jacksonville",
  "Fort Worth", "Columbus", "Charlotte", "San Francisco", "Indianapolis", "Seattle",
  "Denver", "Washington", "Boston", "El Paso", "Nashville", "Detroit", "Oklahoma City"
];

const degrees = ["MD", "PhD", "MSW", "PsyD", "LCSW", "LPC", "LMFT", "RN"];
const firstNames = [
  "John", "Jane", "Michael", "Sarah", "David", "Emily", "Chris", "Jessica", "Matthew", "Ashley",
  "Daniel", "Amanda", "James", "Lisa", "Robert", "Maria", "William", "Jennifer", "Richard", "Michelle",
  "Joseph", "Kimberly", "Thomas", "Donna", "Charles", "Carol", "Christopher", "Nancy", "Mark", "Betty"
];
const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"
];

const randomSpecialty = (): string[] => {
  const count = Math.floor(Math.random() * 4) + 1; // 1-4 specialties
  const selected: string[] = [];
  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * specialties.length);
    if (!selected.includes(specialties[index])) {
      selected.push(specialties[index]);
    }
  }
  return selected;
};

export const generateMoreAdvocates = (count: number = 50) => {
  const advocates = [];
  for (let i = 0; i < count; i++) {
    advocates.push({
      firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
      lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
      city: cities[Math.floor(Math.random() * cities.length)],
      degree: degrees[Math.floor(Math.random() * degrees.length)],
      specialties: randomSpecialty(),
      yearsOfExperience: Math.floor(Math.random() * 20) + 1,
      phoneNumber: 5550000000 + Math.floor(Math.random() * 9999999),
    });
  }
  return advocates;
};