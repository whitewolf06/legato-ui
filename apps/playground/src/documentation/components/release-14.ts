import { localizeDocumentation } from "../localize";

export const releaseComponentDescriptions: Readonly<Record<string, string>> = localizeDocumentation({
  WlDescriptions: "documentation.strings.release14WlDescriptionsGuide",
  WlCopyButton: "documentation.strings.release14WlCopyButtonGuide",
  WlAvatarGroup: "documentation.strings.release14WlAvatarGroupGuide",
  WlFieldGroup: "documentation.strings.release14WlFieldGroupGuide",
  WlTimeline: "documentation.strings.release14WlTimelineGuide",
  WlInputOtp: "documentation.strings.release14WlInputOtpGuide",
  WlStepper: "documentation.strings.release14WlStepperGuide",
  WlNavigationMenu: "documentation.strings.release14WlNavigationMenuGuide",
  WlTree: "documentation.strings.release14WlTreeGuide",
  WlTreeSelect: "documentation.strings.release14WlTreeSelectGuide",
  WlVirtualList: "documentation.strings.virtualListDescription",
  WlDataTable: "documentation.strings.virtualDataDescription"
});

export const releaseComponentAccessibility: Readonly<Record<string, readonly string[]>> = localizeDocumentation({
  WlDescriptions: [
    "documentation.strings.release14WlDescriptionsGuide",
    "documentation.strings.release14DescriptionsTerms",
    "documentation.strings.release14DescriptionsValues"
  ],
  WlCopyButton: [
    "documentation.strings.release14WlCopyButtonGuide",
    "documentation.strings.release14CopyFeedback",
    "documentation.strings.release14CopyButtonText"
  ],
  WlAvatarGroup: [
    "documentation.strings.release14WlAvatarGroupGuide",
    "documentation.strings.release14AvatarGroupName",
    "documentation.strings.release14AvatarGroupOverflow"
  ],
  WlFieldGroup: [
    "documentation.strings.release14WlFieldGroupGuide",
    "documentation.strings.release14FieldGroupAccessibleName",
    "documentation.strings.release14FieldGroupUnits"
  ],
  WlTimeline: [
    "documentation.strings.release14WlTimelineGuide",
    "documentation.strings.release14TimelineMarker",
    "documentation.strings.release14TimelineContent"
  ],
  WlInputOtp: [
    "documentation.strings.release14WlInputOtpGuide",
    "documentation.strings.release14InputOtpLabel",
    "documentation.strings.release14InputOtpError"
  ],
  WlStepper: [
    "documentation.strings.release14WlStepperGuide",
    "documentation.strings.release14StepperPanel",
    "documentation.strings.release14StepperKeyboard"
  ],
  WlNavigationMenu: [
    "documentation.strings.release14WlNavigationMenuGuide",
    "documentation.strings.release14NavigationName",
    "documentation.strings.release14NavigationCurrent"
  ],
  WlTree: [
    "documentation.strings.release14WlTreeGuide",
    "documentation.strings.release14TreeName",
    "documentation.strings.release14TreeRow"
  ],
  WlTreeSelect: [
    "documentation.strings.release14WlTreeSelectGuide",
    "documentation.strings.release14TreeSelectLabel",
    "documentation.strings.release14TreeSelectEscape"
  ]
});
