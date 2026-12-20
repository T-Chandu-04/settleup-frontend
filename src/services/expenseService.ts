import axiosInstance from '../api/axiosInstance'
import type { CreateExpensePayload, Expense } from '../types/expense'

export const expenseService = {
  async getAll(groupId: number): Promise<Expense[]> {
    const response = await axiosInstance.get<Expense[]>(`/groups/${groupId}/expenses`)
    return response.data
  },

  async getById(expenseId: number): Promise<Expense> {
    const response = await axiosInstance.get<Expense>(`/expenses/${expenseId}`)
    return response.data
  },

  async create(groupId: number, payload: CreateExpensePayload): Promise<Expense> {
    const response = await axiosInstance.post<Expense>(`/groups/${groupId}/expenses`, payload)
    return response.data
  },

  async update(expenseId: number, payload: CreateExpensePayload): Promise<Expense> {
    const response = await axiosInstance.put<Expense>(`/expenses/${expenseId}`, payload)
    return response.data
  },

  async delete(expenseId: number): Promise<void> {
    await axiosInstance.delete(`/expenses/${expenseId}`)
  },
}
