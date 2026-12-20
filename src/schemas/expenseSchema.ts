import { z } from 'zod'

export const expenseSchema = z.object({
  description: z.string().trim().min(2, 'Description is required').max(200),
  amount: z.string().refine((value) => Number(value) > 0, 'Amount must be greater than zero'),
  expenseDate: z.string().min(1, 'Expense date is required'),
  payerId: z.string().min(1, 'Select a payer'),
})

export type ExpenseFormData = z.infer<typeof expenseSchema>
