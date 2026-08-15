"use client";

import { useEffect } from "react";

export function ChatbotWidget() {
  useEffect(() => {
    const iframeId = "mindware-nexus-widget-nxbot_a912aae5b04bf00d6c25";
    const buttonId = iframeId + "-launcher";
    let panelOpen = false;

    const iframe = document.createElement("iframe");
    iframe.id = iframeId;
    iframe.src =
      "https://nexus-frontend-xi-blue.vercel.app/widget/nxbot_a912aae5b04bf00d6c25?embedded=1";
    iframe.style.position = "fixed";
    iframe.style.bottom = "88px";
    iframe.style.right = "24px";
    iframe.style.width = "380px";
    iframe.style.maxWidth = "calc(100vw - 32px)";
    iframe.style.height = "620px";
    iframe.style.maxHeight = "calc(100vh - 112px)";
    iframe.style.border = "0";
    iframe.style.borderRadius = "24px";
    iframe.style.boxShadow = "0 24px 64px rgba(0,0,0,0.22)";
    iframe.style.display = "none";
    iframe.style.zIndex = "999998";
    iframe.setAttribute("title", "Chat de Asistente Nexus");

    const button = document.createElement("button");
    button.id = buttonId;
    button.type = "button";
    button.setAttribute("aria-label", "Abrir chat");
    button.setAttribute("aria-expanded", "false");

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "1.8");
    icon.setAttribute("aria-hidden", "true");
    icon.style.width = "18px";
    icon.style.height = "18px";
    const bubble = document.createElementNS("http://www.w3.org/2000/svg", "path");
    bubble.setAttribute(
      "d",
      "M7.5 18.2 4 20l1-3.8A7.5 7.5 0 1 1 7.5 18.2Z",
    );
    icon.appendChild(bubble);
    const label = document.createElement("span");
    label.textContent = "Abrir chat";
    button.append(icon, label);

    button.style.position = "fixed";
    button.style.bottom = "24px";
    button.style.right = "24px";
    button.style.zIndex = "999999";
    button.style.display = "flex";
    button.style.alignItems = "center";
    button.style.justifyContent = "center";
    button.style.gap = "8px";
    button.style.border = "1px solid rgba(217,184,230,0.24)";
    button.style.borderRadius = "999px";
    button.style.padding = "14px 18px";
    button.style.background = "rgba(61,26,78,0.92)";
    button.style.backdropFilter = "blur(14px)";
    button.style.color = "#FFFFFF";
    button.style.font = "600 14px system-ui, sans-serif";
    button.style.boxShadow = "0 12px 30px rgba(0,0,0,0.24)";
    button.style.cursor = "pointer";

    /* En móvil el lanzador deja de competir con el carrusel y se convierte en
       un control circular de 52px; el nombre accesible permanece intacto. */
    const compactQuery = window.matchMedia("(max-width: 640px)");
    const syncLauncher = () => {
      label.style.display = compactQuery.matches ? "none" : "inline";
      button.style.width = compactQuery.matches ? "52px" : "auto";
      button.style.height = compactQuery.matches ? "52px" : "auto";
      button.style.padding = compactQuery.matches ? "0" : "14px 18px";
    };
    syncLauncher();
    compactQuery.addEventListener("change", syncLauncher);

    button.addEventListener("click", () => {
      panelOpen = !panelOpen;
      iframe.style.display = panelOpen ? "block" : "none";
      button.setAttribute("aria-expanded", String(panelOpen));
    });

    document.body.appendChild(iframe);
    document.body.appendChild(button);

    return () => {
      compactQuery.removeEventListener("change", syncLauncher);
      iframe.remove();
      button.remove();
    };
  }, []);

  return null;
}
