"use strict";

const pageRoot = document.documentElement;
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const languageKey = "portfolio-language";
const themeKey = "portfolio-theme";

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Controls continue to work for the current visit if storage is unavailable.
  }
}

const savedTheme = readPreference(themeKey);
let selectedTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : null;
let language = readPreference(languageKey) === "vi" ? "vi" : "en";
pageRoot.dataset.theme = selectedTheme ?? (systemTheme.matches ? "dark" : "light");

function openLinkedProject() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const languageButton = document.getElementById("language-toggle");
  const themeButton = document.getElementById("theme-toggle");
  const themeLabel = themeButton.querySelector(".theme-label");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const translatedText = Array.from(document.querySelectorAll("[data-vi]"), element => ({
    element,
    en: element.textContent,
    vi: element.dataset.vi,
  }));
  const translatedAttributes = ["aria-label", "alt", "content"].flatMap(attribute =>
    Array.from(document.querySelectorAll(`[data-vi-${attribute}]`), element => ({
      element,
      attribute,
      en: element.getAttribute(attribute),
      vi: element.getAttribute(`data-vi-${attribute}`),
    })),
  );
  const controlLabels = {
    en: { language: "Switch to Vietnamese", light: "Light", dark: "Dark", group: "Display preferences" },
    vi: { language: "Chuyển sang tiếng Anh", light: "Sáng", dark: "Tối", group: "Tùy chọn hiển thị" },
  };

  function applyTheme() {
    const activeTheme = selectedTheme ?? (systemTheme.matches ? "dark" : "light");
    pageRoot.dataset.theme = activeTheme;
    themeColor.content = getComputedStyle(pageRoot).getPropertyValue("--paper").trim();
    themeLabel.textContent = controlLabels[language][activeTheme === "dark" ? "light" : "dark"];
  }

  function applyLanguage() {
    pageRoot.lang = language;
    for (const entry of translatedText) {
      entry.element.textContent = entry[language];
    }
    for (const entry of translatedAttributes) {
      entry.element.setAttribute(entry.attribute, entry[language]);
    }
    languageButton.setAttribute("aria-label", controlLabels[language].language);
    languageButton.parentElement.setAttribute("aria-label", controlLabels[language].group);
    applyTheme();
  }

  languageButton.addEventListener("click", () => {
    language = language === "en" ? "vi" : "en";
    savePreference(languageKey, language);
    applyLanguage();
  });
  themeButton.addEventListener("click", () => {
    selectedTheme = pageRoot.dataset.theme === "dark" ? "light" : "dark";
    savePreference(themeKey, selectedTheme);
    applyTheme();
  });
  systemTheme.addEventListener("change", applyTheme);
  window.addEventListener("hashchange", openLinkedProject);
  applyLanguage();
  openLinkedProject();
  languageButton.parentElement.hidden = false;
});
