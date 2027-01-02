<?php
header('Content-Type: application/json');
require 'config.php';

function reply($text) {
    echo json_encode(['reply' => $text]);
    exit;
}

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