import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  WlAvatarGroup, WlCopyButton, WlDescriptions, WlFieldGroup, WlInputOtp, WlNavigationMenu,
  WlStepper, WlTimeline, WlTree, type WlTreeNode, WlTreeSelect
} from "../../src";

const nodes: readonly WlTreeNode[] = [
  { key: "materials", label: "Materials", children: [
    { key: "draft", label: "Draft" },
    { key: "design", label: "Design" }
  ] },
  { key: "archive", label: "Archive", disabled: true },
  { key: "public", label: "Public" }
];

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe("Legato UI 1.4 components", () => {
  it("renders real description terms and event dates and allows custom values", () => {
    const descriptions = mount(WlDescriptions, {
      props: { items: [{ key: 0, label: "Order", value: "184" }] },
      slots: { value: ({ item }) => `Order ${item.value}` }
    });
    expect(descriptions.get("dl dt").text()).toBe("Order");
    expect(descriptions.get("dl dd").text()).toBe("Order 184");
    const timeline = mount(WlTimeline, {
      props: { items: [{ key: 0, title: "Order accepted", dateLabel: "28 November", datetime: "2026-11-28" }] }
    });
    expect(timeline.get("ol time").attributes("datetime")).toBe("2026-11-28");
    expect(timeline.get("time").text()).toBe("28 November");
  });

  it("names visible and remaining group members and keeps label associations within field groups", () => {
    const avatars = mount(WlAvatarGroup, {
      props: { items: [{ key: 0, name: "Anna Alva" }, { key: 1, name: "Li Wen" }], max: 1, label: "Team" }
    });
    expect(avatars.get("ul").attributes("aria-label")).toBe("Team");
    expect(avatars.get('[data-wl="avatar"] [aria-label]').attributes("aria-label")).toBe("Anna Alva");
    expect(avatars.get(".wl-avatar-group__count").text()).toBe("+1");
    expect(avatars.get(".wl-visually-hidden").text()).toContain("Li Wen");
    const group = mount(WlFieldGroup, {
      slots: { prefix: "https://", default: '<input id="url" aria-label="Address" name="url"><button type="button">Check</button>' }
    });
    expect(group.get("input#url").attributes("name")).toBe("url");
    expect(group.get("input#url").attributes("aria-label")).toBe("Address");
    expect(group.get("button").attributes("type")).toBe("button");
  });

  it("reports actual clipboard failures and copies on retry while maintaining focus", async () => {
    const writeText = vi.fn().mockRejectedValueOnce(new Error("Clipboard denied")).mockResolvedValueOnce(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const wrapper = mount(WlCopyButton, {
      attachTo: document.body,
      props: { text: "ORD-184", iconOnly: true },
      attrs: { "aria-label": "Copy order reference" }
    });
    const button = wrapper.get("button");
    expect(button.attributes("aria-label")).toBe("Copy order reference");
    await button.trigger("click");
    expect(wrapper.emitted("error")).toEqual([["ORD-184"]]);
    expect(document.activeElement).toBe(button.element);
    await button.trigger("click");
    await nextTick();
    expect(wrapper.emitted("copied")).toEqual([["ORD-184"]]);
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(button.element);
    wrapper.unmount();
  });

  it("shows visible copy feedback and restores the configured label", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const wrapper = mount(WlCopyButton, { props: { text: "ORD-184", label: "Copy order" } });
    try {
      const button = wrapper.get("button");
      expect(button.text()).toBe("Copy order");
      await button.trigger("click");
      await nextTick();
      expect(button.text()).toBe("Copied");
      expect(wrapper.get('[role="status"]').text()).toBe("Copied");
      await vi.advanceTimersByTimeAsync(2000);
      expect(button.text()).toBe("Copy order");
      expect(wrapper.get('[role="status"]').text()).toBe("");
    } finally {
      wrapper.unmount();
      vi.useRealTimers();
    }
  });

  it("pastes a numeric code into a single named field and preserves zero prefixes", async () => {
    const form = document.createElement("form");
    document.body.append(form);
    const wrapper = mount(WlInputOtp, { attachTo: form, attrs: { name: "code", "aria-label": "Verification code" }, props: { length: 4 } });
    const control = wrapper.get("input");
    expect(control.attributes("autocomplete")).toBe("one-time-code");
    expect(control.attributes("aria-label")).toBe("Verification code");
    const paste = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "00 17" } });
    control.element.dispatchEvent(paste);
    await nextTick();
    expect(wrapper.emitted("complete")).toEqual([["0017"]]);
    expect(new FormData(form).getAll("code")).toEqual(["0017"]);
    expect(wrapper.findAll(".wl-input-otp__cell").map((cell) => cell.text())).toEqual(["0", "0", "1", "7"]);
    await wrapper.setProps({ disabled: true });
    expect(new FormData(form).has("code")).toBe(false);
    wrapper.unmount();
  });

  it("focuses an accepted step and skips disabled intermediate steps", async () => {
    const wrapper = mount(WlStepper, {
      attachTo: document.body,
      props: { items: [{ label: "Start" }, { label: "Unavailable", disabled: true }, { label: "Review" }], current: 0 },
      slots: { default: ({ item }) => item.label }
    });
    const next = wrapper.findAll("button").at(-1)!;
    await next.trigger("click");
    expect(wrapper.emitted("update:current")).toEqual([[2]]);
    await wrapper.setProps({ current: 2 });
    const panel = wrapper.get('[role="region"]');
    expect(panel.text()).toBe("Review");
    expect(document.activeElement).toBe(panel.element);
    wrapper.unmount();
  });

  it("renders navigation links and returns focus to a disclosure after Escape", async () => {
    const wrapper = mount(WlNavigationMenu, {
      attachTo: document.body,
      props: { items: [
        { key: 1, label: "Overview", href: "/overview", active: true },
        { key: 2, label: "Help", children: [{ key: 3, label: "Manual", href: "/manual" }] }
      ] }
    });
    expect(wrapper.get('[href="/overview"]').attributes("aria-current")).toBe("page");
    wrapper.get("details").element.open = true;
    (wrapper.get('[href="/manual"]').element as HTMLElement).focus();
    await wrapper.get('[href="/manual"]').trigger("keydown", { key: "Escape" });
    expect(wrapper.get("details").element.open).toBe(false);
    expect(document.activeElement).toBe(wrapper.get("summary").element);
    wrapper.unmount();
  });

  it("moves tree focus independently of selection and recovers after a branch closes", async () => {
    const wrapper = mount(WlTree, {
      attachTo: document.body,
      props: { nodes, modelValue: "public", expandedKeys: ["materials"], "onUpdate:expandedKeys": () => {} }
    });
    const rows = () => wrapper.findAll<HTMLElement>('[role="treeitem"]');
    const materials = rows()[0]!;
    materials.element.focus();
    await materials.trigger("keydown", { key: "ArrowRight" });
    const draft = rows()[1]!;
    expect(document.activeElement).toBe(draft.element);
    expect(wrapper.get('[aria-selected="true"]').text()).toBe("Public");
    await draft.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("update:modelValue")).toEqual([["draft"]]);
    await wrapper.setProps({ expandedKeys: [] });
    await nextTick();
    expect(document.activeElement).toBe(rows()[0]?.element);
    await rows()[0]!.trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(rows()[2]?.element);
    wrapper.unmount();
  });

  it("opens a mounted tree on ArrowDown, associates it by ID and returns focus after Escape", async () => {
    const wrapper = mount(WlTreeSelect, {
      attachTo: document.body,
      props: { nodes, modelValue: "design", name: "folder", clearable: true, expandedKeys: ["materials"] },
      attrs: { id: "choose", "aria-label": "Choose folder" }
    });
    const button = wrapper.get("button#choose");
    expect(button.text()).toBe("Design");
    expect(wrapper.get<HTMLInputElement>('input[name="folder"]').element.value).toBe("design");
    await button.trigger("keydown", { key: "ArrowDown" });
    await nextTick();
    const tree = document.getElementById(button.attributes("aria-controls")!);
    expect(tree?.getAttribute("role")).toBe("tree");
    expect(document.activeElement?.textContent).toBe("Design");
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await nextTick();
    expect(button.attributes("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button.element);
    await wrapper.get(".wl-tree-select__clear").trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([[null]]);
    wrapper.unmount();
  });

  it("hydrates multiple pickers and preserves each server marker in the related panel ID", async () => {
    const view = { render: () => h("div", [
      h(WlTreeSelect, { nodes, id: "source", modelValue: "draft" }),
      h(WlTreeSelect, { nodes, id: "destination", modelValue: "design" })
    ]) };
    const host = document.createElement("div");
    host.innerHTML = await renderToString(createSSRApp(view));
    document.body.append(host);
    const markers = [...host.querySelectorAll("[data-wl-uid]")].map((element) => element.getAttribute("data-wl-uid"));
    expect(markers).toHaveLength(2);
    expect(new Set(markers).size).toBe(2);
    const app = createSSRApp(view);
    app.mount(host);
    const destination = host.querySelector<HTMLButtonElement>("#destination")!;
    destination.click();
    await nextTick();
    expect(destination.getAttribute("aria-controls")).toBe(`wl-tree-select-${markers[1]}-panel`);
    expect(document.getElementById(destination.getAttribute("aria-controls")!)?.getAttribute("role")).toBe("tree");
    app.unmount();
  });

  it("renders custom empty states and preview values when record data changes", async () => {
    const descriptions = mount(WlDescriptions, {
      props: { items: [] },
      slots: { empty: "No fields yet" }
    });
    expect(descriptions.text()).toBe("No fields yet");
    expect(descriptions.find("dl").exists()).toBe(false);
    await descriptions.setProps({ items: [{ key: 1, label: "Count", value: 0 }], columns: 1 });
    expect(descriptions.get("dd").text()).toBe("0");

    const timeline = mount(WlTimeline, {
      props: { items: [] },
      slots: { empty: "No events yet" }
    });
    expect(timeline.text()).toBe("No events yet");
    await timeline.setProps({ items: [
      { key: "draft", title: "Draft received", dateLabel: "Today", description: "Sent from the office" },
      { key: "review", title: "Review pending" }
    ] });
    expect(timeline.find("time").exists()).toBe(false);
    expect(timeline.get(".wl-timeline__date").text()).toBe("Today");
    expect(timeline.get(".wl-timeline__description").text()).toBe("Sent from the office");
  });

  it("keeps overflow totals when all avatars are hidden and renders the full group when the limit is cleared", async () => {
    const members = [{ key: 1, name: "Anna Alva" }, { key: 2, name: "Li Wen" }];
    const wrapper = mount(WlAvatarGroup, {
      props: { items: members, max: -1 },
      slots: { overflow: ({ count, items }) => count.toString() + " hidden, including " + items[0]?.name }
    });
    expect(wrapper.findAll('[data-wl="avatar"]')).toHaveLength(0);
    expect(wrapper.get(".wl-avatar-group__count").text()).toBe("2 hidden, including Anna Alva");
    expect(wrapper.get(".wl-visually-hidden").text()).toContain("Anna Alva, Li Wen");
    await wrapper.setProps({ max: undefined });
    expect(wrapper.findAll('[data-wl="avatar"]')).toHaveLength(2);
    expect(wrapper.find(".wl-avatar-group__count").exists()).toBe(false);
  });

  it("shows feedback for the latest copy and ignores a previous request that failed late", async () => {
    let rejectFirst: (error: Error) => void = () => {};
    const first = new Promise<void>((_resolve, reject) => {
      rejectFirst = reject;
    });
    const writeText = vi.fn().mockReturnValueOnce(first).mockResolvedValueOnce(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const wrapper = mount(WlCopyButton, {
      props: { label: "Copy reference", text: "Old" },
      slots: { default: ({ copied }) => copied ? "Copied reference" : "Copy reference" }
    });
    await wrapper.get("button").trigger("click");
    await wrapper.setProps({ text: "New" });
    await wrapper.get("button").trigger("click");
    rejectFirst(new Error("Denied old request"));
    await nextTick();
    expect(writeText.mock.calls).toEqual([["Old"], ["New"]]);
    expect(wrapper.emitted("copied")).toEqual([["New"]]);
    expect(wrapper.emitted("error")).toBeUndefined();
    expect(wrapper.get("button").text()).toBe("Copied reference");
    await wrapper.setProps({ disabled: true });
    await wrapper.get("button").trigger("click");
    expect(writeText).toHaveBeenCalledTimes(2);
    wrapper.unmount();
  });

  it("replaces part of an OTP selection and sanitizes typed input while preserving where the user edits", async () => {
    const wrapper = mount(WlInputOtp, { attachTo: document.body, props: { length: 4, modelValue: "0123" } });
    const control = wrapper.get("input");
    wrapper.vm.focus();
    expect(document.activeElement).toBe(control.element);
    control.element.setSelectionRange(1, 3);
    await control.trigger("select");
    expect(wrapper.findAll("[data-selected]").map((cell) => cell.text())).toEqual(["1", "2"]);

    function pasteText(text: string): void {
      const paste = new Event("paste", { bubbles: true, cancelable: true });
      Object.defineProperty(paste, "clipboardData", { value: { getData: () => text } });
      control.element.dispatchEvent(paste);
    }
    pasteText("abc");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    pasteText("9");
    await nextTick();
    expect(control.element.value).toBe("093");
    expect(control.element.selectionStart).toBe(2);
    expect(wrapper.emitted("complete")).toBeUndefined();

    control.element.value = "0x973";
    control.element.setSelectionRange(3, 3);
    await control.trigger("input");
    expect(control.element.value).toBe("0973");
    expect(control.element.selectionStart).toBe(2);
    expect(wrapper.emitted("complete")).toEqual([["0973"]]);

    control.element.value = "09873";
    control.element.setSelectionRange(3, 3);
    await control.trigger("input");
    expect(control.element.value).toBe("0983");
    expect(control.element.selectionStart).toBe(3);
    expect(wrapper.emitted("complete")).toEqual([["0973"], ["0983"]]);
    wrapper.unmount();
  });

  it("places the OTP caret in the visually selected cell and keeps a readonly field stable", async () => {
    const wrapper = mount(WlInputOtp, { props: { length: 4, modelValue: "0123" } });
    const control = wrapper.get("input");
    const cells = wrapper.findAll(".wl-input-otp__cell");
    cells.forEach((cell, index) => {
      vi.spyOn(cell.element, "getBoundingClientRect").mockReturnValue(new DOMRect(index * 40, 0, 40, 40));
    });
    control.element.setSelectionRange(4, 4);
    control.element.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1, clientX: 65, clientY: 12 }));
    await nextTick();
    expect(control.element.selectionStart).toBe(1);
    expect(cells[1]?.attributes("data-caret")).toBe("true");
    wrapper.unmount();

    const readonly = mount(WlInputOtp, { props: { modelValue: "0045" }, attrs: { readonly: true } });
    const input = readonly.get("input").element;
    const paste = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "012345" } });
    input.dispatchEvent(paste);
    expect(input.value).toBe("0045");
    expect(readonly.emitted("update:modelValue")).toBeUndefined();
    readonly.unmount();
  });

  it("keeps blocked Stepper actions disabled and returns to the nearest usable step", async () => {
    const wrapper = mount(WlStepper, {
      props: { items: [{ label: "Start" }, { label: "Hidden", disabled: true }, { label: "Review" }], current: 0, canGoNext: false }
    });
    const back = wrapper.findAll("button")[0]!;
    const next = wrapper.findAll("button")[1]!;
    expect(next.element.disabled).toBe(true);
    await next.trigger("click");
    expect(wrapper.emitted("update:current")).toBeUndefined();
    await wrapper.setProps({ current: 2 });
    expect(back.element.disabled).toBe(false);
    await back.trigger("click");
    expect(wrapper.emitted("update:current")).toEqual([[0]]);
    wrapper.unmount();
  });

  it("handles expanding with the pointer and Home, End, Up and Left without selecting or activating disabled nodes", async () => {
    const wrapper = mount(WlTree, { attachTo: document.body, props: { nodes } });
    const rows = () => wrapper.findAll<HTMLElement>('[role="treeitem"]');
    await rows()[0]!.get("[data-wl-tree-expander]").trigger("click");
    expect(rows()[0]?.attributes("aria-expanded")).toBe("true");
    expect(wrapper.emitted("select")).toBeUndefined();

    await rows()[0]!.trigger("keydown", { key: "End" });
    expect(document.activeElement?.textContent).toBe("Public");
    await rows()[4]!.trigger("keydown", { key: "ArrowUp" });
    expect(document.activeElement?.textContent).toBe("Design");
    await rows()[2]!.trigger("keydown", { key: "ArrowLeft" });
    expect(document.activeElement?.textContent).toBe("Materials");
    await rows()[0]!.trigger("keydown", { key: "ArrowLeft" });
    expect(rows()).toHaveLength(3);
    await rows()[2]!.trigger("keydown", { key: "Home" });
    expect(document.activeElement?.textContent).toBe("Materials");
    await rows()[1]!.trigger("click");
    await rows()[1]!.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("select")).toBeUndefined();
    await rows()[2]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([["public"]]);
    wrapper.unmount();
  });

  it("moves focus to the closest remaining ancestor when focused tree data is removed", async () => {
    const projectTree: readonly WlTreeNode[] = [
      { key: "root", label: "Department", children: [
        { key: "nested", label: "Materials", children: [{ key: "draft", label: "Draft" }] }
      ] }
    ];
    const wrapper = mount(WlTree, {
      attachTo: document.body,
      props: { nodes: projectTree, expandedKeys: ["root", "nested"] }
    });
    const draft = wrapper.findAll<HTMLElement>('[role="treeitem"]')[2]!;
    draft.element.focus();
    await wrapper.setProps({ nodes: [{ key: "root", label: "Department" }] });
    await nextTick();
    expect(document.activeElement?.textContent).toBe("Department");
    await wrapper.setProps({ nodes: [] });
    await nextTick();
    expect(wrapper.get('[role="status"]').text()).toBe("No data");
    expect(document.activeElement).toBe(wrapper.element);
    wrapper.unmount();
  });

  it("selects a tree key through the custom row slot, then drops the value from FormData when disabled", async () => {
    const form = document.createElement("form");
    document.body.append(form);
    const wrapper = mount(WlTreeSelect, {
      attachTo: form,
      props: { nodes, name: "destination", placeholder: "Pick a folder", expandedKeys: ["materials"] },
      slots: { node: ({ node }) => "Folder " + node.label }
    });
    const trigger = wrapper.get("button");
    expect(trigger.text()).toBe("Pick a folder");
    await trigger.trigger("click");
    const row = [...document.querySelectorAll<HTMLElement>("[role=treeitem]")].find((el) => el.textContent === "Folder Draft");
    expect(row).toBeDefined();
    row?.click();
    await nextTick();
    expect(wrapper.emitted("update:modelValue")).toEqual([["draft"]]);
    expect(new FormData(form).get("destination")).toBe("draft");
    expect(trigger.attributes("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger.element);

    await trigger.trigger("click");
    const panel = document.getElementById(trigger.attributes("aria-controls")!)!;
    expect(panel).toBeTruthy();
    panel.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    await nextTick();
    expect(trigger.attributes("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger.element);

    await trigger.trigger("click");
    await wrapper.setProps({ disabled: true });
    expect(trigger.attributes("aria-expanded")).toBe("false");
    expect(new FormData(form).has("destination")).toBe(false);
    wrapper.unmount();
  });
});
