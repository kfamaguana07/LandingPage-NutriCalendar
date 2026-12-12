const scenes = document.querySelectorAll(
  "#escaner .scene, #recetario .scene, #ejemplo .scene, #inbody .scene"
);
const navigationLinks = document.querySelectorAll(".top nav a");
const sections = [...scenes].map((scene) => scene.closest("section"));

function updateCurrentSection() {
  const focusLine = window.innerHeight * 0.4;
  const current = sections.find((section) => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= focusLine && bounds.bottom > focusLine;
  });

  for (const link of navigationLinks) {
    if (current && link.hash === "#" + current.id) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const section = entry.target.closest("section");
        section.classList.toggle("is-active", entry.isIntersecting);
        if (entry.isIntersecting) section.classList.add("has-entered");
      }
      updateCurrentSection();
    },
    { threshold: 0 }
  );

  scenes.forEach((scene) => observer.observe(scene));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.closest("section").classList.toggle(
          "motion-reveal",
          entry.isIntersecting
        );
      }
    },
    { rootMargin: "-12% 0px -12% 0px", threshold: 0.15 }
  );
  scenes.forEach((scene) => revealObserver.observe(scene));

  const plansObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle("is-active", entry.isIntersecting);
        entry.target.classList.toggle("motion-reveal", entry.isIntersecting);
        if (entry.isIntersecting) entry.target.classList.add("has-entered");
      }
    },
    { threshold: 0.15 }
  );
  plansObserver.observe(document.querySelector("#planes"));

  const heroObserver = new IntersectionObserver(
    ([entry]) => {
      entry.target.classList.toggle("is-active", entry.isIntersecting);
    },
    { threshold: 0 }
  );
  heroObserver.observe(document.querySelector(".hero"));

  let heroIntroSeen = false;
  const heroIntroObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      if (heroIntroSeen) {
        for (const animation of document.querySelector(".hero").getAnimations({ subtree: true })) {
          if (animation.animationName && animation.effect.getTiming().iterations !== Infinity) {
            const paused = animation.playState === "paused";
            animation.currentTime = 0;
            if (!paused) animation.play();
          }
        }
      }
      heroIntroSeen = true;
    },
    { rootMargin: "-10% 0px -10% 0px", threshold: 0.15 }
  );
  heroIntroObserver.observe(document.querySelector(".hero > div"));
}

document.addEventListener("visibilitychange", () => {
  document.documentElement.classList.toggle("motion-hidden", document.hidden);
});

const motionToggle = document.querySelector("#motion-toggle");
motionToggle.addEventListener("click", () => {
  const paused = document.documentElement.classList.toggle("motion-paused");
  motionToggle.setAttribute("aria-pressed", String(paused));
  motionToggle.textContent = paused ? "Reanudar animaciones" : "Pausar animaciones";
});

const interactiveMotion = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
);

for (const scene of scenes) {
  scene.addEventListener("pointermove", (event) => {
    if (!interactiveMotion.matches) return;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    scene.style.setProperty("--tilt-x", -y * 4 + "deg");
    scene.style.setProperty("--tilt-y", x * 4 + "deg");
  });
  scene.addEventListener("pointerleave", () => {
    scene.style.removeProperty("--tilt-x");
    scene.style.removeProperty("--tilt-y");
  });
}

interactiveMotion.addEventListener("change", () => {
  for (const scene of scenes) {
    scene.style.removeProperty("--tilt-x");
    scene.style.removeProperty("--tilt-y");
  }
});

window.addEventListener("scroll", updateCurrentSection, { passive: true });
window.addEventListener("resize", updateCurrentSection);
updateCurrentSection();

for (const link of navigationLinks) {
  link.addEventListener("click", () => {
    document.querySelector(".mobile-nav").open = false;
  });
}

const billingOptions = document.querySelectorAll('input[name="periodo"]');
const priceContent = document.querySelector(".price-content");
const requestPro = document.querySelector("#request-pro");
const billingPlans = {
  mensual: {
    amount: "5,00",
    period: "/ mes",
    equivalent: "Pago mensual de USD 5",
    saving: "Con el anual puedes ahorrar un 25 %.",
    billing: "USD 15 de ahorro frente a doce pagos mensuales.",
    request: "USD 5,00 al mes",
  },
  anual: {
    amount: "45,00",
    period: "/ año",
    equivalent: "Equivale a USD 3,75 al mes",
    saving: "Ahorras USD 15 al año.",
    billing: "USD 45 en un pago, frente a USD 60 en doce mensualidades.",
    request: "USD 45,00 al año",
  },
};

function selectBilling(period, animate) {
  const plan = billingPlans[period];
  document.querySelector("#pro-amount").textContent = plan.amount;
  document.querySelector("#pro-period").textContent = plan.period;
  document.querySelector("#pro-equivalent").textContent = plan.equivalent;
  document.querySelector("#pro-saving").textContent = plan.saving;
  document.querySelector("#pro-billing").textContent = plan.billing;
  requestPro.textContent = "Solicitar Pro " + period;
  requestPro.href =
    "mailto:dalexis203@gmail.com?subject=" +
    encodeURIComponent("Solicitud de NutriCalendar Pro " + period) +
    "&body=" +
    encodeURIComponent(
      "Hola, quiero solicitar NutriCalendar Pro " + period + " por " + plan.request + "."
    );

  if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    priceContent.getAnimations().forEach((animation) => animation.cancel());
    priceContent.animate(
      [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 280, easing: "ease-out" }
    );
  }
}

for (const option of billingOptions) {
  option.addEventListener("change", () => selectBilling(option.value, true));
}
selectBilling(document.querySelector('input[name="periodo"]:checked').value, false);
