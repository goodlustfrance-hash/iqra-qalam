# Iqra & Qalam

Plateforme d'apprentissage du Coran et de l'arabe — lecture, mémorisation, tajwid, calligraphie.

## Fonctionnalités

- **Lecture du Coran** — 114 sourates avec texte arabe (Uthmani), traduction, phonétique
- **Audio multi-récitateurs** — 8 récitateurs (Alafasy, Ghamdi, Sudais, Husary…), mot par mot cliquable, karaoké
- **Apprentissage progressif** — 3 niveaux (Débutant/Intermédiaire/Confirmé), 11 modules : alphabet, harakat, syllabes, mots courants, phrases quotidiennes, formes des lettres, lettres solaires/lunaires, vocabulaire coranique, racines trilittères
- **Tajwid interactif** — colorisation automatique (Ghunnah, Qalqalah, Madd) + page pédagogique
- **Qalam** — canvas de calligraphie pour tracer les 28 lettres
- **Mémorisation Hifz** — marquage, masquage pour se tester, révisions programmées (SM-2 simplifié)
- **Compte utilisateur** — favoris, dernière position de lecture, préférences (traduction/récitateur), stats
- **Recherche** — dans le Coran par mots-clés (français, anglais, arabe)
- **Multilingue** — français, anglais, espagnol, indonésien, chinois
- **Dark mode** + PWA installable

## Stack technique

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** + dark mode
- **Prisma** (SQLite dev, Postgres prod)
- **NextAuth** (Credentials + JWT)
- **Zustand** pour l'état client
- **Recharts** pour les stats
- **API alquran.cloud** pour texte et traductions
- **CDN islamic.network + everyayah** pour audio

## Installation locale

```bash
# Cloner
git clone https://github.com/TON-USER/iqra-qalam.git
cd iqra-qalam

# Installer dépendances
npm install

# Configurer environnement
cp .env.example .env
# Édite .env : NEXTAUTH_SECRET avec: openssl rand -base64 32

# Créer la base de données
npx prisma migrate dev

# Lancer
npm run dev