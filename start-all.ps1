# Start MANTO Full-Stack E-Commerce Store (Laravel API + Next.js Frontend)
Write-Host "Starting Laravel Backend on http://127.0.0.1:8000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'f:\ecom 2\backend'; php artisan serve --host=127.0.0.1 --port=8000"

Write-Host "Starting Next.js Frontend on http://localhost:3000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'f:\ecom 2\frontend'; npm run dev"
