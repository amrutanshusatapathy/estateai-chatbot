#!/bin/bash

# EstateAI Quick Deployment Script
# Supports: Local, Docker, Heroku, Railway

echo "🚀 EstateAI Deployment Wizard"
echo "================================"
echo ""
echo "Select deployment option:"
echo "1) Local Development"
echo "2) Docker (Local)"
echo "3) Heroku"
echo "4) Railway"
echo "5) Render"
echo ""
read -p "Enter choice (1-5): " choice

case $choice in
    1)
        echo "📍 Starting Local Development..."
        npm install
        npm start
        echo "✅ Backend running at http://localhost:8000"
        echo "📄 Open public/index.html in browser"
        ;;
    2)
        echo "🐳 Starting Docker Deployment..."
        echo "Make sure you have Docker installed!"
        read -p "Enter WATSON_INTEGRATION_ID: " WATSON_ID
        read -p "Enter WATSON_SERVICE_INSTANCE_ID: " WATSON_INSTANCE
        
        export WATSON_INTEGRATION_ID=$WATSON_ID
        export WATSON_SERVICE_INSTANCE_ID=$WATSON_INSTANCE
        
        docker-compose up -d
        echo "✅ Backend running at http://localhost:8000"
        echo "✅ Frontend at http://localhost:80"
        echo "Run 'docker-compose logs -f' to see logs"
        ;;
    3)
        echo "🚀 Deploying to Heroku..."
        heroku login
        heroku create estateai-$(date +%s)
        heroku config:set NODE_ENV=production
        git push heroku main
        heroku open
        ;;
    4)
        echo "🚀 Deploying to Railway..."
        echo "1. Go to railway.app"
        echo "2. Connect your GitHub repository"
        echo "3. Set environment variables"
        echo "4. Deploy!"
        ;;
    5)
        echo "🚀 Deploying to Render..."
        echo "1. Go to render.com"
        echo "2. Create new service"
        echo "3. Configure build & start commands"
        echo "4. Add environment variables"
        ;;
    *)
        echo "❌ Invalid choice"
        ;;
esac
