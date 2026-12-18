
<?php

header("Content-Type: application/json");

function respond($status, $message) {
    http_response_code($status);
    echo json_encode(["message" => $message]);
    exit;
}

// Only accept POST requests.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, "Method not allowed");
}

// Keep configuration outside public_html.
$config = require dirname(__DIR__, 2) . "/mailler-config.php";

$secret = $config["shared_secret"];
$fromEmail = $config["from_email"];
$fromName = $config["from_name"];

// Read the exact request body.
$rawBody = file_get_contents("php://input");

$timestamp = $_SERVER["HTTP_X_MAILLER_TIMESTAMP"] ?? "";
$signature = $_SERVER["HTTP_X_MAILLER_SIGNATURE"] ?? "";

// Validate timestamp.
if (!ctype_digit($timestamp) ||
    abs(time() - (int)$timestamp) > 300) {
    respond(401, "Invalid or expired request");
}

// Verify HMAC signature.
$expectedSignature = hash_hmac(
    "sha256",
    $timestamp . "." . $rawBody,
    $secret
);

if (!hash_equals($expectedSignature, $signature)) {
    respond(401, "Invalid signature");
}

// Parse JSON.
$data = json_decode($rawBody, true);

if (!is_array($data)) {
    respond(400, "Invalid JSON");
}

// Validate required fields.
$required = ["submissionId", "to", "subject", "text"];

foreach ($required as $field) {
    if (empty($data[$field]) || !is_string($data[$field])) {
        respond(400, "Missing or invalid field: " . $field);
    }
}

$to = $data["to"];
$subject = $data["subject"];
$message = $data["text"];

$replyTo = $data["replyTo"] ?? "";

// Validate email addresses.
if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
    respond(400, "Invalid recipient email");
}

if ($replyTo !== "" &&
    !filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
    respond(400, "Invalid reply-to email");
}

// Prevent header injection.
if (preg_match('/[\r\n]/', $subject)) {
    respond(400, "Invalid subject");
}

// Basic payload limits.
if (strlen($rawBody) > 50000) {
    respond(413, "Request too large");
}

$headers = [
    "From" => "$fromName <$fromEmail>",
    "MIME-Version" => "1.0",
    "Content-Type" => "text/plain; charset=UTF-8"
];

if ($replyTo !== "") {
    $headers["Reply-To"] = $replyTo;
}

$headerString = "";

foreach ($headers as $key => $value) {
    $headerString .= "$key: $value\r\n";
}

// Submit message to the cPanel mail system.
$sent = mail(
    $to,
    $subject,
    $message,
    $headerString
);

if (!$sent) {
    respond(502, "The mail server did not accept the message");
}

http_response_code(202);

echo json_encode([
    "success" => true,
    "submissionId" => $data["submissionId"],
    "message" => "Message accepted for processing"
]);

</escape>
