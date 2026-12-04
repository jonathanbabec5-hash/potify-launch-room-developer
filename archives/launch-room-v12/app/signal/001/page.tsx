import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Signal Drop 001 · POTIFY" };

export default function SignalDropPage() {
  return (
    <main className="section" aria-labelledby="signal-title">
      <p className="eyebrow">POTIFY · Signal card record</p>
      <h1 id="signal-title">Signal Drop 001</h1>
      <p><strong>Digital card available.</strong> This is the permanent destination printed in the first Signal Drop QR code.</p>
      <p><a className="primary-cta" href="https://github.com/jonathanbabec5-hash/potify-signal-drop/blob/main/public/drop-001.svg">View the digital card</a></p>
      <p><Link href="/">Read the POTIFY public record</Link></p>
    </main>
  );
}
