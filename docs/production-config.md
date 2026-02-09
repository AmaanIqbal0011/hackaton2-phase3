# Production Environment Configuration

This document outlines the configuration required for deploying the AI-Powered Todo Chatbot application to a production environment.

## Backend Production Configuration

### Environment Variables

Production environment variables for the backend (`backend/.env.production`):

```env
# Database - Use production database
DATABASE_URL=postgresql://prod_username:prod_password@prod_hostname:port/prod_database_name

# Security - Use strong, unique secret key
SECRET_KEY=your-super-long-and-random-secret-key-for-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI Service Configuration - Production API keys
GEMINI_API_KEY=your_production_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash-exp

# Better Auth - Production secret
BETTER_AUTH_SECRET=your_production_better_auth_secret

# Logging
LOG_LEVEL=INFO

# Performance
WORKERS=4
TIMEOUT=30
```

### Deployment Steps

1. **Prepare the environment**:
   - Set up a production database (PostgreSQL recommended)
   - Configure SSL certificates
   - Set up domain and DNS records

2. **Deploy the backend**:
   - Upload the code to your production server
   - Install dependencies: `uv pip install -r requirements.txt`
   - Set environment variables as shown above
   - Run database migrations if needed
   - Start the application with a WSGI server (e.g., Gunicorn)

3. **Configure the reverse proxy**:
   - Set up Nginx or Apache to proxy requests to the backend
   - Configure SSL termination
   - Set up caching for static assets

## Frontend Production Configuration

### Environment Variables

Production environment variables for the frontend (`.env.production`):

```env
# Production API URL
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Analytics (optional)
NEXT_PUBLIC_GA_ID=GA_MEASUREMENT_ID

# Other production settings
NODE_ENV=production
```

### Deployment Steps

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Deploy the build**:
   - Upload the `out` directory to your static hosting provider
   - Or serve through your reverse proxy if using SSR

3. **Configure CDN (optional)**:
   - Set up a CDN to cache static assets
   - Configure cache headers appropriately

## Security Considerations

### API Security
- Use HTTPS for all communications
- Implement rate limiting to prevent abuse
- Validate and sanitize all inputs
- Regularly rotate API keys

### Data Protection
- Encrypt sensitive data in transit and at rest
- Implement proper access controls
- Regular security audits
- Backup procedures

### Monitoring
- Set up logging for security events
- Monitor for unusual activity
- Implement alerts for security incidents

## Performance Optimization

### Caching Strategies
- Cache API responses where appropriate
- Implement browser caching for static assets
- Use CDN for global distribution

### Database Optimization
- Index frequently queried columns
- Optimize database queries
- Implement connection pooling

### AI Service Optimization
- Cache frequent AI responses
- Implement request batching where possible
- Monitor API usage and costs