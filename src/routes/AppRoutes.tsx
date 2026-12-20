import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { GroupsPage } from '../pages/GroupsPage'
import { CreateGroupPage } from '../pages/CreateGroupPage'
import { GroupDetailsPage } from '../pages/GroupDetailsPage'
import { AddExpensePage } from '../pages/AddExpensePage'
import { SettlementsPage } from '../pages/SettlementsPage'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/new" element={<CreateGroupPage />} />
          <Route path="/groups/:groupId" element={<GroupDetailsPage />} />
          <Route path="/groups/:groupId/expenses/new" element={<AddExpensePage />} />
          <Route path="/groups/:groupId/settlements" element={<SettlementsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
