export type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE'

export interface ExpenseSplitPayload {
  memberId: number
  amount?: number
  percentage?: number
}

export interface CreateExpensePayload {
  description: string
  amount: number
  expenseDate: string
  payerMemberId: number
  splitType: SplitType
  splits: ExpenseSplitPayload[]
}

export interface ExpenseSplit {
  userId: number | null
  memberId: number
  name: string
  email: string | null
  amount: number
  percentage?: number
}

export interface Expense {
  id: number
  description: string
  amount: number
  expenseDate: string
  splitType: SplitType
  groupId: number
  payerId: number | null
  payerMemberId: number
  payerName: string
  createdAt: string
  splits: ExpenseSplit[]
}
