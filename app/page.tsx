import { notFound } from "next/navigation";

// The branded home page is served from Worker assets. Never display a starter
// scaffold if asset routing is not configured.
export default function Home() {
  notFound();
}
