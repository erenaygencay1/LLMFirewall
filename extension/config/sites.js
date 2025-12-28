// LLM Guard - Configuration
// Supported sites and DOM selectors are defined here.

const SITE_CONFIG = {
  chatgpt: {
    domain: 'chatgpt.com',
    inputSelector: '#prompt-textarea', // Textarea
  },
  gemini: {
    domain: 'gemini.google.com',
    
    inputSelector: 'div[contenteditable="true"], div[role="textbox"], .ql-editor, [g_editable="true"]', 
  },
  claude: {
    domain: 'claude.ai',
    inputSelector: 'div[contenteditable="true"]', // Rich Text (Div)
  }
};
