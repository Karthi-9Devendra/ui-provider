import { useState, useEffect } from 'react';
import { ArrowLeft, Search, MapPin, Building, Users, Star, ArrowRight } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { makePublicRequest } from '../utils/supabase/client';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface StateData {
  name: string;
  code: string;
  description: string;
  population: string;
  majorCities: string[];
  topHospitals: string[];
  image: string;
}

interface StatePageProps {
  state: string;
  onBack?: () => void;
}

export function StatePage({ state, onBack }: StatePageProps) {
  const [stateData, setStateData] = useState<StateData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStateData() {
      try {
        setLoading(true);
        setError(null);

        const response = await makePublicRequest('/states');
        const statesData = response.states || {};
        setStateData(statesData[state] || null);
      } catch (err) {
        console.error('Error fetching state data:', err);
        setError('Failed to load state information. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    if (state) {
      fetchStateData();
    }
  }, [state]);

  const filteredCities = stateData?.majorCities.filter(city =>
    city.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Loading {state} healthcare information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !stateData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || 'State not found'}</p>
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
        Back to States
      </Button>

      {/* State Header */}
      <div className="mb-12">
        <Card className="overflow-hidden">
          <div className="relative h-64 md:h-80">
            <ImageWithFallback
              src={stateData.image}
              alt={`Healthcare in ${stateData.name}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
            <div className="absolute inset-0 flex items-end">
              <div className="p-8 text-white w-full">
                <h1 className="text-4xl font-bold mb-2">Find Doctors in {stateData.name}</h1>
                <p className="text-xl mb-4 opacity-90">{stateData.description}</p>
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    <span className="font-medium">{stateData.majorCities.length} major cities</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    <span className="font-medium">Population: {stateData.population}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    <span className="font-medium">{stateData.topHospitals.length} top hospitals</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">Healthcare Excellence in {stateData.name}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {stateData.name} offers comprehensive healthcare services across its major metropolitan areas. 
                  Our directory includes board-certified physicians, specialists, and healthcare facilities 
                  throughout the state, making it easy to find quality medical care in your area.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Top Medical Facilities</h3>
                <div className="space-y-2">
                  {stateData.topHospitals.map((hospital, index) => (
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

      {/* Search Cities */}
      <div className="mb-8">
        <div className="max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={`Search cities in ${stateData.name}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Cities Grid */}
      <div className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold">Major Cities</h2>
          <p className="text-muted-foreground">
            {filteredCities.length} {filteredCities.length === 1 ? 'city' : 'cities'} found
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCities.map(city => (
            <Card 
              key={city}
              className="cursor-pointer hover:shadow-lg transition-all duration-200"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('navigate-to-city', { detail: { city, state: stateData.name } }));
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-primary">{city}</h3>
                    <p className="text-muted-foreground">{stateData.name}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-primary" />
                    <span>18 Medical Specialties</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span>Board-Certified Physicians</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>Multiple Locations</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCities.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No cities found matching your search.</p>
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
      <div className="space-y-12">
        {/* Medical Specialties in State */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Medical Specialties Available in {stateData.name}</h2>
          <p className="text-muted-foreground mb-6">
            Find expert medical care across all major specialties throughout {stateData.name}. 
            Our network includes board-certified physicians in:
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              'Family Medicine', 'Internal Medicine', 'Pediatrics', 'Cardiology', 'Dermatology', 'Orthopedic Surgery',
              'Neurology', 'Obstetrics and Gynecology', 'Psychiatry', 'Emergency Medicine', 'Anesthesiology', 'Radiology',
              'Urology', 'Ophthalmology', 'Otolaryngology', 'Allergy and Immunology', 'Surgery', 'Pediatric Dermatology'
            ].map(specialty => (
              <Badge key={specialty} variant="outline" className="justify-center p-3">
                {specialty}
              </Badge>
            ))}
          </div>
        </div>

        {/* State Healthcare FAQ */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Healthcare in {stateData.name} - FAQ</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">How many doctors are available in {stateData.name}?</h3>
                <p className="text-muted-foreground">
                  {stateData.name} has thousands of healthcare providers across all major cities and specialties. 
                  Our directory makes it easy to find and connect with board-certified physicians in your area.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">What are the top hospitals in {stateData.name}?</h3>
                <p className="text-muted-foreground">
                  Leading medical facilities include {stateData.topHospitals.slice(0, 2).join(' and ')}, among others. 
                  These hospitals provide comprehensive care and are affiliated with many physicians in our network.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">Can I find specialists in smaller cities?</h3>
                <p className="text-muted-foreground">
                  Yes, our directory includes physicians from both major metropolitan areas and smaller communities 
                  throughout {stateData.name}, ensuring access to quality care regardless of your location.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">How do I choose the right doctor?</h3>
                <p className="text-muted-foreground">
                  Consider factors like specialty, location, patient reviews, accepted insurance, and hospital 
                  affiliations. Our detailed profiles provide all this information to help you make informed decisions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Stats */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">{stateData.name} Healthcare Directory Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">{stateData.majorCities.length}</div>
                <div className="text-sm text-muted-foreground">Major Cities</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">18</div>
                <div className="text-sm text-muted-foreground">Medical Specialties</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">{stateData.topHospitals.length}</div>
                <div className="text-sm text-muted-foreground">Top Hospitals</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">1000+</div>
                <div className="text-sm text-muted-foreground">Healthcare Providers</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}