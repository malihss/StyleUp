import { request } from './api';

// Endpoints REST liés à l'utilisateur (json-server-auth) :
//   POST  /register     -> inscription, renvoie { accessToken, user }
//   POST  /login        -> connexion,   renvoie { accessToken, user }
//   GET   /users/:id    -> profil (token obligatoire)
//   PATCH /users/:id    -> mise à jour du profil (token obligatoire)

// On ne garde jamais le mot de passe (même haché) côté application.
function withoutPassword(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function login(email, password) {
  const data = await request('/login', {
    method: 'POST',
    auth: false,
    body: { email: email.trim().toLowerCase(), password },
  });
  return { token: data.accessToken, user: withoutPassword(data.user) };
}

export async function register({ firstName, lastName, email, password }) {
  const data = await request('/register', {
    method: 'POST',
    auth: false,
    body: {
      email: email.trim().toLowerCase(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: '',
      address: '',
      avatar: '',
      createdAt: new Date().toISOString(),
    },
  });
  return { token: data.accessToken, user: withoutPassword(data.user) };
}

export async function getProfile(userId) {
  const user = await request(`/users/${userId}`);
  return withoutPassword(user);
}

export async function updateProfile(userId, changes) {
  const user = await request(`/users/${userId}`, { method: 'PATCH', body: changes });
  return withoutPassword(user);
}

// Changement de mot de passe : on vérifie d'abord l'ancien mot de passe via /login.
export async function changePassword(userId, email, currentPassword, newPassword) {
  await login(email, currentPassword);
  await updateProfile(userId, { password: newPassword });
}
