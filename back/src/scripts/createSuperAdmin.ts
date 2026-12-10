import bcrypt from 'bcryptjs'
import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'

interface ExistingUser extends RowDataPacket {
  id: number
}

async function main() {
  const fullName = process.argv[2] ?? 'admin'
  const email = (process.argv[3] ?? 'admin@admin.fr')
    .trim()
    .toLowerCase()
  const password = process.argv[4] ?? 'admin'

  const [existing] = await pool.query<ExistingUser[]>(
    'SELECT id FROM users WHERE email = ?',
    [email],
  )

  const passwordHash = await bcrypt.hash(password, 10)

  if (existing.length > 0) {
    await pool.query(
      'UPDATE users SET full_name = ?, password_hash = ?, role = ?, status = ? WHERE email = ?',
      [fullName, passwordHash, 'super_admin', 'active', email],
    )
    console.log(`Super admin mis à jour : ${email}`)
  } else {
    await pool.query(
      'INSERT INTO users (full_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, passwordHash, 'super_admin', 'active'],
    )
    console.log(`Super admin créé : ${email}`)
  }

  await pool.end()
}

main().catch((err) => {
  console.error('Erreur lors de la création du super admin :', err)
  process.exit(1)
})
