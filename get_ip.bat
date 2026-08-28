@echo off
echo Getting your IP address...
echo.
ipconfig | findstr "IPv4"
echo.
echo Use this IP address to access from other devices
echo Example: http://YOUR_IP:5173
pause
