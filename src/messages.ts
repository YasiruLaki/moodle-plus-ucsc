/** Messages sent from the popup and service worker to content scripts. */
export type ContentMessage =
  | { type: 'vle:get-state' }
  | { type: 'vle:set-original'; original: boolean }
  | { type: 'vle:set-enabled'; enabled: boolean };

export interface PageState {
  /** True when the reskin is applied to this page. */
  active: boolean;
  /** True when the user chose "View original" for this page. */
  original: boolean;
  /** True on quiz attempts and Safe Exam Browser, where the extension stays off. */
  examSafe: boolean;
}
