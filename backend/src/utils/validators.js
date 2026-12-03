/**
 * Calculates exact age from date of birth and checks if >= 16 years.
 * @param {string|Date} dobInput 
 * @returns {{ isValid: boolean, age: number, error: string|null }}
 */
export function validateCitizenAge(dobInput) {
  if (!dobInput) {
    return { isValid: false, age: 0, error: 'Date of birth is required.' };
  }

  const birthDate = new Date(dobInput);
  if (isNaN(birthDate.getTime())) {
    return { isValid: false, age: 0, error: 'Invalid date of birth format.' };
  }

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  if (birthDate > today) {
    return { isValid: false, age, error: 'Date of birth cannot be in the future.' };
  }

  if (age < 16) {
    return {
      isValid: false,
      age,
      error: `Registration blocked: Citizens must be at least 16 years old to register. (Calculated age: ${age} years)`
    };
  }

  return { isValid: true, age, error: null };
}

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

export const VALID_CATEGORIES = [
  'ROADS',
  'WATER_SUPPLY',
  'PARKS',
  'SANITATION',
  'DRAINAGE',
  'ELECTRICITY',
  'PUBLIC_TRANSPORTATION',
  'POLICE_RELATED',
  'OTHER'
];
