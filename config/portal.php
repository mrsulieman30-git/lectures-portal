<?php

// One codebase, two editions: "cabinet" (the original portal) and "uob".
return [
    'edition' => env('PORTAL_EDITION', 'cabinet'),
    'name' => env('PORTAL_NAME', 'Dr. Mohammad Sulieman'),
    'tagline' => env('PORTAL_TAGLINE', 'Medical Laboratory Sciences & Hematology Academic Cabinet'),
    // Class times are written in this zone.
    'timezone' => env('PORTAL_TIMEZONE', 'Africa/Khartoum'),
    // Marks, results release and attendance.
    'academics' => env('PORTAL_EDITION', 'cabinet') === 'uob',
];
