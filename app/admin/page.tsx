import Link from "next/link";
import { Dashboard } from "./panel";
export const metadata = {
  title: "Portfolio administration",
  robots: { index: false, follow: false },
};
export default function Admin() {
  return (
    <main className="wrap section admin" id="main">
      <Link href="/">← Portfolio</Link>
      <h1>Portfolio administration.</h1>
      <Dashboard />
    </main>
  );
}
