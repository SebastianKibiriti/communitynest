# Design Document

## Overview

CommunityNest is designed as a modern, scalable web application that prioritizes community-centric real estate discovery. The platform uses a microservices architecture to handle complex data aggregation for Community Scores while maintaining responsive user experiences across devices. The system integrates multiple external data sources to provide comprehensive neighborhood insights through an intuitive, accessible interface.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Application - React]
        MOB[Mobile Web - PWA]
    end
    
    subgraph "API Gateway"
        GW[Express.js Gateway]
    end
    
    subgraph "Core Services"
        AUTH[Authentication Service]
        USER[User Management Service]
        PROP[Property Service]
        COMM[Community Score Service]
        SEARCH[Search Service]
        NOTIF[Notification Service]
    end
    
    subgraph "Data Layer"
        PG[(PostgreSQL - Structured Data)]
        MONGO[(MongoDB - Reviews/Content)]
        REDIS[(Redis - Cache)]
    end
    
    subgraph "External APIs"
        CRIME[Crime Data APIs]
        SCHOOL[School Rating APIs]
        PLACES[Google Places API]
        ENV[Environmental APIs]
        MLS[MLS/Property APIs]
    end
    
    WEB --> GW
    MOB --> GW
    GW --> AUTH
    GW --> USER
    GW --> PROP
    GW --> COMM
    GW --> SEARCH
    GW --> NOTIF
    
    AUTH --> PG
    USER --> PG
    PROP --> PG
    COMM --> PG
    SEARCH --> PG
    SEARCH --> REDIS
    NOTIF --> PG
    
    USER --> MONGO
    PROP --> MONGO
    
    COMM --> CRIME
    COMM --> SCHOOL
    COMM --> PLACES
    COMM --> ENV
    PROP --> MLS
```

### Technology Stack

**Frontend:**
- React.js with TypeScript for type safety
- Tailwind CSS for consistent, responsive styling
- Redux Toolkit for state management
- React Query for server state management
- Mapbox GL JS for interactive maps
- Chart.js for data visualizations

**Backend:**
- Node.js with Express.js for API gateway
- TypeScript for type safety across services
- JWT for authentication
- Microservices architecture for scalability

**Databases:**
- PostgreSQL for structured data (users, properties, scores)
- MongoDB for unstructured content (reviews, user-generated content)
- Redis for caching and session management

**External Integrations:**
- Crime data APIs for safety metrics
- School rating APIs for education data
- Google Places API for amenities
- Environmental APIs for cleanliness data
- MLS APIs for property listings

## Components and Interfaces

### Core Components

#### 1. Authentication System
```typescript
interface AuthService {
  register(userData: UserRegistration): Promise<AuthResult>
  login(credentials: LoginCredentials): Promise<AuthResult>
  socialAuth(provider: 'google' | 'apple', token: string): Promise<AuthResult>
  refreshToken(token: string): Promise<AuthResult>
  logout(userId: string): Promise<void>
}

interface UserRegistration {
  email: string
  password: string
  role: 'buyer' | 'seller'
  preferences?: UserPreferences
}
```

#### 2. Community Score Engine
```typescript
interface CommunityScoreService {
  calculateScore(location: Location): Promise<CommunityScore>
  getScoreBreakdown(location: Location): Promise<ScoreBreakdown>
  updateScores(locations: Location[]): Promise<void>
}

interface CommunityScore {
  overall: number // 0-100
  crimeLevel: 'red' | 'orange' | 'green'
  cleanlinessLevel: 'red' | 'orange' | 'green'
  demographics: string // "mostly {religious type}"
  amenities: AmenityCount
  otherFactors: string[]
}

interface AmenityCount {
  shops: number
  schools: number
  playgrounds: number
  driveTimeMinutes: number
}
```

#### 3. Property Management
```typescript
interface PropertyService {
  searchProperties(criteria: SearchCriteria): Promise<PropertyResult[]>
  getPropertyDetails(propertyId: string): Promise<PropertyDetails>
  createListing(listing: PropertyListing): Promise<string>
  updateListing(propertyId: string, updates: Partial<PropertyListing>): Promise<void>
  compareProperties(propertyIds: string[]): Promise<PropertyComparison>
}

interface SearchCriteria {
  location?: string
  priceRange?: [number, number]
  propertyType?: string[]
  communityScoreMin?: number
  crimeLevel?: 'red' | 'orange' | 'green'
  cleanlinessLevel?: 'red' | 'orange' | 'green'
  amenityRequirements?: AmenityRequirements
}
```

#### 4. User Management
```typescript
interface UserService {
  getUserProfile(userId: string): Promise<UserProfile>
  updatePreferences(userId: string, preferences: UserPreferences): Promise<void>
  saveSearch(userId: string, search: SavedSearch): Promise<string>
  getFavorites(userId: string): Promise<PropertyResult[]>
  getRecommendations(userId: string): Promise<PropertyResult[]>
}

interface UserPreferences {
  priorityCrimeLevel: 'red' | 'orange' | 'green'
  priorityCleanlinessLevel: 'red' | 'orange' | 'green'
  maxDriveTime: number
  requiredAmenities: string[]
  notificationSettings: NotificationSettings
}
```

### Frontend Component Architecture

```mermaid
graph TD
    APP[App Component]
    
    subgraph "Layout Components"
        HEADER[Header]
        NAV[Navigation]
        FOOTER[Footer]
    end
    
    subgraph "Page Components"
        HOME[HomePage]
        SEARCH[SearchPage]
        PROPERTY[PropertyDetailPage]
        PROFILE[ProfilePage]
        DASHBOARD[SellerDashboard]
    end
    
    subgraph "Feature Components"
        SEARCHBAR[SearchBar]
        FILTERS[FilterPanel]
        MAP[MapView]
        CARDS[PropertyCards]
        SCORE[CommunityScoreDisplay]
        COMPARE[ComparisonTool]
    end
    
    subgraph "Shared Components"
        BUTTON[Button]
        INPUT[Input]
        MODAL[Modal]
        CHART[Chart]
        LOADER[LoadingSpinner]
    end
    
    APP --> HEADER
    APP --> NAV
    APP --> HOME
    APP --> SEARCH
    APP --> PROPERTY
    APP --> PROFILE
    APP --> DASHBOARD
    APP --> FOOTER
    
    SEARCH --> SEARCHBAR
    SEARCH --> FILTERS
    SEARCH --> MAP
    SEARCH --> CARDS
    
    PROPERTY --> SCORE
    PROPERTY --> COMPARE
    
    CARDS --> BUTTON
    FILTERS --> INPUT
    SCORE --> CHART
```

## Data Models

### Core Data Models

#### User Model
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    role VARCHAR(20) NOT NULL CHECK (role IN ('buyer', 'seller')),
    preferences JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Property Model
```sql
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mls_id VARCHAR(100),
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    zip_code VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    price DECIMAL(12, 2),
    bedrooms INTEGER,
    bathrooms DECIMAL(3, 1),
    square_feet INTEGER,
    property_type VARCHAR(50),
    listing_date DATE,
    seller_id UUID REFERENCES users(id),
    community_score_id UUID REFERENCES community_scores(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Community Score Model
```sql
CREATE TABLE community_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location_hash VARCHAR(100) UNIQUE NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
    crime_level VARCHAR(10) CHECK (crime_level IN ('red', 'orange', 'green')),
    cleanliness_level VARCHAR(10) CHECK (cleanliness_level IN ('red', 'orange', 'green')),
    demographics TEXT,
    amenities JSONB,
    other_factors TEXT[],
    last_updated TIMESTAMP DEFAULT NOW(),
    data_sources JSONB
);
```

#### Reviews Model (MongoDB)
```javascript
{
  _id: ObjectId,
  propertyId: String,
  userId: String,
  rating: Number, // 1-5
  title: String,
  content: String,
  verified: Boolean,
  helpful_votes: Number,
  created_at: Date,
  updated_at: Date,
  moderation_status: String // 'pending', 'approved', 'rejected'
}
```

## Error Handling

### Error Classification
1. **Client Errors (4xx)**: Invalid requests, authentication failures
2. **Server Errors (5xx)**: Database failures, external API failures
3. **Business Logic Errors**: Invalid community score calculations, data inconsistencies

### Error Response Format
```typescript
interface ErrorResponse {
  error: {
    code: string
    message: string
    details?: any
    timestamp: string
    requestId: string
  }
}
```

### Error Handling Strategy
- **Graceful Degradation**: Show partial data when some services fail
- **Retry Logic**: Automatic retries for transient failures
- **Circuit Breaker**: Prevent cascade failures from external APIs
- **User-Friendly Messages**: Convert technical errors to helpful guidance
- **Logging**: Comprehensive error logging for debugging

### Specific Error Scenarios
1. **Community Score Unavailable**: Display "Score calculating..." with available data
2. **Map Service Down**: Fall back to list view with address information
3. **External API Failures**: Use cached data with "last updated" timestamps
4. **Search Timeout**: Show partial results with option to refine search

## Testing Strategy

### Testing Pyramid

#### Unit Tests (70%)
- **Frontend**: Component testing with React Testing Library
- **Backend**: Service layer testing with Jest
- **Database**: Repository pattern testing with test database
- **Utilities**: Pure function testing for score calculations

#### Integration Tests (20%)
- **API Integration**: End-to-end API testing with Supertest
- **Database Integration**: Testing data flow between services
- **External API Integration**: Mock external services for consistent testing

#### End-to-End Tests (10%)
- **User Journeys**: Critical path testing with Cypress
- **Cross-browser Testing**: Ensure compatibility across browsers
- **Mobile Responsiveness**: Testing on various device sizes

### Test Data Strategy
- **Synthetic Data**: Generated test properties and scores
- **Anonymized Real Data**: Sanitized real estate data for realistic testing
- **Mock External APIs**: Consistent responses for external service testing

### Performance Testing
- **Load Testing**: Simulate concurrent users searching properties
- **Database Performance**: Query optimization testing
- **External API Rate Limits**: Testing within API quotas

### Security Testing
- **Authentication Testing**: JWT token validation and expiration
- **Input Validation**: SQL injection and XSS prevention
- **Rate Limiting**: API abuse prevention testing
- **Data Privacy**: Ensure PII protection in logs and responses