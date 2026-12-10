// Tests unitaires de la validation des formulaires (étudiant 1).
// Lancement : npm test   (utilise le test runner intégré à Node, aucune dépendance)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  hasErrors,
  validateLogin,
  validatePasswordChange,
  validateProfile,
  validateRegister,
} from '../src/utils/validation.js';

const validRegister = {
  firstName: 'Sara',
  lastName: 'Test',
  email: 'sara@test.com',
  password: 'secret12',
  confirmPassword: 'secret12',
  acceptTerms: true,
};

describe('validateLogin', () => {
  it('signale les champs obligatoires', () => {
    const errors = validateLogin({ email: '', password: '' });
    assert.equal(errors.email, "L'email est obligatoire.");
    assert.equal(errors.password, 'Le mot de passe est obligatoire.');
  });

  it('refuse un email mal formé', () => {
    for (const email of ['pas-un-email', 'a@b', 'nom@domaine.', '@exemple.com', 'a b@c.com']) {
      assert.match(validateLogin({ email, password: 'x' }).email ?? '', /Format d'email invalide/, email);
    }
  });

  it('accepte un formulaire correct (espaces autour de l’email tolérés)', () => {
    assert.equal(hasErrors(validateLogin({ email: '  demo@styleup.com ', password: 'demo1234' })), false);
  });
});

describe('validateRegister', () => {
  it('accepte un formulaire complet', () => {
    assert.deepEqual(validateRegister(validRegister), {});
  });

  it('exige prénom, nom et conditions', () => {
    const errors = validateRegister({ ...validRegister, firstName: ' ', lastName: '', acceptTerms: false });
    assert.ok(errors.firstName);
    assert.ok(errors.lastName);
    assert.ok(errors.acceptTerms);
  });

  it('exige au moins 6 caractères', () => {
    const errors = validateRegister({ ...validRegister, password: 'abc', confirmPassword: 'abc' });
    assert.equal(errors.password, 'Au moins 6 caractères.');
  });

  it('vérifie la confirmation du mot de passe', () => {
    const errors = validateRegister({ ...validRegister, confirmPassword: 'autre123' });
    assert.equal(errors.confirmPassword, 'Les mots de passe ne correspondent pas.');
  });
});

describe('validateProfile', () => {
  it('le téléphone est optionnel', () => {
    assert.deepEqual(validateProfile({ firstName: 'Sara', lastName: 'Test', phone: '' }), {});
  });

  it('accepte un numéro valide et refuse un numéro invalide', () => {
    assert.equal(validateProfile({ firstName: 'A', lastName: 'B', phone: '+212 612345678' }).phone, undefined);
    assert.equal(validateProfile({ firstName: 'A', lastName: 'B', phone: 'abc' }).phone, 'Numéro de téléphone invalide.');
  });
});

describe('validatePasswordChange', () => {
  it('exige le mot de passe actuel et un nouveau mot de passe confirmé', () => {
    const errors = validatePasswordChange({ currentPassword: '', newPassword: 'nouveau12', confirmPassword: 'nouveau13' });
    assert.ok(errors.currentPassword);
    assert.ok(errors.confirmPassword);
    assert.equal(errors.newPassword, undefined);
  });
});
