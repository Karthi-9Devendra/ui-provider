import { useState, useEffect } from 'react';
import { ArrowLeft, Search, MapPin, Star, Calendar, Phone, Users, Award } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { makePublicRequest } from '../utils/supabase/client';

interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  subspecialty?: string;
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

interface SubspecialtyPageProps {
  specialty: string;
  subspecialty: string;
  city?: string;
  state?: string;
  onBack?: () => void;
}

export function SubspecialtyPage({ specialty, subspecialty, city, state, onBack }: SubspecialtyPageProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('all-cities');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // For demo purposes, we'll filter doctors by specialty and assign subspecialties
        // In a real app, this would be stored in the database
        const doctorQuery = city 
          ? `/doctors?specialty=${encodeURIComponent(specialty)}&city=${encodeURIComponent(city)}`
          : `/doctors?specialty=${encodeURIComponent(specialty)}`;

        const [doctorsResponse, citiesResponse] = await Promise.all([
          makePublicRequest(doctorQuery),
          makePublicRequest('/cities')
        ]);

        let allDoctors = doctorsResponse.doctors || [];
        
        // Filter doctors for this subspecialty
        // For demo, we'll assign subspecialties based on doctor names/locations
        const filteredDoctors = allDoctors.map((doctor: Doctor) => {
          // Assign subspecialty based on various factors (demo logic)
          let assignedSubspecialty = 'General';
          
          if (specialty === 'Pediatric Dermatology') {
            if (doctor.name.includes('Kelly')) assignedSubspecialty = 'Pediatric Dermatopathology';
          } else if (specialty === 'Dermatology') {
            if (doctor.name.includes('Maria')) assignedSubspecialty = 'Cosmetic Dermatology';
          } else if (specialty === 'Cardiology') {
            if (doctor.name.includes('James')) assignedSubspecialty = 'Interventional Cardiology';
          }
          
          return { ...doctor, subspecialty: assignedSubspecialty };
        }).filter((doctor: Doctor) => 
          doctor.subspecialty === subspecialty || 
          (subspecialty === 'General' && !doctor.subspecialty)
        );

        setDoctors(filteredDoctors);
        setCities(city ? [] : citiesResponse.cities || []);
      } catch (err) {
        console.error('Error fetching subspecialty data:', err);
        setError('Failed to load subspecialty information. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    if (specialty && subspecialty) {
      fetchData();
    }
  }, [specialty, subspecialty, city]);

  // Filter doctors based on search and city
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = !searchTerm || 
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.location.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCity = selectedCity === 'all-cities' || doctor.location.city === selectedCity;

    return matchesSearch && matchesCity;
  });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Loading {subspecialty} specialists...</p>
          </div>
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
      {/* Back Button */}
      <Button 
        variant="ghost" 
        className="mb-6" 
        onClick={() => {
          onBack?.();
          window.dispatchEvent(new CustomEvent('navigate-back'));
        }}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to {specialty} Subspecialties
      </Button>

      {/* Subspecialty Header */}
      <div className="mb-12">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="bg-gradient-to-r from-primary/5 to-cyan/5 p-8">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white rounded-lg flex items-center justify-center text-4xl shadow-sm">
                  👩‍⚕️
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-primary mb-2">
                    {subspecialty} {subspecialty === 'General' ? specialty : `in ${specialty}`}
                    {city ? ` in ${city}${state ? `, ${state}` : ''}` : ''}
                  </h1>
                  <p className="text-lg text-muted-foreground mb-4">
                    {subspecialty === 'General' 
                      ? `General ${specialty.toLowerCase()} specialists providing comprehensive care`
                      : `Specialized ${subspecialty.toLowerCase()} care within ${specialty.toLowerCase()}`
                    }
                  </p>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      <span className="font-medium">{filteredDoctors.length} specialists available</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-primary" />
                      <span className="font-medium">Board-certified experts</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search doctors by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          {cities.length > 0 && (
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-cities">All Cities</SelectItem>
                {cities.map(cityName => (
                  <SelectItem key={cityName} value={cityName}>{cityName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-muted-foreground">
          {filteredDoctors.length} {filteredDoctors.length === 1 ? 'specialist' : 'specialists'} found 
          {selectedCity !== 'all-cities' && ` in ${selectedCity}`}
        </p>
      </div>

      {/* Doctors Grid */}
      <div className="grid gap-6">
        {filteredDoctors.map(doctor => (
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
                      const target = e.target as HTMLImageElement;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&size=128&background=random`;
                    }}
                  />
                </div>

                {/* Doctor Info */}
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                      <h3 className="text-xl font-semibold text-primary">{doctor.name} {doctor.title}</h3>
                      {doctor.boardCertified && (
                        <Badge variant="secondary" className="w-fit">Board Certified</Badge>
                      )}
                      {doctor.subspecialty && doctor.subspecialty !== 'General' && (
                        <Badge variant="outline" className="w-fit text-cyan-600 border-cyan-600">
                          {doctor.subspecialty}
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{doctor.specialty}</p>
                    
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{doctor.rating}</span>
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
                        <span>{doctor.yearsExperience} years experience</span>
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
                        <span className="text-muted-foreground">Insurance:</span> {doctor.insuranceAccepted.slice(0, 2).join(', ')}
                        {doctor.insuranceAccepted.length > 2 && ` +${doctor.insuranceAccepted.length - 2} more`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button 
                      onClick={() => {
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

      {filteredDoctors.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            No {subspecialty.toLowerCase()} specialists found{selectedCity !== 'all-cities' && ` in ${selectedCity}`}.
          </p>
          <div className="flex gap-3 justify-center">
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setSelectedCity('all-cities');
              }}
            >
              Clear Filters
            </Button>
            <Button 
              onClick={() => {
                onBack?.();
                window.dispatchEvent(new CustomEvent('navigate-back'));
              }}
            >
              Browse Other Subspecialties
            </Button>
          </div>
        </div>
      )}

      {/* SEO Content */}
      <div className="mt-16 space-y-12">
        <div>
          <h2 className="text-2xl font-semibold mb-6">{subspecialty} - Specialized Care</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">What is {subspecialty}?</h3>
                <p className="text-muted-foreground">
                  {subspecialty === 'General' 
                    ? `General ${specialty.toLowerCase()} provides comprehensive care across all aspects of this medical field.`
                    : `${subspecialty} is a specialized area within ${specialty.toLowerCase()} requiring additional fellowship training and expertise.`
                  }
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">When to see a {subspecialty} specialist?</h3>
                <p className="text-muted-foreground">
                  Consider consulting a {subspecialty.toLowerCase()} specialist when you need highly specialized care 
                  or when referred by your primary care physician or general specialist.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}