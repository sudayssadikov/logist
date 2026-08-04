/**
 * LogiFlow Professional Onboarding & Product Tour Engine
 * Interactive step-by-step wizard tailored for Factory, Carrier, Driver, and Admin roles.
 * Saves status in LocalStorage and never annoys users once completed.
 */

const onboardingService = {
  getRole() {
    const user = JSON.parse(localStorage.getItem("logiflow_user") || "{}");
    return user.role || "factory";
  },

  isCompleted() {
    const role = this.getRole();
    return localStorage.getItem(`logiflow_onboarding_completed_${role}`) === "true";
  },

  setCompleted(role) {
    localStorage.setItem(`logiflow_onboarding_completed_${role || this.getRole()}`, "true");
  },

  resetOnboarding() {
    const role = this.getRole();
    localStorage.removeItem(`logiflow_onboarding_completed_${role}`);
    this.startTour(true);
  },

  getSteps(role) {
    const stepsMap = {
      factory: [
        {
          title: "Hush kelibsiz! / Welcome to LogiFlow Factory Portal",
          description: "Yuk egalari va zavodlar uchun mo'ljallangan boshqaruv paneli bilan tanishing. Bu yerda yuklarni e'lon qilish va tashuvchilarni topish juda oson.",
          targetSelector: "#btn-create-freight-wizard",
          icon: "fa-industry"
        },
        {
          title: "Aqlli Moslashtirish (Smart Matching)",
          description: "AI moslashtirish algoritmi sizning yukingizga 98% gacha mos keladigan eng yaqin bo'sh yuk mashinalarini taklif qiladi.",
          targetSelector: "#btn-smart-matching",
          icon: "fa-brain"
        },
        {
          title: "Xavfsiz Escrow Hamyon",
          description: "Mablag'ingiz yuk manzilga xavfsiz yetib bormaguncha va PoD tasdiqlanmaguncha muzlatib turiladi.",
          targetSelector: "#factory-escrow-balance",
          icon: "fa-shield-halved"
        },
        {
          title: "Jonli GPS Kuzatuv",
          description: "Yuk ortilganidan so'ng real-vaqt rejimida yuk mashinasi harakatini va taxminiy yetib borish vaqtini (ETA) kuzatib boring.",
          targetSelector: "#view-live-tracking",
          icon: "fa-location-crosshairs"
        }
      ],
      carrier: [
        {
          title: "Tashuvchilar Hubiga Xush Kelibsiz!",
          description: "Logistika kompaniyalari va yuk mashinasi egalari uchun bo'sh yuklarni topish va tenderda qatnashish markazi.",
          targetSelector: "#carrier-freight-list",
          icon: "fa-truck-fast"
        },
        {
          title: "Smart Matching va Taklif Berish",
          description: "Tizim avtoparkingizga mos yuklarni avtomatik ajratadi. Bir marta bosish bilan o'z narx taklifingizni (Bid) yuboring.",
          targetSelector: "#btn-submit-bid",
          icon: "fa-gavel"
        },
        {
          title: "Haydovchilarni Boshqarish",
          description: "Haydovchilaringiz statusini (Bo'sh, Yo'lda, Band) nazorat qiling va ularga yuklarni biriktiring.",
          targetSelector: "#carrier-driver-management",
          icon: "fa-users-gear"
        }
      ],
      driver: [
        {
          title: "Haydovchi Ilovasiga Xush Kelibsiz!",
          description: "Yuklarni qabul qilish, marshrutni yoqish va e-POD topshirish oynasiga xush kelibsiz.",
          targetSelector: "#driver-status-toggle",
          icon: "fa-id-card"
        },
        {
          title: "GPS Kuzatuvni Yoqish",
          description: "Yo'lga chiqqaningizda GPS kuzatuv simulyatorini yoqing va yuk egasiga joylashuvingizni ulashing.",
          targetSelector: "#btn-start-gps-sim",
          icon: "fa-play"
        },
        {
          title: "e-POD Topshirish",
          description: "Yukni topshirgach, rasmini oling va mijoz imzosini biriktirib to'lovni avtomatik qabul qiling.",
          targetSelector: "#btn-upload-epod",
          icon: "fa-file-signature"
        }
      ],
      admin: [
        {
          title: "System Admin Control Tower",
          description: "Butun platforma statistikasi, foydalanuvchilar, nizolar (Disputes) va moliyaviy oqimlar boshqaruvi.",
          targetSelector: "#admin-analytics-overview",
          icon: "fa-user-shield"
        },
        {
          title: "Demo Data Generator",
          description: "Platformani tezkor sinovdan o'tkazish uchun 1000+ yuk va transport ma'lumotlarini seed qiling.",
          targetSelector: "#btn-generate-demo-data",
          icon: "fa-database"
        }
      ]
    };

    return stepsMap[role] || stepsMap.factory;
  },

  startTour(force = false) {
    if (!force && this.isCompleted()) return;

    const role = this.getRole();
    const steps = this.getSteps(role);
    let currentStep = 0;

    const renderModal = () => {
      const step = steps[currentStep];
      let backdrop = document.getElementById("onboarding-backdrop");
      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "onboarding-backdrop";
        backdrop.className = "fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4";
        document.body.appendChild(backdrop);
      }

      backdrop.innerHTML = `
        <div class="glass-panel w-full max-w-lg rounded-3xl p-6 bg-slate-900/95 border border-blue-500/30 shadow-2xl relative animate-success">
          <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
                <i class="fa-solid ${step.icon || 'fa-sparkles'} text-lg"></i>
              </div>
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-md">
                  Onboarding Step ${currentStep + 1} of ${steps.length}
                </span>
                <h3 class="text-base font-extrabold text-white mt-0.5">${step.title}</h3>
              </div>
            </div>
            <button onclick="onboardingService.skipTour()" class="text-slate-400 hover:text-white text-xs font-bold px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors">
              O'tkazib yuborish <i class="fa-solid fa-xmark ml-1"></i>
            </button>
          </div>

          <p class="text-sm text-slate-300 leading-relaxed mb-6">
            ${step.description}
          </p>

          <!-- Progress Bar -->
          <div class="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-6">
            <div class="bg-gradient-to-r from-blue-500 to-emerald-400 h-full transition-all duration-500" style="width: ${((currentStep + 1) / steps.length) * 100}%"></div>
          </div>

          <div class="flex items-center justify-between pt-2">
            <button onclick="onboardingService.prevStep()" ${currentStep === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors">
              <i class="fa-solid fa-arrow-left mr-1.5"></i> Ortga
            </button>
            <div class="flex items-center gap-2">
              <button onclick="onboardingService.continueLater()" class="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                Keyinroq
              </button>
              <button onclick="onboardingService.nextStep()" class="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 transition-all flex items-center gap-1.5">
                ${currentStep === steps.length - 1 ? 'Tugatish <i class="fa-solid fa-check ml-1"></i>' : 'Keyingisi <i class="fa-solid fa-arrow-right ml-1"></i>'}
              </button>
            </div>
          </div>
        </div>
      `;
    };

    window.onboardingServiceState = { currentStep, steps, role };
    renderModal();
  },

  nextStep() {
    const state = window.onboardingServiceState;
    if (!state) return;
    if (state.currentStep < state.steps.length - 1) {
      state.currentStep++;
      this.renderCurrentStep();
    } else {
      this.finishTour();
    }
  },

  prevStep() {
    const state = window.onboardingServiceState;
    if (!state || state.currentStep === 0) return;
    state.currentStep--;
    this.renderCurrentStep();
  },

  renderCurrentStep() {
    this.startTour(true);
  },

  skipTour() {
    this.setCompleted();
    this.closeModal();
  },

  continueLater() {
    this.closeModal();
  },

  finishTour() {
    this.setCompleted();
    this.closeModal();
  },

  closeModal() {
    const backdrop = document.getElementById("onboarding-backdrop");
    if (backdrop) backdrop.remove();
  }
};

// Auto-trigger on page load if user logged in
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    if (localStorage.getItem("logiflow_user")) {
      onboardingService.startTour();
    }
  }, 1000);
});
