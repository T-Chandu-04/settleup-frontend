import axiosInstance from '../api/axiosInstance'
import type { CreateGroupPayload, ExpenseGroup } from '../types/group'

export const groupService = {
  async getAll(): Promise<ExpenseGroup[]> {
    const response = await axiosInstance.get<ExpenseGroup[]>('/groups')
    return response.data
  },

  async getById(groupId: number): Promise<ExpenseGroup> {
    const response = await axiosInstance.get<ExpenseGroup>(`/groups/${groupId}`)
    return response.data
  },

  async create(payload: CreateGroupPayload): Promise<ExpenseGroup> {
    const response = await axiosInstance.post<ExpenseGroup>('/groups', payload)
    return response.data
  },

  async addMember(groupId: number, name: string, email?: string): Promise<ExpenseGroup> {
    const response = await axiosInstance.post<ExpenseGroup>(`/groups/${groupId}/members`, {
      name,
      email: email || null,
    })
    return response.data
  },

  async removeMember(groupId: number, membershipId: number): Promise<void> {
    await axiosInstance.delete(`/groups/${groupId}/members/${membershipId}`)
  },
}
