@echo off
rem Simple script to push current folder to a GitHub repo
echo This script will initialize git (if needed), commit and push to a remote repository.
set /p repo=Enter GitHub repo HTTPS URL (e.g. https://github.com/USER/REPO.git): 
if "%repo%"=="" (
  echo No repo URL provided. Exiting.
  pause
  goto :eof
)

git --version >nul 2>&1
if errorlevel 1 (
  echo git is not installed or not in PATH. Install git first.
  pause
  goto :eof
)

if not exist .git (
  echo Initializing git repository...
  git init
)

echo Adding files...
git add .

echo Committing...
git commit -m "Initial site and server" 2>nul

echo Ensuring main branch...
git branch -M main 2>nul

echo Setting remote to %repo%
git remote remove origin 2>nul
git remote add origin %repo%

echo Pushing to remote...
git push -u origin main

echo Done. If push failed, check credentials or use a Personal Access Token.
pause
