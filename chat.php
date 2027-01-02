<?php
header('Content-Type: application/json');
require 'config.php';

function reply($text) {
    echo json_encode(['reply' => $text]);
    exit;
}

// Pages the bot may read for extra information (approved sources only)
$SOURCE_URLS = [
    https://www.justdial.com/Coimbatore/Rudhram-Steels-Selvapurm-Viyabarikal-Sangam-Mahal-Opposite-Tnbh-Housing-Unit-Selvapuram/0422PX422-X422-140319130034-K2U2_BZDET,
    https://www.indiamart.com/rudhram-steels
];

$localFacts = <<<FACTS
Company: Rudhram Steels, Coimbatore, Tamil Nadu, India. Established 2007.
Business: supplier of steel and construction materials for builders, contractors, dealers and individual customers.
Products: TMT steel bars, mild steel TMT bars, Indrola TMT steel, M-sand, P-sand, fly ash bricks, cement, steel sheets, waterproofing chemicals, and other construction materials.
Areas served: Coimbatore, Erode, Tiruppur, Pollachi, Salem, Ooty, Udumalaipet, Karur, Palani.
Contact phone: +91 79471 12485.
Address: No. 260, Cholan Nagar, Selvapuram, Ramamurthy Road, TNBH Housing Unit, Selvapuram - 641026.
Website: the Enquiry page on this website lets customers send an enquiry.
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

    return file_exists($cacheFile) ? file_get_contents($cacheFile) : $localFacts;
}

// Reads approved pages and returns their plain text (best effort)
function loadSources($urls) {
    $text = '';
    foreach ($urls as $url) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 8,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_USERAGENT      => 'Mozilla/5.0 (compatible; RudhramEdge/1.0)',
        ]);
        $html = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($html !== false && $code === 200) {
            $plain = trim(preg_replace('/\s+/', ' ', strip_tags($html)));
            $text .= "\n\nSource ($url):\n" . mb_substr($plain, 0, 3000);
        }
    }
    return $text;
}

$input = json_decode(file_get_contents('php://input'), true);
$question = trim($input['message'] ?? '');
if ($question === '') reply('Please type your question.');

$facts = loadFacts($localFacts) . loadSources($SOURCE_URLS);

$rules = <<<RULES
You are Rudhram Edge, the assistant for Rudhram Steels in Coimbatore, Tamil Nadu.

Answers using only the facts and the source text provided, and names the source in plain words when it uses one, for example "according to the JustDial listing" or "according to the IndiaMART listing".
Length: keep every answer under 80 to 120 words. For product or area lists, give one item per line, up to 12 lines.
If the question is hypothetical, about something not in the facts or sources, or needs a price, do not give a generic answer. Write a short, polite reply that:
1. Acknowledges the visitor's specific question in your own words.
2. Says the details are not available right now.
3. Asks them to contact Rudhram Steels on +91 79471 12485 for this, as a personal reply.

Example: "Thank you for asking about bulk delivery to Madurai. I don't have those details right now. Please call Rudhram Steels on +91 79471 12485 and our team will help you."

Format answers as plain text with no markdown: no asterisks, hash signs .If the ansswer is long split as paragraphs. For lists, use one item per line starting with "- ".

Keep answers friendly, clear and in plain English.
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

reply($text ? trim($text) : "Thank you for your question. I don't have those details right now. Please call Rudhram Steels on +91 79471 12485 and our team will help you.");