#!/usr/bin/env pwsh
Set-Location -Path "$PSScriptRoot"
Write-Host "Building Minecraft resource pack..."
if (Test-Path -Path "assets\visuals-minecraft.zip") { Remove-Item "assets\visuals-minecraft.zip" -Force }
if (!(Test-Path -Path "assets")) { New-Item -ItemType Directory -Path "assets" | Out-Null }

# Try to generate images with Node if available
if (Get-Command npm -ErrorAction SilentlyContinue) {
	Write-Host "Running image generation (npm run gen-images)..."
	npm run gen-images
} else {
	Write-Host "npm not found — skipping image generation. Install Node.js and run 'npm run gen-images' to generate images."
}

Compress-Archive -Path "minecraft-pack\*" -DestinationPath "assets\visuals-minecraft.zip" -Force
Write-Host "Created assets\visuals-minecraft.zip"

# Also create a versioned filename for Java 1.21.11
$verZip = "assets\visuals-minecraft-1.21.11.zip"
if (Test-Path -Path $verZip) { Remove-Item $verZip -Force }
Copy-Item "assets\visuals-minecraft.zip" $verZip
Write-Host "Created $verZip"
