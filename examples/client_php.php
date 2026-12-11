<?php
// Zero-dependency PHP 8.1+ client for https://compliance.bltech.tech
function bltech_post(string $path, array|string $body, string $ct = 'application/json'): array {
    $ch = curl_init("https://compliance.bltech.tech" . $path);
    $headers = ["Content-Type: {$ct}", "Accept: application/json"];
    if ($k = getenv('BLTECH_POLAR_KEY')) { $headers[] = "Authorization: Bearer {$k}"; }
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_POSTFIELDS => is_string($body) ? $body : json_encode($body, JSON_THROW_ON_ERROR),
    ]);
    $out = curl_exec($ch);
    curl_close($ch);
    return json_decode($out, true, 512, JSON_THROW_ON_ERROR);
}
print_r(bltech_post('/v1/validate/siren', ['siren' => '732829320']));
