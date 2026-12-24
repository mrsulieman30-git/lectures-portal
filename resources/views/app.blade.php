<!DOCTYPE html>
<html class="{{ config('portal.edition') === 'uob' ? 'uob' : '' }}" lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}" prefix="og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# website: http://ogp.me/ns/website#">
    <head prefix="og: http://ogp.me/ns#">
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $baseUrl = rtrim(config('app.url', 'https://portal.suliemani.cloud'), '/');
            if (!str_starts_with($baseUrl, 'http')) {
                $baseUrl = 'https://' . $baseUrl;
            }
            $ogImage = $baseUrl . '/images/whatsapp-thumb.jpg';
            $ogCover = $baseUrl . '/images/og-cover.jpg';
            $siteTitle = 'Dr. Mohammad Sulieman — Official Lecture Portal';
            $siteDesc = 'Official academic portal for Dr. Mohammad Sulieman. Access clinical hematology lectures, diagnostic laboratory manuals, and course cabinets.';
            $uob = config('portal.edition') === 'uob';
            $siteName = $uob ? config('portal.name') : 'Dr. Mohammad Sulieman Portal';
            if ($uob) {
                $siteTitle = config('portal.name');
                $siteDesc = 'Lessons, assignments, attendance and results for the University of Bahri Bioinformatics Diploma, Batch 7.';
                $pageUrl = $baseUrl;
                $preview = 'og-home';
                if (request()->is('features')) {
                    $ar = app()->getLocale() === 'ar';
                    $siteTitle = $ar ? 'المعلوماتية الحيوية - بحري: المزايا' : 'Features · '.config('portal.name');
                    $siteDesc = $ar
                        ? 'ملفات المقررات والواجبات والدرجات والحضور والرسائل والجدول الدراسي، بالعربية والإنجليزية.'
                        : 'Course files, assignments, marks, attendance, messages and the timetable for teachers and students, in Arabic and English.';
                    $pageUrl = $baseUrl.'/features'.($ar ? '?lang=ar' : '');
                    $preview = 'og-features';
                }
                $preview = $baseUrl.'/brand/'.$preview.'.jpg';
            }
        @endphp

        @unless($uob)
        <!-- Primary WhatsApp & OpenGraph Image (Must be at the top of <head> for WhatsApp scrapers) -->
        <meta property="og:image" content="{{ $ogImage }}">
        <meta property="og:image:url" content="{{ $ogImage }}">
        <meta property="og:image:secure_url" content="{{ $ogImage }}">
        <meta property="og:image:type" content="image/jpeg">
        <meta property="og:image:width" content="400">
        <meta property="og:image:height" content="400">
        <meta property="og:image:alt" content="Dr. Mohammad Sulieman Emblem">
        <link rel="image_src" href="{{ $ogImage }}">
        <meta name="image" content="{{ $ogImage }}">
        @endunless

        <!-- Open Graph / WhatsApp / Facebook Core Metadata -->
        <meta property="og:site_name" content="{{ $siteName }}">
        <meta property="og:title" content="{{ $siteTitle }}">
        <meta property="og:description" content="{{ $siteDesc }}">
        <meta property="og:type" content="website">
        <meta property="og:url" content="{{ $uob ? $pageUrl : $baseUrl }}">
        @if($uob)
        <meta property="og:image" content="{{ $preview }}">
        <meta property="og:image:secure_url" content="{{ $preview }}">
        <meta property="og:image:type" content="image/jpeg">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="{{ $siteTitle }}">
        <meta name="twitter:image" content="{{ $preview }}">
        @endif

        <!-- Standard Search & Crawler Meta -->
        <title inertia>{{ config('app.name', $siteTitle) }}</title>
        <meta name="title" content="{{ $siteTitle }}">
        <meta name="description" content="{{ $siteDesc }}">
        <meta name="author" content="{{ $uob ? 'Mohamad Sulieman' : 'Dr. Mohammad Sulieman' }}">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <!-- Twitter / X Cards -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:url" content="{{ $uob ? $pageUrl : $baseUrl }}">
        <meta name="twitter:title" content="{{ $siteTitle }}">
        <meta name="twitter:description" content="{{ $siteDesc }}">
        @unless($uob)<meta name="twitter:image" content="{{ $ogCover }}">@endunless

        <!-- PWA Configuration -->
        <link rel="manifest" href="{{ $uob ? '/manifest-uob.webmanifest' : '/manifest.webmanifest' }}">
        <link rel="icon" type="image/png" href="{{ $uob ? '/brand/uob-favicon.png' : '/favicon.png' }}">
        <link rel="shortcut icon" href="{{ $uob ? '/brand/uob-favicon.png' : '/favicon.png' }}">
        <meta name="theme-color" content="{{ $uob ? '#0F766E' : '#ff5e36' }}">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="{{ $uob ? 'UOB Batch 7' : 'Dr. Sulieman Portal' }}">
        @if($uob)
        <link rel="apple-touch-icon" href="/brand/uob-180.png">
        @else
        <link rel="apple-touch-icon" href="/icons/icon-192.png">
        <link rel="apple-touch-icon" sizes="192x192" href="/icons/icon-192.png">
        <link rel="apple-touch-icon" sizes="512x512" href="/icons/icon-512.png">
        @endif

        @if(config('portal.edition') === 'uob')
            {{-- Set light or dark before the first paint so the screen never flashes. --}}
            <script>
                (function () {
                    var saved = localStorage.getItem('portal_theme');
                    if (saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark');
                })();
            </script>
        @endif

        @if(app()->getLocale() === 'ar')
            <link href="https://fonts.bunny.net/css?family=ibm-plex-sans-arabic:400,500,600,700&display=swap" rel="stylesheet" />
        @endif

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet">

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @if(config('portal.edition') === 'uob')
            <div id="boot" style="position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center">
                <span class="dna-loader" role="status" aria-label="Loading">@for($i = 0; $i < 7; $i++)<i></i>@endfor</span>
            </div>
        @endif
        @inertia
    </body>
</html>
