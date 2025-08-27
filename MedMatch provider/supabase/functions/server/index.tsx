import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { Hono } from "npm:hono"
import { cors } from "npm:hono/cors"
import { logger } from "npm:hono/logger"
import { createClient } from "npm:@supabase/supabase-js@2"
import * as kv from './kv_store.tsx'

const app = new Hono()

// Middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))
app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Initialize database with comprehensive SEO data
async function initializeDatabase() {
  try {
    // Check if data already exists
    const existingData = await kv.get('seo_data_initialized')
    if (existingData) {
      console.log('Database already initialized')
      return
    }

    console.log('Initializing database with comprehensive SEO data...')

    // Sample doctor data
    const doctors = [
      {
        id: 'kelly-forman-md',
        name: 'Kelly Forman',
        title: 'MD',
        specialty: 'Pediatric Dermatology',
        rating: 5.0,
        reviewCount: 142,
        yearsExperience: 22,
        boardCertified: true,
        professionalScore: 4.5,
        npiNumber: '1053386233',
        imageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Orlando',
          state: 'FL',
          address: '1414 Kuhl Street',
          zipCode: '32837'
        },
        about: 'Dr. Kelly Forman is a board-certified pediatric dermatologist with over 22 years of experience treating children with skin conditions. She specializes in eczema, acne, birthmarks, and rare pediatric skin disorders.',
        insuranceAccepted: ['Aetna', 'UnitedHealthcare', 'BlueCross BlueShield', 'Cigna', 'Medicare'],
        affiliatedHospitals: ['Orlando Children\'s Hospital, Orlando, FL', 'AdventHealth Orlando, Orlando, FL'],
        education: {
          medicalSchool: 'University of Florida College of Medicine',
          residency: 'University of Florida College of Medicine',
          fellowship: 'University of Florida College of Medicine | Pediatric Dermatology'
        },
        availableAppointments: true,
        phoneNumber: '(407) 555-0123'
      },
      {
        id: 'james-martinez-md',
        name: 'James Martinez',
        title: 'MD',
        specialty: 'Cardiology',
        rating: 4.8,
        reviewCount: 89,
        yearsExperience: 15,
        boardCertified: true,
        professionalScore: 4.3,
        npiNumber: '1234567890',
        imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Miami',
          state: 'FL',
          address: '200 Medical Center Dr',
          zipCode: '33101'
        },
        about: 'Board-certified cardiologist with extensive experience in interventional cardiology and heart disease prevention.',
        insuranceAccepted: ['Aetna', 'UnitedHealthcare', 'Medicare'],
        affiliatedHospitals: ['Miami Heart Institute, Miami, FL'],
        education: {
          medicalSchool: 'University of Miami Miller School of Medicine',
          residency: 'Jackson Memorial Hospital',
          fellowship: 'Cleveland Clinic | Interventional Cardiology'
        },
        availableAppointments: true,
        phoneNumber: '(305) 555-0456'
      },
      {
        id: 'sarah-johnson-md',
        name: 'Sarah Johnson',
        title: 'MD',
        specialty: 'Family Medicine',
        rating: 4.9,
        reviewCount: 234,
        yearsExperience: 18,
        boardCertified: true,
        professionalScore: 4.7,
        npiNumber: '0987654321',
        imageUrl: 'https://images.unsplash.com/photo-1594824104-80bb6e78ec4e?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Tampa',
          state: 'FL',
          address: '500 Health Plaza',
          zipCode: '33602'
        },
        about: 'Compassionate family physician dedicated to providing comprehensive healthcare for patients of all ages.',
        insuranceAccepted: ['UnitedHealthcare', 'BlueCross BlueShield', 'Cigna', 'Medicare', 'Medicaid'],
        affiliatedHospitals: ['Tampa General Hospital, Tampa, FL'],
        education: {
          medicalSchool: 'University of South Florida Morsani College of Medicine',
          residency: 'Tampa General Hospital'
        },
        availableAppointments: false,
        phoneNumber: '(813) 555-0789'
      },
      {
        id: 'maria-rodriguez-md',
        name: 'Maria Rodriguez',
        title: 'MD',
        specialty: 'Dermatology',
        rating: 4.7,
        reviewCount: 98,
        yearsExperience: 12,
        boardCertified: true,
        professionalScore: 4.4,
        npiNumber: '2468135790',
        imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Orlando',
          state: 'FL',
          address: '789 Dermatology Plaza',
          zipCode: '32801'
        },
        about: 'Board-certified dermatologist specializing in medical and cosmetic dermatology with a focus on skin cancer prevention.',
        insuranceAccepted: ['Aetna', 'BlueCross BlueShield', 'Cigna', 'Humana'],
        affiliatedHospitals: ['Orlando Regional Medical Center, Orlando, FL'],
        education: {
          medicalSchool: 'University of Miami Miller School of Medicine',
          residency: 'Jackson Memorial Hospital',
        },
        availableAppointments: true,
        phoneNumber: '(407) 555-0456'
      },
      {
        id: 'david-chen-md',
        name: 'David Chen',
        title: 'MD',
        specialty: 'Pediatrics',
        rating: 4.9,
        reviewCount: 187,
        yearsExperience: 16,
        boardCertified: true,
        professionalScore: 4.6,
        npiNumber: '3691472580',
        imageUrl: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Orlando',
          state: 'FL',
          address: '456 Children\'s Way',
          zipCode: '32806'
        },
        about: 'Compassionate pediatrician dedicated to providing comprehensive healthcare for children from birth through adolescence.',
        insuranceAccepted: ['UnitedHealthcare', 'BlueCross BlueShield', 'Cigna', 'Medicare', 'Medicaid'],
        affiliatedHospitals: ['Orlando Children\'s Hospital, Orlando, FL'],
        education: {
          medicalSchool: 'Johns Hopkins School of Medicine',
          residency: 'Boston Children\'s Hospital',
        },
        availableAppointments: true,
        phoneNumber: '(407) 555-0789'
      },
      {
        id: 'lisa-thompson-md',
        name: 'Lisa Thompson',
        title: 'MD',
        specialty: 'Orthopedic Surgery',
        rating: 4.8,
        reviewCount: 156,
        yearsExperience: 20,
        boardCertified: true,
        professionalScore: 4.7,
        npiNumber: '7410852963',
        imageUrl: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Miami',
          state: 'FL',
          address: '123 Orthopedic Center',
          zipCode: '33101'
        },
        about: 'Specialized orthopedic surgeon with expertise in sports medicine and joint replacement surgeries.',
        insuranceAccepted: ['Aetna', 'UnitedHealthcare', 'Medicare'],
        affiliatedHospitals: ['Miami Sports Medicine Institute, Miami, FL'],
        education: {
          medicalSchool: 'University of Miami Miller School of Medicine',
          residency: 'Cleveland Clinic',
          fellowship: 'Hospital for Special Surgery | Sports Medicine'
        },
        availableAppointments: true,
        phoneNumber: '(305) 555-0147'
      },
      {
        id: 'robert-williams-md',
        name: 'Robert Williams',
        title: 'MD',
        specialty: 'Neurology',
        rating: 4.6,
        reviewCount: 92,
        yearsExperience: 14,
        boardCertified: true,
        professionalScore: 4.3,
        npiNumber: '9517534680',
        imageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face',
        location: {
          city: 'Tampa',
          state: 'FL',
          address: '321 Neurology Institute',
          zipCode: '33602'
        },
        about: 'Board-certified neurologist specializing in stroke treatment and neurological disorders.',
        insuranceAccepted: ['BlueCross BlueShield', 'Cigna', 'Medicare', 'Medicaid'],
        affiliatedHospitals: ['Tampa General Hospital, Tampa, FL'],
        education: {
          medicalSchool: 'University of South Florida Morsani College of Medicine',
          residency: 'Mayo Clinic',
        },
        availableAppointments: true,
        phoneNumber: '(813) 555-0258'
      }
    ]

    // Store doctors in KV store
    for (const doctor of doctors) {
      await kv.set(`doctor:${doctor.id}`, doctor)
    }

    // US States with major cities
    const statesData = {
      'Alabama': {
        name: 'Alabama',
        code: 'AL',
        description: 'Alabama offers comprehensive healthcare services across its major metropolitan areas.',
        population: '5,024,279',
        majorCities: ['Birmingham', 'Montgomery', 'Mobile', 'Huntsville', 'Tuscaloosa'],
        topHospitals: ['UAB Hospital', 'Baptist Medical Center', 'Mobile Infirmary Medical Center'],
        image: 'https://images.unsplash.com/photo-1565373669642-9de3d86e34d6?w=800&h=400&fit=crop'
      },
      'Alaska': {
        name: 'Alaska',
        code: 'AK', 
        description: 'Alaska provides essential healthcare services across its vast territory.',
        population: '733,391',
        majorCities: ['Anchorage', 'Fairbanks', 'Juneau', 'Sitka', 'Ketchikan'],
        topHospitals: ['Alaska Regional Hospital', 'Providence Alaska Medical Center'],
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=400&fit=crop'
      },
      'Arizona': {
        name: 'Arizona',
        code: 'AZ',
        description: 'Arizona is home to world-class medical facilities and renowned healthcare systems.',
        population: '7,151,502',
        majorCities: ['Phoenix', 'Tucson', 'Mesa', 'Chandler', 'Scottsdale', 'Glendale'],
        topHospitals: ['Mayo Clinic Phoenix', 'Banner University Medical Center', 'Phoenix Children\'s Hospital'],
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=400&fit=crop'
      },
      'Arkansas': {
        name: 'Arkansas',
        code: 'AR',
        description: 'Arkansas provides quality healthcare services throughout the Natural State.',
        population: '3,011,524',
        majorCities: ['Little Rock', 'Fort Smith', 'Fayetteville', 'Springdale', 'Jonesboro'],
        topHospitals: ['UAMS Medical Center', 'Arkansas Children\'s Hospital', 'Baptist Health Medical Center'],
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      },
      'California': {
        name: 'California',
        code: 'CA',
        description: 'California leads the nation in medical innovation and healthcare excellence.',
        population: '39,538,223',
        majorCities: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento', 'San Jose', 'Oakland', 'Fresno'],
        topHospitals: ['Cedar-Sinai Medical Center', 'UCSF Medical Center', 'UCLA Medical Center'],
        image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=400&fit=crop'
      },
      'Colorado': {
        name: 'Colorado',
        code: 'CO',
        description: 'Colorado offers excellent healthcare services in the Rocky Mountain region.',
        population: '5,773,714',
        majorCities: ['Denver', 'Colorado Springs', 'Aurora', 'Fort Collins', 'Lakewood', 'Boulder'],
        topHospitals: ['National Jewish Health', 'University of Colorado Hospital', 'Denver Health Medical Center'],
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      },
      'Connecticut': {
        name: 'Connecticut',
        code: 'CT',
        description: 'Connecticut provides top-tier healthcare services in New England.',
        population: '3,605,944',
        majorCities: ['Bridgeport', 'New Haven', 'Hartford', 'Stamford', 'Waterbury'],
        topHospitals: ['Yale New Haven Hospital', 'Hartford Hospital', 'Stamford Hospital'],
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      },
      'Delaware': {
        name: 'Delaware',
        code: 'DE',
        description: 'Delaware offers quality healthcare services in a compact, accessible state.',
        population: '989,948',
        majorCities: ['Wilmington', 'Dover', 'Newark', 'Middletown', 'Smyrna'],
        topHospitals: ['ChristianaCare', 'Bayhealth Medical Center', 'Delaware Hospital for the Chronically Ill'],
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      },
      'Florida': {
        name: 'Florida',
        code: 'FL',
        description: 'Florida is a premier healthcare destination with world-class medical facilities and specialists.',
        population: '21,538,187',
        majorCities: ['Jacksonville', 'Miami', 'Tampa', 'Orlando', 'St. Petersburg', 'Hialeah', 'Tallahassee', 'Fort Lauderdale', 'Port St. Lucie', 'Cape Coral'],
        topHospitals: ['Mayo Clinic Jacksonville', 'Jackson Memorial Hospital', 'Tampa General Hospital', 'Orlando Health'],
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      },
      'Georgia': {
        name: 'Georgia',
        code: 'GA',
        description: 'Georgia provides comprehensive healthcare services throughout the Peach State.',
        population: '10,711,908',
        majorCities: ['Atlanta', 'Augusta', 'Columbus', 'Macon', 'Savannah', 'Athens'],
        topHospitals: ['Emory University Hospital', 'Children\'s Healthcare of Atlanta', 'Piedmont Atlanta Hospital'],
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      }
    }

    // Store states data
    await kv.set('states-data', statesData)

    // AMA Medical Specialties (comprehensive list)
    const amaSpecialties = {
      'Allergy and Immunology': {
        name: 'Allergy and Immunology',
        description: 'Diagnosis and treatment of allergic diseases and immune system disorders.',
        commonConditions: ['Asthma', 'Food Allergies', 'Environmental Allergies', 'Eczema', 'Immunodeficiency'],
        boardCertification: 'American Board of Allergy and Immunology',
        averageYearsTraining: 5,
        icon: '🤧'
      },
      'Anesthesiology': {
        name: 'Anesthesiology',
        description: 'Perioperative care including anesthesia, pain management, and critical care.',
        commonConditions: ['Surgical Anesthesia', 'Pain Management', 'Critical Care', 'Regional Anesthesia'],
        boardCertification: 'American Board of Anesthesiology',
        averageYearsTraining: 4,
        icon: '💉'
      },
      'Cardiology': {
        name: 'Cardiology',
        description: 'Heart and cardiovascular system diagnosis and treatment.',
        commonConditions: ['Heart Disease', 'High Blood Pressure', 'Arrhythmia', 'Heart Attack', 'Chest Pain'],
        boardCertification: 'American Board of Internal Medicine',
        averageYearsTraining: 6,
        icon: '❤️'
      },
      'Dermatology': {
        name: 'Dermatology',
        description: 'Comprehensive skin care including medical, surgical, and cosmetic treatments.',
        commonConditions: ['Skin Cancer', 'Acne', 'Psoriasis', 'Eczema', 'Moles'],
        boardCertification: 'American Board of Dermatology',
        averageYearsTraining: 5,
        icon: '🔬'
      },
      'Emergency Medicine': {
        name: 'Emergency Medicine',
        description: 'Acute care for urgent and life-threatening medical conditions.',
        commonConditions: ['Trauma', 'Heart Attack', 'Stroke', 'Poisoning', 'Fractures'],
        boardCertification: 'American Board of Emergency Medicine',
        averageYearsTraining: 4,
        icon: '🚑'
      },
      'Family Medicine': {
        name: 'Family Medicine',
        description: 'Comprehensive healthcare for patients of all ages and families.',
        commonConditions: ['Preventive Care', 'Chronic Disease', 'Immunizations', 'Physical Exams', 'Minor Injuries'],
        boardCertification: 'American Board of Family Medicine',
        averageYearsTraining: 3,
        icon: '👨‍👩‍👧‍👦'
      },
      'Internal Medicine': {
        name: 'Internal Medicine',
        description: 'Prevention, diagnosis, and treatment of adult diseases.',
        commonConditions: ['Diabetes', 'Hypertension', 'Heart Disease', 'Respiratory Illness', 'Kidney Disease'],
        boardCertification: 'American Board of Internal Medicine',
        averageYearsTraining: 3,
        icon: '🩺'
      },
      'Neurology': {
        name: 'Neurology',
        description: 'Diagnosis and treatment of nervous system disorders.',
        commonConditions: ['Headaches', 'Stroke', 'Epilepsy', 'Multiple Sclerosis', 'Parkinson\'s Disease'],
        boardCertification: 'American Board of Psychiatry and Neurology',
        averageYearsTraining: 4,
        icon: '🧠'
      },
      'Obstetrics and Gynecology': {
        name: 'Obstetrics and Gynecology',
        description: 'Women\'s reproductive health, pregnancy, and childbirth.',
        commonConditions: ['Pregnancy Care', 'Menstrual Disorders', 'Infertility', 'Menopause', 'Pelvic Pain'],
        boardCertification: 'American Board of Obstetrics and Gynecology',
        averageYearsTraining: 4,
        icon: '👶'
      },
      'Ophthalmology': {
        name: 'Ophthalmology',
        description: 'Medical and surgical care of the eyes and visual system.',
        commonConditions: ['Cataracts', 'Glaucoma', 'Macular Degeneration', 'Diabetic Retinopathy', 'Vision Problems'],
        boardCertification: 'American Board of Ophthalmology',
        averageYearsTraining: 4,
        icon: '👁️'
      },
      'Orthopedic Surgery': {
        name: 'Orthopedic Surgery',
        description: 'Surgical and non-surgical treatment of bones, joints, and muscles.',
        commonConditions: ['Joint Pain', 'Sports Injuries', 'Fractures', 'Arthritis', 'Back Pain'],
        boardCertification: 'American Board of Orthopaedic Surgery',
        averageYearsTraining: 5,
        icon: '🦴'
      },
      'Otolaryngology': {
        name: 'Otolaryngology',
        description: 'Medical and surgical treatment of ear, nose, throat, and head/neck disorders.',
        commonConditions: ['Hearing Loss', 'Sinus Problems', 'Throat Disorders', 'Sleep Apnea', 'Voice Problems'],
        boardCertification: 'American Board of Otolaryngology',
        averageYearsTraining: 5,
        icon: '👂'
      },
      'Pediatrics': {
        name: 'Pediatrics',
        description: 'Medical care for infants, children, and adolescents.',
        commonConditions: ['Well-Child Visits', 'Vaccinations', 'Growth Monitoring', 'Common Illnesses', 'Development'],
        boardCertification: 'American Board of Pediatrics',
        averageYearsTraining: 3,
        icon: '🧸'
      },
      'Pediatric Dermatology': {
        name: 'Pediatric Dermatology',
        description: 'Specialized medical care for children\'s skin, hair, and nail conditions.',
        commonConditions: ['Eczema', 'Acne', 'Birthmarks', 'Warts', 'Rashes'],
        boardCertification: 'American Board of Dermatology',
        averageYearsTraining: 6,
        icon: '👶'
      },
      'Psychiatry': {
        name: 'Psychiatry',
        description: 'Diagnosis and treatment of mental health disorders.',
        commonConditions: ['Depression', 'Anxiety', 'Bipolar Disorder', 'Schizophrenia', 'PTSD'],
        boardCertification: 'American Board of Psychiatry and Neurology',
        averageYearsTraining: 4,
        icon: '🧘'
      },
      'Radiology': {
        name: 'Radiology',
        description: 'Medical imaging and image-guided procedures for diagnosis and treatment.',
        commonConditions: ['Diagnostic Imaging', 'CT Scans', 'MRI', 'X-rays', 'Interventional Procedures'],
        boardCertification: 'American Board of Radiology',
        averageYearsTraining: 4,
        icon: '📷'
      },
      'Surgery': {
        name: 'Surgery',
        description: 'Surgical treatment of diseases, injuries, and deformities.',
        commonConditions: ['General Surgery', 'Trauma Surgery', 'Appendectomy', 'Hernia Repair', 'Gallbladder Surgery'],
        boardCertification: 'American Board of Surgery',
        averageYearsTraining: 5,
        icon: '🔪'
      },
      'Urology': {
        name: 'Urology',
        description: 'Medical and surgical treatment of urinary tract and male reproductive system.',
        commonConditions: ['Kidney Stones', 'Prostate Problems', 'Bladder Issues', 'Erectile Dysfunction', 'Incontinence'],
        boardCertification: 'American Board of Urology',
        averageYearsTraining: 5,
        icon: '🫘'
      }
    }

    // Store AMA specialties
    await kv.set('ama-specialties', amaSpecialties)

    // Store specialties with metadata
    const specialties = [...new Set(doctors.map(d => d.specialty))]
    await kv.set('specialties', specialties)
    
    // Store specialty details for pages
    const specialtyDetails = {
      'Pediatric Dermatology': {
        name: 'Pediatric Dermatology',
        description: 'Specialized medical care for children\'s skin, hair, and nail conditions.',
        icon: '👶',
        commonConditions: ['Eczema', 'Acne', 'Birthmarks', 'Warts', 'Rashes'],
        doctorCount: doctors.filter(d => d.specialty === 'Pediatric Dermatology').length
      },
      'Dermatology': {
        name: 'Dermatology',
        description: 'Comprehensive skin care including medical, surgical, and cosmetic treatments.',
        icon: '🔬',
        commonConditions: ['Skin Cancer', 'Acne', 'Psoriasis', 'Eczema', 'Moles'],
        doctorCount: doctors.filter(d => d.specialty === 'Dermatology').length
      },
      'Cardiology': {
        name: 'Cardiology',
        description: 'Heart and cardiovascular system diagnosis and treatment.',
        icon: '❤️',
        commonConditions: ['Heart Disease', 'High Blood Pressure', 'Arrhythmia', 'Heart Attack', 'Chest Pain'],
        doctorCount: doctors.filter(d => d.specialty === 'Cardiology').length
      },
      'Family Medicine': {
        name: 'Family Medicine',
        description: 'Comprehensive healthcare for patients of all ages and families.',
        icon: '👨‍👩‍👧‍👦',
        commonConditions: ['Preventive Care', 'Chronic Disease', 'Immunizations', 'Physical Exams', 'Minor Injuries'],
        doctorCount: doctors.filter(d => d.specialty === 'Family Medicine').length
      },
      'Pediatrics': {
        name: 'Pediatrics',
        description: 'Medical care for infants, children, and adolescents.',
        icon: '🧸',
        commonConditions: ['Well-Child Visits', 'Vaccinations', 'Growth Monitoring', 'Common Illnesses', 'Development'],
        doctorCount: doctors.filter(d => d.specialty === 'Pediatrics').length
      },
      'Orthopedic Surgery': {
        name: 'Orthopedic Surgery',
        description: 'Surgical and non-surgical treatment of bones, joints, and muscles.',
        icon: '🦴',
        commonConditions: ['Joint Pain', 'Sports Injuries', 'Fractures', 'Arthritis', 'Back Pain'],
        doctorCount: doctors.filter(d => d.specialty === 'Orthopedic Surgery').length
      },
      'Neurology': {
        name: 'Neurology',
        description: 'Diagnosis and treatment of nervous system disorders.',
        icon: '🧠',
        commonConditions: ['Headaches', 'Stroke', 'Epilepsy', 'Multiple Sclerosis', 'Parkinson\'s Disease'],
        doctorCount: doctors.filter(d => d.specialty === 'Neurology').length
      }
    }
    await kv.set('specialty-details', specialtyDetails)

    // Store cities with metadata
    const cities = [...new Set(doctors.map(d => d.location.city))]
    await kv.set('cities', cities)
    
    // Store city details for pages
    const cityDetails = {
      'Orlando': {
        name: 'Orlando',
        state: 'FL',
        description: 'Central Florida\'s premier healthcare destination with world-class medical facilities.',
        population: '307,573',
        hospitals: ['Orlando Health', 'AdventHealth Orlando', 'Orlando Regional Medical Center'],
        doctorCount: doctors.filter(d => d.location.city === 'Orlando').length,
        image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&h=400&fit=crop'
      },
      'Miami': {
        name: 'Miami',
        state: 'FL',
        description: 'International healthcare hub with cutting-edge medical technology and research.',
        population: '467,963',
        hospitals: ['Jackson Memorial Hospital', 'Baptist Hospital', 'University of Miami Hospital'],
        doctorCount: doctors.filter(d => d.location.city === 'Miami').length,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
      },
      'Tampa': {
        name: 'Tampa',
        state: 'FL',
        description: 'Growing medical center with excellent healthcare services and specialist care.',
        population: '399,700',
        hospitals: ['Tampa General Hospital', 'Moffitt Cancer Center', 'Tampa Bay Healthcare'],
        doctorCount: doctors.filter(d => d.location.city === 'Tampa').length,
        image: 'https://images.unsplash.com/photo-1513342400440-8dab6a37e5a6?w=800&h=400&fit=crop'
      }
    }
    await kv.set('city-details', cityDetails)

    // Enhanced city specialties mapping (each city shows all specialties)
    const citySpecialtiesMapping = {}
    Object.keys(cityDetails).forEach(city => {
      citySpecialtiesMapping[city] = Object.keys(amaSpecialties)
    })
    await kv.set('city-specialties-mapping', citySpecialtiesMapping)

    // Mark as initialized
    await kv.set('seo_data_initialized', true)

    console.log('Database initialized successfully')
  } catch (error) {
    console.error('Error initializing database:', error)
  }
}

// Routes
app.get('/make-server-f590d2ba/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

// Get all doctors with optional filtering
app.get('/make-server-f590d2ba/doctors', async (c) => {
  try {
    const { searchTerm, specialty, city } = c.req.query()
    
    // Get all doctors (in a real app, this would be paginated)
    const doctorKeys = await kv.getByPrefix('doctor:')
    
    // Filter out null values and ensure we have valid doctor objects
    const doctors = doctorKeys
      .map(item => item.value)
      .filter(doctor => doctor && typeof doctor === 'object' && doctor.id)

    let filteredDoctors = doctors

    // Apply filters with null checks
    if (searchTerm) {
      filteredDoctors = filteredDoctors.filter(doctor => 
        doctor && doctor.name && doctor.specialty &&
        (doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    if (specialty) {
      filteredDoctors = filteredDoctors.filter(doctor => 
        doctor && doctor.specialty === specialty
      )
    }

    if (city) {
      filteredDoctors = filteredDoctors.filter(doctor => 
        doctor && doctor.location && doctor.location.city === city
      )
    }

    return c.json({
      doctors: filteredDoctors || [],
      total: filteredDoctors ? filteredDoctors.length : 0
    })
  } catch (error) {
    console.error('Error fetching doctors:', error)
    return c.json({ 
      error: 'Failed to fetch doctors', 
      doctors: [],
      total: 0 
    }, 500)
  }
})

// Get individual doctor profile
app.get('/make-server-f590d2ba/doctors/:id', async (c) => {
  try {
    const doctorId = c.req.param('id')
    const doctor = await kv.get(`doctor:${doctorId}`)
    
    if (!doctor) {
      return c.json({ error: 'Doctor not found' }, 404)
    }

    return c.json({ doctor })
  } catch (error) {
    console.error('Error fetching doctor profile:', error)
    return c.json({ error: 'Failed to fetch doctor profile' }, 500)
  }
})

// Get specialties
app.get('/make-server-f590d2ba/specialties', async (c) => {
  try {
    const specialties = await kv.get('specialties') || []
    return c.json({ 
      specialties: Array.isArray(specialties) ? specialties : [] 
    })
  } catch (error) {
    console.error('Error fetching specialties:', error)
    return c.json({ 
      error: 'Failed to fetch specialties',
      specialties: []
    }, 500)
  }
})

// Get cities
app.get('/make-server-f590d2ba/cities', async (c) => {
  try {
    const cities = await kv.get('cities') || []
    return c.json({ 
      cities: Array.isArray(cities) ? cities : []
    })
  } catch (error) {
    console.error('Error fetching cities:', error)
    return c.json({ 
      error: 'Failed to fetch cities',
      cities: []
    }, 500)
  }
})

// User signup
app.post('/make-server-f590d2ba/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json()

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400)
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })

    if (error) {
      console.error('Signup error:', error)
      return c.json({ error: error.message }, 400)
    }

    return c.json({ user: data.user, message: 'User created successfully' })
  } catch (error) {
    console.error('Error during signup:', error)
    return c.json({ error: 'Failed to create user' }, 500)
  }
})

// Book appointment
app.post('/make-server-f590d2ba/appointments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization required' }, 401)
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const { doctorId, date, time, reason } = await c.req.json()

    if (!doctorId || !date || !time) {
      return c.json({ error: 'Doctor ID, date, and time are required' }, 400)
    }

    // Get doctor info
    const doctor = await kv.get(`doctor:${doctorId}`)
    if (!doctor) {
      return c.json({ error: 'Doctor not found' }, 404)
    }

    // Create appointment
    const appointmentId = `appointment:${user.id}:${doctorId}:${Date.now()}`
    const appointment = {
      id: appointmentId,
      userId: user.id,
      userEmail: user.email,
      userName: user.user_metadata?.name || 'Unknown',
      doctorId,
      doctorName: doctor.name,
      date,
      time,
      reason: reason || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    }

    await kv.set(appointmentId, appointment)

    return c.json({ appointment, message: 'Appointment booked successfully' })
  } catch (error) {
    console.error('Error booking appointment:', error)
    return c.json({ error: 'Failed to book appointment' }, 500)
  }
})

// Get user appointments
app.get('/make-server-f590d2ba/appointments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'Authorization required' }, 401)
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    // Get all appointments for user
    const allAppointments = await kv.getByPrefix('appointment:')
    const userAppointments = allAppointments
      .map(item => item.value)
      .filter(appointment => appointment.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return c.json({ appointments: userAppointments })
  } catch (error) {
    console.error('Error fetching appointments:', error)
    return c.json({ error: 'Failed to fetch appointments' }, 500)
  }
})

// NPI Lookup - Mock implementation (in production, this would call the actual NPI registry)
app.get('/make-server-f590d2ba/npi-lookup/:npi', async (c) => {
  try {
    const npiNumber = c.req.param('npi')
    
    if (!npiNumber || npiNumber.length !== 10 || !/^\d{10}$/.test(npiNumber)) {
      return c.json({ success: false, error: 'Invalid NPI number format' }, 400)
    }

    // Mock NPI database (in production, this would query the actual NPPES database)
    const mockNPIData: { [key: string]: any } = {
      '1053386233': {
        npi: '1053386233',
        name: 'Kelly Forman',
        credential: 'MD',
        specialty: 'Pediatric Dermatology',
        location: {
          address: '1414 Kuhl Street',
          city: 'Orlando',
          state: 'FL',
          zipCode: '32837'
        },
        phoneNumber: '(407) 555-0123'
      },
      '1234567890': {
        npi: '1234567890',
        name: 'James Martinez',
        credential: 'MD',
        specialty: 'Cardiology',
        location: {
          address: '200 Medical Center Dr',
          city: 'Miami',
          state: 'FL',
          zipCode: '33101'
        },
        phoneNumber: '(305) 555-0456'
      },
      '9876543210': {
        npi: '9876543210',
        name: 'Sarah Johnson',
        credential: 'MD',
        specialty: 'Family Medicine',
        location: {
          address: '500 Health Plaza',
          city: 'Tampa',
          state: 'FL',
          zipCode: '33602'
        },
        phoneNumber: '(813) 555-0789'
      },
      // Add some sample NPI numbers for testing
      '1111111111': {
        npi: '1111111111',
        name: 'Michael Thompson',
        credential: 'MD',
        specialty: 'Internal Medicine',
        location: {
          address: '123 Medical Way',
          city: 'Jacksonville',
          state: 'FL',
          zipCode: '32256'
        },
        phoneNumber: '(904) 555-0111'
      }
    }

    const doctorData = mockNPIData[npiNumber]
    
    if (doctorData) {
      return c.json({ success: true, doctor: doctorData })
    } else {
      return c.json({ success: false, error: 'NPI number not found in registry' }, 404)
    }
  } catch (error) {
    console.error('Error during NPI lookup:', error)
    return c.json({ success: false, error: 'Failed to lookup NPI' }, 500)
  }
})

// Claim doctor profile
app.post('/make-server-f590d2ba/doctors/claim-profile', async (c) => {
  try {
    const { npiNumber, npiResult, formData } = await c.req.json()

    if (!npiNumber || !npiResult || !formData) {
      return c.json({ success: false, error: 'Missing required data' }, 400)
    }

    // Check if doctor profile already exists
    const existingDoctor = await kv.get(`doctor:${npiResult.name.toLowerCase().replace(/\s+/g, '-')}-${npiResult.credential.toLowerCase()}`)
    if (existingDoctor && existingDoctor.claimed) {
      return c.json({ success: false, error: 'This profile has already been claimed' }, 409)
    }

    // Create user account
    const { data: userData, error: authError } = await supabase.auth.admin.createUser({
      email: formData.email,
      password: formData.password,
      user_metadata: { 
        name: formData.name,
        role: 'doctor',
        npi: npiNumber
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })

    if (authError) {
      console.error('Error creating doctor account:', authError)
      return c.json({ success: false, error: authError.message }, 400)
    }

    // Create doctor profile ID
    const doctorId = `${npiResult.name.toLowerCase().replace(/\s+/g, '-')}-${npiResult.credential.toLowerCase()}`

    // Create comprehensive doctor profile
    const doctorProfile = {
      id: doctorId,
      userId: userData.user.id,
      name: npiResult.name,
      title: npiResult.credential,
      specialty: npiResult.specialty,
      rating: 5.0, // New doctors start with perfect rating
      reviewCount: 0,
      yearsExperience: parseInt(formData.yearsExperience) || 1,
      boardCertified: true, // Assume NPI verified doctors are board certified
      professionalScore: 4.5,
      npiNumber: npiNumber,
      imageUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(npiResult.name)}&size=400&background=random`,
      location: npiResult.location,
      about: formData.about || `Dr. ${npiResult.name} is a board-certified ${npiResult.specialty} practicing in ${npiResult.location.city}, ${npiResult.location.state}.`,
      insuranceAccepted: ['Aetna', 'UnitedHealthcare', 'BlueCross BlueShield', 'Cigna', 'Medicare'], // Default insurance plans
      affiliatedHospitals: [`${npiResult.location.city} Medical Center, ${npiResult.location.city}, ${npiResult.location.state}`],
      education: {
        medicalSchool: 'Medical School Information Not Available',
        residency: 'Residency Information Not Available',
        fellowship: npiResult.specialty.includes('Pediatric') ? `Fellowship in ${npiResult.specialty}` : undefined
      },
      phoneNumber: npiResult.phoneNumber,
      availableAppointments: true,
      claimed: true,
      claimedAt: new Date().toISOString(),
      claimedBy: userData.user.id
    }

    // Store the doctor profile
    await kv.set(`doctor:${doctorId}`, doctorProfile)

    // Update specialties and cities if new ones are added
    const existingSpecialties = await kv.get('specialties') || []
    if (!existingSpecialties.includes(npiResult.specialty)) {
      const updatedSpecialties = [...existingSpecialties, npiResult.specialty]
      await kv.set('specialties', updatedSpecialties)
    }

    const existingCities = await kv.get('cities') || []
    if (!existingCities.includes(npiResult.location.city)) {
      const updatedCities = [...existingCities, npiResult.location.city]
      await kv.set('cities', updatedCities)
    }

    return c.json({ 
      success: true, 
      message: 'Profile claimed successfully',
      doctorId: doctorId,
      profileUrl: `/doctors/${doctorId}`
    })
  } catch (error) {
    console.error('Error claiming doctor profile:', error)
    return c.json({ success: false, error: 'Failed to claim profile' }, 500)
  }
})

// Initialize database on startup
initializeDatabase()

// Get specialty details
app.get('/make-server-f590d2ba/specialty-details', async (c) => {
  try {
    const specialtyDetails = await kv.get('specialty-details') || {}
    return c.json({ specialtyDetails })
  } catch (error) {
    console.error('Error fetching specialty details:', error)
    return c.json({ 
      error: 'Failed to fetch specialty details',
      specialtyDetails: {}
    }, 500)
  }
})

// Get city details
app.get('/make-server-f590d2ba/city-details', async (c) => {
  try {
    const cityDetails = await kv.get('city-details') || {}
    return c.json({ cityDetails })
  } catch (error) {
    console.error('Error fetching city details:', error)
    return c.json({ 
      error: 'Failed to fetch city details',
      cityDetails: {}
    }, 500)
  }
})

// Get states data
app.get('/make-server-f590d2ba/states', async (c) => {
  try {
    const statesData = await kv.get('states-data') || {}
    return c.json({ states: statesData })
  } catch (error) {
    console.error('Error fetching states:', error)
    return c.json({ 
      error: 'Failed to fetch states',
      states: {}
    }, 500)
  }
})

// Get AMA specialties
app.get('/make-server-f590d2ba/ama-specialties', async (c) => {
  try {
    const amaSpecialties = await kv.get('ama-specialties') || {}
    return c.json({ specialties: amaSpecialties })
  } catch (error) {
    console.error('Error fetching AMA specialties:', error)
    return c.json({ 
      error: 'Failed to fetch AMA specialties',
      specialties: {}
    }, 500)
  }
})

// Get city specialties mapping
app.get('/make-server-f590d2ba/city-specialties/:city', async (c) => {
  try {
    const city = c.req.param('city')
    const citySpecialtiesMapping = await kv.get('city-specialties-mapping') || {}
    const amaSpecialties = await kv.get('ama-specialties') || {}
    
    const citySpecialties = citySpecialtiesMapping[city] || []
    const specialtyDetails = {}
    
    citySpecialties.forEach(specialty => {
      if (amaSpecialties[specialty]) {
        specialtyDetails[specialty] = amaSpecialties[specialty]
      }
    })
    
    return c.json({ specialties: specialtyDetails })
  } catch (error) {
    console.error('Error fetching city specialties:', error)
    return c.json({ 
      error: 'Failed to fetch city specialties',
      specialties: {}
    }, 500)
  }
})

serve(app.fetch)