function mapUser(row) {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role
  };
}

export function createPostgresUsersRepository(pool) {
  return {
    async findByEmail(email) {
      const result = await pool.query(
        `SELECT id, email, password_hash, role
         FROM users
         WHERE email = $1
         LIMIT 1`,
        [email]
      );
      return result.rows[0] ? mapUser(result.rows[0]) : null;
    },

    async findById(id) {
      const result = await pool.query(
        `SELECT id, email, password_hash, role
         FROM users
         WHERE id = $1
         LIMIT 1`,
        [id]
      );
      return result.rows[0] ? mapUser(result.rows[0]) : null;
    },

    async create(payload) {
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, role, first_name)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, password_hash, role`,
        [payload.email, payload.passwordHash, payload.role ?? "user", payload.email.split("@")[0]]
      );
      return mapUser(result.rows[0]);
    }
  };
}
