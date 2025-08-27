import { useState, useEffect } from 'react';
import { ArrowLeft, Search, MapPin, Star, Users, Building, Award, ArrowRight, Stethoscope } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { makePublicRequest } from '../utils/supabase/client';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface SpecialtyDetail {
  name: string;
  description: string;
  commonConditions: string[];
  subspecialties: string[];
  boardCertification: string;
  averageYearsTraining: number;
  icon: string;
}

interface CityDetail {
  name: string;
  state: string;
  description: string;
  population: string;
  hospitals: string[];
  doctorCount: number;
  image: string;
}

interface CityPageProps {
  city: string;
  state?: string;
  onBack?: () => void;
}

export function CityPage({ city, state, onBack }: CityPageProps) {
  const [specialties, setSpecialties] = useState<{ [key: string]: SpecialtyDetail }>({});
  const [cityDetail, setCityDetail] = useState<CityDetail | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Define subspecialties mapping
  const subspecialtiesMapping: { [key: string]: string[] } = {
    'Cardiology': ['Interventional Cardiology', 'Electrophysiology', 'Heart Failure', 'Preventive Cardiology', 'General'],
    'Dermatology': ['Dermatopathology', 'Cosmetic Dermatology', 'Pediatric Dermatology', 'Dermatologic Surgery', 'General'],
    'Family Medicine': ['Sports Medicine', 'Geriatric Medicine', 'Addiction Medicine', 'Palliative Care', 'General'],
    'Internal Medicine': ['Gastroenterology', 'Endocrinology', 'Rheumatology', 'Infectious Disease', 'General'],
    'Neurology': ['Epilepsy', 'Movement Disorders', 'Stroke Medicine', 'Headache Medicine', 'General'],
    'Obstetrics and Gynecology': ['Maternal-Fetal Medicine', 'Reproductive Endocrinology', 'Gynecologic Oncology', 'Urogynecology', 'General'],
    'Ophthalmology': ['Retinal Diseases', 'Corneal Diseases', 'Glaucoma', 'Pediatric Ophthalmology', 'General'],
    'Orthopedic Surgery': ['Sports Medicine', 'Joint Replacement', 'Spine Surgery', 'Hand Surgery', 'General'],
    'Otolaryngology': ['Head and Neck Surgery', 'Rhinology', 'Otology', 'Pediatric ENT', 'General'],
    'Pediatrics': ['Pediatric Cardiology', 'Pediatric Neurology', 'Pediatric Gastroenterology', 'Pediatric Endocrinology', 'General'],
    'Pediatric Dermatology': ['Pediatric Dermatopathology', 'Pediatric Cosmetic Dermatology', 'Genetic Skin Disorders', 'General'],
    'Psychiatry': ['Child and Adolescent Psychiatry', 'Addiction Psychiatry', 'Geriatric Psychiatry', 'Forensic Psychiatry', 'General'],
    'Radiology': ['Interventional Radiology', 'Neuroradiology', 'Musculoskeletal Radiology', 'Pediatric Radiology', 'General'],
    'Surgery': ['Cardiac Surgery', 'Neurosurgery', 'Plastic Surgery', 'Vascular Surgery', 'General'],
    'Urology': ['Urologic Oncology', 'Pediatric Urology', 'Female Urology', 'Andrology', 'General'],
    'Allergy and Immunology': ['Pediatric Allergy', 'Food Allergy', 'Drug Allergy', 'Immunodeficiency', 'General'],
    'Anesthesiology': ['Cardiac Anesthesia', 'Pediatric Anesthesia', 'Pain Medicine', 'Critical Care Medicine', 'General'],
    'Emergency Medicine': ['Pediatric Emergency Medicine', 'Toxicology', 'Emergency Medical Services', 'Wilderness Medicine', 'General']
  };

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const [citySpecialtiesResponse, cityDetailsResponse] = await Promise.all([
          makePublicRequest(`/city-specialties/${encodeURIComponent(city)}`),
          makePublicRequest('/city-details')
        ]);

        // Enhance specialties with subspecialties
        const enhancedSpecialties = { ...citySpecialtiesResponse.specialties || {} };
        
        Object.keys(enhancedSpecialties).forEach(specialtyName => {
          enhancedSpecialties[specialtyName].subspecialties = subspecialtiesMapping[specialtyName] || ['General'];
        });

        setSpecialties(enhancedSpecialties);
        setCityDetail(cityDetailsResponse.cityDetails?.[city] || null);
      } catch (err) {
        console.error('Error fetching city data:', err);
        setError('Failed to load city information. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    if (city) {
      fetchData();
    }
  }, [city]);

  // Filter specialties based on search
  const filteredSpecialties = Object.entries(specialties).filter(([name, details]) =>
    name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    details.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    details.subspecialties.some(subspecialty => 
      subspecialty.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const featuredSpecialties = ['Family Medicine', 'Internal Medicine', 'Pediatrics', 'Cardiology'];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Loading medical specialties in {city}...</p>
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
        Back to {state || 'State'}
      </Button>

      {/* City Header */}
      {cityDetail && (
        <div className="mb-12">
          <Card className="overflow-hidden">
            <div className="relative h-64 md:h-80">
              <ImageWithFallback
                src={cityDetail.image}
                alt={`Medical specialties in ${cityDetail.name}, ${cityDetail.state}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
              <div className="absolute inset-0 flex items-end">
                <div className="p-8 text-white w-full">
                  <h1 className="text-4xl font-bold mb-2">Medical Specialties in {cityDetail.name}, {cityDetail.state}</h1>
                  <p className="text-xl mb-4 opacity-90">{cityDetail.description}</p>
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-5 w-5" />
                      <span className="font-medium">{Object.keys(specialties).length} specialties</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="h-5 w-5" />
                      <span className="font-medium">{cityDetail.hospitals.length} hospitals</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      <span className="font-medium">Population: {cityDetail.population}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold mb-4">Comprehensive Medical Care</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {cityDetail.name} offers comprehensive medical care across all major specialties. 
                    Our network includes board-certified physicians, specialists, and healthcare facilities 
                    providing exceptional care in every medical field.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-4">Major Medical Facilities</h3>
                  <div className="space-y-2">
                    {cityDetail.hospitals.map((hospital, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-primary flex-shrink-0" />
                        <span className="text-sm">{hospital}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search */}
      <div className="mb-8">
        <div className="max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search medical specialties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Featured Specialties */}
      <div className="mb-16">
        <h2 className="text-2xl font-semibold mb-8">Featured Medical Specialties</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredSpecialties.map(specialtyName => {
            const specialty = specialties[specialtyName];
            if (!specialty) return null;

            return (
              <Card 
                key={specialtyName}
                className="cursor-pointer hover:shadow-lg transition-all duration-200"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('navigate-to-specialty', { 
                    detail: { specialty: specialtyName, city, state } 
                  }));
                }}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-4">{specialty.icon}</div>
                  <h3 className="font-semibold mb-2">{specialty.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{specialty.description}</p>
                  <div className="flex items-center justify-center gap-1 text-sm text-primary">
                    <Award className="h-4 w-4" />
                    <span>{specialty.averageYearsTraining}+ years training</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* All Specialties */}
      <div>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold">All Medical Specialties</h2>
          <p className="text-muted-foreground">
            {filteredSpecialties.length} {filteredSpecialties.length === 1 ? 'specialty' : 'specialties'} found
          </p>
        </div>

        <div className="grid gap-6">
          {filteredSpecialties.map(([specialtyName, specialty]) => (
            <Card 
              key={specialtyName}
              className="cursor-pointer hover:shadow-lg transition-all duration-200"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('navigate-to-specialty', { 
                  detail: { specialty: specialtyName, city, state } 
                }));
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center text-2xl">
                      {specialty.icon}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-primary mb-2">{specialty.name}</h3>
                        <p className="text-muted-foreground mb-4">{specialty.description}</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-3">Subspecialties:</h4>
                        <div className="flex flex-wrap gap-2">
                          {specialty.subspecialties.slice(0, 4).map((subspecialty, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {subspecialty}
                            </Badge>
                          ))}
                          {specialty.subspecialties.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{specialty.subspecialties.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Award className="h-4 w-4 text-primary" />
                          <span>Board Certification: {specialty.boardCertification}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-primary" />
                          <span>{specialty.averageYearsTraining}+ years medical training</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredSpecialties.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No specialties found matching your search.</p>
            <Button 
              variant="outline" 
              onClick={() => setSearchTerm('')}
            >
              Clear Search
            </Button>
          </div>
        )}
      </div>

      {/* SEO Content */}
      <div className="mt-16 space-y-12">
        {/* Medical Care FAQ */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Medical Specialties in {cityDetail?.name} - FAQ</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">What subspecialties are available?</h3>
                <p className="text-muted-foreground">
                  Each medical specialty in {cityDetail?.name} includes various subspecialties, allowing you to find 
                  the most specific care for your condition. Browse our subspecialty listings to find the exact expertise you need.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">How do I choose the right subspecialist?</h3>
                <p className="text-muted-foreground">
                  Consider your specific condition, insurance coverage, location preferences, and read patient reviews. 
                  Our platform organizes doctors by subspecialty to help you find the most appropriate specialist.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">Are all subspecialists board-certified?</h3>
                <p className="text-muted-foreground">
                  We prioritize board-certified specialists who have completed additional fellowship training 
                  in their subspecialty areas, ensuring the highest level of specialized care.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">Can I book appointments with subspecialists?</h3>
                <p className="text-muted-foreground">
                  Many subspecialists in our network offer online appointment booking. Browse by subspecialty 
                  to find providers accepting new patients in your area.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Stats */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Healthcare Statistics for {cityDetail?.name}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">{Object.keys(specialties).length}</div>
                <div className="text-sm text-muted-foreground">Medical Specialties</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">
                  {Object.values(specialties).reduce((total, specialty) => total + specialty.subspecialties.length, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Subspecialty Areas</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">{cityDetail?.hospitals.length || 0}</div>
                <div className="text-sm text-muted-foreground">Major Hospitals</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">95%</div>
                <div className="text-sm text-muted-foreground">Patient Satisfaction</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}