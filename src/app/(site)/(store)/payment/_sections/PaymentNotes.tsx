import Link from "next/link";

// 03 Good to know: plain rows with fine lines. The last row is placeholder text for now.
export function PaymentNotes() {
  return <section className="shell payment-part" aria-labelledby="payment-notes-title">
    <div className="payment-split">
      <div className="payment-head"><span className="payment-num">03</span><h2 id="payment-notes-title">Good to know</h2></div>
      <ul className="payment-rows">
        <li>
          <h3>Before we send</h3>
          <p>We confirm every order by WhatsApp or phone call before it is sent. See <Link href="/shipping">Shipping &amp; delivery</Link> for how long it takes.</p>
        </li>
        <li>
          <h3>Other ways to pay</h3>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Other payment options will be listed here when they are available.</p>
        </li>
      </ul>
    </div>
  </section>;
}
