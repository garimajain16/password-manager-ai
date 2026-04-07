# 🔐 Password Manager AI

A comprehensive, full-stack password manager with AI-powered features, advanced security, and a beautiful responsive UI. Built with React, Node.js, Express, and MongoDB.

![Password Manager AI](https://img.shields.io/badge/Version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Node](https://img.shields.io/badge/Node.js-18+-green.svg)
![React](https://img.shields.io/badge/React-18+-blue.svg)

---

## ✨ Features

### 🔑 Core Password Management

- ✅ **Advanced Password Generator**

  - Customizable length (8-64 characters)
  - Character type selection (uppercase, lowercase, numbers, symbols)
  - Exclude similar characters option
  - Passphrase generation
  - Real-time strength meter
  - Password history
  - AI-powered suggestions

- ✅ **Comprehensive Password Vault**
  - Add, edit, delete, and organize passwords
  - Support for website URL, username, email, and notes
  - Categories (Personal, Banking, Work, Social, Shopping, Entertainment, Other)
  - Tags for better organization
  - Favorites system
  - Advanced search and filtering
  - Bulk operations (select, delete)
  - Grid and list view modes

### 🛡️ Security Features

- ✅ **Multi-layer Authentication**

  - JWT-based authentication
  - Master password protection
  - PIN code support
  - Biometric unlock (WebAuthn)
  - Session management with auto-lock

- ✅ **Data Protection**

  - End-to-end encryption (AES-256)
  - Password strength analysis
  - Breach detection (Have I Been Pwned API)
  - Automatic security scoring
  - Compromised password alerts

- ✅ **Auto-lock & Session Management**
  - Configurable inactivity timeout
  - Automatic session expiration
  - Activity tracking
  - Secure logout

### 📱 User Experience

- ✅ **Responsive Design**

  - Mobile-first approach
  - Dark/Light theme toggle
  - Adaptive layouts
  - Touch-friendly interface

- ✅ **Modern UI/UX**
  - Clean, intuitive interface
  - Real-time notifications (toast messages)
  - Loading states and animations
  - Accessibility support
  - High contrast mode support

### 📊 Data Management

- ✅ **Import/Export**

  - JSON and CSV format support
  - Bulk import with validation
  - Secure export options
  - Import templates

- ✅ **Analytics & Insights**
  - Password strength statistics
  - Security score calculation
  - Category breakdown
  - Recent activity tracking
  - Compromised password monitoring

### 🤖 AI-Powered Features

- ✅ **Smart Suggestions**
  - Context-aware password generation
  - Site-specific recommendations
  - Security tips and best practices
  - Breach alerts and recommendations

---

## 🏗️ Architecture

```
password-manager-ai/
├── client/                 # React Frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # React Context providers
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   └── App.js         # Main app component
│   └── package.json
├── server/                # Node.js Backend
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Custom middleware
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   └── index.js          # Server entry point
├── package.json          # Root package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/garimajain16/PasswordManager.git
cd PasswordManager
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Setup

Create a `.env` file in the `server` directory:

```env
# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/password_manager_ai
# or use MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/password_manager_ai

# JWT Secret (generate a secure random string)
JWT_SECRET=your_super_secure_jwt_secret_key_here

# Encryption Key (generate a secure random string)
ENCRYPTION_KEY=your_super_secure_encryption_key_here

# Server Port (optional)
PORT=5000
```

### 4. Start the Application

#### Development Mode

```bash
# Terminal 1: Start the backend server
cd server
npm start

# Terminal 2: Start the frontend development server
cd client
npm start
```

#### Production Mode

```bash
# Build the client
cd client
npm run build

# Start the server (serves both API and built client)
cd ../server
npm start
```

The application will be available at:

- Frontend: http://localhost:3000 (development)
- Backend API: http://localhost:5000

---

## 🔧 Configuration

### Database Setup

1. **Local MongoDB**: Install MongoDB locally and ensure it's running
2. **MongoDB Atlas**: Create a free cluster and get your connection string
3. Update the `MONGO_URI` in your `.env` file

### Security Configuration

- Generate strong, unique values for `JWT_SECRET` and `ENCRYPTION_KEY`
- Use a secure random string generator
- Never commit these values to version control

### Client Configuration

The client automatically connects to the backend API. For production deployment, update the API base URL in the client configuration.

---

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/session` - Check session validity
- `POST /api/auth/master-password/set` - Set master password
- `POST /api/auth/master-password/verify` - Verify master password
- `POST /api/auth/pin/set` - Set PIN
- `POST /api/auth/pin/verify` - Verify PIN

### Password Management

- `GET /api/passwords` - Get all passwords (with filtering)
- `POST /api/passwords` - Create new password
- `GET /api/passwords/:id` - Get specific password
- `PUT /api/passwords/:id` - Update password
- `DELETE /api/passwords/:id` - Delete password
- `PUT /api/passwords/:id/favorite` - Toggle favorite status
- `DELETE /api/passwords/bulk` - Bulk delete passwords

### Security Features

- `POST /api/breach/check` - Check single password breach
- `POST /api/breach/check-all` - Check all passwords for breaches
- `GET /api/breach/compromised` - Get compromised passwords

### Data Management

- `POST /api/import-export/import` - Import passwords
- `GET /api/import-export/export` - Export passwords
- `GET /api/import-export/template` - Get import template

### User Management

- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/settings` - Get user settings
- `PUT /api/user/settings` - Update user settings
- `GET /api/user/dashboard-stats` - Get dashboard statistics

---

## 🔒 Security Features

### Encryption

- **AES-256 encryption** for all stored passwords
- **Bcrypt hashing** for user passwords and master passwords
- **JWT tokens** for secure authentication
- **HTTPS enforcement** in production

### Password Security

- **Real-time strength analysis** using multiple criteria
- **Breach detection** via Have I Been Pwned API
- **Automatic security scoring** based on password health
- **Compromised password alerts**

### Session Management

- **Configurable auto-lock** (5 minutes to never)
- **Activity-based session renewal**
- **Secure token storage**
- **Automatic cleanup of expired sessions**

---

## 🎨 Customization

### Themes

The application supports both light and dark themes with automatic system preference detection.

### Categories

Default categories include Personal, Banking, Work, Social, Shopping, Entertainment, and Other. These can be customized in the codebase.

### Password Generation

Default settings can be configured per user, including:

- Default password length
- Character type preferences
- Exclusion rules

---

## 🚀 Deployment

### Frontend Deployment (Netlify/Vercel)

1. Build the client: `cd client && npm run build`
2. Deploy the `build` folder to your hosting service
3. Configure environment variables for API endpoints

### Backend Deployment (Heroku/Railway/DigitalOcean)

1. Set up environment variables
2. Configure MongoDB connection
3. Deploy the server directory
4. Ensure HTTPS is enabled

### Full-Stack Deployment (Docker)

```dockerfile
# Example Dockerfile for the complete application
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN cd client && npm install && npm run build
EXPOSE 5000
CMD ["node", "server/index.js"]
```

---

## 🧪 Testing

### Running Tests

```bash
# Run client tests
cd client
npm test

# Run server tests (if implemented)
cd server
npm test
```

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Password generation with various options
- [ ] Password CRUD operations
- [ ] Search and filtering
- [ ] Import/export functionality
- [ ] Breach checking
- [ ] Theme switching
- [ ] Mobile responsiveness

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Ensure mobile responsiveness
- Test in both light and dark themes

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Have I Been Pwned](https://haveibeenpwned.com/) for breach detection API
- [React Icons](https://react-icons.github.io/react-icons/) for beautiful icons
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React Hot Toast](https://react-hot-toast.com/) for notifications

---

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/garimajain16/PasswordManager/issues) page
2. Create a new issue with detailed information
3. Join our community discussions

---

## 🔮 Roadmap

- [ ] Mobile app (React Native)
- [ ] Browser extension
- [ ] Two-factor authentication (2FA)
- [ ] Secure password sharing
- [ ] Advanced analytics dashboard
- [ ] API integrations with popular services
- [ ] Offline mode support
- [ ] Advanced biometric authentication

---

**⚠️ Security Notice**: This is a demonstration project. For production use, ensure proper security auditing, use HTTPS, implement rate limiting, and follow security best practices.
