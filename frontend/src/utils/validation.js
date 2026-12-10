// Validation des formulaires. Chaque fonction renvoie un objet { champ: "message d'erreur" }.
// Un objet vide signifie que le formulaire est valide.

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9 ]{8,15}$/;
export const PASSWORD_MIN_LENGTH = 6;

export const hasErrors = (errors) => Object.keys(errors).length > 0;

function checkEmail(email, errors) {
  if (!email.trim()) {
    errors.email = "L'email est obligatoire.";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Format d'email invalide (ex : nom@exemple.com).";
  }
}

function checkNewPassword(password, confirmPassword, errors, field = 'password') {
  if (!password) {
    errors[field] = 'Le mot de passe est obligatoire.';
  } else if (password.length < PASSWORD_MIN_LENGTH) {
    errors[field] = `Au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  if (password !== confirmPassword) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
  }
}

export function validateLogin({ email, password }) {
  const errors = {};
  checkEmail(email, errors);
  if (!password) {
    errors.password = 'Le mot de passe est obligatoire.';
  }
  return errors;
}

export function validateRegister({ firstName, lastName, email, password, confirmPassword, acceptTerms }) {
  const errors = {};
  if (!firstName.trim()) errors.firstName = 'Le prénom est obligatoire.';
  if (!lastName.trim()) errors.lastName = 'Le nom est obligatoire.';
  checkEmail(email, errors);
  checkNewPassword(password, confirmPassword, errors);
  if (!acceptTerms) errors.acceptTerms = "Vous devez accepter les conditions d'utilisation.";
  return errors;
}

export function validateProfile({ firstName, lastName, phone }) {
  const errors = {};
  if (!firstName.trim()) errors.firstName = 'Le prénom est obligatoire.';
  if (!lastName.trim()) errors.lastName = 'Le nom est obligatoire.';
  if (phone.trim() && !PHONE_REGEX.test(phone.trim())) {
    errors.phone = 'Numéro de téléphone invalide.';
  }
  return errors;
}

export function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Le mot de passe actuel est obligatoire.';
  checkNewPassword(newPassword, confirmPassword, errors, 'newPassword');
  return errors;
}
