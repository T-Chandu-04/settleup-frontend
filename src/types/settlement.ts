export interface Settlement {
  id: number
  groupId: number
  senderId: number | null
  senderName: string
  receiverId: number | null
  receiverName: string
  amount: number
  settlementDate: string
  createdAt: string
  senderMemberId: number
  receiverMemberId: number
}

export interface SettlementPayload {
  senderMemberId: number
  receiverMemberId: number
  amount: number
  settlementDate: string
}

export interface SimplifiedSettlement {
  senderId: number | null
  senderName: string
  receiverId: number | null
  receiverName: string
  amount: number
  senderMemberId: number
  receiverMemberId: number
}
