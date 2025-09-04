# Dockerfile per il backend Node.js
FROM node:18-alpine

# Imposta la directory di lavoro
WORKDIR /app

# Copia i file package.json e package-lock.json
COPY package*.json ./

# Installa le dipendenze
RUN npm ci --only=production

# Copia il codice sorgente
COPY . .

# Crea un utente non-root per sicurezza
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Cambia ownership dei file
RUN chown -R nodejs:nodejs /app
USER nodejs

# Espone la porta 5000
EXPOSE 5000

# Comando per avviare l'applicazione
CMD ["npm", "start"]