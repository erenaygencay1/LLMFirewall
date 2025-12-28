export const DEFAULT_RULES = [
    // --- FINANCIAL ---
    {
      "id": "credit_card",
      "name": "Credit Card Filter",
      "pattern": "\\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14})\\b|\\b(?:\\d{4}[ -]?){3}\\d{4}\\b",
      "replacement": "[CREDIT_CARD_NO]",
      "description": "Detects Visa/Mastercard & Generic 16-digit numbers",
      "category": "Financial"
    },
    {
      "id": "iban_tr",
      "name": "IBAN (TR)",
      "pattern": "TR\\d{2}\\s?(\\d{4}\\s?){5}\\d{2}",
      "replacement": "[IBAN_NUMBER]",
      "description": "Turkish IBAN Number",
      "category": "Financial"
    },
    {
      "id": "iban_intl",
      "name": "IBAN (International)",
      "pattern": "\\b[A-Z]{2}\\d{2}[A-Z0-9]{4}\\d{7}([A-Z0-9]?){0,16}\\b",
      "replacement": "[IBAN_INTL]",
      "description": "International Bank Account Number (EU Standard)",
      "category": "Financial"
    },
    {
      "id": "us_routing",
      "name": "US Bank Routing Number",
      "pattern": "\\b(0[1-9]|[12][0-9]|3[0-2]|6[1-9]|7[0-2]|80)[0-9]{7}\\b",
      "replacement": "[US_ROUTING_NO]",
      "description": "US ABA Routing Number",
      "category": "Financial"
    },

    // --- NATIONAL ID (TURKEY) ---
    {
      "id": "tckn",
      "name": "Turkish ID Number",
      "pattern": "\\b[1-9][0-9]{10}\\b",
      "replacement": "[TR_ID_NO]",
      "description": "Turkish Identity Number (TCKN)",
      "category": "National ID"
    },

    // --- NATIONAL ID (EUROPE) ---
    {
      "id": "uk_nino",
      "name": "UK National Insurance",
      "pattern": "\\b[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]\\s?[0-9]{6}\\s?[A-D]\\b",
      "replacement": "[UK_NINO]",
      "description": "United Kingdom National Insurance Number",
      "category": "National ID"
    },
    {
      "id": "de_tax_id",
      "name": "Germany Tax ID",
      "pattern": "\\b[1-9]\\d{10}\\b",
      "replacement": "[DE_TAX_ID]",
      "description": "German Identification Number (Steuer-ID)",
      "category": "National ID"
    },
    {
      "id": "fr_insee",
      "name": "France INSEE",
      "pattern": "\\b[12][0-9]{2}[0-1][0-9](2[AB]|[0-9]{2})[0-9]{3}[0-9]{3}\\s?[0-9]{2}\\b",
      "replacement": "[FR_INSEE]",
      "description": "French Social Security Number (NIR)",
      "category": "National ID"
    },
    {
      "id": "it_cf",
      "name": "Italy Codice Fiscale",
      "pattern": "\\b[A-Z]{6}\\d{2}[A-Z]\\d{2}[A-Z]\\d{3}[A-Z]\\b",
      "replacement": "[IT_CODICE_FISCALE]",
      "description": "Italian Tax Code (Alphanumeric)",
      "category": "National ID"
    },
    {
      "id": "es_dni",
      "name": "Spain DNI/NIE",
      "pattern": "\\b([X-Z]\\d{7}[A-Z]|\\d{8}[A-Z])\\b",
      "replacement": "[ES_DNI]",
      "description": "Spanish National ID (DNI) or Foreigner ID (NIE)",
      "category": "National ID"
    },
    {
      "id": "nl_bsn",
      "name": "Netherlands BSN",
      "pattern": "\\b\\d{8,9}\\b",
      "replacement": "[NL_BSN]",
      "description": "Netherlands Citizen Service Number",
      "category": "National ID"
    },
    {
      "id": "pl_pesel",
      "name": "Poland PESEL",
      "pattern": "\\b\\d{11}\\b",
      "replacement": "[PL_PESEL]",
      "description": "Polish National Identification Number",
      "category": "National ID"
    },
    {
      "id": "nordic_id",
      "name": "Nordic National ID",
      "pattern": "\\b(0[1-9]|[12]\\d|3[01])(0[1-9]|1[0-2])\\d{2}[-+]?\\d{4,5}\\b",
      "replacement": "[NORDIC_ID]",
      "description": "Sweden, Norway, Finland, Denmark ID formats (DDMMYY-XXXX)",
      "category": "National ID"
    },

    // --- NATIONAL ID (USA) ---
    {
      "id": "us_ssn",
      "name": "US Social Security No",
      "pattern": "\\b(?!000|666|9\\d{2})[0-9]{3}-(?!00)[0-9]{2}-(?!0000)[0-9]{4}\\b",
      "replacement": "[US_SSN]",
      "description": "US Social Security Number",
      "category": "National ID"
    },

    // --- PERSONAL INFO ---
    {
      "id": "email_address",
      "name": "Email Filter",
      "pattern": "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
      "description": "Detects Email addresses",
      "replacement": "[EMAIL_ADDRESS]",
      "category": "Personal Info"
    },
    {
      "id": "phone_tr",
      "name": "Phone Number (TR)",
      "pattern": "(05|5)[0-9]{2}[\\s]?[0-9]{3}[\\s]?[0-9]{2}[\\s]?[0-9]{2}",
      "replacement": "[PHONE_NO]",
      "description": "Turkish Mobile Numbers",
      "category": "Personal Info"
    },
    {
      "id": "phone_intl",
      "name": "Phone Number (International)",
      "pattern": "(?:\\+|00)(?:[0-9] ?){6,14}[0-9]",
      "replacement": "[PHONE_INTL]",
      "description": "International Phone Numbers (Must start with + or 00, 7-15 digits)",
      "category": "Personal Info"
    },

    // --- SECRETS & KEYS ---
    {
      "id": "aws_key",
      "name": "AWS Access Key",
      "pattern": "(AKIA|ASIA)[0-9A-Z]{16}",
      "replacement": "[AWS_SECRET_KEY]",
      "description": "Amazon Web Services API Key",
      "category": "Secrets & Keys"
    },

    // --- NETWORK ---
    {
      "id": "ip_address",
      "name": "Internal IP",
      "pattern": "\\b(?:10\\.|192\\.168\\.|172\\.(?:1[6-9]|2[0-9]|3[0-1])\\.)[0-9]{1,3}\\.[0-9]{1,3}\\b",
      "replacement": "[INTERNAL_IP]",
      "description": "Private Network IP Addresses",
      "category": "Network"
    }
];
