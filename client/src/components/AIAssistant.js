import React, { useState } from 'react';
import { FiMessageCircle, FiX, FiSend, FiCpu, FiUser } from 'react-icons/fi';

const AIAssistant = ({ passwords = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: "👋 Hi! I'm your AI Security Assistant. I can help you with password security, find your passwords, analyze your vault, and much more. Try asking me:\n\n• 'Show me my Google password'\n• 'Find passwords for banking'\n• 'What's my weakest password?'\n• 'Analyze my security'\n• 'Show me duplicates'\n• 'Count my passwords'\n\nHow can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showPassword] = useState({});

  // Helper function to get password strength label
  const getStrengthLabel = (strength) => {
    const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong', 'Excellent'];
    return labels[strength] || 'Unknown';
  };

  // Enhanced AI responses with password retrieval and advanced features
  const getAIResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    
    // Smart search - Extract any word that might be a site name
    if (message.includes('show') || message.includes('find') || message.includes('get') || message.includes('password for') || message.includes('login for')) {
      // First try common site keywords
      const siteKeywords = ['google', 'facebook', 'twitter', 'instagram', 'linkedin', 'github', 'amazon', 'netflix', 'spotify', 'apple', 'microsoft', 'yahoo', 'gmail', 'outlook', 'bank', 'banking', 'paypal', 'ebay', 'reddit', 'youtube', 'dropbox', 'slack', 'discord', 'zoom', 'skype', 'whatsapp', 'telegram', 'steam', 'epic', 'adobe', 'canva', 'figma', 'notion', 'trello', 'asana'];
      let foundSite = siteKeywords.find(site => message.includes(site));
      
      // If no common keyword found, try to extract any potential site name
      if (!foundSite) {
        const words = message.split(' ');
        for (const word of words) {
          const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
          if (cleanWord.length > 2) {
            const matches = passwords.filter(p => 
              p.siteName.toLowerCase().includes(cleanWord) || 
              p.url.toLowerCase().includes(cleanWord) ||
              p.notes.toLowerCase().includes(cleanWord)
            );
            if (matches.length > 0) {
              foundSite = cleanWord;
              break;
            }
          }
        }
      }
      
      if (foundSite) {
        const matchingPasswords = passwords.filter(p => 
          p.siteName.toLowerCase().includes(foundSite) || 
          p.url.toLowerCase().includes(foundSite) ||
          p.notes.toLowerCase().includes(foundSite)
        );
        
        if (matchingPasswords.length > 0) {
          let response = `🔍 **Found ${matchingPasswords.length} password(s) for "${foundSite}":**\n\n`;
          matchingPasswords.forEach((pwd, index) => {
            const messageId = Date.now() + index;
            response += `**${index + 1}. ${pwd.siteName}**\n`;
            response += `🌐 URL: ${pwd.url || 'Not specified'}\n`;
            response += `👤 Username: ${pwd.username || 'Not specified'}\n`;
            response += `📧 Email: ${pwd.email || 'Not specified'}\n`;
            response += `🔐 Password: ${showPassword[messageId] ? pwd.password : '••••••••'}\n`;
            response += `📂 Category: ${pwd.category}\n`;
            response += `💪 Strength: ${getStrengthLabel(pwd.strength)}\n`;
            if (pwd.isCompromised) response += `⚠️ **COMPROMISED - Change immediately!**\n`;
            response += `📅 Last updated: ${new Date(pwd.lastUpdated).toLocaleDateString()}\n`;
            if (pwd.notes) response += `📝 Notes: ${pwd.notes}\n`;
            response += '\n';
          });
          return response;
        } else {
          return `❌ No passwords found for "${foundSite}". Try:\n• Check spelling\n• Use partial names (e.g., "google" for "Google Account")\n• Search by category instead`;
        }
      }
      
      // Category-based search
      const categories = ['personal', 'banking', 'work', 'social', 'shopping', 'entertainment'];
      const foundCategory = categories.find(cat => message.includes(cat));
      
      if (foundCategory) {
        const categoryPasswords = passwords.filter(p => p.category.toLowerCase().includes(foundCategory));
        if (categoryPasswords.length > 0) {
          let response = `📂 **Found ${categoryPasswords.length} ${foundCategory} passwords:**\n\n`;
          categoryPasswords.forEach((pwd, index) => {
            response += `${index + 1}. **${pwd.siteName}** (${pwd.username || pwd.email || 'No username'})\n`;
            response += `   Strength: ${getStrengthLabel(pwd.strength)} ${pwd.isCompromised ? '⚠️ COMPROMISED' : ''}\n`;
          });
          response += `\nAsk me "show me [specific site name]" to see full details!`;
          return response;
        }
      }
    }

    // Weakest/Strongest password analysis
    if (message.includes('weakest') || message.includes('weak')) {
      const weakPasswords = passwords.filter(p => p.strength < 3).sort((a, b) => a.strength - b.strength);
      if (weakPasswords.length > 0) {
        const weakest = weakPasswords[0];
        return `⚠️ **Your weakest password:**

**${weakest.siteName}**
🔐 Strength: ${getStrengthLabel(weakest.strength)}
👤 Username: ${weakest.username || 'Not specified'}
📅 Last updated: ${new Date(weakest.lastUpdated).toLocaleDateString()}
${weakest.isCompromised ? '🚨 **ALSO COMPROMISED!**\n' : ''}
**Recommendation:** Update this password immediately with a stronger one (12+ characters, mixed case, numbers, symbols).

Total weak passwords: ${weakPasswords.length}`;
      } else {
        return `✅ Great news! You don't have any weak passwords. All your passwords meet good security standards!`;
      }
    }

    if (message.includes('strongest') || message.includes('strong')) {
      const strongPasswords = passwords.filter(p => p.strength >= 4).sort((a, b) => b.strength - a.strength);
      if (strongPasswords.length > 0) {
        const strongest = strongPasswords[0];
        return `💪 **Your strongest password:**

**${strongest.siteName}**
🔐 Strength: ${getStrengthLabel(strongest.strength)}
👤 Username: ${strongest.username || 'Not specified'}
📅 Last updated: ${new Date(strongest.lastUpdated).toLocaleDateString()}

Total strong passwords: ${strongPasswords.length}
Keep up the good work! 🎉`;
      } else {
        return `⚠️ You don't have any strong passwords yet. Consider updating your passwords to make them stronger!`;
      }
    }

    // Recently updated passwords
    if (message.includes('recent') || message.includes('latest') || message.includes('new')) {
      const recentPasswords = [...passwords].sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated)).slice(0, 5);
      if (recentPasswords.length > 0) {
        let response = `📅 **Your 5 most recently updated passwords:**\n\n`;
        recentPasswords.forEach((pwd, index) => {
          const daysAgo = Math.floor((new Date() - new Date(pwd.lastUpdated)) / (1000 * 60 * 60 * 24));
          response += `${index + 1}. **${pwd.siteName}** - ${daysAgo === 0 ? 'Today' : `${daysAgo} days ago`}\n`;
        });
        return response;
      }
    }

    // Duplicate password detection
    if (message.includes('duplicate') || message.includes('same') || message.includes('reused')) {
      const passwordMap = {};
      passwords.forEach(p => {
        if (passwordMap[p.password]) {
          passwordMap[p.password].push(p);
        } else {
          passwordMap[p.password] = [p];
        }
      });
      
      const duplicates = Object.values(passwordMap).filter(group => group.length > 1);
      if (duplicates.length > 0) {
        let response = `⚠️ **Found ${duplicates.length} groups of duplicate passwords:**\n\n`;
        duplicates.forEach((group, index) => {
          response += `**Group ${index + 1}:** Same password used for:\n`;
          group.forEach(pwd => {
            response += `• ${pwd.siteName}\n`;
          });
          response += '\n';
        });
        response += `**Security Risk:** Using the same password for multiple accounts is dangerous. If one gets compromised, all accounts are at risk!`;
        return response;
      } else {
        return `✅ Excellent! You don't have any duplicate passwords. Each account has a unique password!`;
      }
    }

    // Password expiry/age analysis
    if (message.includes('old') || message.includes('expire') || message.includes('age')) {
      const oldPasswords = passwords.filter(p => {
        const monthsOld = (new Date() - new Date(p.lastUpdated)) / (1000 * 60 * 60 * 24 * 30);
        return monthsOld > 6; // Older than 6 months
      }).sort((a, b) => new Date(a.lastUpdated) - new Date(b.lastUpdated));
      
      if (oldPasswords.length > 0) {
        let response = `⏰ **Passwords older than 6 months (${oldPasswords.length} found):**\n\n`;
        oldPasswords.slice(0, 5).forEach((pwd, index) => {
          const monthsOld = Math.floor((new Date() - new Date(pwd.lastUpdated)) / (1000 * 60 * 60 * 24 * 30));
          response += `${index + 1}. **${pwd.siteName}** - ${monthsOld} months old\n`;
        });
        if (oldPasswords.length > 5) {
          response += `... and ${oldPasswords.length - 5} more\n\n`;
        }
        response += `**Recommendation:** Consider updating passwords older than 6 months for better security.`;
        return response;
      } else {
        return `✅ All your passwords are relatively fresh! None are older than 6 months.`;
      }
    }

    // Count and statistics
    if (message.includes('count') || message.includes('how many') || message.includes('total')) {
      const stats = {
        total: passwords.length,
        categories: [...new Set(passwords.map(p => p.category))].length,
        favorites: passwords.filter(p => p.isFavorite).length,
        compromised: passwords.filter(p => p.isCompromised).length,
        weak: passwords.filter(p => p.strength < 3).length,
        strong: passwords.filter(p => p.strength >= 4).length
      };
      
      return `📊 **Your Password Vault Statistics:**

🔐 **Total Passwords:** ${stats.total}
📂 **Categories:** ${stats.categories}
⭐ **Favorites:** ${stats.favorites}
💪 **Strong Passwords:** ${stats.strong}
⚠️ **Weak Passwords:** ${stats.weak}
🚨 **Compromised:** ${stats.compromised}

**Security Health:** ${stats.total > 0 ? Math.round(((stats.total - stats.weak - stats.compromised) / stats.total) * 100) : 0}%`;
    }

    // Favorites management
    if (message.includes('favorite') || message.includes('favourite')) {
      const favorites = passwords.filter(p => p.isFavorite);
      if (favorites.length > 0) {
        let response = `⭐ **Your ${favorites.length} favorite passwords:**\n\n`;
        favorites.forEach((pwd, index) => {
          response += `${index + 1}. **${pwd.siteName}** (${pwd.category})\n`;
          response += `   ${pwd.username || pwd.email || 'No username'}\n`;
        });
        return response;
      } else {
        return `You haven't marked any passwords as favorites yet. You can mark important passwords as favorites for quick access!`;
      }
    }

    // Smart password suggestions based on context
    if (message.includes('suggest') || message.includes('recommend') || message.includes('advice')) {
      const personalizedTips = [];
      
      if (passwords.length === 0) {
        return `🚀 **Getting Started Tips:**

Since you're just starting out, here's what I recommend:
• Start by adding your most important accounts (email, banking)
• Use the password generator for strong, unique passwords
• Set up categories to organize your passwords
• Mark critical accounts as favorites for quick access

Would you like me to help you create your first strong password?`;
      }

      if (passwords.filter(p => p.strength < 3).length > 0) {
        personalizedTips.push('🔒 Update your weak passwords first - they\'re your biggest security risk');
      }
      
      if (passwords.filter(p => p.isCompromised).length > 0) {
        personalizedTips.push('🚨 Change compromised passwords immediately - they\'ve been found in data breaches');
      }
      
      const duplicates = Object.values(passwords.reduce((acc, p) => {
        acc[p.password] = (acc[p.password] || 0) + 1;
        return acc;
      }, {})).filter(count => count > 1).length;
      
      if (duplicates > 0) {
        personalizedTips.push('🔄 Replace duplicate passwords - each account should have a unique password');
      }
      
      if (passwords.filter(p => !p.notes).length > passwords.length * 0.7) {
        personalizedTips.push('📝 Add notes to your passwords for security questions and recovery info');
      }
      
      if (personalizedTips.length === 0) {
        personalizedTips.push('✅ Your password security looks great! Keep up the good work');
        personalizedTips.push('🔄 Consider updating passwords older than 6 months');
        personalizedTips.push('📱 Enable 2FA on important accounts for extra security');
      }
      
      return `💡 **Personalized Recommendations:**\n\n${personalizedTips.join('\n\n')}`;
    }

    // Password comparison and ranking
    if (message.includes('compare') || message.includes('rank') || message.includes('best') || message.includes('worst')) {
      if (passwords.length === 0) {
        return `You don't have any passwords to compare yet. Add some passwords first!`;
      }
      
      const sortedByStrength = [...passwords].sort((a, b) => b.strength - a.strength);
      const best = sortedByStrength.slice(0, 3);
      const worst = sortedByStrength.slice(-3).reverse();
      
      let response = `🏆 **Password Rankings:**\n\n`;
      
      response += `**🥇 Strongest Passwords:**\n`;
      best.forEach((pwd, index) => {
        response += `${index + 1}. ${pwd.siteName} - ${getStrengthLabel(pwd.strength)}\n`;
      });
      
      response += `\n**⚠️ Weakest Passwords:**\n`;
      worst.forEach((pwd, index) => {
        response += `${index + 1}. ${pwd.siteName} - ${getStrengthLabel(pwd.strength)}\n`;
      });
      
      return response;
    }

    // Smart reminders and maintenance
    if (message.includes('remind') || message.includes('maintenance') || message.includes('todo')) {
      const tasks = [];
      const weakCount = passwords.filter(p => p.strength < 3).length;
      const compromisedCount = passwords.filter(p => p.isCompromised).length;
      const oldCount = passwords.filter(p => {
        const monthsOld = (new Date() - new Date(p.lastUpdated)) / (1000 * 60 * 60 * 24 * 30);
        return monthsOld > 6;
      }).length;
      
      if (compromisedCount > 0) {
        tasks.push(`🚨 **URGENT:** Change ${compromisedCount} compromised password(s)`);
      }
      if (weakCount > 0) {
        tasks.push(`🔒 Strengthen ${weakCount} weak password(s)`);
      }
      if (oldCount > 0) {
        tasks.push(`⏰ Update ${oldCount} password(s) older than 6 months`);
      }
      if (passwords.filter(p => !p.notes).length > 5) {
        tasks.push(`📝 Add notes to passwords for recovery information`);
      }
      if (passwords.length > 10 && passwords.filter(p => p.isFavorite).length === 0) {
        tasks.push(`⭐ Mark important passwords as favorites`);
      }
      
      if (tasks.length === 0) {
        return `✅ **Great job!** Your password vault is well-maintained. No urgent tasks needed.\n\n🔄 **Routine maintenance:**\n• Regular security checkups\n• Update passwords every 6 months\n• Enable 2FA where possible`;
      }
      
      return `📋 **Your Password Maintenance Tasks:**\n\n${tasks.join('\n\n')}\n\n💡 **Tip:** Tackle the urgent items first, then work on the others gradually.`;
    }

    // Password history and trends
    if (message.includes('history') || message.includes('trend') || message.includes('progress')) {
      const now = new Date();
      const thisMonth = passwords.filter(p => {
        const created = new Date(p.createdAt);
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
      }).length;
      
      const lastMonth = passwords.filter(p => {
        const created = new Date(p.createdAt);
        const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1);
        return created.getMonth() === lastMonthDate.getMonth() && created.getFullYear() === lastMonthDate.getFullYear();
      }).length;
      
      const avgStrength = passwords.length > 0 ? 
        (passwords.reduce((sum, p) => sum + p.strength, 0) / passwords.length).toFixed(1) : 0;
      
      return `📈 **Your Password Vault Trends:**

📊 **This Month:** ${thisMonth} passwords added
📊 **Last Month:** ${lastMonth} passwords added
📊 **Average Strength:** ${avgStrength}/5
📊 **Total Growth:** ${passwords.length} passwords

${thisMonth > lastMonth ? '📈 You\'re adding more passwords - great for security!' : 
  thisMonth < lastMonth ? '📉 Fewer additions this month' : 
  '📊 Consistent password management'}`;
    }

    // Emergency help
    if (message.includes('emergency') || message.includes('urgent') || message.includes('help me') || message.includes('panic')) {
      const criticalIssues = [];
      const compromised = passwords.filter(p => p.isCompromised);
      const veryWeak = passwords.filter(p => p.strength <= 1);
      
      if (compromised.length > 0) {
        criticalIssues.push(`🚨 ${compromised.length} COMPROMISED passwords need immediate attention`);
      }
      if (veryWeak.length > 0) {
        criticalIssues.push(`⚠️ ${veryWeak.length} very weak passwords are at high risk`);
      }
      
      if (criticalIssues.length > 0) {
        return `🆘 **EMERGENCY SECURITY ALERT:**\n\n${criticalIssues.join('\n')}\n\n**IMMEDIATE ACTIONS:**\n1. Change compromised passwords NOW\n2. Update very weak passwords\n3. Enable 2FA on critical accounts\n4. Check for unauthorized access\n\nNeed help with a specific account? Just ask me "show me [site name]"!`;
      } else {
        return `✅ **Good news!** No emergency security issues detected. Your passwords are in good shape.\n\nIf you're having trouble with a specific account, just ask me "show me [site name]" and I'll help you find it!`;
      }
    }

    // Fun and engaging responses
    if (message.includes('joke') || message.includes('fun') || message.includes('funny')) {
      const jokes = [
        "Why don't passwords ever get tired? Because they're always working around the clock! 🕐",
        "What's a password's favorite type of music? Heavy metal... because it needs to be STRONG! 🎸",
        "Why did the password go to therapy? It had too many complex characters! 😅",
        "What do you call a password that's also a magician? Abracadabra123! ✨",
        "Why don't hackers ever get invited to parties? Because they always try to crack the password! 🎉"
      ];
      return jokes[Math.floor(Math.random() * jokes.length)];
    }

    // Motivational responses
    if (message.includes('motivate') || message.includes('encourage') || message.includes('good job')) {
      const motivationalMessages = [
        `🌟 You're doing great by using a password manager! You're already ahead of 80% of internet users in terms of security.`,
        `💪 Every strong password you create makes you more secure. Keep up the excellent work!`,
        `🛡️ Your commitment to password security is admirable. You're protecting not just yourself, but your digital life!`,
        `🚀 You're building a fortress of digital security, one password at a time. That's awesome!`,
        `⭐ Security-conscious users like you make the internet a safer place for everyone!`
      ];
      return motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    }
    
    // Security analysis
    if (message.includes('security') || message.includes('analyze') || message.includes('health')) {
      const weakPasswords = passwords.filter(p => p.strength < 3).length;
      const compromisedPasswords = passwords.filter(p => p.isCompromised).length;
      const totalPasswords = passwords.length;
      const securityScore = totalPasswords > 0 ? Math.round(((totalPasswords - weakPasswords - compromisedPasswords) / totalPasswords) * 100) : 0;
      
      return `🔍 **Security Analysis:**
      
📊 **Overall Score:** ${securityScore}%
🔐 **Total Passwords:** ${totalPasswords}
⚠️ **Weak Passwords:** ${weakPasswords}
🚨 **Compromised:** ${compromisedPasswords}

${securityScore >= 80 ? '✅ Your vault security looks good!' : 
  securityScore >= 60 ? '⚠️ Your vault needs some attention.' : 
  '🚨 Your vault security needs immediate improvement!'}

**Recommendations:**
${weakPasswords > 0 ? `• Update ${weakPasswords} weak passwords\n` : ''}${compromisedPasswords > 0 ? `• Change ${compromisedPasswords} compromised passwords immediately\n` : ''}• Use unique passwords for each account
• Enable 2FA where possible
• Regular security checkups`;
    }

    // Password generation help
    if (message.includes('generate') || message.includes('create') || message.includes('password')) {
      return `🔑 **Password Generation Tips:**

**Strong Password Recipe:**
• 12+ characters minimum
• Mix of uppercase & lowercase
• Include numbers & symbols
• Avoid personal information
• Use unique passwords for each site

**Pro Tips:**
• Try passphrases: "Coffee-Mountain-Sky-42!"
• Use the password generator for random passwords
• Consider site-specific patterns
• Update passwords every 6 months

Would you like me to suggest a password for a specific site?`;
    }

    // Breach checking
    if (message.includes('breach') || message.includes('compromised') || message.includes('hack')) {
      return `🛡️ **Breach Protection:**

**What I can do:**
• Check if your passwords appear in known breaches
• Monitor for new breaches affecting your accounts
• Alert you when passwords need updating

**Immediate Actions:**
1. Run a breach check on all passwords
2. Update any compromised passwords
3. Enable breach monitoring
4. Consider using unique passwords

**Prevention:**
• Never reuse passwords
• Use strong, unique passwords
• Enable 2FA when available
• Regular security audits`;
    }

    // Organization help
    if (message.includes('organize') || message.includes('category') || message.includes('tag')) {
      const categories = [...new Set(passwords.map(p => p.category))];
      return `📂 **Organization Tips:**

**Current Categories:** ${categories.join(', ') || 'None yet'}

**Best Practices:**
• **Banking:** Financial accounts, credit cards
• **Work:** Professional accounts, tools
• **Personal:** Social media, entertainment
• **Shopping:** E-commerce, subscriptions

**Pro Organization:**
• Use tags for better filtering
• Mark important accounts as favorites
• Add notes for security questions
• Regular cleanup of unused accounts`;
    }

    // Import/Export help
    if (message.includes('import') || message.includes('export') || message.includes('backup')) {
      return `💾 **Data Management:**

**Export Options:**
• JSON format (recommended)
• CSV format (spreadsheet compatible)
• Include/exclude actual passwords
• Organized by categories

**Import Support:**
• JSON from other password managers
• CSV from spreadsheets
• Automatic duplicate detection
• Bulk import validation

**Backup Strategy:**
• Regular exports to secure location
• Test restore process
• Keep multiple backup versions
• Encrypt backup files`;
    }

    // General help
    if (message.includes('help') || message.includes('how') || message.includes('what')) {
      return `🤖 **I can help you with:**

🔐 **Security Analysis**
• Analyze your vault's security health
• Identify weak or compromised passwords
• Provide security recommendations

🔑 **Password Management**
• Generate strong passwords
• Suggest password improvements
• Best practices for password security

📊 **Organization**
• Categorize your passwords
• Tagging strategies
• Vault organization tips

💾 **Data Management**
• Import/export guidance
• Backup strategies
• Data migration help

Just ask me anything about password security!`;
    }

    // Default responses
    const defaultResponses = [
      "I'd be happy to help! Could you be more specific about what you need assistance with? I can help with security analysis, password generation, organization, or data management.",
      "That's an interesting question! I specialize in password security and vault management. Try asking about security analysis, password strength, or organization tips.",
      "I'm here to help with your password security! You can ask me to analyze your vault, suggest password improvements, or provide security recommendations.",
    ];

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: getAIResponse(inputMessage),
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickActions = [
    { label: 'Analyze Security', action: 'analyze my security' },
    { label: 'Show Weak Passwords', action: 'show me my weakest passwords' },
    { label: 'Find Duplicates', action: 'show me duplicate passwords' },
    { label: 'Count Passwords', action: 'count my passwords' },
    { label: 'Show Favorites', action: 'show my favorite passwords' },
    { label: 'Recent Updates', action: 'show recent passwords' }
  ];

  return (
    <>
      {/* AI Assistant Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
        >
          {isOpen ? <FiX size={24} /> : <FiMessageCircle size={24} />}
          {!isOpen && (
            <span className="hidden sm:block text-sm font-medium">AI Assistant</span>
          )}
        </button>
      </div>

      {/* AI Assistant Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col z-40">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <FiCpu size={18} />
              </div>
              <div>
                <h3 className="font-semibold">AI Security Assistant</h3>
                <p className="text-xs opacity-90">Always here to help</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.type === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                }`}>
                  {message.type === 'user' ? <FiUser size={16} /> : <FiCpu size={16} />}
                </div>
                <div className={`max-w-[80%] ${message.type === 'user' ? 'text-right' : ''}`}>
                  <div className={`p-3 rounded-2xl ${
                    message.type === 'user'
                      ? 'bg-blue-500 text-white rounded-br-md'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-md'
                  }`}>
                    <div className="text-sm whitespace-pre-line">{message.content}</div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white flex items-center justify-center">
                  <FiCpu size={16} />
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-2xl rounded-bl-md">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          {messages.length === 1 && (
            <div className="px-4 pb-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick actions:</p>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInputMessage(action.action);
                      setTimeout(handleSendMessage, 100);
                    }}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about password security..."
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiSend size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;