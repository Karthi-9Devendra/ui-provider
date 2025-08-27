import { useState, useEffect } from 'react';
import { StatesDirectory } from './components/StatesDirectory';
import { StatePage } from './components/StatePage';
import { DoctorDirectory } from './components/DoctorDirectory';
import { DoctorProfile } from './components/DoctorProfile';
import { SpecialtyDirectory } from './components/SpecialtyDirectory';
import { SpecialtyPage } from './components/SpecialtyPage';
import { SubspecialtyPage } from './components/SubspecialtyPage';
import { CityDirectory } from './components/CityDirectory';
import { CityPage } from './components/CityPage';
import { AuthModal } from './components/AuthModal';
import { DoctorJoinModal } from './components/DoctorJoinModal';
import { Button } from './components/ui/button';
import { Menu, User, Phone, Mail, LogOut, Calendar, UserPlus } from 'lucide-react';
import { supabase } from './utils/supabase/client';
import { toast } from 'sonner@2.0.3';

type Page = 'states' | 'state' | 'directory' | 'profile' | 'specialties' | 'specialty' | 'subspecialty' | 'cities' | 'city';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('states');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [selectedSubspecialty, setSelectedSubspecialty] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Check authentication status on app load
  useEffect(() => {
    async function checkAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user || null);
      } catch (error) {
        console.error('Error checking auth:', error);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null);
      
      if (event === 'SIGNED_IN') {
        toast.success('Successfully signed in!');
        setShowAuthModal(false);
      } else if (event === 'SIGNED_OUT') {
        toast.success('Successfully signed out!');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Set up global event listeners
  useEffect(() => {
    const handleNavigateToState = (event: CustomEvent) => {
      setSelectedState(event.detail.state);
      setCurrentPage('state');
      window.history.pushState({}, '', `/${encodeURIComponent(event.detail.state)}`);
    };

    const handleNavigateToDoctor = (event: CustomEvent) => {
      setSelectedDoctorId(event.detail.doctorId);
      setCurrentPage('profile');
      window.history.pushState({}, '', `/doctors/${event.detail.doctorId}`);
    };

    const handleNavigateToSpecialty = (event: CustomEvent) => {
      setSelectedSpecialty(event.detail.specialty);
      setSelectedCity(event.detail.city || '');
      setCurrentPage('specialty');
      const cityParam = event.detail.city ? `?city=${encodeURIComponent(event.detail.city)}` : '';
      window.history.pushState({}, '', `/${encodeURIComponent(event.detail.city || 'nationwide')}/${encodeURIComponent(event.detail.specialty)}${cityParam}`);
    };

    const handleNavigateToSubspecialty = (event: CustomEvent) => {
      setSelectedSpecialty(event.detail.specialty);
      setSelectedSubspecialty(event.detail.subspecialty);
      setSelectedCity(event.detail.city || '');
      setCurrentPage('subspecialty');
      const cityParam = event.detail.city ? `?city=${encodeURIComponent(event.detail.city)}` : '';
      window.history.pushState({}, '', `/${encodeURIComponent(event.detail.city || 'nationwide')}/${encodeURIComponent(event.detail.specialty)}/${encodeURIComponent(event.detail.subspecialty)}${cityParam}`);
    };

    const handleNavigateToCity = (event: CustomEvent) => {
      setSelectedCity(event.detail.city);
      setSelectedState(event.detail.state || '');
      setCurrentPage('city');
      window.history.pushState({}, '', `/${encodeURIComponent(event.detail.state || 'nationwide')}/${encodeURIComponent(event.detail.city)}`);
    };

    const handleNavigateBack = () => {
      if (currentPage === 'profile') {
        setCurrentPage('subspecialty');
      } else if (currentPage === 'subspecialty') {
        setCurrentPage('specialty');
      } else if (currentPage === 'specialty') {
        setCurrentPage('city');
      } else if (currentPage === 'city') {
        setCurrentPage('state');
      } else if (currentPage === 'state') {
        setCurrentPage('states');
        window.history.pushState({}, '', '/');
      } else {
        setCurrentPage('states');
        window.history.pushState({}, '', '/');
      }
    };

    const handleShowAuthModal = () => {
      setShowAuthModal(true);
    };

    const handleShowJoinModal = () => {
      setShowJoinModal(true);
    };

    const handleShowToast = (event: CustomEvent) => {
      toast.success(event.detail.message);
    };

    window.addEventListener('navigate-to-state', handleNavigateToState as EventListener);
    window.addEventListener('navigate-to-doctor', handleNavigateToDoctor as EventListener);
    window.addEventListener('navigate-to-specialty', handleNavigateToSpecialty as EventListener);
    window.addEventListener('navigate-to-subspecialty', handleNavigateToSubspecialty as EventListener);
    window.addEventListener('navigate-to-city', handleNavigateToCity as EventListener);
    window.addEventListener('navigate-back', handleNavigateBack);
    window.addEventListener('show-auth-modal', handleShowAuthModal);
    window.addEventListener('show-join-modal', handleShowJoinModal);
    window.addEventListener('show-toast', handleShowToast as EventListener);

    return () => {
      window.removeEventListener('navigate-to-state', handleNavigateToState as EventListener);
      window.removeEventListener('navigate-to-doctor', handleNavigateToDoctor as EventListener);
      window.removeEventListener('navigate-to-specialty', handleNavigateToSpecialty as EventListener);
      window.removeEventListener('navigate-to-subspecialty', handleNavigateToSubspecialty as EventListener);
      window.removeEventListener('navigate-to-city', handleNavigateToCity as EventListener);
      window.removeEventListener('navigate-back', handleNavigateBack);
      window.removeEventListener('show-auth-modal', handleShowAuthModal);
      window.removeEventListener('show-join-modal', handleShowJoinModal);
      window.removeEventListener('show-toast', handleShowToast as EventListener);
    };
  }, [currentPage]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold">M</span>
          </div>
          <p>Loading MedMatchNetwork...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => {
                setCurrentPage('states');
                window.history.pushState({}, '', '/');
              }}
            >
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold">M</span>
              </div>
              <span className="text-xl font-bold text-primary">MedMatchNetwork</span>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Button 
                variant="ghost" 
                onClick={() => {
                  setCurrentPage('states');
                  window.history.pushState({}, '', '/');
                }}
                className={currentPage === 'states' || currentPage === 'state' ? 'text-primary' : ''}
              >
                By State
              </Button>
              <Button 
                variant="ghost"
                onClick={() => {
                  setCurrentPage('specialties');
                  window.history.pushState({}, '', '/specialties');
                }}
                className={currentPage === 'specialties' || currentPage === 'specialty' || currentPage === 'subspecialty' ? 'text-primary' : ''}
              >
                Specialties
              </Button>
              <Button 
                variant="ghost"
                onClick={() => {
                  setCurrentPage('directory');
                  window.history.pushState({}, '', '/doctors');
                }}
                className={currentPage === 'directory' || currentPage === 'profile' ? 'text-primary' : ''}
              >
                All Doctors
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setShowJoinModal(true)}
                className="text-cyan-600 hover:text-cyan-700"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Join MedMatch - It's Free
              </Button>
              <Button variant="ghost">About</Button>
            </nav>

            {/* User Actions */}
            <div className="flex items-center gap-2">
              {/* Join MedMatch - Mobile */}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowJoinModal(true)}
                className="md:hidden text-cyan-600 hover:text-cyan-700"
              >
                <UserPlus className="h-4 w-4" />
              </Button>

              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 mr-2">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-sm font-medium">
                        {user.user_metadata?.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <span className="text-sm font-medium">
                      {user.user_metadata?.name || user.email}
                    </span>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowAuthModal(true)}>
                  <User className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              )}
              
              <Button size="sm">
                <Phone className="h-4 w-4 mr-2" />
                Call Now
              </Button>
              
              <Button variant="ghost" size="sm" className="md:hidden">
                <Menu className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Demo Banner */}
      {currentPage === 'states' && (
        <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6 items-center">
              {/* Main Demo Section */}
              <div className="text-center md:text-left lg:col-span-2">
                <h2 className="text-xl font-semibold text-primary mb-2">🎯 Demo Our SEO-Optimized Directory</h2>
                <p className="text-muted-foreground mb-4">
                  Experience our comprehensive platform: Browse by state → city → specialty → subspecialty → doctor profiles. 
                  Try the pathway to Dr. Kelly Forman in Orlando's Pediatric Dermatology.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    onClick={() => {
                      setSelectedDoctorId('kelly-forman-md');
                      setCurrentPage('profile');
                      window.history.pushState({}, '', '/doctors/kelly-forman-md');
                    }}
                    className="bg-cyan-500 hover:bg-cyan-600 text-white"
                  >
                    View Dr. Kelly Forman Profile
                  </Button>
                  <Button 
                    onClick={() => {
                      setSelectedState('Florida');
                      setCurrentPage('state');
                      window.history.pushState({}, '', '/Florida');
                    }}
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary/5"
                  >
                    Browse Florida
                  </Button>
                  <Button 
                    onClick={() => {
                      setSelectedCity('Orlando');
                      setSelectedState('Florida');
                      setCurrentPage('city');
                      window.history.pushState({}, '', '/Florida/Orlando');
                    }}
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary/5"
                  >
                    Orlando Specialties
                  </Button>
                </div>
              </div>
              
              {/* Doctor Join Section */}
              <div className="text-center md:text-right">
                <h3 className="text-lg font-semibold text-primary mb-2">👩‍⚕️ Are you a doctor?</h3>
                <p className="text-muted-foreground mb-4">
                  Claim your free professional profile and connect with patients looking for your expertise.
                </p>
                <Button 
                  onClick={() => setShowJoinModal(true)}
                  variant="outline"
                  className="border-cyan-500 text-cyan-600 hover:bg-cyan-50"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Claim Your Free Profile
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main>
        {currentPage === 'states' && <StatesDirectory />}
        {currentPage === 'state' && <StatePage state={selectedState} />}
        {currentPage === 'directory' && <DoctorDirectory />}
        {currentPage === 'profile' && <DoctorProfile doctorId={selectedDoctorId} />}
        {currentPage === 'specialties' && <SpecialtyDirectory />}
        {currentPage === 'specialty' && <SpecialtyPage specialty={selectedSpecialty} city={selectedCity} state={selectedState} />}
        {currentPage === 'subspecialty' && <SubspecialtyPage specialty={selectedSpecialty} subspecialty={selectedSubspecialty} city={selectedCity} state={selectedState} />}
        {currentPage === 'cities' && <CityDirectory />}
        {currentPage === 'city' && <CityPage city={selectedCity} state={selectedState} />}
      </main>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={(user) => {
            setUser(user);
            setShowAuthModal(false);
          }}
        />
      )}

      {/* Doctor Join Modal */}
      {showJoinModal && (
        <DoctorJoinModal
          onClose={() => setShowJoinModal(false)}
          onSuccess={() => {
            toast.success('Welcome to MedMatch! Your profile has been created.');
            setShowJoinModal(false);
          }}
        />
      )}

      {/* Footer */}
      <footer className="bg-card border-t mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold">M</span>
                </div>
                <span className="text-xl font-bold text-primary">MedMatchNetwork</span>
              </div>
              <p className="text-muted-foreground">
                Connect with the right healthcare providers in your area. Find doctors, read reviews, and book appointments.
              </p>
            </div>

            <div>
              <h3 className="mb-4">For Patients</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-muted-foreground"
                    onClick={() => {
                      setCurrentPage('states');
                      window.history.pushState({}, '', '/');
                    }}
                  >
                    Find by State
                  </Button>
                </li>
                <li>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-muted-foreground"
                    onClick={() => {
                      setCurrentPage('specialties');
                      window.history.pushState({}, '', '/specialties');
                    }}
                  >
                    Browse Specialties
                  </Button>
                </li>
                <li>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-muted-foreground"
                    onClick={() => {
                      setCurrentPage('directory');
                      window.history.pushState({}, '', '/doctors');
                    }}
                  >
                    All Doctors
                  </Button>
                </li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground">Patient Reviews</Button></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4">For Doctors</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-muted-foreground"
                    onClick={() => setShowJoinModal(true)}
                  >
                    Join Our Network
                  </Button>
                </li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground">Update Profile</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground">Practice Management</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground">Resources</Button></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4">Contact</h3>
              <div className="space-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>(555) 123-4567</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>support@medmatchnetwork.com</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 MedMatchNetwork. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}