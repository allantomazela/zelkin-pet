import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DataProvider } from '@/context/DataContext'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { RequireCompleteProfile } from '@/components/auth/RequireCompleteProfile'
import Index from './pages/Index'
import PetsList from './pages/PetsList'
import NewPetForm from './pages/NewPetForm'
import PetDetails from './pages/PetDetails'
import ListingDetails from './pages/ListingDetails'
import Checkout from './pages/Checkout'
import HostDashboard from './pages/HostDashboard'
import ReservationsChat from './pages/ReservationsChat'
import ReviewsPage from './pages/ReviewsPage'
import NotFound from './pages/NotFound'
import LoginPage from './pages/LoginPage'
import SupabaseConnectionPage from './pages/SupabaseConnectionPage'
import AdminPage from './pages/AdminPage'
import TermsPage from './pages/TermsPage'
import PrivacyPage from './pages/PrivacyPage'
import ContactPage from './pages/ContactPage'
import BecomeHostPage from './pages/BecomeHostPage'
import BecomeVeterinarianPage from './pages/BecomeVeterinarianPage'
import VeterinariansPage from './pages/VeterinariansPage'
import VeterinarianDetailsPage from './pages/VeterinarianDetailsPage'
import VetOnboardingPage from './pages/VetOnboardingPage'
import VetDashboardPage from './pages/VetDashboardPage'
import BecomeDogWalkerPage from './pages/BecomeDogWalkerPage'
import DogWalkersPage from './pages/DogWalkersPage'
import DogWalkerDetailsPage from './pages/DogWalkerDetailsPage'
import WalkerOnboardingPage from './pages/WalkerOnboardingPage'
import WalkerDashboardPage from './pages/WalkerDashboardPage'
import RegistrationPage from './pages/RegistrationPage'
import HostOnboardingPage from './pages/HostOnboardingPage'
import ProfilePage from './pages/ProfilePage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import Layout from './components/Layout'

export default function App() {
  return (
    <BrowserRouter>
      <DataProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/listings/:id" element={<ListingDetails />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/conexao-supabase" element={<SupabaseConnectionPage />} />
              <Route path="/termos" element={<TermsPage />} />
              <Route path="/privacidade" element={<PrivacyPage />} />
              <Route path="/contato" element={<ContactPage />} />
              <Route path="/seja-anfitriao" element={<BecomeHostPage />} />
              <Route path="/seja-veterinario" element={<BecomeVeterinarianPage />} />
              <Route path="/veterinarios" element={<VeterinariansPage />} />
              <Route path="/veterinarios/:id" element={<VeterinarianDetailsPage />} />
              <Route path="/seja-dog-walker" element={<BecomeDogWalkerPage />} />
              <Route path="/dog-walkers" element={<DogWalkersPage />} />
              <Route path="/dog-walkers/:id" element={<DogWalkerDetailsPage />} />
              <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
              <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
              <Route element={<RequireAuth />}>
                <Route path="/cadastro" element={<RegistrationPage />} />
                <Route path="/cadastro-anfitriao" element={<HostOnboardingPage />} />
                <Route path="/cadastro-veterinario" element={<VetOnboardingPage />} />
                <Route path="/veterinario" element={<VetDashboardPage />} />
                <Route path="/cadastro-dog-walker" element={<WalkerOnboardingPage />} />
                <Route path="/dog-walker" element={<WalkerDashboardPage />} />
                <Route path="/perfil" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route element={<RequireCompleteProfile />}>
                  <Route path="/pets" element={<PetsList />} />
                  <Route path="/pets/novo" element={<NewPetForm />} />
                  <Route path="/pets/:id/editar" element={<NewPetForm />} />
                  <Route path="/pets/:id" element={<PetDetails />} />
                  <Route path="/checkout/:id" element={<Checkout />} />
                  <Route path="/host" element={<HostDashboard />} />
                  <Route path="/reservations" element={<ReservationsChat />} />
                  <Route path="/reviews" element={<ReviewsPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </DataProvider>
    </BrowserRouter>
  )
}
