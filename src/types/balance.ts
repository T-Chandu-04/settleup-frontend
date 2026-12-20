export interface MemberBalance {
  userId: number | null
  name: string
  email: string
  balance: number
  memberId: number | null
}

export interface GroupBalance {
  groupId: number
  groupName: string
  balance: number
}

export interface BalanceSummary {
  totalOwed: number
  totalReceivable: number
  netBalance: number
  balances: MemberBalance[]
  groupBalances: GroupBalance[]
}
