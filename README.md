# 🛡️ LLM Firewall

**LLM Firewall** is a fully local (offline), open-source browser extension that prevents sensitive data (PII like Credit Cards, IDs, API Keys) from being leaked when using AI chat interfaces such as ChatGPT, Gemini, and Claude.

![Extension Logo](extension/icons/logo128.png)

## 🚀 Features

*   **🔐 100% Local & Secure:** Your data never leaves your device. No external servers required.
*   **🌍 Comprehensive Protection:**
    *   **Financial:** Credit Cards, IBAN (TR & Intl), US Routing Numbers.
    *   **Personal:** Email addresses, Phone numbers (TR & Intl).
    *   **National IDs:** TCKN (Turkey), SSN (USA), NINO (UK), Steuer-ID (Germany), and [more](#supported-id-types).
    *   **Technical:** AWS Access Keys, Internal IP Addresses.
*   **⚙️ Customizable Rules:**
    *   Add your own Regex rules.
    *   **Simple Mode** for those who don't know Regex (Keyword blocking).
    *   Enable/Disable default rules with a single click.
*   **📊 Detailed Dashboard:**
    *   View logs of blocked data (Logs are stored only in browser memory).
    *   Daily and total prevention statistics.
*   **multi-Platform:** Works seamlessly on ChatGPT, Gemini, and Claude AI.

## 📦 Installation (Developer Mode)

If not yet available on the Chrome Web Store, you can install it manually:

1.  Download this project to your computer (as ZIP or via `git clone`).
2.  Open Google Chrome and go to `chrome://extensions`.
3.  Enable **Developer mode** toggle in the top right corner.
4.  Click **Load unpacked**.
5.  Select the `extension` folder inside the downloaded project.
6.  Congratulations! LLM Firewall is now active. 🎉

## 🛠️ How to Use

1.  **Open Dashboard:** Click the shield icon in the browser toolbar and select "Open Full Dashboard".
2.  **Manage Rules:** Go to the "Rules Management" tab to view default rules, add new ones, or disable existing ones.
3.  **Test It:** Go to ChatGPT and try typing a dummy sensitive data (e.g., `4111 1111 1111 1111`). You will see it masked as `[CREDIT_CARD_NO]` instantly.

## 🌍 Supported ID Types & Rules

By default, LLM Firewall comes with a comprehensive set of rules to protect your data. You can enable/disable them individually via the dashboard.

### 💳 Financial
*   **Credit Cards:** Visa, Mastercard, and generic 16-digit card numbers (supports spaces/dashes).
*   **IBAN (International):** Supports all IBAN formats globally.
*   **IBAN (Turkey):** Specific validation for Turkish IBANs.
*   **US Routing Number:** 9-digit ABA routing numbers.

### 🆔 National IDs
*   **🇺🇸 USA:** Social Security Number (SSN).
*   **🇹🇷 Turkey:** T.C. Kimlik No (TCKN).
*   **🇬🇧 UK:** National Insurance Number (NINO).
*   **🇩🇪 Germany:** Tax ID (Steuer-ID).
*   **🇫🇷 France:** INSEE (Social Security Number).
*   **🇮🇹 Italy:** Codice Fiscale.
*   **🇪🇸 Spain:** DNI (National ID) & NIE (Foreigner ID).
*   **🇳🇱 Netherlands:** BSN (Citizen Service Number).
*   **🇵🇱 Poland:** PESEL.
*   **🇪🇺 Nordic Countries:** Unified ID format for Sweden, Norway, Finland, and Denmark (DDMMYY-XXXX).

### 👤 Personal Information
*   **Email Addresses:** Standard email format detection.
*   **Phone Numbers (International):** Detects global phone formats starting with `+` or `00`.
*   **Phone Numbers (Turkey):** Specific validation for TR mobile numbers.

### 🔐 Secrets & Network
*   **AWS Access Keys:** Detects Amazon Web Services access keys (`AKIA...`, `ASIA...`).
*   **Internal IP Addresses:** Blocks private network IPs (`192.168.x.x`, `10.x.x.x`, `172.16-31.x.x`).

## 🤝 Contributing

This project is open-source and contributions are welcome!

1.  Fork this repository.
2.  Create a new feature branch (`git checkout -b feature/NewFeature`).
3.  Commit your changes (`git commit -m 'Add some feature'`).
4.  Push to the branch (`git push origin feature/NewFeature`).
5.  Open a Pull Request (PR).

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---
**Disclaimer:** This extension provides a security layer but does not guarantee 100% protection. Always be cautious when sharing sensitive data with AI models.

