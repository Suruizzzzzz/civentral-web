<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$settingsCssPath = __DIR__ . '/../../assets/css/profile/settings.css';
$settingsCssVer = file_exists($settingsCssPath) ? filemtime($settingsCssPath) : '1';
?>

<link rel="stylesheet" href="../../assets/css/profile/settings.css?v=<?php echo $settingsCssVer; ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto min-w-0">

  <!-- Page Header -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Account &amp; System Settings
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Manage your personal profile, credentials, security policies, and Civentral portal display preferences.
      </p>
    </div>
  </div>

  <!-- Unified Settings 2-Column Responsive Workspace -->
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

    <!-- Left Column: Sticky Sub-Nav Menu (lg:col-span-3, ~25%) -->
    <aside class="lg:col-span-3 lg:sticky lg:top-24 self-start">
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xs p-2 space-y-1">

        <!-- Tab Button 1: Account -->
        <button type="button" onclick="switchSettingsTab('account')" id="navTabAccount"
          class="settings-nav-item is-active w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 bg-[#EFF6FF] dark:bg-[#172554]/40 text-[#1E3A8A] dark:text-[#93C5FD] border-l-[#1E3A8A] dark:border-l-[#93C5FD] font-bold">
          <i data-lucide="circle-user" stroke-width="1.75" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true"></i>
          <div class="min-w-0">
            <p class="text-xs font-bold">Account</p>
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Personal &amp; official profile details</p>
          </div>
        </button>

        <!-- Tab Button 2: Security -->
        <button type="button" onclick="switchSettingsTab('security')" id="navTabSecurity"
          class="settings-nav-item w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white">
          <i data-lucide="lock" stroke-width="1.75" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true"></i>
          <div class="min-w-0">
            <p class="text-xs font-bold">Security</p>
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Password &amp; session credentials</p>
          </div>
        </button>

        <!-- Tab Button 3: Preferences -->
        <button type="button" onclick="switchSettingsTab('preferences')" id="navTabPreferences"
          class="settings-nav-item w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white">
          <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true"></i>
          <div class="min-w-0">
            <p class="text-xs font-bold">Preferences</p>
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Theme mode &amp; appearance</p>
          </div>
        </button>

      </div>
    </aside>

    <!-- Right Column: Content Canvas (lg:col-span-9, ~75%) -->
    <div class="lg:col-span-9 space-y-6">

      <!-- ========================================================================= -->
      <!-- PANE 1: ACCOUNT (Profile Identity, Avatar, Contact Details)               -->
      <!-- ========================================================================= -->
      <div id="tab-account" class="settings-tab-pane space-y-6">
        <!-- Account Skeleton State -->
        <div id="accountSkeletonState" class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start" aria-hidden="true">
          <div class="xl:col-span-4 space-y-5">
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
              <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-5 py-3.5">
                <div class="settings-skeleton h-3 w-28 rounded-none"></div>
              </div>
              <div class="p-6 flex flex-col items-center gap-5">
                <div class="settings-skeleton-navy w-32 h-32 rounded-full"></div>
                <div class="flex flex-col items-center gap-2 w-full">
                  <div class="settings-skeleton h-4 w-36 rounded-none"></div>
                  <div class="settings-skeleton-navy h-4 w-28 rounded-none"></div>
                </div>
                <div class="w-full space-y-2">
                  <div class="settings-skeleton h-9 w-full rounded-none"></div>
                  <div class="settings-skeleton h-9 w-full rounded-none"></div>
                </div>
                <div class="settings-skeleton h-6 w-40 rounded-none"></div>
              </div>
            </div>
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
              <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-5 py-3.5">
                <div class="settings-skeleton h-3 w-32 rounded-none"></div>
              </div>
              <div class="p-5 space-y-4">
                <div class="flex justify-between"><div class="settings-skeleton h-3 w-20 rounded-none"></div><div class="settings-skeleton h-3 w-24 rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex justify-between"><div class="settings-skeleton h-3 w-14 rounded-none"></div><div class="settings-skeleton h-3 w-28 rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex justify-between"><div class="settings-skeleton h-3 w-20 rounded-none"></div><div class="settings-skeleton h-3 w-32 rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex justify-between"><div class="settings-skeleton h-3 w-24 rounded-none"></div><div class="settings-skeleton-navy h-4 w-16 rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex justify-between"><div class="settings-skeleton h-3 w-20 rounded-none"></div><div class="settings-skeleton h-3 w-24 rounded-none"></div></div>
              </div>
            </div>
          </div>
          <div class="xl:col-span-8 space-y-5">
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
              <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="settings-skeleton-navy h-7 w-7 rounded-none"></div>
                  <div class="space-y-1.5">
                    <div class="settings-skeleton h-3.5 w-28 rounded-none"></div>
                    <div class="settings-skeleton h-2.5 w-44 rounded-none"></div>
                  </div>
                </div>
                <div class="settings-skeleton h-5 w-24 rounded-none"></div>
              </div>
              <div class="p-6 space-y-6">
                <div class="space-y-2"><div class="settings-skeleton h-3 w-24 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div><div class="settings-skeleton h-3 w-3/4 rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="space-y-2"><div class="settings-skeleton h-3 w-28 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div><div class="settings-skeleton h-3 w-2/3 rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="space-y-2"><div class="settings-skeleton h-3 w-32 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div><div class="settings-skeleton h-12 w-full rounded-none"></div></div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="space-y-2"><div class="settings-skeleton h-3 w-36 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div></div>
              </div>
            </div>
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs px-6 py-4 flex items-center justify-between gap-4">
              <div class="settings-skeleton h-3 w-64 rounded-none"></div>
              <div class="flex items-center gap-2.5">
                <div class="settings-skeleton h-9 w-32 rounded-none"></div>
                <div class="settings-skeleton-navy h-9 w-28 rounded-none"></div>
              </div>
            </div>
          </div>
        </div>

        <div id="accountRealContent" class="hidden grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

          <!-- Left Side: Avatar Card & Account Summary (xl:col-span-4) -->
          <div class="xl:col-span-4 space-y-5">

            <!-- Profile Avatar Card -->
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
              <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-5 py-3.5 flex items-center gap-2">
                <i data-lucide="circle-user" stroke-width="1.75" class="w-4 h-4 shrink-0 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                <span class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Profile Avatar</span>
              </div>
              <div class="p-6 flex flex-col items-center gap-5">

                <div id="avatarWrapper"
                     class="relative group cursor-pointer w-32 h-32 shrink-0"
                     onclick="document.getElementById('avatarFileInput').click()"
                     title="Click to change photo">
                  <img
                    id="avatarPreview"
                    src="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%20128%20128%27%3E%3Crect%20width%3D%27128%27%20height%3D%27128%27%20fill%3D%27%231E3A8A%27%2F%3E%3Ctext%20x%3D%2750%25%27%20y%3D%2754%25%27%20dominant-baseline%3D%27middle%27%20text-anchor%3D%27middle%27%20fill%3D%27%23ffffff%27%20font-family%3D%27Inter%2Csans-serif%27%20font-size%3D%2752%27%20font-weight%3D%27700%27%3EU%3C%2Ftext%3E%3C%2Fsvg%3E"
                    alt="Profile Avatar"
                    class="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-slate-800 shadow-lg ring-2 ring-slate-200 dark:ring-slate-700 transition-all duration-300 group-hover:ring-[#1E3A8A]"
                  >
                  <div class="absolute inset-0 rounded-full bg-slate-900/55 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-1.5 backdrop-blur-sm">
                    <i data-lucide="camera" stroke-width="1.75" class="w-5 h-5 text-white drop-shadow" aria-hidden="true"></i>
                    <span class="text-white text-[9px] font-black uppercase tracking-widest leading-none">Change Photo</span>
                  </div>
                </div>

                <input type="file" id="avatarFileInput" accept="image/jpeg, image/png, image/webp" class="hidden" onchange="previewAvatar(event)">

                <div class="text-center space-y-1.5 w-full">
                  <p id="sidebarName" class="text-sm font-black text-slate-800 dark:text-white tracking-tight break-words">—</p>
                  <span id="sidebarRole" class="inline-block max-w-full text-[9px] font-black uppercase tracking-widest text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#BFDBFE]/80 dark:border-[#1E3A8A]/60 px-2.5 py-0.5 rounded-none break-words">—</span>
                </div>

                <div class="w-full space-y-2">
                  <button type="button" onclick="document.getElementById('avatarFileInput').click()"
                    data-popover-title="Upload New Image"
                    data-popover-subtitle="Upload JPG, PNG, or WebP (max 2MB)"
                    data-popover-icon="upload"
                    data-popover-tone="navy"
                    class="settings-popover-trigger w-full bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-bold px-4 py-2.5 rounded-none text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-xs">
                    <i data-lucide="upload" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                    <span>Upload New Image</span>
                  </button>
                  <button type="button" onclick="removePhoto()"
                    data-popover-title="Remove Photo"
                    data-popover-subtitle="Revert avatar back to initials"
                    data-popover-icon="trash-2"
                    data-popover-tone="rose"
                    class="settings-popover-trigger w-full border border-red-200 dark:border-red-900/60 bg-white dark:bg-transparent hover:bg-red-50 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 font-bold px-4 py-2.5 rounded-none text-xs flex items-center justify-center gap-2 cursor-pointer transition">
                    <i data-lucide="trash-2" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                    <span>Remove Photo</span>
                  </button>
                </div>

                <p class="text-[10px] text-slate-400 dark:text-slate-500 text-center leading-relaxed font-medium">
                  Supported formats: <span class="font-black text-slate-500 dark:text-slate-400">JPG, PNG, WebP</span>.<br>
                  Max file size: <span class="font-black text-slate-500 dark:text-slate-400">2MB</span>.
                </p>
              </div>
            </div>

            <!-- Account Summary Card -->
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
              <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-5 py-3.5 flex items-center gap-2">
                <i data-lucide="id-card" stroke-width="1.75" class="w-4 h-4 shrink-0 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                <span class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Account Summary</span>
              </div>
              <div class="p-5 space-y-3.5">
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="text-slate-400 font-semibold shrink-0">Employee ID</span>
                  <span id="summaryEmpId" class="font-black text-slate-700 dark:text-slate-200 font-mono tracking-wider text-right break-all">—</span>
                </div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="text-slate-400 font-semibold shrink-0">Role</span>
                  <span id="summaryRole" class="font-black text-slate-700 dark:text-slate-200 text-right break-words">—</span>
                </div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="text-slate-400 font-semibold shrink-0">Department</span>
                  <span id="summaryDept" class="font-black text-slate-700 dark:text-slate-200 text-right break-words">—</span>
                </div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="text-slate-400 font-semibold shrink-0">Account Status</span>
                  <span id="summaryStatus" class="inline-flex items-center gap-1.5 text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 font-black px-2 py-0.5 rounded-none text-[9px] uppercase tracking-wider shrink-0">
                    <span class="h-1.5 w-1.5 rounded-full bg-[#1E3A8A] dark:bg-[#60A5FA] animate-pulse"></span>
                    <span>Active</span>
                  </span>
                </div>
                <div class="border-t border-slate-100 dark:border-slate-800"></div>
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="text-slate-400 font-semibold shrink-0">Member Since</span>
                  <span id="summaryMemberSince" class="font-black text-slate-700 dark:text-slate-200 text-right tabular-nums">—</span>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Side: Editable Details & Form Actions (xl:col-span-8) -->
          <div class="xl:col-span-8 space-y-5">
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
              <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#BFDBFE]/80 dark:border-[#1E3A8A]/60 flex items-center justify-center shrink-0">
                    <i data-lucide="user" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                  </div>
                  <div>
                    <span class="text-xs font-black text-slate-700 dark:text-slate-200 block leading-none tracking-tight">Profile Details</span>
                    <span class="text-[9px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Identity &amp; Contact Information</span>
                  </div>
                </div>
                <span class="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-none">Profile Details</span>
              </div>

              <div class="p-6 space-y-6">

                <!-- Full Name (Read-Only) -->
                <div class="space-y-2">
                  <div class="flex items-center gap-2">
                    <label for="fieldFullName" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Full Name</label>
                    <span tabindex="0"
                      data-popover-title="Read-Only Field"
                      data-popover-subtitle="Name modifications require Superadmin validation via IT Support"
                      data-popover-icon="lock"
                      data-popover-tone="amber"
                      class="settings-popover-trigger cursor-help inline-flex items-center text-amber-500">
                      <i data-lucide="lock" stroke-width="1.75" class="w-3 h-3" aria-hidden="true"></i>
                    </span>
                    <span tabindex="0"
                      data-popover-title="Read-Only Field"
                      data-popover-subtitle="Name modifications require Superadmin validation via IT Support"
                      data-popover-icon="lock"
                      data-popover-tone="amber"
                      class="settings-popover-trigger cursor-help text-[9px] font-black text-amber-600 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 px-2 py-0.5 rounded-none uppercase tracking-wider">Read-Only</span>
                  </div>
                  <div class="relative">
                    <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600 pointer-events-none">
                      <i data-lucide="user-check" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                    </span>
                    <input type="text" id="fieldFullName" value="" placeholder="Staff Account" readonly disabled
                      class="pl-10 pr-10 py-3 border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 rounded-none text-xs w-full font-bold text-slate-400 dark:text-slate-400 cursor-not-allowed select-none">
                    <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600 pointer-events-none">
                      <i data-lucide="lock" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
                    </span>
                  </div>
                  <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed">
                    This field is managed by system administrators. Submit a request to <span class="font-black text-[#1E3A8A] dark:text-[#93C5FD]">it-support@civentral.gov.ph</span> for name corrections.
                  </p>
                </div>

                <div class="border-t border-slate-100 dark:border-slate-800"></div>

                <!-- Contact Number -->
                <div class="space-y-2">
                  <label for="fieldPhone" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Contact Number</label>
                  <div class="relative">
                    <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <i data-lucide="phone" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                    </span>
                    <input type="tel" id="fieldPhone" value="" placeholder="Enter contact number (e.g. +63 9XX XXX XXXX)"
                      class="pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none text-xs w-full font-semibold text-slate-700 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] focus:ring-0 transition placeholder:text-slate-300 dark:placeholder:text-slate-600">
                  </div>
                  <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Enter your active mobile number for official system notifications and recovery.</p>
                </div>

                <div class="border-t border-slate-100 dark:border-slate-800"></div>

                <!-- Email Address -->
                <div class="space-y-2">
                  <div class="flex items-center gap-2">
                    <label for="fieldEmail" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Email Address</label>
                    <span tabindex="0"
                      data-popover-title="Official Email"
                      data-popover-subtitle="Changes trigger a confirmation link to verify your new address"
                      data-popover-icon="shield-check"
                      data-popover-tone="navy"
                      class="settings-popover-trigger cursor-help text-[9px] font-black text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE]/80 dark:border-[#1E3A8A]/60 px-2 py-0.5 rounded-none uppercase tracking-wider">Official Email</span>
                  </div>
                  <div class="relative">
                    <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <i data-lucide="mail" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                    </span>
                    <input type="email" id="fieldEmail" value="" placeholder="Enter official email (e.g. name@civentral.gov.ph)"
                      class="pl-10 pr-12 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none text-xs w-full font-semibold text-slate-700 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] focus:ring-0 transition placeholder:text-slate-300 dark:placeholder:text-slate-600">
                    <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1E3A8A] dark:text-[#93C5FD] pointer-events-none">
                      <i data-lucide="shield-check" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
                    </span>
                  </div>
                  <div class="flex items-start gap-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 border-l-2 border-l-[#1E3A8A] rounded-none px-3.5 py-2.5">
                    <i data-lucide="info" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0 mt-0.5" aria-hidden="true"></i>
                    <p class="text-[10px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                      Updates to official municipal email addresses will trigger an <strong class="text-slate-800 dark:text-white">activation link</strong> to the new address before applying. Your current address remains active until confirmed.
                    </p>
                  </div>
                </div>

                <div class="border-t border-slate-100 dark:border-slate-800"></div>

                <!-- Job Title / Position -->
                <div class="space-y-2">
                  <label for="fieldPosition" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Job Title / Position</label>
                  <div class="relative">
                    <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <i data-lucide="briefcase" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                    </span>
                    <input type="text" id="fieldPosition" value="" placeholder="Enter official position (e.g. Department Head, IT Officer)"
                      class="pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none text-xs w-full font-semibold text-slate-700 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] focus:ring-0 transition placeholder:text-slate-300 dark:placeholder:text-slate-600">
                  </div>
                </div>

              </div>
            </div>

            <!-- Form Action Footer -->
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p class="text-[10px] text-slate-400 font-semibold leading-relaxed inline-flex items-center gap-1.5">
                <i data-lucide="info" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
                <span>Changes are saved to your profile upon clicking <strong class="text-slate-600 dark:text-slate-300">Save Settings</strong>. Unsaved inputs will be discarded.</span>
              </p>
              <div class="flex items-center gap-2.5 shrink-0">
                <button type="button" onclick="discardChanges()"
                  data-popover-title="Discard Changes"
                  data-popover-subtitle="Reset unsaved edits in this tab"
                  data-popover-icon="rotate-ccw"
                  data-popover-tone="navy"
                  class="settings-popover-trigger border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-4 py-2.5 rounded-none text-xs flex items-center gap-2 cursor-pointer transition">
                  <i data-lucide="rotate-ccw" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                  <span>Discard Changes</span>
                </button>
                <button type="button" onclick="saveSettings()" id="saveSettingsBtn"
                  data-popover-title="Save Settings"
                  data-popover-subtitle="Persist profile and preference changes"
                  data-popover-icon="save"
                  data-popover-tone="navy"
                  class="settings-popover-trigger bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-medium px-5 py-2.5 rounded-none text-xs flex items-center gap-2 cursor-pointer transition shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40">
                  <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                  <span>Save Settings</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- PANE 2: SECURITY (Credentials, Password Update, Active Sessions)          -->
      <!-- ========================================================================= -->
      <div id="tab-security" class="settings-tab-pane hidden space-y-6">
        <!-- Security Skeleton State -->
        <div id="securitySkeletonState" class="space-y-6" aria-hidden="true">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-5 space-y-2.5"><div class="settings-skeleton h-3 w-28 rounded-none"></div><div class="settings-skeleton h-5 w-24 rounded-none"></div><div class="settings-skeleton h-2.5 w-full rounded-none"></div></div>
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-5 space-y-2.5"><div class="settings-skeleton h-3 w-24 rounded-none"></div><div class="settings-skeleton h-5 w-20 rounded-none"></div><div class="settings-skeleton h-2.5 w-full rounded-none"></div></div>
            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-5 space-y-2.5"><div class="settings-skeleton h-3 w-28 rounded-none"></div><div class="settings-skeleton-navy h-4 w-36 rounded-none"></div><div class="settings-skeleton h-2.5 w-full rounded-none"></div></div>
          </div>
          <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none overflow-hidden">
            <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex justify-between"><div class="settings-skeleton h-4 w-44 rounded-none"></div><div class="settings-skeleton h-5 w-20 rounded-none"></div></div>
            <div class="p-6 space-y-6">
              <div class="space-y-2"><div class="settings-skeleton h-3 w-28 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div></div>
              <div class="space-y-2"><div class="settings-skeleton h-3 w-24 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div></div>
              <div class="space-y-2"><div class="settings-skeleton h-3 w-36 rounded-none"></div><div class="settings-skeleton h-10 w-full rounded-none"></div></div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200/60 dark:border-slate-800 px-6 py-4 flex justify-between"><div class="settings-skeleton h-3 w-48 rounded-none"></div><div class="settings-skeleton-navy h-9 w-36 rounded-none"></div></div>
          </div>
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none px-4 py-3"><div class="settings-skeleton h-3 w-3/4 rounded-none"></div></div>
        </div>

        <div id="securityRealContent" class="hidden space-y-6">

          <!-- Active Session & Security Metrics Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <!-- Last Active Card -->
            <div tabindex="0"
              data-popover-title="Last Active Session"
              data-popover-subtitle="Recorded timestamp of your most recent authenticated session"
              data-popover-icon="history"
              data-popover-tone="navy"
              class="settings-popover-trigger bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-5 shadow-xs space-y-1.5 cursor-help">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Last Active Session</span>
                <i data-lucide="history" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0" aria-hidden="true"></i>
              </div>
              <div class="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                <span id="profileLastLogin">—</span>
              </div>
              <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Recorded timestamp of last portal authorization</p>
            </div>

            <!-- Total Logins Card -->
            <div tabindex="0"
              data-popover-title="Total Logins"
              data-popover-subtitle="Cumulative successful portal sign-ins recorded on this account"
              data-popover-icon="log-in"
              data-popover-tone="navy"
              class="settings-popover-trigger bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-5 shadow-xs space-y-1.5 cursor-help">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Logins</span>
                <i data-lucide="log-in" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0" aria-hidden="true"></i>
              </div>
              <div class="text-sm font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">
                <span id="profileTotalLogins">—</span>
              </div>
              <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Aggregated successful authentication count</p>
            </div>

            <!-- Session Security Card -->
            <div tabindex="0"
              data-popover-title="Session Security"
              data-popover-subtitle="OTP-verified session protected with AES-256 transport encryption"
              data-popover-icon="shield-check"
              data-popover-tone="navy"
              class="settings-popover-trigger bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-5 shadow-xs space-y-1.5 cursor-help">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Session Security</span>
                <span class="h-2 w-2 rounded-full bg-[#1E3A8A] dark:bg-[#60A5FA] animate-pulse"></span>
              </div>
              <div class="text-xs font-black text-[#1E3A8A] dark:text-[#93C5FD] uppercase tracking-wider">
                Active 2FA Protected
              </div>
              <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Session token encrypted with AES-256 standard</p>
            </div>
          </div>

          <!-- Change Password Form Card -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">

            <!-- Card Header -->
            <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE]/80 dark:border-[#1E3A8A]/60 flex items-center justify-center shrink-0">
                  <i data-lucide="key" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="text-xs font-black text-slate-700 dark:text-slate-200 block leading-none tracking-tight">Credential Security Update</span>
                  <span class="text-[9px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Verify current password and set your new credentials</span>
                </div>
              </div>
              <span tabindex="0"
                data-popover-title="Encrypted Credential Update"
                data-popover-subtitle="Credentials are verified and securely hashed before updating"
                data-popover-icon="lock"
                data-popover-tone="navy"
                class="settings-popover-trigger cursor-help text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-none">Encrypted</span>
            </div>

            <!-- Form Body -->
            <div class="p-6 space-y-6">

              <!-- Current Password -->
              <div class="space-y-2">
                <label for="currentPassword" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Current Password
                </label>
                <div class="relative">
                  <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <i data-lucide="lock" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                  </span>
                  <input
                    type="password"
                    id="currentPassword"
                    placeholder="Enter your current account password"
                    autocomplete="current-password"
                    class="pl-10 pr-11 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none text-xs w-full font-semibold text-slate-700 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] focus:ring-0 transition placeholder:text-slate-300 dark:placeholder:text-slate-600 tracking-widest"
                  >
                  <button
                    type="button"
                    onclick="toggleVisibility('currentPassword', 'eyeCurrentPassword')"
                    class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer focus:outline-none"
                    aria-label="Toggle current password visibility"
                    tabindex="-1">
                    <i id="eyeCurrentPassword" data-lucide="eye" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                  </button>
                </div>
              </div>

              <div class="border-t border-slate-100 dark:border-slate-800"></div>

              <!-- New Password -->
              <div class="space-y-2">
                <label for="newPassword" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  New Password
                </label>
                <div class="relative">
                  <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <i data-lucide="key" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                  </span>
                  <input
                    type="password"
                    id="newPassword"
                    placeholder="Create a strong new password"
                    autocomplete="new-password"
                    oninput="checkPasswordStrength()"
                    class="pl-10 pr-11 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none text-xs w-full font-semibold text-slate-700 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] focus:ring-0 transition placeholder:text-slate-300 dark:placeholder:text-slate-600 tracking-widest"
                  >
                  <button
                    type="button"
                    onclick="toggleVisibility('newPassword', 'eyeNewPassword')"
                    class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer focus:outline-none"
                    aria-label="Toggle new password visibility"
                    tabindex="-1">
                    <i id="eyeNewPassword" data-lucide="eye" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                  </button>
                </div>

                <!-- Password Strength Progress Bar -->
                <div class="pt-1 space-y-1.5">
                  <div class="flex gap-1">
                    <div id="strengthBar1" class="h-1 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 transition-all duration-300"></div>
                    <div id="strengthBar2" class="h-1 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 transition-all duration-300"></div>
                    <div id="strengthBar3" class="h-1 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 transition-all duration-300"></div>
                    <div id="strengthBar4" class="h-1 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 transition-all duration-300"></div>
                    <div id="strengthBar5" class="h-1 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 transition-all duration-300"></div>
                  </div>
                  <p id="strengthLabel" class="text-[10px] font-bold text-slate-300 dark:text-slate-600 leading-none tracking-wide">Enter a password to evaluate strength</p>
                </div>

                <!-- Live Validation Checks (Collapsed until focus or input on New Password) -->
                <div id="liveValidationChecksBox" aria-hidden="true" class="live-checks-panel bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-none px-4 space-y-2">
                  <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-3">Live Validation Checks</p>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div id="rule-length" class="flex items-center gap-2 text-[10px] font-semibold text-slate-400 transition-all duration-200">
                      <span id="icon-length" class="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 transition-all duration-200">
                        <i data-lucide="minus" stroke-width="2" class="w-2.5 h-2.5 text-slate-400" aria-hidden="true"></i>
                      </span>
                      <span>At least 8 characters</span>
                    </div>
                    <div id="rule-upper" class="flex items-center gap-2 text-[10px] font-semibold text-slate-400 transition-all duration-200">
                      <span id="icon-upper" class="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 transition-all duration-200">
                        <i data-lucide="minus" stroke-width="2" class="w-2.5 h-2.5 text-slate-400" aria-hidden="true"></i>
                      </span>
                      <span>One uppercase letter (A-Z)</span>
                    </div>
                    <div id="rule-lower" class="flex items-center gap-2 text-[10px] font-semibold text-slate-400 transition-all duration-200">
                      <span id="icon-lower" class="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 transition-all duration-200">
                        <i data-lucide="minus" stroke-width="2" class="w-2.5 h-2.5 text-slate-400" aria-hidden="true"></i>
                      </span>
                      <span>One lowercase letter (a-z)</span>
                    </div>
                    <div id="rule-number" class="flex items-center gap-2 text-[10px] font-semibold text-slate-400 transition-all duration-200">
                      <span id="icon-number" class="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 transition-all duration-200">
                        <i data-lucide="minus" stroke-width="2" class="w-2.5 h-2.5 text-slate-400" aria-hidden="true"></i>
                      </span>
                      <span>One number (0-9)</span>
                    </div>
                    <div id="rule-special" class="flex items-center gap-2 text-[10px] font-semibold text-slate-400 transition-all duration-200 sm:col-span-2">
                      <span id="icon-special" class="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 transition-all duration-200">
                        <i data-lucide="minus" stroke-width="2" class="w-2.5 h-2.5 text-slate-400" aria-hidden="true"></i>
                      </span>
                      <span>One special character (!@#$&amp;*)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="border-t border-slate-100 dark:border-slate-800"></div>

              <!-- Confirm New Password -->
              <div class="space-y-2">
                <label for="confirmPassword" class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Confirm New Password
                </label>
                <div class="relative">
                  <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <i data-lucide="check-check" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                  </span>
                  <input
                    type="password"
                    id="confirmPassword"
                    placeholder="Re-enter your new password"
                    autocomplete="new-password"
                    oninput="checkConfirmMatch()"
                    class="pl-10 pr-11 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none text-xs w-full font-semibold text-slate-700 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] focus:ring-0 transition placeholder:text-slate-300 dark:placeholder:text-slate-600 tracking-widest"
                  >
                  <button
                    type="button"
                    onclick="toggleVisibility('confirmPassword', 'eyeConfirmPassword')"
                    class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer focus:outline-none"
                    aria-label="Toggle confirm password visibility"
                    tabindex="-1">
                    <i id="eyeConfirmPassword" data-lucide="eye" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
                  </button>
                </div>
                <!-- Match Feedback -->
                <div id="matchFeedback" class="hidden flex items-center gap-1.5 text-[10px] font-bold">
                  <i id="matchFeedbackIcon" data-lucide="x" stroke-width="2" class="w-3 h-3 text-red-500" aria-hidden="true"></i>
                  <span id="matchFeedbackText" class="text-red-500">Passwords do not match</span>
                </div>
              </div>

            </div>

            <!-- Action Footer -->
            <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200/60 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p class="text-[10px] text-slate-400 font-semibold leading-relaxed inline-flex items-center gap-1.5">
                <i data-lucide="info" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
                <span>Changes take effect immediately upon updating.</span>
              </p>
              <div class="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onclick="savePassword()"
                  id="savePasswordBtn"
                  data-popover-title="Update Password"
                  data-popover-subtitle="Apply your validated password immediately"
                  data-popover-icon="key"
                  data-popover-tone="navy"
                  class="settings-popover-trigger bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-medium px-5 py-2.5 rounded-none text-xs flex items-center gap-2 cursor-pointer transition shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40">
                  <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                  <span>Update Password</span>
                </button>
              </div>
            </div>

          </div>

          <!-- Compact Security Awareness Notice -->
          <div class="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-l-2 border-l-amber-500 rounded-none px-4 py-3 flex items-start sm:items-center gap-3">
            <i data-lucide="triangle-alert" stroke-width="1.75" class="w-4 h-4 text-amber-500 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true"></i>
            <p class="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
              <strong class="text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[10px] mr-1">Security Awareness:</strong>
              Never disclose your credentials to anyone. If you notice unexpected activity, contact
              <span class="font-bold text-slate-800 dark:text-slate-200">it-support@civentral.gov.ph</span>.
            </p>
          </div>

        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- PANE 3: PREFERENCES (System Theme & Personalization)                      -->
      <!-- ========================================================================= -->
      <div id="tab-preferences" class="settings-tab-pane hidden space-y-6">
        <!-- Preferences Skeleton State -->
        <div id="preferencesSkeletonState" class="space-y-6" aria-hidden="true">
          <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none overflow-hidden">
            <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex justify-between"><div class="settings-skeleton h-4 w-48 rounded-none"></div><div class="settings-skeleton h-5 w-24 rounded-none"></div></div>
            <div class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5"><div class="settings-skeleton-navy h-10 w-10 rounded-none"></div><div class="flex-1 space-y-2"><div class="settings-skeleton h-3.5 w-32 rounded-none"></div><div class="settings-skeleton h-6 w-full rounded-none"></div></div></div>
              <div class="border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5"><div class="settings-skeleton h-10 w-10 rounded-none"></div><div class="flex-1 space-y-2"><div class="settings-skeleton h-3.5 w-28 rounded-none"></div><div class="settings-skeleton h-6 w-full rounded-none"></div></div></div>
            </div>
          </div>
          <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none overflow-hidden">
            <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex justify-between"><div class="settings-skeleton h-4 w-52 rounded-none"></div><div class="settings-skeleton h-5 w-16 rounded-none"></div></div>
            <div class="p-6 space-y-4">
              <div class="flex justify-between py-2"><div class="settings-skeleton h-4 w-48 rounded-none"></div><div class="settings-skeleton h-7 w-40 rounded-none"></div></div>
              <div class="border-t border-slate-100 dark:border-slate-800"></div>
              <div class="flex justify-between py-2"><div class="settings-skeleton h-4 w-44 rounded-none"></div><div class="settings-skeleton-navy h-7 w-48 rounded-none"></div></div>
              <div class="border-t border-slate-100 dark:border-slate-800"></div>
              <div class="flex justify-between py-2"><div class="settings-skeleton h-4 w-40 rounded-none"></div><div class="settings-skeleton h-7 w-44 rounded-none"></div></div>
            </div>
          </div>
        </div>

        <div id="preferencesRealContent" class="hidden space-y-6">

          <!-- APPEARANCE & SYSTEM THEME CARD -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
            <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#BFDBFE]/80 dark:border-[#1E3A8A]/60 flex items-center justify-center shrink-0">
                  <i data-lucide="palette" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="text-xs font-black text-slate-700 dark:text-slate-200 block leading-none tracking-tight">System Theme &amp; Appearance</span>
                  <span class="text-[9px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Choose your preferred portal visual display mode</span>
                </div>
              </div>
              <span class="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-none">Personalization</span>
            </div>

            <div class="p-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Light Mode Choice -->
                <div id="themeCardLight" role="button" tabindex="0" onclick="selectSystemTheme('light', event)"
                  data-popover-title="Light Mode Theme"
                  data-popover-subtitle="Switch portal interface to crisp daylight slate palette"
                  data-popover-icon="sun"
                  data-popover-tone="navy"
                  class="settings-popover-trigger border-2 border-[#1E3A8A] bg-[#EFF6FF]/40 rounded-none p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none shadow-xs">
                  <div class="h-10 w-10 rounded-none bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-xs border border-amber-200/80 dark:border-amber-700/50">
                    <i data-lucide="sun" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
                  </div>
                  <div class="flex-1 space-y-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-black text-slate-900 dark:text-white">Light Mode (Default)</span>
                      <span id="themeBadgeLight" class="text-[9px] font-black text-white bg-[#1E3A8A] px-2 py-0.5 rounded-none uppercase border border-[#1E40AF] transition-all duration-200">Active</span>
                    </div>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Clean municipal light theme with slate and royal navy blue accents.</p>
                  </div>
                </div>

                <!-- Dark Mode Choice -->
                <div id="themeCardDark" role="button" tabindex="0" onclick="selectSystemTheme('dark', event)"
                  data-popover-title="Dark Mode Theme"
                  data-popover-subtitle="Switch portal interface to low-glare slate-navy dark palette"
                  data-popover-icon="moon"
                  data-popover-tone="navy"
                  class="settings-popover-trigger border border-slate-200/90 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 rounded-none p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none hover:bg-slate-100 hover:border-slate-300">
                  <div class="h-10 w-10 rounded-none bg-slate-800 text-[#93C5FD] flex items-center justify-center shrink-0 shadow-xs border border-slate-700">
                    <i data-lucide="moon" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
                  </div>
                  <div class="flex-1 space-y-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-black text-slate-900 dark:text-white">Dark Mode</span>
                      <span id="themeBadgeDark" class="hidden text-[9px] font-black text-white bg-[#1E3A8A] px-2 py-0.5 rounded-none uppercase border border-[#1E40AF] transition-all duration-200">Active</span>
                    </div>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Subtle slate-navy dark surface reducing eye strain during low-light sessions.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- PORTAL DIRECTIVES / LOCALIZATION CARD -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-xs overflow-hidden">
            <div class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE]/80 dark:border-[#1E3A8A]/60 flex items-center justify-center shrink-0">
                  <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                </div>
                <div>
                  <span class="text-xs font-black text-slate-700 dark:text-slate-200 block leading-none tracking-tight">Portal Configuration &amp; Directives</span>
                  <span class="text-[9px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Regional standards &amp; session directives</span>
                </div>
              </div>
              <span class="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-none">System</span>
            </div>

            <div class="p-6 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs py-2">
                <div class="space-y-0.5">
                  <p class="font-bold text-slate-800 dark:text-slate-200">Regional Standard &amp; Language</p>
                  <p class="text-[10px] text-slate-400 font-medium">Official municipal language localization</p>
                </div>
                <span tabindex="0"
                  data-popover-title="Locale &amp; Regional Format"
                  data-popover-subtitle="Controls date, currency (₱), and English-PH portal formatting"
                  data-popover-icon="globe"
                  data-popover-tone="navy"
                  class="settings-popover-trigger cursor-help text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-none">
                  en-PH (English - Philippines)
                </span>
              </div>

              <div class="border-t border-slate-100 dark:border-slate-800"></div>

              <div class="flex flex-wrap items-center justify-between gap-2 text-xs py-2">
                <div class="space-y-0.5">
                  <p class="font-bold text-slate-800 dark:text-slate-200">Inactivity Timeout Policy</p>
                  <p class="text-[10px] text-slate-400 font-medium">Synchronized with the live 05:00 header inactivity countdown</p>
                </div>
                <span tabindex="0"
                  data-popover-title="Idle Session Guard"
                  data-popover-subtitle="Syncs with the topbar 05:00 countdown and prompts before auto-logout"
                  data-popover-icon="hourglass"
                  data-popover-tone="navy"
                  class="settings-popover-trigger cursor-help text-xs font-semibold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 px-3 py-1.5 rounded-none">
                  5 Minutes (Matches Topbar Idle Timer)
                </span>
              </div>

              <div class="border-t border-slate-100 dark:border-slate-800"></div>

              <div class="flex flex-wrap items-center justify-between gap-2 text-xs py-2">
                <div class="space-y-0.5">
                  <p class="font-bold text-slate-800 dark:text-slate-200">System Platform Version</p>
                  <p class="text-[10px] text-slate-400 font-medium">Civentral SuperAdmin Portal Release</p>
                </div>
                <span tabindex="0"
                  data-popover-title="Portal Release Build"
                  data-popover-subtitle="Active Civentral SuperAdmin portal release"
                  data-popover-icon="git-branch"
                  data-popover-tone="navy"
                  class="settings-popover-trigger cursor-help text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-none tabular-nums">
                  Civentral Portal v2.6.4
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>

  </div>

</main>

<script>
// Fast-execution tab switcher for immediate click response
function switchSettingsTab(tabName) {
  const tabs = ['account', 'security', 'preferences'];
  if (!tabs.includes(tabName)) tabName = 'account';

  tabs.forEach(tab => {
    const pane = document.getElementById('tab-' + tab);
    const navBtn = document.getElementById('navTab' + tab.charAt(0).toUpperCase() + tab.slice(1));

    if (pane) {
      if (tab === tabName) {
        pane.classList.remove('hidden');
      } else {
        pane.classList.add('hidden');
      }
    }

    if (navBtn) {
      if (tab === tabName) {
        navBtn.className = 'settings-nav-item is-active w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 bg-[#EFF6FF] dark:bg-[#172554]/40 text-[#1E3A8A] dark:text-[#93C5FD] border-l-[#1E3A8A] dark:border-l-[#93C5FD] font-bold';
      } else {
        navBtn.className = 'settings-nav-item w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white';
      }
    }
  });

  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(document);
  }

  try {
    const url = new URL(window.location);
    url.searchParams.set('tab', tabName);
    window.history.replaceState({}, '', url);
  } catch (e) {}
}

(function() {
  const params = new URLSearchParams(window.location.search);
  const activeTab = params.get('tab') || (window.location.hash ? window.location.hash.replace('#', '') : 'account');
  switchSettingsTab(activeTab);

  window.addEventListener('popstate', function() {
    const p = new URLSearchParams(window.location.search);
    switchSettingsTab(p.get('tab') || 'account');
  });
})();
</script>

<?php include '../../includes/footer.php'; ?>
