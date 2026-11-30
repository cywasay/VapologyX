import { NotificationsProvider } from "../dashboard/_data/Notifications";
import { MessageToast } from "../dashboard/_shell/MessageToast";
import { CounterApp } from "./_sections/CounterApp";

// Counter mode: a full-screen page for the till. Sales, refills and the daily close are saved in the database.
// New online orders and messages pop up here too (with the order chime); Open goes to a new tab so the sale isn't lost.
export default function CounterPage() {
  return <NotificationsProvider><CounterApp /><MessageToast newTab /></NotificationsProvider>;
}
