import axiosInstance from '../api/axiosInstance'
import type { Settlement, SettlementPayload, SimplifiedSettlement } from '../types/settlement'

export const settlementService = {
  async getHistory(groupId: number): Promise<Settlement[]> {
    const response = await axiosInstance.get<Settlement[]>(`/groups/${groupId}/settlements`)
    return response.data
  },

  async getSuggestions(groupId: number): Promise<SimplifiedSettlement[]> {
    const response = await axiosInstance.get<SimplifiedSettlement[]>(`/groups/${groupId}/settlements/suggestions`)
    return response.data
  },

  async create(groupId: number, payload: SettlementPayload): Promise<Settlement> {
    const response = await axiosInstance.post<Settlement>(`/groups/${groupId}/settlements`, payload)
    return response.data
  },
}
