import { z } from 'zod'

export const settlementSchema = z.object({
  senderId: z.string().min(1, 'Select who paid'),
  receiverId: z.string().min(1, 'Select who received'),
  amount: z.string().refine((value) => Number(value) > 0, 'Amount must be greater than zero'),
  settlementDate: z.string().min(1, 'Settlement date is required'),
})

export type SettlementFormData = z.infer<typeof settlementSchema>
