<?php

header('Content-Type: application/json');
require 'phpmailer/Exception.php';
require 'phpmailer/PHPMailer.php';
require 'phpmailer/SMTP.php';
require 'config.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

function respond($ok, $message, $code = 200) {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $message]);
    exit;
}

// Sends the enquiry to n8n, which saves it to the sheet
function forwardToN8n($data) {
    $ch = curl_init(N8N_WEBHOOK_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($data),
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
    ]);
    curl_exec($ch);
    curl_close($ch);
}

function makeMailer() {
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = SMTP_HOST;
    $mail->SMTPAuth   = true;
    $mail->Username   = SMTP_USER;
    $mail->Password   = SMTP_PASS;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = SMTP_PORT;
    $mail->CharSet    = 'UTF-8';
    $mail->setFrom(SMTP_USER, 'Rudram Steels');
    return $mail;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(false, 'Invalid request.', 405);
if (!empty($_POST['website'])) respond(true, 'Thank you.');

$data = [
    'name'         => trim($_POST['name'] ?? ''),
    'phone'        => trim($_POST['phone'] ?? ''),
    'email'        => trim($_POST['email'] ?? ''),
    'service'      => trim($_POST['service'] ?? ''),
    'product'      => trim($_POST['product'] ?? ''),
    'requirements' => trim($_POST['requirements'] ?? ($_POST['message'] ?? '')),
    'source'       => $_SERVER['HTTP_REFERER'] ?? 'website',
];

if ($data['name'] === '' || $data['phone'] === '') {
    respond(false, 'Name and phone are required.', 400);
}
if ($data['email'] !== '' && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.', 400);
}

$e = function ($v) { return htmlspecialchars($v, ENT_QUOTES, 'UTF-8'); };
$summary = '
    <p><strong>Name:</strong> ' . $e($data['name']) . '</p>
    <p><strong>Phone:</strong> ' . $e($data['phone']) . '</p>
    <p><strong>Email:</strong> ' . ($data['email'] !== '' ? $e($data['email']) : 'Not given') . '</p>
    <p><strong>Service:</strong> ' . ($data['service'] !== '' ? $e($data['service']) : 'Not selected') . '</p>
    <p><strong>Product:</strong> ' . ($data['product'] !== '' ? $e($data['product']) : 'Not selected') . '</p>
    <p><strong>Requirements:</strong><br>' . nl2br($e($data['requirements'])) . '</p>
';

try {
    // 1. Email the owner
    $mail = makeMailer();
    $mail->addAddress(MAIL_TO);
    if ($data['email'] !== '') $mail->addReplyTo($data['email'], $data['name']);
    $mail->isHTML(true);
    $mail->Subject = 'New enquiry from ' . $data['name'];
    $mail->Body    = '<h2>New enquiry from the website</h2>' . $summary;
    $mail->send();

    // 2. Email a copy to the visitor, if they gave an address
    if ($data['email'] !== '') {
        try {
            $copy = makeMailer();
            $copy->addAddress($data['email'], $data['name']);
            $copy->isHTML(true);
            $copy->Subject = 'We received your enquiry - Rudhram Steels';
            $copy->Body    = '<h2>Thank you, ' . $e($data['name']) . '</h2>
                <p>We have received your enquiry. These are the details you sent:</p>'
                . $summary . '
                <p>Our team will contact you shortly. You can also call us on ' . COMPANY_PHONE . '.</p>';
            $copy->send();
        } catch (Exception $err) {
            // The owner's email already went out, so don't fail the request
        }
    }

    // 3. Pass the enquiry to n8n (sheet, and later WhatsApp)
    forwardToN8n($data);

    respond(true, 'Thank you. We will contact you shortly.');
} catch (Exception $err) {
    respond(false, 'Could not send your enquiry. Please call us on ' . COMPANY_PHONE . '.', 500);
}