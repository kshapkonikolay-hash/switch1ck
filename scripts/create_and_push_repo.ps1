<#
Создаёт GitHub репозиторий и пушит текущую папку.
Требования: PowerShell, git, (рекомендуется) GitHub CLI `gh`.
Если `gh` не установлен, скрипт предложит установить через winget (потребуется разрешение).

Запуск (из корня проекта):
  powershell -ExecutionPolicy Bypass -File .\scripts\create_and_push_repo.ps1

Скрипт не хранит паролей и не запрашивает токены — при необходимости вы выполните интерактивный вход через `gh auth login`.
#>

<#
Простой совместимый скрипт для создания репозитория и пуша.
Запуск из корня проекта:
  powershell -ExecutionPolicy Bypass -File .\scripts\create_and_push_repo.ps1
#>

$root = Get-Location
Write-Host "Working directory: $root"

function ExitError($m){ Write-Host $m -ForegroundColor Red; exit 1 }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  ExitError "git не найден. Установите git и запустите скрипт снова."
}

# Попробуем определить, есть ли gh
$hasGh = $false
if (Get-Command gh -ErrorAction SilentlyContinue) { $hasGh = $true }

if (-not $hasGh) {
  Write-Host "GitHub CLI (gh) не найден." -ForegroundColor Yellow
  $ans = Read-Host "Установить gh через winget сейчас? (y/n)"
  if ($ans -eq 'y') {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
      Write-Host "Устанавливаю gh через winget..."
      winget install --id GitHub.cli --silent
      if ($LASTEXITCODE -ne 0) { Write-Host "Не удалось установить gh через winget." -ForegroundColor Yellow }
      else { $hasGh = (Get-Command gh -ErrorAction SilentlyContinue) }
    } else {
      Write-Host "winget не доступен. Установите gh вручную: https://github.com/cli/cli#installation" -ForegroundColor Yellow
    }
  } else {
    Write-Host "Продолжаем без gh. После этого создайте репозиторий вручную и запушьте." -ForegroundColor Yellow
  }
}

if ($hasGh) {
  Write-Host "Проверяю авторизацию в gh..."
  $status = gh auth status 2>&1
  if ($status -match 'Logged in as') {
    Write-Host "gh: аутентифицирован." -ForegroundColor Green
  } else {
    Write-Host "Выполните вход в GitHub в браузере..." -ForegroundColor Yellow
    gh auth login --web
  }
}

if (-not (Test-Path .git)) {
  Write-Host "Инициализирую git репозиторий..."
  git init
}

git add .
try { git commit -m "Initial site and server" } catch { Write-Host "Коммит пропущен (возможно, нет изменений)." -ForegroundColor Yellow }

if ($hasGh) {
  $name = Read-Host "Имя репозитория на GitHub (по умолчанию: burmaldavizuals-site)"
  if ([string]::IsNullOrWhiteSpace($name)) { $name = 'burmaldavizuals-site' }
  Write-Host "Создаю репозиторий и пушу..." -ForegroundColor Cyan
  gh repo create $name --public --source=. --remote=origin --push --confirm
  if ($LASTEXITCODE -eq 0) {
    $user = gh api user --jq .login
    Write-Host "Готово: https://github.com/$user/$name" -ForegroundColor Green
  } else {
    Write-Host "Ошибка при создании репозитория через gh. Выполните вручную:" -ForegroundColor Red
    Write-Host "git remote add origin https://github.com/<your-username>/$name.git"
    Write-Host "git push -u origin main"
  }
} else {
  Write-Host "gh не установлен — создайте репозиторий вручную и выполните:" -ForegroundColor Yellow
  Write-Host "git remote add origin https://github.com/<your-username>/<repo>.git"
  Write-Host "git push -u origin main"
}

Write-Host "Скрипт завершён." -ForegroundColor Green
