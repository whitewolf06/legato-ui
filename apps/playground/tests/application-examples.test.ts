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

  it("closes on the backdrop and returns focus to the project link", async () => {
    const gallery = mount(ApplicationExampleGallery, { attachTo: document.body });
    try {
      const panel = gallery.get("dialog");
      const dialog = panel.element as HTMLDialogElement;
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
      await panel.trigger("click");
      expect(close).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(card.element);
    } finally {
      gallery.unmount();
    }
  });
});
