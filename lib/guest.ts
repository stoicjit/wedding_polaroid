import { useSyncExternalStore } from "react";

const GUEST_NAME_KEY = "guestName";
const GUEST_NAME_EVENT = "guestnamechange";
const GUEST_ONBOARDING_KEY = "guestOnboardingComplete";
const GUEST_ONBOARDING_EVENT = "guestonboardingchange";

// Re-renders subscribers when the value changes in this tab (custom event)
// or in another tab (native "storage" event).
function createSubscribe(eventName: string) {
  return (onStoreChange: () => void) => {
    if (typeof window === "undefined") {
      return () => {};
    }

    window.addEventListener("storage", onStoreChange);
    window.addEventListener(eventName, onStoreChange);

    return () => {
      window.removeEventListener("storage", onStoreChange);
      window.removeEventListener(eventName, onStoreChange);
    };
  };
}

const subscribeGuestName = createSubscribe(GUEST_NAME_EVENT);
const subscribeGuestOnboarding = createSubscribe(GUEST_ONBOARDING_EVENT);

export function loadGuestName() {
  if (typeof window === "undefined") {
    return "";
  }

  return localStorage.getItem(GUEST_NAME_KEY) ?? "";
}

export function saveGuestName(name: string) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(GUEST_NAME_KEY, name.trim());
  window.dispatchEvent(new Event(GUEST_NAME_EVENT));
}

export function useGuestName() {
  return useSyncExternalStore(subscribeGuestName, loadGuestName, () => "");
}

function loadGuestOnboardingComplete() {
  if (typeof window === "undefined") {
    return false;
  }

  return localStorage.getItem(GUEST_ONBOARDING_KEY) === "true";
}

export function saveGuestOnboardingComplete() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(GUEST_ONBOARDING_KEY, "true");
  window.dispatchEvent(new Event(GUEST_ONBOARDING_EVENT));
}

export function useGuestOnboardingComplete() {
  return useSyncExternalStore(
    subscribeGuestOnboarding,
    loadGuestOnboardingComplete,
    () => false,
  );
}
