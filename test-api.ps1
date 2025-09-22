# Script PowerShell para testar a API de Empacotamento

Write-Host "🚀 Testando API de Empacotamento..." -ForegroundColor Green

# Aguarda a aplicação inicializar
Start-Sleep -Seconds 3

# Testa o endpoint de health check
Write-Host "`n📡 Testando health check..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 10
    Write-Host "✅ Health check OK - Status: $($healthResponse.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "❌ Health check falhou: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Testa o endpoint de empacotamento
Write-Host "`n📦 Testando endpoint de empacotamento..." -ForegroundColor Yellow
try {
    $body = Get-Content "examples/entrada.json" -Raw
    $response = Invoke-WebRequest -Uri "http://localhost:3000/packing" -Method POST -Body $body -ContentType "application/json" -TimeoutSec 10
    
    Write-Host "✅ Empacotamento OK - Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "`n📋 Resposta da API:" -ForegroundColor Cyan
    $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10 | Write-Host -ForegroundColor White
    
} catch {
    Write-Host "❌ Teste de empacotamento falhou: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n🎉 Todos os testes passaram com sucesso!" -ForegroundColor Green
Write-Host "📚 Acesse a documentação Swagger em: http://localhost:3000/api" -ForegroundColor Cyan
