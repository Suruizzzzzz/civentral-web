<!-- ========================================================================= -->
<!-- SESSION TIMEOUT CONFIRMATION MODAL ("STAY OR LEAVE")                     -->
<!-- ========================================================================= -->
<div id="sessionTimeoutModal" role="dialog" aria-modal="true" aria-labelledby="sessionTimeoutTitle" data-modal-static="true" class="hidden fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity duration-200 opacity-0">
  <div id="sessionTimeoutModalCard" data-modal-card class="w-full max-w-md rounded-none bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 p-6 shadow-lg transform scale-95 transition-all duration-200">

    <!-- Header: Crisp Square Icon + Title -->
    <div class="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
      <div class="w-9 h-9 rounded-none bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/70 flex items-center justify-center shrink-0">
        <i data-lucide="clock" stroke-width="1.75" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
      </div>
      <h3 id="sessionTimeoutTitle" class="text-base font-bold text-slate-900 dark:text-white tracking-tight">Your Session Has Timed Out</h3>
    </div>

    <!-- Body Text -->
    <p class="mt-3.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
      You have been inactive for 5 minutes. Would you like to stay on this page and extend your session, or leave and return to the login screen?
    </p>

    <!-- Action Buttons -->
    <div class="grid grid-cols-2 gap-2.5 mt-5">
      <button id="btnTimeoutLogoutNow" type="button" class="civ-modal-secondary rounded-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 py-2 px-4 text-xs font-semibold transition cursor-pointer inline-flex items-center justify-center gap-2">
        <i data-lucide="log-out" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Leave</span>
      </button>
      <button id="btnTimeoutResumeSession" type="button" class="civ-modal-primary rounded-none bg-[#1E3A8A] hover:bg-[#1E40AF] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white py-2 px-4 text-xs font-semibold shadow-2xs transition cursor-pointer inline-flex items-center justify-center gap-2">
        <i data-lucide="shield-check" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Stay Signed In</span>
      </button>
    </div>

  </div>
</div>
