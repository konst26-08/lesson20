export function createInMemoryUsersRepository(initialUsers = []) {
  const users = [...initialUsers];
  let nextId = users.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;

  return {
    findByEmail(email) {
      return users.find((item) => item.email === email) ?? null;
    },

    findById(id) {
      return users.find((item) => String(item.id) === String(id)) ?? null;
    },

    create(payload) {
      const user = {
        id: nextId++,
        email: payload.email,
        passwordHash: payload.passwordHash,
        role: payload.role ?? "user"
      };
      users.push(user);
      return user;
    }
  };
}
