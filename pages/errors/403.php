<?php
if (!headers_sent()) {
    http_response_code(403);
}
$basePath = $basePath ?? '../../';
$twVer = file_exists(__DIR__ . '/../../assets/css/tailwind.css') ? filemtime(__DIR__ . '/../../assets/css/tailwind.css') : '1';
$faVer = file_exists(__DIR__ . '/../../assets/vendor/fontawesome/css/all.min.css') ? filemtime(__DIR__ . '/../../assets/vendor/fontawesome/css/all.min.css') : '1';
$themeVer = file_exists(__DIR__ . '/../../assets/js/public-theme.js') ? filemtime(__DIR__ . '/../../assets/js/public-theme.js') : '1';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>403 Forbidden - Civentral</title>
  <link rel="icon" type="image/png" href="<?php echo htmlspecialchars($basePath); ?>assets/images/logo.png">
  <link rel="stylesheet" href="<?php echo htmlspecialchars($basePath); ?>assets/css/tailwind.css?v=<?php echo $twVer; ?>">
  <link rel="stylesheet" href="<?php echo htmlspecialchars($basePath); ?>assets/vendor/fontawesome/css/all.min.css?v=<?php echo $faVer; ?>">
  <script src="<?php echo htmlspecialchars($basePath); ?>assets/js/public-theme.js?v=<?php echo $themeVer; ?>"></script>
</head>
<body class="bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-800 dark:text-slate-100 min-h-screen flex items-center justify-center p-6">

  <div class="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-8 shadow-xl text-center space-y-6">
    <div class="h-16 w-16 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 mx-auto flex items-center justify-center text-rose-600 dark:text-rose-400">
      <i class="fa-solid fa-shield-cat text-3xl"></i>
    </div>

    <div class="space-y-2">
      <span class="inline-block px-3 py-1 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 font-bold text-[10px] uppercase tracking-widest rounded-none">
        Error 403 • Access Denied
      </span>
      <h1 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">403 Forbidden</h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
        You do not have the required role permissions or security clearance to access this module page or resource.
      </p>
    </div>

    <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
      <a href="<?php echo htmlspecialchars($basePath); ?>pages/dashboard.php" class="flex-1 bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white font-semibold px-4 py-2.5 rounded-none text-xs transition flex items-center justify-center gap-2">
        <i class="fa-solid fa-house text-xs"></i>
        <span>Back to Dashboard</span>
      </a>
      <button type="button" onclick="window.history.back()" class="flex-1 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2.5 rounded-none text-xs transition border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 cursor-pointer">
        <i class="fa-solid fa-arrow-left text-xs"></i>
        <span>Previous Page</span>
      </button>
    </div>
  </div>

</body>
</html>
