import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './features/auth/AuthContext'
import { FavoritesProvider } from './features/favorites/FavoritesContext'
import { AppLayout } from './layouts/AppLayout'
import { BarberLayout } from './layouts/BarberLayout'
import { LandingPage } from './features/auth/LandingPage'
import { HomePage } from './features/home/HomePage'
import { QuizPage } from './features/quiz/QuizPage'
import { SearchResultsPage } from './features/search/SearchResultsPage'
import { RequestSentPage } from './features/request/RequestSentPage'
import { BusinessDetailPage } from './features/business/BusinessDetailPage'
import { SessionsPage } from './features/sessions/SessionsPage'
import { InboxPage } from './features/inbox/InboxPage'
import { FavoritesPage } from './features/favorites/FavoritesPage'
import { MePage } from './features/profile/MePage'
import { BarberDashboardPage } from './features/barber/BarberDashboardPage'
import { IncomingRequestsPage } from './features/barber/IncomingRequestsPage'
import { BarberInboxPage } from './features/barber/BarberInboxPage'
import { PaymentsPage } from './features/barber/PaymentsPage'
import { ShopHubPage } from './features/barber/ShopHubPage'
import { BusinessProfilePage } from './features/barber/BusinessProfilePage'
import { ServicesCatalogPage } from './features/barber/ServicesCatalogPage'
import { PhotoManagerPage } from './features/barber/PhotoManagerPage'
import { LicensesPage } from './features/barber/LicensesPage'
import { AdminDashboardPage } from './features/admin/AdminDashboardPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />

            {/* Logged-in client app */}
            <Route element={<AppLayout />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/search" element={<SearchResultsPage />} />
              <Route path="/request-sent" element={<RequestSentPage />} />
              <Route path="/business/:id" element={<BusinessDetailPage />} />
              <Route path="/sessions" element={<SessionsPage />} />
              <Route path="/inbox" element={<InboxPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/me" element={<MePage />} />

              {/* Stub for a later phase */}
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>

            {/* Barber / business console */}
            <Route path="/barber" element={<BarberLayout />}>
              <Route index element={<BarberDashboardPage />} />
              <Route path="requests" element={<IncomingRequestsPage />} />
              <Route path="messages" element={<BarberInboxPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="shop" element={<ShopHubPage />} />
              <Route path="shop/profile" element={<BusinessProfilePage />} />
              <Route path="shop/catalog" element={<ServicesCatalogPage />} />
              <Route path="shop/photos" element={<PhotoManagerPage />} />
              <Route path="shop/licenses" element={<LicensesPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
