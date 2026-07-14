@echo off
echo 🔍 Vérification du port 5001...

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5001 ^| findstr LISTENING') do (
    echo 🛑 Processus trouvé sur le port 5001 (PID: %%a)
    echo 🛑 Arrêt du processus...
    taskkill /PID %%a /F
    echo ✅ Processus arrêté
)

echo 🚀 Démarrage du backend...
 npm start 