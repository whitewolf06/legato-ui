import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import ApplicationExampleGallery from "../src/application-examples/ApplicationExampleGallery.vue";
import { applicationExampleHref } from "../src/application-examples/catalog";

describe("application previews", () => {
  it("keeps the same theme in embedded and separate example links", () => {
    const embedded = new URL(applicationExampleHref("dashboard", "ru", {
      embed: true, theme: "legato-dark"
    }), "https://example.test");
    expect(Object.fromEntries(embedded.searchParams)).toEqual({
      app: "dashboard", lang: "ru", embed: "1", theme: "legato-dark"
    });

    const standalone = new URL(applicationExampleHref("dashboard", "ru", {
      theme: "legato-dark", view: "orders", order: "42"
    }), "https://example.test");
    expect(standalone.pathname).toBe(import.meta.env.BASE_URL + "examples/");
    expect(Object.fromEntries(standalone.searchParams)).toEqual({
      app: "dashboard", lang: "ru", theme: "legato-dark", view: "orders", order: "42"
    });
  });

  it.each(["border", "drag"] as const)("keeps the dialog open on %s and restores focus on backdrop click", async (scenario) => {
    const gallery = mount(ApplicationExampleGallery, { attachTo: document.body });
    try {
      const panel = gallery.get("dialog");
      const dialog = panel.element as HTMLDialogElement;
      vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 80, 600, 400));
      const close = vi.fn(() => {
        dialog.open = false;
        dialog.dispatchEvent(new Event("close"));
      });
      dialog.showModal = () => {
        dialog.open = true;
      };
      dialog.close = close;

      const card = gallery.get(".project-gallery-card");
      await card.trigger("click", { button: 0 });
      expect(dialog.open).toBe(true);
      await panel.get(".project-preview-header").trigger("click");
      expect(close).not.toHaveBeenCalled();
      const outside = { button: 0, clientX: 30, clientY: 40 };
      if (scenario === "border") {
        const border = { button: 0, clientX: 100, clientY: 100 };
        await panel.trigger("pointerdown", border);
        await panel.trigger("click", border);
      } else {
        await panel.get(".project-preview-header").trigger("pointerdown", { button: 0, clientX: 140, clientY: 100 });
        await panel.trigger("pointerup", outside);
        // The browser can target the common ancestor when a press crosses the boundary.
        await panel.trigger("click", outside);
      }
      expect(close).not.toHaveBeenCalled();
      expect(dialog.open).toBe(true);
      await panel.trigger("pointerdown", outside);
      await panel.trigger("pointercancel", outside);
      await panel.trigger("click", outside);
      expect(close).not.toHaveBeenCalled();
      await panel.trigger("pointerdown", outside);
      await panel.trigger("click", outside);
      expect(close).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(card.element);
    } finally {
      gallery.unmount();
    }
  });
});
