<?php
require_once __DIR__ . '/../src/bootstrap.php';
?>
<?php
$hdrBase = $basePath ?? '../';
$hdrVer = function (string $relPath): string {
  $full = __DIR__ . '/../' . ltrim($relPath, '/');
  return file_exists($full) ? (string) filemtime($full) : '1';
};
$civAssetVersions = [];
foreach (['header', 'department', 'profile'] as $subDir) {
  $dirPath = __DIR__ . '/../assets/js/' . $subDir;
  if (is_dir($dirPath)) {
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dirPath, FilesystemIterator::SKIP_DOTS));
    foreach ($it as $file) {
      if ($file->isFile() && strtolower($file->getExtension()) === 'js') {
        $rel = str_replace('\\', '/', substr($file->getPathname(), strlen(realpath(__DIR__ . '/..')) + 1));
        $civAssetVersions[$rel] = (string) $file->getMTime();
      }
    }
  }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Civentral</title>
  <link rel="icon" type="image/png" href="<?php echo $hdrBase; ?>assets/images/logo.png">
  <link rel="stylesheet" href="<?php echo $hdrBase; ?>assets/css/tailwind.css?v=<?php echo $hdrVer('assets/css/tailwind.css'); ?>">
  <link rel="stylesheet" href="<?php echo $hdrBase; ?>assets/css/header.css?v=<?php echo $hdrVer('assets/css/header.css'); ?>">
  <link rel="stylesheet" href="<?php echo $hdrBase; ?>assets/css/common/civ-toast.css?v=<?php echo $hdrVer('assets/css/common/civ-toast.css'); ?>">
  <link rel="stylesheet" href="<?php echo $hdrBase; ?>assets/vendor/fontawesome/css/all.min.css?v=<?php echo $hdrVer('assets/vendor/fontawesome/css/all.min.css'); ?>">
  <!-- Lucide Icons -->
  <script src="<?php echo $hdrBase; ?>assets/vendor/lucide/lucide.min.js?v=<?php echo $hdrVer('assets/vendor/lucide/lucide.min.js'); ?>"></script>
  <script>
    window.initLucideIcons = function (root) {
      if (!window.lucide || typeof window.lucide.createIcons !== 'function') return;
      if (window._lucideRendering) return;
      window._lucideRendering = true;
      try {
        var target = root || document;
        if (target && target !== document && typeof target.querySelectorAll === 'function') {
          var nodes = target.querySelectorAll('i[data-lucide]');
          if (!nodes.length) return;
        }
        window.lucide.createIcons();
      } catch (e) {
        // Ignore transient DOM mutation errors
      } finally {
        window._lucideRendering = false;
      }
    };

    (function () {
      var timer = null;
      var observerStarted = false;
      function startLucideObserver() {
        if (observerStarted || typeof MutationObserver !== 'function' || !document.body) return;
        observerStarted = true;
        var obs = new MutationObserver(function (mutations) {
          if (window._lucideRendering) return;
          var hasNewLucide = false;
          for (var i = 0; i < mutations.length; i++) {
            var added = mutations[i].addedNodes;
            for (var j = 0; j < added.length; j++) {
              var n = added[j];
              if (n.nodeType === 1 && ((n.tagName === 'I' && n.hasAttribute && n.hasAttribute('data-lucide')) || (n.querySelector && n.querySelector('i[data-lucide]')))) {
                hasNewLucide = true;
                break;
              }
            }
            if (hasNewLucide) break;
          }
          if (!hasNewLucide) return;
          if (timer) clearTimeout(timer);
          timer = setTimeout(function () {
            window.initLucideIcons(document);
          }, 16);
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
          window.initLucideIcons(document);
          startLucideObserver();
        });
      } else {
        window.initLucideIcons(document);
        startLucideObserver();
      }
    })();
  </script>
  <!-- SweetAlert2 & Unified Civentral Toast System -->
  <script src="<?php echo $hdrBase; ?>assets/vendor/sweetalert2/sweetalert2.all.min.js?v=<?php echo $hdrVer('assets/vendor/sweetalert2/sweetalert2.all.min.js'); ?>"></script>
  <script src="<?php echo $hdrBase; ?>assets/js/common/toast-utils.js?v=<?php echo $hdrVer('assets/js/common/toast-utils.js'); ?>"></script>
  <script>
    // Compatibility mapping if scripts call swal() directly
    window.swal = function(arg1, arg2, arg3) {
      if (typeof arg1 === 'object') {
        const iconType = arg1.icon || (arg1.type === 'error' ? 'error' : 'success');
        const isErr = iconType === 'error';
        const isWarn = iconType === 'warning';
        const textMsg = arg1.text || '';
        const derivedTitle = arg1.title || (window.ToastUtils ? window.ToastUtils.deriveModalTitle(textMsg, isErr, isWarn) : '');
        if (window.Swal) {
          Swal.fire({
            title: derivedTitle,
            text: textMsg,
            icon: iconType,
            confirmButtonText: arg1.confirmButtonText || 'OK',
            confirmButtonColor: '#1E3A8A',
            customClass: {
              popup: 'rounded-none dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-2xl',
              confirmButton: 'rounded-none px-6 py-2 font-medium tracking-wide shadow-none bg-[#1E3A8A] text-white',
              cancelButton: 'rounded-none px-6 py-2 font-medium tracking-wide shadow-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }
          });
        }
      } else if (typeof window.showToast === 'function') {
        window.showToast(arg2 || arg1, arg3 || false);
      }
    };
  </script>
  <script>
    window.civentralBasePath = '<?php echo $hdrBase; ?>';
    window.CIVENTRAL_ASSET_VERSIONS = <?php echo json_encode($civAssetVersions, JSON_UNESCAPED_SLASHES); ?>;
    window.CIVENTRAL_CACHE_BUSTER = '<?php echo $hdrVer('assets/js/app.js'); ?>';
    window.CIVENTRAL_SESSION_IDLE_EXPIRED = <?php echo !empty($_SESSION['SESSION_IDLE_EXPIRED']) ? 'true' : 'false'; ?>;
    (function() {
      const savedTheme = localStorage.getItem('civentral_theme');
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    })();
  </script>
</head>
<body class="bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-800 dark:text-slate-100 min-h-screen flex flex-col">

  <header class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-20 px-6 flex items-center justify-between sticky top-0 z-[90] shadow-xs shrink-0">
    <div class="flex items-center space-x-4 text-brand-dark shrink-0">
      <div class="shrink-0 flex items-center justify-center">
        <img src="<?php echo $basePath ?? '../'; ?>assets/images/logo.png" alt="Logo" class="h-16 w-auto object-contain">
      </div>
      <div class="flex flex-col">
        <span class="text-base font-black tracking-[0.15em] uppercase leading-none dark:text-white">CIVENTRAL</span>
        <span class="text-[9px] font-bold text-brand-medium tracking-widest uppercase mt-1">City Government Portal</span>
      </div>
    </div>

    <div class="flex items-center space-x-4">
      
      <div class="hidden md:flex items-center space-x-2 text-slate-500 dark:text-slate-400 font-mono tabular-nums text-xs font-semibold">
        <i class="fa-solid fa-calendar-day text-brand-medium"></i>
        <span id="headerClock" aria-live="polite"><span class="inline-block h-3 w-36 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-none align-middle"></span></span>
      </div>
      
      <div class="hidden md:block h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

      <!-- Inactivity Countdown -->
      <div class="hidden md:flex items-center space-x-2 text-slate-500 dark:text-slate-400 font-mono tabular-nums text-xs font-semibold" title="Session Timeout">
        <i class="fa-solid fa-hourglass-half text-brand-medium"></i>
        <span id="inactivityCountdown">05:00</span>
      </div>
      
      <div class="hidden md:block h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

      <button id="themeToggleBtn" onclick="toggleAppTheme()" class="header-action-btn p-2 text-slate-400 hover:text-brand-dark dark:hover:text-amber-400 cursor-pointer" title="Toggle Light / Dark Mode">
        <i id="themeToggleIcon" class="fa-solid fa-moon text-lg"></i>
      </button>

      <!-- Notification Dropdown -->
      <div class="relative" id="notifDropdownContainer">
        <button id="notifDropdownBtn" onclick="window.civNotif.toggle(event)" class="header-action-btn p-2 text-slate-400 hover:text-brand-dark dark:hover:text-brand-medium cursor-pointer relative" title="System Notifications">
          <i class="fa-solid fa-bell text-lg"></i>
          <span id="notifBadge" class="hidden absolute top-1 right-1 px-1.5 py-0.5 text-[9px] font-black leading-none text-white bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900">0</span>
        </button>
        
        <!-- Notifications Dropdown Menu Card -->
        <div id="notifDropdownMenu" class="hidden absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-[100] transition-all transform scale-95 origin-top-right overflow-hidden flex flex-col">
          <!-- Card Header -->
          <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40 shrink-0">
            <span class="font-black text-slate-800 dark:text-white uppercase tracking-wider text-xs">Notifications</span>
            <button onclick="window.civNotif.markAllRead(event)" class="text-[10px] text-brand-medium hover:text-[#176B87] font-bold transition cursor-pointer">
              Mark all read
            </button>
          </div>

          <!-- Notification Items (Scrollable List) -->
          <div id="notifItemsContainer" class="max-h-[360px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar">
            <div class="py-12 text-center text-slate-400 dark:text-slate-500">
              <i class="fa-solid fa-rotate-notch fa-spin text-xl mb-1.5 text-brand-medium"></i>
              <p class="text-xs font-bold">Syncing notifications...</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
 
       <!-- Interactive Profile Dropdown -->
       <div class="relative">
         <?php 
           $headerAvatarSrc = $headerUser['profile_picture'] ?? 'default-avatar.png';
           if ($headerAvatarSrc !== 'default-avatar.png' && !preg_match('/^(http|https|data:)/i', $headerAvatarSrc)) {
               $headerAvatarSrc = ($basePath ?? '../') . ltrim($headerAvatarSrc, '/');
           }
         ?>
         <button id="profileDropdownBtn" type="button" onclick="toggleProfileDropdown(event)" aria-haspopup="true" aria-expanded="false" aria-controls="profileDropdownMenu" class="flex items-center space-x-2.5 p-1.5 border-0 dark:border-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/70 rounded-none text-left select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40 transition">
            <?php if (!empty($headerUser['profile_picture']) && $headerUser['profile_picture'] !== 'default-avatar.png'): ?>
              <img src="<?php echo htmlspecialchars($headerAvatarSrc); ?>" alt="User Avatar" class="h-8 w-8 rounded-none object-cover border border-brand-border shrink-0">
            <?php else: ?>
              <div class="h-8 w-8 rounded-none bg-brand-light border border-brand-border flex items-center justify-center text-brand-dark font-extrabold text-xs shrink-0">
                <?php echo htmlspecialchars($headerUser['initials']); ?>
              </div>
            <?php endif; ?>
           <div class="hidden sm:flex flex-col">
             <span class="text-xs font-bold text-slate-700 dark:text-slate-200 leading-none"><?php echo htmlspecialchars($headerUser['full_name']); ?></span>
             <span class="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider"><?php echo htmlspecialchars($headerUser['role']); ?></span>
           </div>
           <i class="fa-solid fa-chevron-down text-[9px] text-slate-400 header-profile-chevron" aria-hidden="true"></i>
         </button>
 
         <!-- Dropdown Card -->
         <div id="profileDropdownMenu" role="menu" aria-labelledby="profileDropdownBtn" class="header-profile-menu hidden absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xl py-1 z-[100] text-xs text-slate-600 dark:text-slate-300 opacity-0 origin-top-right">
           <!-- User Header -->
           <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
             <?php if (!empty($headerUser['profile_picture']) && $headerUser['profile_picture'] !== 'default-avatar.png'): ?>
               <img src="<?php echo htmlspecialchars($headerAvatarSrc); ?>" alt="User Avatar" class="h-8 w-8 rounded-lg object-cover border border-brand-border shrink-0">
             <?php else: ?>
               <div class="h-8 w-8 rounded-lg bg-brand-light border border-brand-border flex items-center justify-center text-brand-dark font-extrabold text-xs shrink-0">
                 <?php echo htmlspecialchars($headerUser['initials']); ?>
               </div>
             <?php endif; ?>
             <div class="flex flex-col overflow-hidden">
               <span class="font-bold text-slate-800 dark:text-white truncate"><?php echo htmlspecialchars($headerUser['full_name']); ?></span>
               <span class="text-[9px] font-black text-slate-400 uppercase tracking-wider"><?php echo htmlspecialchars($headerUser['role']); ?></span>
             </div>
           </div>
           
           <!-- Dropdown Items -->
           <div class="py-1">
             <a href="<?php echo $basePath ?? '../'; ?>pages/profile/settings.php?tab=account" class="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition font-medium">
               <i class="fa-solid fa-user-circle text-slate-400 text-[13px]"></i>
               <span>My Profile</span>
             </a>
             <a href="<?php echo $basePath ?? '../'; ?>pages/profile/settings.php?tab=preferences" class="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition font-medium">
               <i class="fa-solid fa-gears text-slate-400 text-[13px]"></i>
               <span>System Settings</span>
             </a>
             <a href="<?php echo $basePath ?? '../'; ?>pages/profile/settings.php?tab=security" class="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition font-medium">
               <i class="fa-solid fa-lock text-slate-400 text-[13px]"></i>
               <span>Change Password</span>
             </a>
             <a href="#" onclick="openLogoutModal(event)" class="flex items-center gap-2.5 px-4 py-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 transition font-medium border-t border-slate-100 dark:border-slate-800 cursor-pointer">
               <i class="fa-solid fa-right-from-bracket text-rose-500 text-[13px]"></i>
               <span>Sign out</span>
             </a>
           </div>
         </div>
       </div>
    </div>
  </header>

    <!-- Logout Confirmation Modal -->
    <div id="logoutModal" class="hidden fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-md transition-opacity opacity-0">
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 transform scale-95 transition-transform duration-200 text-slate-800 dark:text-slate-100">
        <div class="flex items-center justify-center w-12 h-12 mx-auto bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/50 rounded-full mb-4">
          <i class="fa-solid fa-right-from-bracket text-rose-600 dark:text-rose-400 text-xl"></i>
        </div>
        <h3 class="text-base font-black text-slate-900 dark:text-white text-center mb-1">Confirm Sign Out</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 text-center mb-6 leading-relaxed">Are you sure you want to end your active session and sign out?</p>
        
        <div class="flex gap-3">
          <button onclick="closeLogoutModal()" class="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition focus:outline-none cursor-pointer border border-slate-200 dark:border-slate-700">
            Cancel
          </button>
          <a href="<?php echo $basePath ?? '../'; ?>pages/logout.php" class="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl text-center transition focus:outline-none cursor-pointer shadow-xs">
            Yes, Sign Out
          </a>
        </div>
      </div>
    </div>

    <!-- Session Timeout Warning & Resume Modal -->
    <?php include __DIR__ . '/session-timeout-modal.php'; ?>

  <script src="<?php echo $hdrBase; ?>assets/js/app.js?v=<?php echo $hdrVer('assets/js/app.js'); ?>"></script>

  <div class="flex-1 flex relative">