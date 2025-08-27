import { useState, useEffect } from 'react';
import { Search, MapPin, Star, Calendar, Users, Phone, Loader2 } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { makePublicRequest } from '../utils/supabase/client';

interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  yearsExperience: number;
  location: {
    city: string;
    state: string;
    address: string;
  };
  insuranceAccepted: string[];
  boardCertified: boolean;
  imageUrl: string;
  availableAppointments: boolean;
}

// Helper function to validate doctor object
function isValidDoctor(doctor: any): doctor is Doctor {
  return doctor && 
    typeof doctor === 'object' &&
    typeof doctor.id === 'string' &&
    typeof doctor.name === 'string' &&
    typeof doctor.title === 'string' &&
    typeof doctor.specialty === 'string' &&
    typeof doctor.rating === 'number' &&
    typeof doctor.reviewCount === 'number' &&
    typeof doctor.yearsExperience === 'number' &&
    doctor.location &&
    typeof doctor.location.city === 'string' &&
    typeof doctor.location.state === 'string' &&
    typeof doctor.location.address === 'string' &&
    Array.isArray(doctor.insuranceAccepted) &&
    typeof doctor.boardCertified === 'boolean' &&
    typeof doctor.imageUrl === 'string' &&
    typeof doctor.availableAppointments === 'boolean';
}

export function DoctorDirectory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all-specialties');
  const [selectedCity, setSelectedCity] = useState('all-cities');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch initial data
  useEffect(() => {
    async function fetchInitialData() {
      try {
        setLoading(true);
        setError(null);
        
        const [doctorsResponse, specialtiesResponse, citiesResponse] = await Promise.all([
          makePublicRequest('/doctors'),
          makePublicRequest('/specialties'),
          makePublicRequest('/cities')
        ]);

        // Filter and validate doctors
        const validDoctors = (doctorsResponse.doctors || [])
          .filter(isValidDoctor);

        setDoctors(validDoctors);
        setSpecialties(specialtiesResponse.specialties || []);
        setCities(citiesResponse.cities || []);
      } catch (err) {
        console.error('Error fetching initial data:', err);
        setError('Failed to load doctors. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchInitialData();
  }, []);

  // Fetch filtered doctors when search criteria change
  useEffect(() => {
    async function fetchFilteredDoctors() {
      if (loading) return; // Skip if initial load is still happening

      try {
        setError(null);
        const params = new URLSearchParams();
        if (searchTerm) params.append('searchTerm', searchTerm);
        if (selectedSpecialty && selectedSpecialty !== 'all-specialties') params.append('specialty', selectedSpecialty);
        if (selectedCity && selectedCity !== 'all-cities') params.append('city', selectedCity);

        const response = await makePublicRequest(`/doctors?${params.toString()}`);
        
        // Filter and validate doctors
        const validDoctors = (response.doctors || [])
          .filter(isValidDoctor);
          
        setDoctors(validDoctors);
      } catch (err) {
        console.error('Error fetching filtered doctors:', err);
        setError('Failed to filter doctors. Please try again.');
      }
    }

    const debounceTimer = setTimeout(fetchFilteredDoctors, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, selectedSpecialty, selectedCity, loading]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading doctors...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="mb-2">Find the Right Doctor for You</h1>
        <p className="text-muted-foreground">
          Search through our comprehensive directory of board-certified physicians
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by doctor name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Specialties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-specialties">All Specialties</SelectItem>
              {specialties.map(specialty => (
                <SelectItem key={specialty} value={specialty}>{specialty}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-cities">All Cities</SelectItem>
              {cities.map(city => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-muted-foreground">
          {doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'} found
        </p>
      </div>

      {/* Doctor Cards */}
      <div className="grid gap-6">
        {doctors.map(doctor => (
          <Card key={doctor.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Doctor Image */}
                <div className="flex-shrink-0">
                  <img
                    src={doctor.imageUrl}
                    alt={`Dr. ${doctor.name}`}
                    className="w-32 h-32 rounded-full object-cover mx-auto md:mx-0"
                    onError={(e) => {
                      // Fallback to a placeholder if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&size=128&background=random`;
                    }}
                  />
                </div>

                {/* Doctor Info */}
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                      <h3 className="text-primary">{doctor.name} {doctor.title}</h3>
                      {doctor.boardCertified && (
                        <Badge variant="secondary" className="w-fit">Board Certified</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{doctor.specialty}</p>
                    
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{doctor.rating}</span>
                        <span className="text-muted-foreground">({doctor.reviewCount} reviews)</span>
                      </div>
                      {doctor.availableAppointments && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Available Appointments
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{doctor.yearsExperience} years in practice</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{doctor.location.city}, {doctor.location.state}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{doctor.insuranceAccepted.length} insurance plans accepted</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="text-muted-foreground">Location:</span> {doctor.location.address}
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">Insurance:</span> {doctor.insuranceAccepted.slice(0, 3).join(', ')}
                        {doctor.insuranceAccepted.length > 3 && ` +${doctor.insuranceAccepted.length - 3} more`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button 
                      onClick={() => {
                        // Trigger custom event for navigation
                        window.dispatchEvent(new CustomEvent('navigate-to-doctor', { detail: { doctorId: doctor.id } }));
                      }}
                      className="flex-1 sm:flex-none"
                    >
                      View Profile
                    </Button>
                    <Button variant="outline" className="flex-1 sm:flex-none">
                      <Phone className="h-4 w-4 mr-2" />
                      Contact Office
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {doctors.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No doctors found matching your criteria.</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => {
              setSearchTerm('');
              setSelectedSpecialty('all-specialties');
              setSelectedCity('all-cities');
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}