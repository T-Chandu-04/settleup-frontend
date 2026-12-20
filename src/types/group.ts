export interface GroupMember {
  membershipId: number
  userId: number | null
  name: string
  email: string | null
  joinedAt: string
  guest: boolean
}

export interface ExpenseGroup {
  id: number
  name: string
  description?: string
  createdById: number
  createdAt: string
  members: GroupMember[]
}

export interface CreateGroupPayload {
  name: string
  description?: string
  memberEmails: string[]
}
