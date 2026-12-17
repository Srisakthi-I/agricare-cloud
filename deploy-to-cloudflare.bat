@echo off
title AgriCare Cloud - Cloudflare Deployment
echo =========================================================
echo    AgriCare Cloud - Public Cloudflare Deployment
echo =========================================================
echo.
echo Step 1: Logging in to your free Cloudflare account...
echo A browser window will open. Click 'Allow' to authenticate.
echo.
call npx wrangler login
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Login failed or was cancelled. Please try again.
    pause
    exit /b %errorlevel%
)

echo.
echo Step 2: Creating Cloudflare D1 Database (agricare-db)...
cd /d "%~dp0backend"
call npx wrangler d1 create agricare-db
if %errorlevel% neq 0 exit /b %errorlevel%

echo.
echo [ACTION REQUIRED] Replace the sample database_id in backend\wrangler.toml with the ID from the output above.
pause

echo.
echo Configure the production JWT secret...
call npx wrangler secret put JWT_SECRET
if %errorlevel% neq 0 exit /b %errorlevel%

echo.
echo Applying database schema to remote D1...
call npx wrangler d1 execute agricare-db --remote --file=./migrations/0001_initial_schema.sql -y
if %errorlevel% neq 0 exit /b %errorlevel%

echo.
echo Step 3: Creating Cloudflare R2 Bucket (agricare-crop-images)...
call npx wrangler r2 bucket create agricare-crop-images

echo.
echo Step 4: Deploying Backend Worker API...
call npx wrangler deploy

echo.
echo Step 5: Building and Deploying Frontend to Cloudflare Pages...
cd /d "%~dp0frontend"
echo Configure frontend\.env.production using frontend\.env.example and set the deployed Worker API URL.
pause
call npm run build
call npx wrangler pages deploy dist --project-name=agricare-cloud

echo.
echo =========================================================
echo   Deployment Complete!
echo   Your platform is now live on Cloudflare Pages and Workers.
echo =========================================================
pause

