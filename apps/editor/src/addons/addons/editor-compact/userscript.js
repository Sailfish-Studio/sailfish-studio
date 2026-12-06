import EventTarget from "../../event-target.js"; /* inserted by pull.js */

import { eventTarget as tooltipUpdateEventTarget } from "./force-tooltip-update.js";

export default async function ({ addon, global, console }) {
  // The workspace needs to be manually resized via a window resize event
  // whenever the addon modifies or stops modifying UI elements
  resizeWorkspace();

  let resizeObserver = new ResizeObserver(resizeWorkspace);
  (async () => {
    while (true) {
      let menuBar = await addon.tab.waitForElement('[class*="menu-bar_menu-bar"]', {
        markAsSeen: true,
        reduxEvents: [
          "@sailfish/editor/mode/SET_PLAYER",
          "fontsLoaded/SET_FONTS_LOADED",
          "@sailfish/editor/locales/SELECT_LOCALE",
        ],
        reduxCondition: (state) => !state.scratchGui.mode.isPlayerOnly,
      });
      resizeObserver.observe(menuBar);
    }
  })();

  async function resizeWorkspace() {
    window.dispatchEvent(new Event("resize"));
  }

  // Icons in the sound editor don't have tooltips. Add them if labels are hidden.
  const updateTooltips = () => {
    for (const button of document.querySelectorAll(
      "[class*='sound-editor_tool-button_'], [class*='sound-editor_effect-button_']"
    )) {
      const icon = button.querySelector("img");
      if (!addon.self.disabled && addon.settings.get("hideLabels")) icon.title = button.textContent;
      else icon.removeAttribute("title");
    }
  };
  updateTooltips();
  addon.settings.addEventListener("change", updateTooltips);
  addon.self.addEventListener("disabled", updateTooltips);
  addon.self.addEventListener("reenabled", updateTooltips);
  tooltipUpdateEventTarget.addEventListener("update", updateTooltips);

  while (true) {
    await addon.tab.waitForElement("[class*='sound-editor_editor-container_']", {
      markAsSeen: true,
      reduxEvents: [
        "@sailfish/editor/navigation/ACTIVATE_TAB",
        "@sailfish/editor/mode/SET_PLAYER",
        "fontsLoaded/SET_FONTS_LOADED",
        "@sailfish/editor/locales/SELECT_LOCALE",
        "@sailfish/editor/targets/UPDATE_TARGET_LIST",
      ],
      reduxCondition: (state) => !state.scratchGui.mode.isPlayerOnly && state.scratchGui.editorTab.activeTabIndex === 2,
    });
    updateTooltips();
  }
}
