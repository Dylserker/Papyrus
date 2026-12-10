import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import { AppError } from '../utils/AppError.js'

interface CategoryRow extends RowDataPacket {
  id: number
  name: string
  created_by: number | null
  created_at: Date
}

export async function listCategories() {
  const [rows] = await pool.query<CategoryRow[]>(
    'SELECT id, name, created_by, created_at FROM categories ORDER BY name ASC',
  )
  return rows
}

export async function createCategory(name: string, userId: number) {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new AppError('Le nom de la catégorie est requis.')
  }

  const [existing] = await pool.query<CategoryRow[]>(
    'SELECT id FROM categories WHERE name = ?',
    [trimmed],
  )
  if (existing.length > 0) {
    throw new AppError('Cette catégorie existe déjà.', 409)
  }

  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO categories (name, created_by) VALUES (?, ?)',
    [trimmed, userId],
  )
  return { id: result.insertId, name: trimmed, created_by: userId }
}

export async function updateCategory(id: number, name: string) {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new AppError('Le nom de la catégorie est requis.')
  }

  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE categories SET name = ? WHERE id = ?',
    [trimmed, id],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Catégorie introuvable.', 404)
  }
  return { id, name: trimmed }
}

export async function deleteCategory(id: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM categories WHERE id = ?',
    [id],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Catégorie introuvable.', 404)
  }
}
