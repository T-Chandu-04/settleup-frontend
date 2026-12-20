import axiosInstance from '../api/axiosInstance'
import type { BalanceSummary } from '../types/balance'

export const balanceService = {
  async getDashboard(): Promise<BalanceSummary> {
    const response = await axiosInstance.get<BalanceSummary>('/balance/dashboard')
    return response.data
  },

  async getGroup(groupId: number): Promise<BalanceSummary> {
    const response = await axiosInstance.get<BalanceSummary>(`/balance/groups/${groupId}`)
    return response.data
  },
}
