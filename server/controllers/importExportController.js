const Password = require('../models/Password');
const { Parser } = require('json2csv');
const CryptoJS = require('crypto-js');
const csv = require('csvtojson');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default_key';

function encrypt(text) {
  return CryptoJS.AES.encrypt(text, ENCRYPTION_KEY).toString();
}

function decrypt(cipher) {
  try {
    return CryptoJS.AES.decrypt(cipher, ENCRYPTION_KEY).toString(CryptoJS.enc.Utf8);
  } catch {
    return '';
  }
}

function calculatePasswordStrength(password) {
  let score = 0;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

exports.importPasswords = async (req, res) => {
  try {
    let passwordsData = [];
    const { format, data, replaceExisting = false } = req.body;

    if (format === 'csv') {
      // Handle CSV import
      passwordsData = await csv().fromString(data);
    } else if (format === 'json') {
      // Handle JSON import
      const jsonData = typeof data === 'string' ? JSON.parse(data) : data;
      passwordsData = Array.isArray(jsonData) ? jsonData : jsonData.passwords || [];
    } else {
      return res.status(400).json({ error: 'Unsupported format. Use csv or json.' });
    }

    if (!Array.isArray(passwordsData) || passwordsData.length === 0) {
      return res.status(400).json({ error: 'No valid password data found' });
    }

    // If replace existing, delete all user passwords first
    if (replaceExisting) {
      await Password.deleteMany({ user: req.user._id });
    }

    const importedPasswords = [];
    const errors = [];

    for (let i = 0; i < passwordsData.length; i++) {
      try {
        const p = passwordsData[i];
        
        // Validate required fields
        if (!p.siteName || !p.password) {
          errors.push(`Row ${i + 1}: Missing required fields (siteName, password)`);
          continue;
        }

        const passwordDoc = {
          user: req.user._id,
          siteName: p.siteName || p.site_name || p.name,
          url: p.url || p.website || '',
          username: p.username || p.login || '',
          email: p.email || '',
          password: encrypt(p.password),
          notes: p.notes || p.note || '',
          category: p.category || 'Personal',
          tags: Array.isArray(p.tags) ? p.tags : (p.tags ? p.tags.split(',').map(t => t.trim()) : []),
          isFavorite: p.isFavorite || p.favorite || false,
          strength: calculatePasswordStrength(p.password)
        };

        const newPassword = new Password(passwordDoc);
        await newPassword.save();
        importedPasswords.push(newPassword);
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    res.json({ 
      success: true, 
      imported: importedPasswords.length,
      errors: errors.length > 0 ? errors : undefined,
      message: `Successfully imported ${importedPasswords.length} passwords${errors.length > 0 ? ` with ${errors.length} errors` : ''}`
    });
  } catch (err) {
    console.error('Import error:', err);
    res.status(500).json({ error: 'Import failed', details: err.message });
  }
};

exports.exportPasswords = async (req, res) => {
  try {
    const { format = 'json', includePasswords = false, detailed = false } = req.query;
    const passwords = await Password.find({ user: req.user._id }).sort({ category: 1, siteName: 1 });
    const user = await require('../models/User').findById(req.user._id);
    
    const exportData = passwords.map((p, index) => {
      const data = {
        sequenceNumber: index + 1,
        siteName: p.siteName,
        url: p.url || '',
        username: p.username || '',
        email: p.email || '',
        password: includePasswords === 'true' ? decrypt(p.password) : '***HIDDEN***',
        notes: p.notes || '',
        category: p.category,
        tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
        isFavorite: p.isFavorite ? 'Yes' : 'No',
        strength: getStrengthLabel(p.strength),
        isCompromised: p.isCompromised ? 'Yes' : 'No',
        lastUpdated: p.lastUpdated,
        createdAt: p.createdAt
      };
      return data;
    });

    // Enhanced detailed export
    if (detailed === 'true') {
      const detailedReport = generateDetailedReport(user, passwords, exportData);
      
      if (format === 'txt') {
        res.header('Content-Type', 'text/plain');
        res.header('Content-Disposition', `attachment; filename="password-vault-detailed-${new Date().toISOString().split('T')[0]}.txt"`);
        return res.send(detailedReport);
      }
    }

    if (format === 'csv') {
      const fields = [
        'sequenceNumber', 'siteName', 'url', 'username', 'email', 'password', 
        'notes', 'category', 'tags', 'isFavorite', 'strength', 
        'isCompromised', 'lastUpdated', 'createdAt'
      ];
      const parser = new Parser({ fields });
      const csvData = parser.parse(exportData);
      
      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', `attachment; filename="passwords-export-${new Date().toISOString().split('T')[0]}.csv"`);
      return res.send(csvData);
    }

    // JSON export
    const jsonData = {
      exportInfo: {
        exportDate: new Date().toISOString(),
        exportedBy: user.username,
        userEmail: user.email,
        totalPasswords: exportData.length,
        exportFormat: format,
        includesPasswords: includePasswords === 'true'
      },
      summary: {
        totalPasswords: passwords.length,
        categories: [...new Set(passwords.map(p => p.category))],
        favoriteCount: passwords.filter(p => p.isFavorite).length,
        compromisedCount: passwords.filter(p => p.isCompromised).length,
        weakPasswordCount: passwords.filter(p => p.strength < 3).length
      },
      passwords: exportData
    };

    if (req.query.download === 'true') {
      res.header('Content-Type', 'application/json');
      res.header('Content-Disposition', `attachment; filename="passwords-export-${new Date().toISOString().split('T')[0]}.json"`);
      return res.send(JSON.stringify(jsonData, null, 2));
    }

    res.json(jsonData);
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ error: 'Export failed', details: err.message });
  }
};

function getStrengthLabel(strength) {
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong', 'Excellent'];
  return labels[strength] || 'Unknown';
}

function generateDetailedReport(user, passwords, exportData) {
  const now = new Date();
  const categories = [...new Set(passwords.map(p => p.category))];
  const favoriteCount = passwords.filter(p => p.isFavorite).length;
  const compromisedCount = passwords.filter(p => p.isCompromised).length;
  const weakCount = passwords.filter(p => p.strength < 3).length;
  
  let report = `
╔══════════════════════════════════════════════════════════════════════════════╗
║                           PASSWORD VAULT EXPORT                             ║
║                          Detailed Security Report                           ║
╚══════════════════════════════════════════════════════════════════════════════╝

📊 EXPORT INFORMATION
═══════════════════════════════════════════════════════════════════════════════
Export Date: ${now.toLocaleString()}
User: ${user.username} (${user.email})
Total Passwords: ${passwords.length}
Export Format: Detailed Text Report

🔐 SECURITY SUMMARY
═══════════════════════════════════════════════════════════════════════════════
Total Accounts: ${passwords.length}
Favorite Accounts: ${favoriteCount}
Compromised Accounts: ${compromisedCount}
Weak Passwords: ${weakCount}
Security Score: ${Math.round(((passwords.length - compromisedCount - weakCount) / Math.max(1, passwords.length)) * 100)}%

📂 CATEGORIES
═══════════════════════════════════════════════════════════════════════════════
${categories.map(cat => {
  const count = passwords.filter(p => p.category === cat).length;
  return `${cat}: ${count} accounts`;
}).join('\n')}

🔍 DETAILED PASSWORD LIST
═══════════════════════════════════════════════════════════════════════════════

`;

  // Group by category
  categories.forEach(category => {
    const categoryPasswords = exportData.filter(p => p.category === category);
    
    report += `\n📁 ${category.toUpperCase()} (${categoryPasswords.length} accounts)\n`;
    report += '─'.repeat(80) + '\n';
    
    categoryPasswords.forEach((password, index) => {
      report += `
${index + 1}. ${password.siteName}
   ${password.isFavorite === 'Yes' ? '⭐ ' : ''}${password.isCompromised === 'Yes' ? '⚠️  COMPROMISED ' : ''}
   URL: ${password.url || 'Not specified'}
   Username: ${password.username || 'Not specified'}
   Email: ${password.email || 'Not specified'}
   Password Strength: ${password.strength}
   Notes: ${password.notes || 'None'}
   Tags: ${password.tags || 'None'}
   Created: ${new Date(password.createdAt).toLocaleDateString()}
   Last Updated: ${new Date(password.lastUpdated).toLocaleDateString()}
   `;
      
      if (index < categoryPasswords.length - 1) {
        report += '\n' + '·'.repeat(40) + '\n';
      }
    });
    
    report += '\n' + '═'.repeat(80) + '\n';
  });

  report += `
🛡️  SECURITY RECOMMENDATIONS
═══════════════════════════════════════════════════════════════════════════════
`;

  if (compromisedCount > 0) {
    report += `⚠️  URGENT: ${compromisedCount} compromised passwords need immediate attention!\n`;
  }
  
  if (weakCount > 0) {
    report += `🔒 ${weakCount} weak passwords should be strengthened.\n`;
  }
  
  report += `
✅ Best Practices:
   • Use unique passwords for each account
   • Enable two-factor authentication where available
   • Regularly update passwords (every 6 months)
   • Use strong passwords with 12+ characters
   • Avoid personal information in passwords
   • Regular security audits

📞 SUPPORT
═══════════════════════════════════════════════════════════════════════════════
Generated by Password Manager AI
Export completed successfully!

⚠️  SECURITY NOTICE: This file contains sensitive information. 
    Store it securely and delete when no longer needed.

═══════════════════════════════════════════════════════════════════════════════
End of Report - ${now.toLocaleString()}
═══════════════════════════════════════════════════════════════════════════════
`;

  return report;
}

exports.getImportTemplate = async (req, res) => {
  try {
    const { format = 'csv' } = req.query;
    
    const template = {
      siteName: 'Example Site',
      url: 'https://example.com',
      username: 'your_username',
      email: 'your_email@example.com',
      password: 'your_password',
      notes: 'Optional notes',
      category: 'Personal',
      tags: 'tag1, tag2',
      isFavorite: false
    };

    if (format === 'csv') {
      const fields = Object.keys(template);
      const parser = new Parser({ fields });
      const csvTemplate = parser.parse([template]);
      
      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename="password-import-template.csv"');
      return res.send(csvTemplate);
    }

    // JSON template
    const jsonTemplate = {
      instructions: 'Replace the example data with your actual passwords',
      format: 'Each password should be an object with the fields shown below',
      passwords: [template]
    };

    res.json(jsonTemplate);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate template' });
  }
}; 