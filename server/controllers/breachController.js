const fetch = require("node-fetch");
const crypto = require("crypto");
const Password = require("../models/Password");
const CryptoJS = require("crypto-js");

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "default_key";

function decrypt(cipher) {
  try {
    return CryptoJS.AES.decrypt(cipher, ENCRYPTION_KEY).toString(
      CryptoJS.enc.Utf8
    );
  } catch {
    return "";
  }
}

async function checkPasswordBreach(password) {
  try {
    const sha1 = crypto
      .createHash("sha1")
      .update(password)
      .digest("hex")
      .toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${prefix}`,
      {
        headers: {
          "User-Agent": "Password-Manager-AI",
        },
      }
    );

    if (!response.ok) {
      throw new Error("API request failed");
    }

    const text = await response.text();
    const found = text.split("\n").find((line) => line.startsWith(suffix));

    if (found) {
      const count = parseInt(found.split(":")[1].trim());
      return { breached: true, count };
    }

    return { breached: false, count: 0 };
  } catch (error) {
    console.error("Breach check error:", error);
    throw error;
  }
}

exports.checkBreach = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: "Password required" });

    const result = await checkPasswordBreach(password);
    res.json(result);
  } catch (err) {
    console.error("Single breach check error:", err);
    res.status(500).json({ error: "Breach check failed" });
  }
};

exports.checkAllPasswords = async (req, res) => {
  try {
    const passwords = await Password.find({ user: req.user._id });
    const results = [];

    for (const passwordEntry of passwords) {
      try {
        const decryptedPassword = decrypt(passwordEntry.password);
        if (decryptedPassword) {
          const breachResult = await checkPasswordBreach(decryptedPassword);

          // Update the password entry with breach status
          passwordEntry.isCompromised = breachResult.breached;
          passwordEntry.lastBreachCheck = new Date();
          await passwordEntry.save();

          results.push({
            id: passwordEntry._id,
            siteName: passwordEntry.siteName,
            username: passwordEntry.username,
            breached: breachResult.breached,
            count: breachResult.count,
          });
        }

        // Add delay to respect API rate limits
        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (error) {
        console.error(
          `Error checking password for ${passwordEntry.siteName}:`,
          error
        );
        results.push({
          id: passwordEntry._id,
          siteName: passwordEntry.siteName,
          username: passwordEntry.username,
          error: "Check failed",
        });
      }
    }

    res.json({ results });
  } catch (err) {
    console.error("Bulk breach check error:", err);
    res.status(500).json({ error: "Bulk breach check failed" });
  }
};

exports.getCompromisedPasswords = async (req, res) => {
  try {
    const compromisedPasswords = await Password.find({
      user: req.user._id,
      isCompromised: true,
    }).select("-password"); // Don't send encrypted passwords

    res.json(compromisedPasswords);
  } catch (err) {
    console.error("Get compromised passwords error:", err);
    res.status(500).json({ error: "Failed to fetch compromised passwords" });
  }
};
