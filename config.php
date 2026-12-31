
<?php
define('SMTP_HOST', getenv('SMTP_HOST') ?: 'smtp.gmail.com');
define('SMTP_PORT', (int) (getenv('SMTP_PORT') ?: 587));
define('SMTP_USER', getenv('SMTP_USER') ?: '');
define('SMTP_PASS', getenv('SMTP_PASS') ?: '');

define('MAIL_TO', getenv('MAIL_TO') ?: '');
define('COMPANY_PHONE', '+91 79471 12485');

define('FACTS_SOURCE', getenv('FACTS_SOURCE') ?: 'local');
define('FACTS_URL', getenv('FACTS_URL') ?: '');
define('FACTS_CACHE_MINUTES', 10);

define('GROQ_API_KEY', getenv('GROQ_API_KEY') ?: '');
define('GROQ_MODEL', getenv('GROQ_MODEL') ?: 'openai/gpt-oss-120b');