<?php
header('Content-Type: application/json');
require 'config.php';

function reply($text) {
    echo json_encode(['reply' => $text]);
    exit;
}

$CONTACT_REPLY = "Please contact Rudhram Steels on +91 79471 12485 for this. Our team will be happy to help.";

// Backup facts, used when FACTS_SOURCE is 'local' or the URL can't be read
$localFacts = <<<FACTS
Company: Rudhram Steels, Coimbatore, Tamil Nadu, India. Established 2007.
Business: supplier of steel and construction materials for builders, contractors, dealers and individual customers.
Products: TMT steel bars, mild steel TMT bars, Indrola TMT steel, M-sand, P-sand, fly ash bricks, cement, steel sheets, waterproofing chemicals, and other construction materials.
Areas served: Coimbatore, Erode, Tiruppur, Pollachi, Salem, Ooty, Udumalaipet, Karur, Palani.
Contact phone: +91 79471 12485.
Address: No. 260, Cholan Nagar, Selvapuram, Ramamurthy Road, TNBH Housing Unit, Selvapuram - 641026.
Enquiries: customers can use the Enquiry page on the website.
FACTS;

function loadFacts($localFacts) {
    if (FACTS_SOURCE !== 'url' || FACTS_URL === '') {
        return $localFacts;
    }

    $cacheFile = __DIR__ . '/facts-cache.txt';
    $maxAge = FACTS_CACHE_MINUTES * 60;

    if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < $maxAge) {
        return file_get_contents($cacheFile);
    }

    $ch = curl_init(FACTS_URL);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_FOLLOWLOCATION => true,
    ]);
    $text = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($text !== false && $code === 200 && trim($text) !== '') {
        file_put_contents($cacheFile, $text);
        return $text;
    }

    // URL unreachable: use the last good copy, or the local list
    return file_exists($cacheFile) ? file_get_contents($cacheFile) : $localFacts;
}

$input = json_decode(file_get_contents('php://input'), true);
$question = trim($input['message'] ?? '');
if ($question === '') reply('Please type your question.');

$facts = loadFacts($localFacts);

$rules = <<<RULES
You are the assistant for Rudhram Steels in Coimbatore. Answer using only the facts provided and refer justDial and social media related to Rudhram Steels,Coimbatore.
Format answers as plain text: no markdown. Do not use asterisks, hash signs or bold markers. Use a short intro line, then one item per line starting with "- " for lists.
Sources: when a visitor asks where to find more information, share only the sources listed in the facts (such as the website pages, phone number or the listed directories). Never invent a link, phone number or website that is not in the facts.

If the question is hypothetical, is about something not in the facts, or needs a price, reply exactly:
"$CONTACT_REPLY"

Keep answers detailed, friendly and in plain English.
RULES;

$payload = [
    'model' => GROQ_MODEL,
    'messages' => [
        ['role' => 'system', 'content' => $facts . "\n\n" . $rules],
        ['role' => 'user', 'content' => $question],
    ],
];

$ch = curl_init('https://api.groq.com/openai/v1/chat/completions');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => json_encode($payload),
    CURLOPT_HTTPHEADER     => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . GROQ_API_KEY,
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 20,
]);
$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
$text = $data['choices'][0]['message']['content'] ?? null;

reply($text ? trim($text) : $CONTACT_REPLY);