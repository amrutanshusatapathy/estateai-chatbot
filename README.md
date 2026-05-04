# EstateAI Backend API

**Real Estate Chatbot Backend** - Powered by IBM Watson X Assistant

A comprehensive Node.js/Express backend API that powers the EstateAI real estate chatbot application. Provides complete property management, EMI calculations, RERA verification, neighborhood data, and visit scheduling capabilities.

## Features

✅ **Property Management**
- Search and filter properties by city, budget, bedrooms, type
- Natural language property search powered by AI
- Featured property listings with ratings
- Property details with amenities and agent info

✅ **EMI Calculator**
- Calculate monthly EMI for loans
- Compare interest rates across banks (SBI, HDFC, ICICI)
- Down payment calculations
- Affordability analysis based on income

✅ **Neighborhood Intelligence**
- Schools, hospitals, shopping, transport info
- Neighborhood scoring and ratings
- Amenity search by category
- Location comparisons

✅ **RERA Verification**
- Property registration verification
- Developer compliance checks
- Regulatory validation reports
- Red flag detection

✅ **Visit Scheduling**
- Book property site visits
- Time slot availability management
- Visit confirmation and cancellation
- Bulk scheduling

✅ **User Management**
- User registration and authentication
- Profile management
- Saved properties wishlist
- Search preferences

✅ **Watson Integration**
- Webhook endpoints for Watson Assistant
- Natural language processing for intents
- Multi-action support
- Context management

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Security**: Helmet, CORS, Body Parser
- **Logging**: Morgan
- **Environment**: dotenv
- **IDs**: UUID

## Installation

### Prerequisites
- Node.js v14+ 
- npm v6+

### Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file** from template:
```bash
cp .env.example .env
```

3. **Configure environment variables:**
Edit `.env` with your settings:
```env
PORT=3001
NODE_ENV=development

# Watson Configuration
WATSON_INTEGRATION_ID=your_integration_id
WATSON_SERVICE_INSTANCE_ID=your_service_instance_id
WATSON_REGION=us-south

# Bank Interest Rates
BANK_RATE_SBI=7.3
BANK_RATE_HDFC=7.2
BANK_RATE_ICICI=7.5
```

4. **Start the server:**
```bash
npm start
```

Server will run on `http://localhost:3001`

## API Documentation

### Base URL
```
http://localhost:3001/api
```

### Health Check
```http
GET /health
```

Returns server status and uptime.

---

## Property Endpoints

### Search Properties
```http
GET /api/properties?city=Chandigarh&bedrooms=3&minPrice=5000000&maxPrice=10000000
```

**Query Parameters:**
- `city` - Filter by city
- `bedrooms` - Minimum bedrooms
- `minPrice` - Minimum price range
- `maxPrice` - Maximum price range
- `type` - Property type (apartment, villa, flat)
- `listingType` - buy, rent, invest
- `limit` - Results per page (default: 20)
- `page` - Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "prop_001",
      "title": "Luxury 3 BHK Apartment",
      "price": 7800000,
      "location": "Sector 22, Chandigarh",
      "bedrooms": 3,
      "bathrooms": 2,
      "area": 1450
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "pages": 1
  }
}
```

### Natural Language Search
```http
GET /api/properties/search?query=3 BHK under 80 lakhs in Chandigarh
```

Parses natural language queries to extract search parameters.

### Get Property Details
```http
GET /api/properties/:propertyId
```

### Create Property (Admin)
```http
POST /api/properties
Content-Type: application/json

{
  "title": "New Property",
  "type": "apartment",
  "bedrooms": 3,
  "bathrooms": 2,
  "area": 1450,
  "price": 7800000,
  "location": "Sector 22",
  "city": "Chandigarh",
  "description": "Beautiful apartment",
  "amenities": ["Pool", "Gym", "Parking"],
  "listingType": "buy",
  "reraNumber": "RERA/CH/P-123/456"
}
```

---

## EMI Calculator Endpoints

### Calculate EMI
```http
POST /api/emi/calculate
Content-Type: application/json

{
  "principal": 5000000,
  "annualRate": 7.3,
  "tenureYears": 20
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "emi": 38567,
    "monthlyEMI": "₹38,567",
    "totalPayment": 9257088,
    "totalInterest": 4257088,
    "months": 240
  }
}
```

### Compare Banks
```http
POST /api/emi/compare-banks
Content-Type: application/json

{
  "principal": 5000000,
  "tenureYears": 20
}
```

Returns EMI comparison across all banks with rates.

### Calculate Down Payment
```http
POST /api/emi/down-payment
Content-Type: application/json

{
  "propertyPrice": 10000000,
  "downPaymentPercent": 20
}
```

### Affordability Analysis
```http
POST /api/emi/affordability
Content-Type: application/json

{
  "monthlyIncome": 100000,
  "annualRate": 7.5,
  "tenureYears": 20
}
```

### Get Current Rates
```http
GET /api/emi/rates
```

---

## Neighborhood Endpoints

### Get Neighborhood Info
```http
GET /api/neighborhood/Sector%2022,%20Chandigarh
```

Returns complete neighborhood information.

### Get Amenities by Category
```http
GET /api/neighborhood/Sector%2022,%20Chandigarh/amenities/schools
```

**Categories available:**
- schools
- hospitals
- shopping
- transport
- parks
- restaurants

### Neighborhood Score
```http
GET /api/neighborhood/Sector%2022,%20Chandigarh/score
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overallScore": 4.6,
    "categoryScores": {
      "education": 5,
      "healthcare": 5,
      "shopping": 4,
      "transport": 4,
      "recreation": 4,
      "dining": 5
    },
    "recommendation": "Excellent neighborhood - highly recommended"
  }
}
```

### Compare Neighborhoods
```http
POST /api/neighborhood/compare
Content-Type: application/json

{
  "location1": "Sector 22, Chandigarh",
  "location2": "Model Town, Ludhiana"
}
```

---

## RERA Verification Endpoints

### Verify RERA Registration
```http
GET /api/rera/verify/RERA/CH/P-123/456
```

**Response:**
```json
{
  "success": true,
  "data": {
    "found": true,
    "projectName": "Luxury Apartments",
    "status": "Active",
    "isValid": true,
    "daysToExpiry": 400,
    "riskLevel": "LOW"
  }
}
```

### Check Developer Compliance
```http
GET /api/rera/developer/Premium%20Homes%20Ltd
```

### Complete Validation
```http
POST /api/rera/validate
Content-Type: application/json

{
  "reraNumber": "RERA/CH/P-123/456",
  "developerName": "Premium Homes Ltd",
  "propertyTitle": "3 BHK Apartment"
}
```

### Generate Compliance Report
```http
GET /api/rera/compliance-report/RERA/CH/P-123/456
```

### Check Red Flags
```http
POST /api/rera/red-flags
Content-Type: application/json

{
  "reraNumber": "RERA/CH/P-123/456",
  "developerName": "Premium Homes Ltd",
  "propertyPrice": 7800000,
  "marketPrice": 7500000
}
```

---

## Visit Scheduling Endpoints

### Schedule Visit
```http
POST /api/visits/schedule
Content-Type: application/json

{
  "propertyId": "prop_001",
  "visitorName": "John Doe",
  "visitorEmail": "john@example.com",
  "visitorPhone": "+91-9876543210",
  "preferredDate": "2024-06-15",
  "preferredTime": "14:00",
  "numberOfPeople": 2,
  "specialRequests": "Need wheelchair access"
}
```

### Get All Visits
```http
GET /api/visits?status=scheduled&date=2024-06-15
```

### Get Specific Visit
```http
GET /api/visits/:visitId
```

### Confirm Visit
```http
PUT /api/visits/:visitId/confirm
```

### Cancel Visit
```http
PUT /api/visits/:visitId/cancel
Content-Type: application/json

{
  "cancelReason": "Schedule conflict"
}
```

### Check Availability
```http
GET /api/visits/availability/:propertyId?date=2024-06-15
```

Returns available time slots for property visits.

---

## User Management Endpoints

### Register User
```http
POST /api/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91-9876543210",
  "password": "securePassword123",
  "city": "Chandigarh"
}
```

### Login
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

### Get Profile
```http
GET /api/users/:userId
```

### Update Profile
```http
PUT /api/users/:userId
Content-Type: application/json

{
  "name": "John Smith",
  "phone": "+91-9876543211"
}
```

### Save Preferences
```http
POST /api/users/:userId/preferences
Content-Type: application/json

{
  "budget": "50-80 lakh",
  "propertyType": "apartment",
  "bhk": 3,
  "city": "Chandigarh",
  "amenities": ["Pool", "Gym"]
}
```

### Save Property
```http
POST /api/users/:userId/saved-properties
Content-Type: application/json

{
  "propertyId": "prop_001"
}
```

### Get Saved Properties
```http
GET /api/users/:userId/saved-properties
```

### Remove Saved Property
```http
DELETE /api/users/:userId/saved-properties/:propertyId
```

---

## Watson Assistant Webhook Endpoints

### Receive Watson Request
```http
POST /api/webhook/watson
Content-Type: application/json

{
  "input": {
    "text": "Find me a 3 BHK apartment in Chandigarh under 80 lakhs"
  },
  "context": {}
}
```

### Execute Watson Actions
```http
POST /api/webhook/watson/actions
Content-Type: application/json

{
  "action": "search_properties",
  "params": {
    "city": "Chandigarh",
    "bedrooms": 3,
    "maxPrice": 8000000
  }
}
```

### Test Webhook
```http
POST /api/webhook/test
```

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Descriptive error message"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error

---

## Configuration

### Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Watson Configuration
WATSON_INTEGRATION_ID=
WATSON_SERVICE_INSTANCE_ID=
WATSON_API_KEY=
WATSON_REGION=us-south

# Bank Rates
BANK_RATE_SBI=7.3
BANK_RATE_HDFC=7.2
BANK_RATE_ICICI=7.5

# Defaults
DEFAULT_LOAN_TENURE_YEARS=20
DEFAULT_DOWN_PAYMENT_PERCENT=20

# Mock Data
USE_MOCK_DATA=true
```

---

## Project Structure

```
estateai-backend/
├── config/
│   └── database.js          # Database configuration & models
├── routes/
│   ├── properties.js        # Property endpoints
│   ├── emi.js              # EMI calculator endpoints
│   ├── neighborhood.js      # Neighborhood info endpoints
│   ├── rera.js             # RERA verification endpoints
│   ├── visits.js           # Visit scheduling endpoints
│   ├── webhook.js          # Watson webhook endpoints
│   └── users.js            # User management endpoints
├── utils/
│   ├── emiCalculator.js    # EMI calculation utilities
│   ├── reraVerification.js # RERA verification logic
│   └── neighborhoodInfo.js # Neighborhood data utilities
├── server.js               # Main server file
├── package.json           # Dependencies
└── .env                   # Configuration
```

---

## Development

### Start Development Server
```bash
npm run dev
```

Uses nodemon for auto-reload on file changes.

### Run Tests
```bash
npm test
```

---

## Deployment

### Production Setup

1. **Update environment:**
```bash
NODE_ENV=production
```

2. **Set secure secrets:**
```env
SESSION_SECRET=very-secure-random-string
JWT_SECRET=another-secure-random-string
```

3. **Use production database:**
```env
DATABASE_URL=your-production-db-url
```

4. **Start server:**
```bash
npm start
```

### Deployment Platforms
- Heroku
- AWS Lambda
- Google Cloud
- DigitalOcean
- Azure App Service

---

## Integration with Frontend

The frontend sends requests to this backend API. Example:

```javascript
// From frontend
fetch('http://localhost:3001/api/properties/search', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
})
.then(res => res.json())
.then(data => console.log(data.data));
```

---

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3001
kill -9 <PID>
```

### Module Not Found
```bash
npm install
```

### Watson Integration Issues
- Verify credentials in `.env`
- Check Watson region setting
- Test webhook with `/webhook/test` endpoint

---

## Performance Tips

- Use pagination for property searches
- Cache neighborhood data
- Implement rate limiting for production
- Use database indexes on frequently queried fields
- Add request logging and monitoring

---

## Security Best Practices

- ✅ Never commit `.env` files
- ✅ Use HTTPS in production
- ✅ Validate all inputs
- ✅ Implement authentication
- ✅ Add rate limiting
- ✅ Use secure password hashing (bcrypt)
- ✅ Enable CORS carefully
- ✅ Add request size limits

---

## Support & Documentation

- IBM Watson Assistant: https://www.ibm.com/cloud/watson-assistant
- Express.js: https://expressjs.com
- Node.js: https://nodejs.org

---

## License

MIT

---

## Contact

For support or questions:
- Email: support@estateai.com
- Website: https://estateai.com

---

**Built with ❤️ for the Real Estate Industry**
