import React from "react";
import Link from "next/link";
import { Heart, Instagram, Mail } from "lucide-react";
import { BAKERY_INFO } from "@/data/bakery";

export function Footer() {
  return (
    <footer className="border-t border-cocoa/15 bg-cocoa text-cream">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose text-cocoa font-script text-xl font-bold">
                G&amp;C
              </span>
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight">
                  {BAKERY_INFO.name}
                </p>
                <p className="font-script text-sm text-rose">
                  {BAKERY_INFO.tagline}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/80">
              A cozy home bakery crafting thick, freshly baked cookies for weekly
              Sunday preorders.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-rounded text-sm font-semibold uppercase tracking-wider text-rose">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
              <li>
                <Link href="/menu" className="hover:text-rose transition-colors">
                  Cookie Menu
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-rose transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/#pickup" className="hover:text-rose transition-colors">
                  Sunday Pickup Information
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-rose transition-colors">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-rounded text-sm font-semibold uppercase tracking-wider text-rose">
              Connect
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/85">
              <li>
                <a
                  href={BAKERY_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-rose transition-colors"
                >
                  <Instagram className="h-4 w-4 text-rose" />
                  <span>{BAKERY_INFO.instagramHandle}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BAKERY_INFO.email}`}
                  className="inline-flex items-center gap-2 hover:text-rose transition-colors"
                >
                  <Mail className="h-4 w-4 text-rose" />
                  <span>{BAKERY_INFO.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-cream/15 pt-6 text-xs text-cream/70 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {BAKERY_INFO.name}. All rights
            reserved.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Baked with <Heart className="h-3.5 w-3.5 fill-rose text-rose" /> for
            Sunday pickups
          </p>
        </div>
      </div>
    </footer>
  );
}
