// The returns wording. It matches the Returns lines in Shipping, FAQ and Terms (Admin → Site text). Change them together.
// {phone} becomes the store phone and [words](/page) a link (see fill and RichText).

// The short version, shown in the dark opening panel.
export const SHORT = [
  { label: "Returns", value: "Not accepted", note: "Please check your order before you pay." },
  { label: "Damaged or faulty", value: "Tell us", note: "Contact the store with your order number." },
  { label: "Refunds", value: "Store credit", note: "Any approved refund is given as store credit." },
];

// What to do if something is wrong, in order.
export const STEPS = [
  { title: "Contact the store", text: "If something arrives damaged or faulty, [contact the store](/contact) with your order number." },
  { title: "We look at it", text: "We look at every case one by one." },
  { title: "Store credit", text: "Any approved refund is given as store credit." },
];

export const DETAILS = [
  { title: "Returns and exchanges", text: "We don't accept returns or exchanges, so please check your order before you pay." },
  { title: "Damaged or faulty items", text: "If something arrives damaged or faulty, [contact the store](/contact) with your order number. We look at every case one by one." },
  { title: "Refunds", text: "Any approved refund is given as store credit." },
  { title: "More detail", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Photos to send, time limits and examples will go here." },
];

export const REACH = "Call or WhatsApp us on {phone}, or send a message from the [Contact page](/contact). Keep your order number handy.";
