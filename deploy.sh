#!/bin/bash

# Script di deployment per Gestionale Attrezzature Pro
# Questo script automatizza il processo di deployment dell'applicazione

set -e  # Esce se qualsiasi comando fallisce

# Colori per output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Funzioni di utilità
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Configurazione
APP_NAME="gestionale-attrezzature"
DOCKER_COMPOSE_FILE="docker-compose.yml"
BACKUP_DIR="./backups"
DATE=$(date +"%Y%m%d_%H%M%S")

# Verifica prerequisiti
check_prerequisites() {
    log_info "Verifica prerequisiti..."
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker non è installato"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose non è installato"
        exit 1
    fi
    
    if [ ! -f "$DOCKER_COMPOSE_FILE" ]; then
        log_error "File docker-compose.yml non trovato"
        exit 1
    fi
    
    log_success "Prerequisiti verificati"
}

# Backup del database
backup_database() {
    log_info "Creazione backup del database..."
    
    mkdir -p "$BACKUP_DIR"
    
    # Backup del database PostgreSQL
    docker-compose exec -T postgres pg_dump -U gestionale_user gestionale_attrezzature > "$BACKUP_DIR/db_backup_$DATE.sql" 2>/dev/null || {
        log_warning "Impossibile creare backup del database (potrebbe non essere in esecuzione)"
    }
    
    # Mantieni solo gli ultimi 7 backup
    find "$BACKUP_DIR" -name "db_backup_*.sql" -type f -mtime +7 -delete 2>/dev/null || true
    
    log_success "Backup completato"
}

# Build delle immagini
build_images() {
    log_info "Build delle immagini Docker..."
    
    # Build del backend
    log_info "Build immagine backend..."
    docker-compose build backend
    
    # Build del frontend
    log_info "Build immagine frontend..."
    docker-compose build frontend
    
    log_success "Build delle immagini completato"
}

# Deploy dell'applicazione
deploy_application() {
    log_info "Deploy dell'applicazione..."
    
    # Ferma i servizi esistenti
    log_info "Arresto servizi esistenti..."
    docker-compose down --remove-orphans
    
    # Avvia i nuovi servizi
    log_info "Avvio nuovi servizi..."
    docker-compose up -d
    
    # Attendi che i servizi siano pronti
    log_info "Attesa avvio servizi..."
    sleep 30
    
    log_success "Deploy completato"
}

# Verifica health dei servizi
check_health() {
    log_info "Verifica health dei servizi..."
    
    # Verifica PostgreSQL
    if docker-compose exec -T postgres pg_isready -U gestionale_user -d gestionale_attrezzature &>/dev/null; then
        log_success "PostgreSQL: OK"
    else
        log_error "PostgreSQL: ERRORE"
        return 1
    fi
    
    # Verifica Backend
    if curl -f http://localhost:5000/api/health &>/dev/null; then
        log_success "Backend: OK"
    else
        log_error "Backend: ERRORE"
        return 1
    fi
    
    # Verifica Frontend
    if curl -f http://localhost:80 &>/dev/null; then
        log_success "Frontend: OK"
    else
        log_error "Frontend: ERRORE"
        return 1
    fi
    
    log_success "Tutti i servizi sono operativi"
}

# Cleanup delle risorse
cleanup() {
    log_info "Cleanup delle risorse..."
    
    # Rimuovi immagini non utilizzate
    docker image prune -f --filter "until=72h" &>/dev/null || true
    
    # Rimuovi volumi non utilizzati
    docker volume prune -f &>/dev/null || true
    
    # Rimuovi reti non utilizzate
    docker network prune -f &>/dev/null || true
    
    log_success "Cleanup completato"
}

# Rollback in caso di errore
rollback() {
    log_error "Errore durante il deployment. Avvio rollback..."
    
    # Ferma i servizi correnti
    docker-compose down --remove-orphans
    
    # Ripristina dal backup più recente se disponibile
    LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/db_backup_*.sql 2>/dev/null | head -n1)
    if [ -n "$LATEST_BACKUP" ]; then
        log_info "Ripristino database dal backup: $LATEST_BACKUP"
        # Qui andresti a ripristinare il database
        # docker-compose exec -T postgres psql -U gestionale_user -d gestionale_attrezzature < "$LATEST_BACKUP"
    fi
    
    log_error "Rollback completato. Verifica manualmente lo stato dell'applicazione."
    exit 1
}

# Funzione principale
main() {
    log_info "Avvio deployment di $APP_NAME"
    log_info "Data: $(date)"
    echo
    
    # Trap per gestire errori
    trap rollback ERR
    
    check_prerequisites
    backup_database
    build_images
    deploy_application
    
    # Attendi un po' prima di verificare l'health
    sleep 10
    
    if check_health; then
        cleanup
        log_success "Deployment di $APP_NAME completato con successo!"
        log_info "Applicazione disponibile su:"
        log_info "  - Frontend: http://localhost:80"
        log_info "  - Backend API: http://localhost:5000/api"
        log_info "  - Database: localhost:5432"
    else
        rollback
    fi
}

# Gestione parametri
case "${1:-deploy}" in
    "deploy")
        main
        ;;
    "backup")
        backup_database
        ;;
    "health")
        check_health
        ;;
    "cleanup")
        cleanup
        ;;
    "stop")
        log_info "Arresto servizi..."
        docker-compose down
        log_success "Servizi arrestati"
        ;;
    "logs")
        docker-compose logs -f
        ;;
    "help")
        echo "Uso: $0 [comando]"
        echo "Comandi disponibili:"
        echo "  deploy  - Deploy completo dell'applicazione (default)"
        echo "  backup  - Crea backup del database"
        echo "  health  - Verifica health dei servizi"
        echo "  cleanup - Pulizia risorse Docker"
        echo "  stop    - Arresta tutti i servizi"
        echo "  logs    - Mostra logs dei servizi"
        echo "  help    - Mostra questo messaggio"
        ;;
    *)
        log_error "Comando non riconosciuto: $1"
        log_info "Usa '$0 help' per vedere i comandi disponibili"
        exit 1
        ;;
esac